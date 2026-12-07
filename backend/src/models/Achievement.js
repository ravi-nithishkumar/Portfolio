import mongoose from 'mongoose';

const AchievementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    organization: {
      type: String,
      default: '',
      trim: true,
    },
    date: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    certificateUrl: {
      type: String,
      default: '',
    },
    url: {
      type: String,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Achievement || mongoose.model('Achievement', AchievementSchema);
