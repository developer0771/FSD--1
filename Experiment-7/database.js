const { MongoClient } = require('mongodb');

// Both experiments use the same connection settings and always close the client.
async function withDatabase(task) {
  const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', {
    serverSelectionTimeoutMS: 5000
  });
  try {
    await client.connect();
    await task(client.db(process.env.MONGODB_DB || 'studentDB'));
  } finally {
    await client.close();
  }
}

module.exports = withDatabase;
