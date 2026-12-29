const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27018/shop';

let _db;

// Connect once at startup; every model reuses this connection (pool) via getDb().
const mongoConnect = () => {
  return MongoClient.connect(uri, { serverSelectionTimeoutMS: 5000 }).then(
    client => {
      console.log('Connected to MongoDB!');
      _db = client.db(); // database name comes from the connection string ("shop")
      return client;
    }
  );
};

const getDb = () => {
  if (_db) {
    return _db;
  }
  throw new Error('No database found!');
};

exports.mongoConnect = mongoConnect;
exports.getDb = getDb;
