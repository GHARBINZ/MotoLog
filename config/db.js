import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  const uris = [process.env.MONGO_URI, process.env.MONGO_URI_FALLBACK].filter(Boolean);

  if (uris.length === 0) {
    console.error('MONGO_URI is not defined. Check your .env file.');
    process.exit(1);
  }

  for (const uri of uris) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 20000,
        socketTimeoutMS: 45000,
      });
      console.log('Database Connected');
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`MongoDB connection attempt failed for ${uri}: ${error.message}`);
    }
  }

  process.exit(1);
};

export default connectDB;
