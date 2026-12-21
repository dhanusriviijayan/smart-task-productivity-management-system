require('dotenv').config();

const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('./server');

let mongoServer;

async function start() {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();

  const connectDatabase = require('./config/db');
  await connectDatabase();

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

async function stop() {
  if (mongoServer) await mongoServer.stop();
  process.exit(0);
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);

start().catch((error) => {
  console.error('Development server failed:', error.message);
  process.exit(1);
});
