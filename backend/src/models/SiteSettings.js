import mongoose from 'mongoose';

const SiteSettingsSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      default: 'Ravinithishkumar.dev',
      trim: true,
    },
    logo: {
      type: String,
      default: '<R/>',
    },
    favicon: {
      type: String,
      default: '',
    },
    primaryColor: {
      type: String,
      default: '#6366f1',
    },
    secondaryColor: {
      type: String,
      default: '#06b6d4',
    },
    theme: {
      type: String,
      default: 'dark',
      enum: ['dark', 'cyber', 'light'],
    },
    contactEmail: {
      type: String,
      default: 'ravinithishkumar.dev@gmail.com',
    },
    contactPhone: {
      type: String,
      default: '+91 98765 43210',
    },
    location: {
      type: String,
      default: 'Bengaluru, India',
    },
    footerText: {
      type: String,
      default: 'Engineering scalable distributed architectures, robust backend microservices, and interactive modern web applications.',
    },
    copyrightText: {
      type: String,
      default: '© 2024-2026 Ravinithishkumar S. All rights reserved.',
    },
    sectionsOrder: {
      type: [String],
      default: [
        'hero',
        'about',
        'skills',
        'projects',
        'experience',
        'education',
        'achievements',
        'certificates',
        'contact',
      ],
    },
    enabledSections: {
      hero: { type: Boolean, default: true },
      about: { type: Boolean, default: true },
      skills: { type: Boolean, default: true },
      projects: { type: Boolean, default: true },
      experience: { type: Boolean, default: true },
      education: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true },
      certificates: { type: Boolean, default: true },
      contact: { type: Boolean, default: true },
      particles: { type: Boolean, default: true },
      terminal: { type: Boolean, default: true },
      audio: { type: Boolean, default: true },
    },
    emailTemplates: {
      adminNotificationSubject: {
        type: String,
        default: '⚡ New Portfolio Inquiry Received',
      },
      visitorConfirmationSubject: {
        type: String,
        default: 'Thank you for reaching out — Ravinithishkumar S',
      },
      visitorConfirmationBody: {
        type: String,
        default: 'Hi {name},\n\nThank you for reaching out! I have received your message regarding "{messageSnippet}" and will get back to you shortly.\n\nBest regards,\nRavinithishkumar S',
      },
    },
  },
  { timestamps: true }
);

export default mongoose.models.SiteSettings || mongoose.model('SiteSettings', SiteSettingsSchema);
