import mongoose from 'mongoose';

const SEOSettingsSchema = new mongoose.Schema(
  {
    siteTitle: {
      type: String,
      default: 'Ravinithishkumar S | Software Engineer & Systems Architect',
      trim: true,
    },
    metaDescription: {
      type: String,
      default: 'Production-ready software engineer portfolio featuring microservices, distributed architectures, and modern web applications.',
      trim: true,
    },
    keywords: {
      type: String,
      default: 'Ravinithishkumar S, Software Engineer, Full Stack Developer, Distributed Systems, Node.js, Express, MongoDB, Portfolio',
      trim: true,
    },
    author: {
      type: String,
      default: 'Ravinithishkumar S',
      trim: true,
    },
    ogTitle: {
      type: String,
      default: 'Ravinithishkumar S — Software Engineer & Architect',
      trim: true,
    },
    ogDescription: {
      type: String,
      default: 'High-performance full-stack web applications and distributed backend architectures.',
      trim: true,
    },
    ogImage: {
      type: String,
      default: '/assets/avatar.jpg',
    },
    twitterCardImage: {
      type: String,
      default: '/assets/avatar.jpg',
    },
    favicon: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.models.SEOSettings || mongoose.model('SEOSettings', SEOSettingsSchema);
