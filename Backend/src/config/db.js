const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.error('❌ MONGODB_URI is not defined in .env');
    process.exit(1);
  }

  console.log('🔍 Connecting to MongoDB...');
  console.log('📡 URI:', mongoURI.replace(/\/\/[^@]+@/, '//****:****@')); // hide credentials

  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000, // 10 seconds
      socketTimeoutMS: 45000,
    });
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    if (error.name === 'MongooseServerSelectionError') {
      console.error('🔍 Make sure your IP is whitelisted in Atlas and the URI is correct.');
    }
    process.exit(1);
  }
};

module.exports = connectDB;