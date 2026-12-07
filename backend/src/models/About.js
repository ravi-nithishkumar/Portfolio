import mongoose from 'mongoose';

const AboutSchema = new mongoose.Schema(
  {
    heading: {
      type: String,
      default: 'About Me',
      trim: true,
    },
    description: {
      type: String,
      default: 'Passionate about engineering systems that are resilient, modular, and visually exceptional. My technical journey spans distributed backend design, modern reactive user interfaces, and generative AI tool development.',
      trim: true,
    },
    currentlyExploring: {
      type: String,
      default: 'Distributed Consensus algorithms, WebAssembly optimizations, and LLM orchestration.',
      trim: true,
    },
    highlights: {
      type: [String],
      default: [
        '4+ Years continuous full-stack coding & systems design',
        'Built enterprise-grade e-commerce & microservices pipelines',
        'Passionate about sub-50ms latency and high developer velocity',
      ],
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.About || mongoose.model('About', AboutSchema);
