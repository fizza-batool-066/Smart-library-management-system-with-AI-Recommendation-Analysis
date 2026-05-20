import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { resolveMongoUri, stopMemoryServer } from '../config/mongoUri.js';
import { runSeed } from './runSeed.js';

dotenv.config();

const seed = async () => {
  try {
    const uri = await resolveMongoUri();
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`Connected to MongoDB${process.env.USE_MEMORY_DB === 'true' ? ' (in-memory dev mode)' : ''}`);

    const result = await runSeed({ reset: true });
    console.log(`${result.bookCount} books seeded`);
    console.log('Seed completed successfully!');
    console.log('\n--- Login Credentials ---');
    console.log('Admin: admin@smartlibrary.com / admin123');
    console.log('User:  sarah@example.com / user123');

    await mongoose.disconnect();
    if (process.env.USE_MEMORY_DB === 'true') await stopMemoryServer();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    await mongoose.disconnect().catch(() => {});
    if (process.env.USE_MEMORY_DB === 'true') await stopMemoryServer();
    process.exit(1);
  }
};

seed();
