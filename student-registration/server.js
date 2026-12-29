import { MongoClient } from 'mongodb';
import { createApp } from './app.js';

const port = Number(process.env.PORT || 3000);
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_registration';
let client;
try {
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, socketTimeoutMS: 15000 });
  await client.connect();
  const db = client.db();
  const app = await createApp(db);
  const server = app.listen(port, '127.0.0.1', async error => {
    if (error) {
      console.error('Server could not start. Check PORT.', error.code);
      await client.close();
      process.exitCode = 1;
      return;
    }
    console.log('Student registration: http://127.0.0.1:' + server.address().port);
    console.log('MongoDB collection: ' + db.databaseName + '.students');
  });

  function shutdown() {
    server.close(() => client.close());
  }
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error('Startup failed. Check MongoDB, MONGODB_URI and the unique email index.', error.name, error.code ?? '');
  await client?.close();
  process.exitCode = 1;
}
