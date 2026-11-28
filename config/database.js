const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;


  if (!uri && process.env.NODE_ENV === 'production') {
    console.error('MONGO_URI is not set.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri || 'mongodb://localhost:27017/healthcare');
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
