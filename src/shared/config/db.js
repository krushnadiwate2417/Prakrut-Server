const mongoose = require('mongoose');

const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGO_CONN_STR);
  console.log(`📦 MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
