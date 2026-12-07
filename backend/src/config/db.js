import mongoose from 'mongoose';

let isConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('\n⚠️ [Database Warning] MONGODB_URI is not defined in .env.');
    console.warn('Backend will run in resilient fallback mode (in-memory storage enabled for contact submissions until MongoDB is configured).\n');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    isConnected = false;
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.warn('Backend will remain operational with in-memory message store fallback.\n');
    return false;
  }
};

export const getDBStatus = () => {
  return {
    connected: isConnected || mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    statusText: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  };
};
