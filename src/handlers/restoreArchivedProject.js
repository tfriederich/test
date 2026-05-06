exports.handler = async (event) => {
  const { projectId } = event.pathParameters;

  if (!projectId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'Missing projectId path parameter' }),
    };
  }

  try {
    // TODO: Replace with actual database/service logic to restore the archived project
    console.log(`Restoring archived project: ${projectId}`);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Project ${projectId} has been restored successfully`,
        projectId,
        status: 'active',
      }),
    };
  } catch (error) {
    console.error('Error restoring project:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal server error' }),
    };
  }
};
