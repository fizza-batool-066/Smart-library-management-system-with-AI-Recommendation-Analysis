import User from '../models/User.js';
import Book from '../models/Book.js';
import Transaction from '../models/Transaction.js';
import Recommendation from '../models/Recommendation.js';
import Analytics from '../models/Analytics.js';

const buildIndexes = async () => {
  try {
    console.log('📊 Building database indexes...');

    // User indexes
    await User.collection.createIndex({ email: 1 });
    await User.collection.createIndex({ role: 1 });
    await User.collection.createIndex({ isActive: 1 });
    console.log('✓ User indexes created');

    // Book indexes
    await Book.collection.createIndex({ isActive: 1 });
    await Book.collection.createIndex({ genre: 1, isActive: 1 });
    await Book.collection.createIndex({ title: 'text', author: 'text', description: 'text' });
    await Book.collection.createIndex({ rating: -1 });
    await Book.collection.createIndex({ borrowCount: -1 });
    await Book.collection.createIndex({ tags: 1 });
    console.log('✓ Book indexes created');

    // Transaction indexes
    await Transaction.collection.createIndex({ user: 1, status: 1 });
    await Transaction.collection.createIndex({ book: 1, status: 1 });
    await Transaction.collection.createIndex({ user: 1, book: 1, status: 1 });
    await Transaction.collection.createIndex({ status: 1, dueDate: 1 });
    await Transaction.collection.createIndex({ user: 1, createdAt: -1 });
    await Transaction.collection.createIndex({ book: 1, type: 1 });
    console.log('✓ Transaction indexes created');

    // Recommendation indexes
    await Recommendation.collection.createIndex({ user: 1, score: -1 });
    await Recommendation.collection.createIndex({ user: 1, book: 1 });
    await Recommendation.collection.createIndex({ user: 1, category: 1 });
    await Recommendation.collection.createIndex({ book: 1 });
    console.log('✓ Recommendation indexes created');

    // Analytics indexes
    await Analytics.collection.createIndex({ date: 1 }, { unique: true });
    await Analytics.collection.createIndex({ date: -1 });
    console.log('✓ Analytics indexes created');

    console.log('✅ All database indexes built successfully!\n');
  } catch (error) {
    if (error.message.includes('E11000') || error.message.includes('duplicate')) {
      console.log('ℹ️  Indexes already exist, skipping creation');
    } else {
      console.error('❌ Error building indexes:', error.message);
      throw error;
    }
  }
};

export default buildIndexes;
