import mongoose from 'mongoose';

const EducationSchema = new mongoose.Schema(
  {
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    institution: {
      type: String,
      required: true,
      trim: true,
    },
    startDate: {
      type: String,
      default: '',
    },
    endDate: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      default: 'Pursuing',
      enum: ['Pursuing', 'Completed', 'Graduated'],
    },
    description: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      default: 'Tamil Nadu, India',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Education || mongoose.model('Education', EducationSchema);
