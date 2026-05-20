import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, unique: true, sparse: true },
    genre: { type: String, required: true },
    description: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    publishedYear: { type: Number },
    totalCopies: { type: Number, required: true, min: 0, default: 1 },
    availableCopies: { type: Number, required: true, min: 0, default: 1 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    borrowCount: { type: Number, default: 0 },
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

bookSchema.virtual('isAvailable').get(function () {
  return this.availableCopies > 0;
});

bookSchema.index({ isActive: 1 });
bookSchema.index({ genre: 1, isActive: 1 });
bookSchema.index({ title: 'text', author: 'text', description: 'text' });
bookSchema.index({ rating: -1 });
bookSchema.index({ borrowCount: -1 });
bookSchema.index({ tags: 1 });

bookSchema.set('toJSON', { virtuals: true });
bookSchema.set('toObject', { virtuals: true });

const Book = mongoose.model('Book', bookSchema);
export default Book;
