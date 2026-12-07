import mongoose from 'mongoose';

const SkillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Programming', 'Frontend', 'Backend', 'AI/ML', 'Tools', 'Other'],
      default: 'Programming',
    },
    icon: {
      type: String,
      default: 'bx-code-alt',
    },
    description: {
      type: String,
      default: '',
    },
    level: {
      type: Number,
      min: 0,
      max: 100,
      default: 85,
    },
    yearsExperience: {
      type: Number,
      default: 2,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Skill || mongoose.model('Skill', SkillSchema);
