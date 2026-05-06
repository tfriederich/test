const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

const TABLE_NAME = process.env.PROJECTS_TABLE;

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const { id } = event.pathParameters;

  try {
    const existing = await dynamodb.get({
      TableName: TABLE_NAME,
      Key: { id },
    }).promise();

    if (!existing.Item) {
      return response(404, { message: 'Project not found' });
    }

    if (!existing.Item.isDeleted) {
      return response(400, { message: 'Project is not archived' });
    }

    const params = {
      TableName: TABLE_NAME,
      Key: { id },
      UpdateExpression: 'SET isDeleted = :deleted, deletedAt = :deletedAt, updatedAt = :updatedAt',
      ExpressionAttributeValues: {
        ':deleted': false,
        ':deletedAt': null,
        ':updatedAt': new Date().toISOString(),
      },
      ReturnValues: 'ALL_NEW',
    };

    const result = await dynamodb.update(params).promise();
    return response(200, { message: 'Project restored successfully', project: result.Attributes });
  } catch (error) {
    console.error('Error:', error);
    return response(500, { message: 'Internal server error', error: error.message });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(body),
  };
}
