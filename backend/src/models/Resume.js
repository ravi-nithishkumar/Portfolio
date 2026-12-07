import mongoose from 'mongoose';

const ResumeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: 'Ravinithishkumar_S_Resume.pdf',
    },
    filename: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileSizeBytes: {
      type: Number,
      default: 0,
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Resume || mongoose.model('Resume', ResumeSchema);
