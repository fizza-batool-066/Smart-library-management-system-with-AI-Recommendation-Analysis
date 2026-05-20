import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    type: { type: String, enum: ['borrow', 'return'], required: true },
    borrowDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date },
    status: {
      type: String,
      enum: ['active', 'returned', 'overdue'],
      default: 'active',
    },
    lateDays: { type: Number, default: 0 },
    fineAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, status: 1 });
transactionSchema.index({ book: 1, status: 1 });
transactionSchema.index({ user: 1, book: 1, status: 1 });
transactionSchema.index({ status: 1, dueDate: 1 });
transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ book: 1, type: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
