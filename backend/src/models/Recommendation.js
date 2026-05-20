import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    reason: { type: String, required: true },
    category: {
      type: String,
      enum: ['history', 'genre', 'similar_users', 'trending', 'popular'],
      required: true,
    },
    isViewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

recommendationSchema.index({ user: 1, score: -1 });
recommendationSchema.index({ user: 1, book: 1 });
recommendationSchema.index({ user: 1, category: 1 });
recommendationSchema.index({ book: 1 });

const Recommendation = mongoose.model('Recommendation', recommendationSchema);
export default Recommendation;
