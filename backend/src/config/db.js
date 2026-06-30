import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';

// Set DNS servers to Google Public DNS to resolve MongoDB Atlas SRV query records
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (error) {
  console.warn('>>> Warning: Could not set custom DNS servers, using system default.');
}

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-travel-planner';

let isConnected = false;

export const connectDB = async () => {
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 3000 // 3 seconds timeout to fail fast if offline
    });
    isConnected = true;
    console.log('>>> Connected to MongoDB database successfully.');
  } catch (error) {
    console.warn('\n>>> WARNING: MongoDB connection failed.');
    console.error('>>> Connection error details:', error.message || error);
    console.warn('>>> Backend will run in fallback Local Memory Storage Mode.');
    console.warn(`>>> Connection string attempted: ${MONGODB_URI}\n`);
    isConnected = false;
  }
};

export const getDBState = () => {
  return isConnected && mongoose.connection.readyState === 1;
};
