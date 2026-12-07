import mongoose from 'mongoose';

const ProfileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      default: 'RAVINITHISHKUMAR S',
      trim: true,
    },
    title: {
      type: String,
      default: 'B.E. Electronics and Communication Engineering',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Building intelligent solutions with code, creativity and technology.',
      trim: true,
    },
    bio: {
      type: String,
      default: 'Full-stack software developer and engineering student focused on building performant distributed systems, AI integrations, and responsive digital products.',
      trim: true,
    },
    location: {
      type: String,
      default: 'Bengaluru, India',
      trim: true,
    },
    email: {
      type: String,
      default: 'ravinithishkumar.dev@gmail.com',
      trim: true,
    },
    phone: {
      type: String,
      default: '+91 98765 43210',
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: '/assets/avatar.jpg',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);
