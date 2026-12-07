import mongoose from 'mongoose';

const HeroSchema = new mongoose.Schema(
  {
    heading: {
      type: String,
      default: 'RAVINITHISHKUMAR S',
      trim: true,
    },
    subtitle: {
      type: String,
      default: 'ECE Student • Software Developer • AI Enthusiast',
      trim: true,
    },
    description: {
      type: String,
      default: 'Architecting scalable web applications, microservices, and interactive experiences with modern engineering practices.',
      trim: true,
    },
    ctaText: {
      type: String,
      default: 'Explore Work',
      trim: true,
    },
    ctaUrl: {
      type: String,
      default: '#projects',
      trim: true,
    },
    secondaryText: {
      type: String,
      default: 'Contact Me',
      trim: true,
    },
    secondaryUrl: {
      type: String,
      default: '#contact',
      trim: true,
    },
    heroImage: {
      type: String,
      default: '/assets/avatar.jpg',
    },
    heroBackground: {
      type: String,
      default: 'cyber-space',
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Hero || mongoose.model('Hero', HeroSchema);
