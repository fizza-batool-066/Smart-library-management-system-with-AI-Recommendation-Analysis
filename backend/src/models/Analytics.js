import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, default: () => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return d;
    }},
    totalBorrows: { type: Number, default: 0 },
    totalReturns: { type: Number, default: 0 },
    activeUsers: { type: Number, default: 0 },
    overdueCount: { type: Number, default: 0 },
    popularGenres: [{
      genre: String,
      count: Number,
    }],
    topBooks: [{
      book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
      borrowCount: Number,
    }],
    newUsers: { type: Number, default: 0 },
  },
  { timestamps: true }
);

analyticsSchema.index({ date: 1 }, { unique: true });
analyticsSchema.index({ date: -1 });

const Analytics = mongoose.model('Analytics', analyticsSchema);
export default Analytics;
