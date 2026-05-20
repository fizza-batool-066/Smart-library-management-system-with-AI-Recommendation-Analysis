import mongoose from 'mongoose';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import Book from '../models/Book.js';
import Transaction from '../models/Transaction.js';
import { generateRecommendationsForUser } from '../services/recommendationService.js';

const books = [
  { title: 'The Midnight Library', author: 'Matt Haig', genre: 'Fiction', isbn: '9780525559474', description: 'Between life and death there is a library.', coverImage: 'https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1602190253i/52578297.jpg', publishedYear: 2020, totalCopies: 3, availableCopies: 2, rating: 4.2, borrowCount: 5 },
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Self-Help', isbn: '9780735211292', description: 'Tiny changes, remarkable results.', coverImage: 'https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1655988385i/40121378.jpg', publishedYear: 2018, totalCopies: 4, availableCopies: 4, rating: 4.4, borrowCount: 8 },
  { title: 'Project Hail Mary', author: 'Andy Weir', genre: 'Science Fiction', isbn: '9780593135204', description: 'A lone astronaut must save humanity.', coverImage: 'https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1597695864i/54493401.jpg', publishedYear: 2021, totalCopies: 2, availableCopies: 1, rating: 4.6, borrowCount: 6 },
  { title: 'Clean Code', author: 'Robert C. Martin', genre: 'Technology', isbn: '9780132350884', description: 'A handbook of agile software craftsmanship.', coverImage: 'https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1436204317i/3735293.jpg', publishedYear: 2008, totalCopies: 2, availableCopies: 2, rating: 4.4, borrowCount: 3 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History', isbn: '9780062316097', description: 'A brief history of humankind.', coverImage: 'https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1595674533i/23692271.jpg', publishedYear: 2011, totalCopies: 3, availableCopies: 3, rating: 4.3, borrowCount: 4 },
  { title: 'The Silent Patient', author: 'Alex Michaelides', genre: 'Thriller', isbn: '9781250301697', description: 'A woman refuses to speak after murder.', coverImage: 'https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1582398487i/40097951.jpg', publishedYear: 2019, totalCopies: 2, availableCopies: 2, rating: 4.1, borrowCount: 2 },
];

export async function runSeed({ reset = false } = {}) {
  if (reset) {
    await User.deleteMany({});
    await Admin.deleteMany({});
    await Book.deleteMany({});
    await Transaction.deleteMany({});
    await mongoose.connection.collection('recommendations').deleteMany({});
    await mongoose.connection.collection('analytics').deleteMany({});
  }

  const userCount = await User.countDocuments();
  if (userCount > 0 && !reset) return false;

  await Admin.create({
    name: 'Admin User',
    email: 'admin@smartlibrary.com',
    password: 'admin123',
    role: 'admin',
    favoriteGenres: ['Technology'],
  });

  const demoUser = await User.create({
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    password: 'user123',
    role: 'user',
    favoriteGenres: ['Fiction', 'Science Fiction'],
  });

  const createdBooks = await Book.insertMany(books);

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 10);

  await Transaction.create({
    user: demoUser._id,
    book: createdBooks[2]._id,
    type: 'borrow',
    dueDate,
    status: 'active',
  });
  createdBooks[2].availableCopies -= 1;
  await createdBooks[2].save();
  demoUser.borrowedBooks = [createdBooks[2]._id];
  demoUser.readingHistory = [createdBooks[2]._id, createdBooks[0]._id];
  await demoUser.save();

  await generateRecommendationsForUser(demoUser._id);

  return { bookCount: createdBooks.length };
}
