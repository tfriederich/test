const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();
const { v4: uuidv4 } = require('uuid');

const TABLE_NAME = process.env.PROJECTS_TABLE;

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

exports.handler = async (event) => {
  const method = event.httpMethod;
  const pathParams = event.pathParameters;

  try {
    switch (method) {
      case 'OPTIONS':
        return { statusCode: 200, headers, body: '' };
      case 'GET':
        if (pathParams && pathParams.id) {
          return await getProject(pathParams.id);
        }
        return await listProjects(event.queryStringParameters);
      case 'POST':
        return await createProject(JSON.parse(event.body));
      case 'PUT':
        return await updateProject(pathParams.id, JSON.parse(event.body));
      case 'DELETE':
        return await softDeleteProject(pathParams.id);
      default:
        return response(405, { message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return response(500, { message: 'Internal server error', error: error.message });
  }
};

async function listProjects(queryParams) {
  const includeArchived = queryParams && queryParams.includeArchived === 'true';
  const onlyArchived = queryParams && queryParams.onlyArchived === 'true';

  let filterExpression;
  let expressionAttributeValues = {};

  if (onlyArchived) {
    filterExpression = 'isDeleted = :deleted';
    expressionAttributeValues[':deleted'] = true;
  } else if (!includeArchived) {
    filterExpression = 'isDeleted = :deleted OR attribute_not_exists(isDeleted)';
    expressionAttributeValues[':deleted'] = false;
  }

  const params = {
    TableName: TABLE_NAME,
  };

  if (filterExpression) {
    params.FilterExpression = filterExpression;
    params.ExpressionAttributeValues = expressionAttributeValues;
  }

  const result = await dynamodb.scan(params).promise();
  return response(200, { projects: result.Items });
}

async function getProject(id) {
  const params = {
    TableName: TABLE_NAME,
    Key: { id },
  };

  const result = await dynamodb.get(params).promise();

  if (!result.Item) {
    return response(404, { message: 'Project not found' });
  }

  return response(200, { project: result.Item });
}

async function createProject(body) {
  const { name, description } = body;

  if (!name) {
    return response(400, { message: 'Project name is required' });
  }

  const project = {
    id: uuidv4(),
    name,
    description: description || '',
    isDeleted: false,
    deletedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await dynamodb.put({
    TableName: TABLE_NAME,
    Item: project,
  }).promise();

  return response(201, { project });
}

async function updateProject(id, body) {
  const existing = await dynamodb.get({
    TableName: TABLE_NAME,
    Key: { id },
  }).promise();

  if (!existing.Item) {
    return response(404, { message: 'Project not found' });
  }

  if (existing.Item.isDeleted) {
    return response(400, { message: 'Cannot update an archived project. Restore it first.' });
  }

  const { name, description } = body;
  const params = {
    TableName: TABLE_NAME,
    Key: { id },
    UpdateExpression: 'SET #name = :name, description = :description, updatedAt = :updatedAt',
    ExpressionAttributeNames: { '#name': 'name' },
    ExpressionAttributeValues: {
      ':name': name || existing.Item.name,
      ':description': description !== undefined ? description : existing.Item.description,
      ':updatedAt': new Date().toISOString(),
    },
    ReturnValues: 'ALL_NEW',
  };

  const result = await dynamodb.update(params).promise();
  return response(200, { project: result.Attributes });
}

async function softDeleteProject(id) {
  const existing = await dynamodb.get({
    TableName: TABLE_NAME,
    Key: { id },
  }).promise();

  if (!existing.Item) {
    return response(404, { message: 'Project not found' });
  }

  if (existing.Item.isDeleted) {
    return response(400, { message: 'Project is already archived' });
  }

  const params = {
    TableName: TABLE_NAME,
    Key: { id },
    UpdateExpression: 'SET isDeleted = :deleted, deletedAt = :deletedAt, updatedAt = :updatedAt',
    ExpressionAttributeValues: {
      ':deleted': true,
      ':deletedAt': new Date().toISOString(),
      ':updatedAt': new Date().toISOString(),
    },
    ReturnValues: 'ALL_NEW',
  };

  const result = await dynamodb.update(params).promise();
  return response(200, { message: 'Project archived successfully', project: result.Attributes });
}

function response(statusCode, body) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(body),
  };
}
