import mongoose from 'mongoose';
import { resolveMongoUri } from './mongoUri.js';

const connectDB = async () => {
  try {
    const uri = await resolveMongoUri();
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Error: ${error.message}`);
    console.error('\nMake sure MongoDB is running locally on localhost:27017');
    console.error('You can use MongoDB Compass to manage your local database.\n');
    process.exit(1);
  }
};

export default connectDB;
