import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../../data');
const storeFilePath = path.join(dataDir, 'cms_store.json');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initial seed data aligned with user specifications
const createInitialSeed = () => {
  const salt = bcrypt.genSaltSync(10);
  const adminPasswordHash = bcrypt.hashSync('admin123', salt);

  return {
    admin: {
      id: 'admin-1',
      username: 'admin',
      email: 'admin@ravinithish.dev',
      password: adminPasswordHash,
      role: 'admin',
      lastLogin: new Date().toISOString(),
    },
    profile: {
      name: 'Ravinithishkumar S',
      title: 'B.E. Electronics and Communication Engineering',
      tagline: 'Building intelligent solutions with code, creativity and technology.',
      bio: 'Electronics and Communication Engineering student and software engineer with a strong focus on distributed architectures, AI-driven applications, full-stack systems, and modern web interfaces. Constantly exploring the intersection of embedded hardware, microservices, and reactive user experiences.',
      location: 'Chennai, Tamil Nadu, India',
      email: 'ravinithishkumar.dev@gmail.com',
      phone: '+91 98765 43210',
      avatarUrl: '/assets/avatar.jpg',
    },
    hero: {
      heading: 'Ravinithishkumar S',
      subtitle: 'ECE Student • Software Developer • AI Enthusiast',
      description: 'Engineering intelligent distributed systems, scalable web applications, and immersive digital platforms with modern engineering rigor.',
      ctaText: 'Explore Projects',
      ctaUrl: '#projects',
      secondaryText: 'Get in Touch',
      secondaryUrl: '#contact',
      heroImage: '/assets/avatar.jpg',
      heroBackground: 'cyber-space',
      isVisible: true,
    },
    about: {
      heading: 'About Me',
      description: 'Driven by curiosity and a passion for crafting robust digital tools. I bridge low-level engineering fundamentals from Electronics & Communication with modern full-stack web and cloud architectures.',
      currentlyExploring: 'Distributed consensus algorithms, WebAssembly compute pipelines, and autonomous AI agents.',
      highlights: [
        'B.E. in Electronics and Communication Engineering',
        'Proficient in JavaScript (ESNext), TypeScript, Node.js, React, and Python',
        'Builder of high-throughput web tools, AI telemetry, and open-source applications',
        'Strong advocate for ultra-low latency, clean architecture, and intuitive UI design'
      ],
      isVisible: true,
    },
    education: [
      {
        id: 'edu-1',
        degree: 'B.E. in Electronics and Communication Engineering',
        institution: 'Anna University Affiliated Engineering College',
        startDate: '2021',
        endDate: '2025',
        status: 'Pursuing',
        description: 'Core curriculum covering Embedded Systems, Digital Signal Processing, VLSI Design, and Microprocessors paired with extensive independent software engineering research.',
        location: 'Tamil Nadu, India',
        order: 1,
      },
      {
        id: 'edu-2',
        degree: 'Higher Secondary Certificate (HSC) — Science & Mathematics',
        institution: 'State Board of Higher Secondary Education',
        startDate: '2019',
        endDate: '2021',
        status: 'Completed',
        description: 'Physics, Chemistry, Mathematics, and Computer Science with academic distinction.',
        location: 'Tamil Nadu, India',
        order: 2,
      }
    ],
    skills: [
      {
        id: 'skill-1',
        name: 'JavaScript (ESNext)',
        category: 'Programming',
        icon: 'bxl-javascript',
        description: 'Modern asynchronous JS, event loops, DOM, V8 internals',
        level: 95,
        yearsExperience: 4,
        featured: true,
        displayOrder: 1,
        isEnabled: true,
      },
      {
        id: 'skill-2',
        name: 'TypeScript',
        category: 'Programming',
        icon: 'bxl-typescript',
        description: 'Strict type systems, generics, interface modeling',
        level: 90,
        yearsExperience: 3,
        featured: true,
        displayOrder: 2,
        isEnabled: true,
      },
      {
        id: 'skill-3',
        name: 'React.js & Next.js',
        category: 'Frontend',
        icon: 'bxl-react',
        description: 'Hooks, concurrency, state management, SSR/SSG',
        level: 92,
        yearsExperience: 3,
        featured: true,
        displayOrder: 3,
        isEnabled: true,
      },
      {
        id: 'skill-4',
        name: 'Node.js & Express',
        category: 'Backend',
        icon: 'bxl-nodejs',
        description: 'RESTful APIs, middleware chains, microservices, clustering',
        level: 94,
        yearsExperience: 4,
        featured: true,
        displayOrder: 4,
        isEnabled: true,
      },
      {
        id: 'skill-5',
        name: 'Python',
        category: 'Programming',
        icon: 'bxl-python',
        description: 'Data processing, FastAPI microservices, automation scripting',
        level: 86,
        yearsExperience: 2,
        featured: true,
        displayOrder: 5,
        isEnabled: true,
      },
      {
        id: 'skill-6',
        name: 'AI & Machine Learning',
        category: 'AI/ML',
        icon: 'bx-brain',
        description: 'Prompt engineering, LangChain, vector search, predictive models',
        level: 84,
        yearsExperience: 2,
        featured: true,
        displayOrder: 6,
        isEnabled: true,
      },
      {
        id: 'skill-7',
        name: 'MongoDB & Mongoose',
        category: 'Backend',
        icon: 'bxl-mongodb',
        description: 'Schema design, aggregation pipelines, indexing, transactions',
        level: 90,
        yearsExperience: 3,
        featured: true,
        displayOrder: 7,
        isEnabled: true,
      },
      {
        id: 'skill-8',
        name: 'Docker & Containerization',
        category: 'Tools',
        icon: 'bxl-docker',
        description: 'Container orchestration, multi-stage builds, compose networks',
        level: 88,
        yearsExperience: 3,
        featured: true,
        displayOrder: 8,
        isEnabled: true,
      }
    ],
    projects: [
      {
        id: 'smart-tourist-safety-system',
        title: 'SMART-TOURIST-SAFETY-SYSTEM',
        slug: 'smart-tourist-safety-system',
        shortDescription: 'Full-stack travel intelligence and emergency response platform featuring real-time risk assessment, geospatial safe corridor mapping, and instant SOS dispatch.',
        detailedDescription: 'Smart Tourist Safety System is a full-stack real-time travel intelligence and emergency response platform engineered to protect tourists and solo travelers in unfamiliar destinations. It combines dynamic destination risk assessment, interactive geospatial maps with safe corridors and danger zones, automated real-time danger alerts, an AI Travel Safety Advisor copilot, and one-touch emergency SOS routing to police, medical units, and embassies.',
        summary: 'Full-stack travel intelligence platform featuring real-time risk scoring, geospatial safe zone mapping, automated emergency SOS alerts, and an AI safety advisor.',
        category: 'AI & Full Stack',
        image: '/assets/projects/tourist-safety.jpg',
        gallery: ['/assets/projects/tourist-safety.jpg'],
        technologies: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite', 'Express API', 'Leaflet Maps', 'AI Safety Advisor'],
        techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite', 'Express API', 'Leaflet Maps', 'AI Safety Advisor'],
        metrics: ['Live Threat Telemetry', 'Interactive Safe Corridors', 'One-Touch SOS Dispatch', 'AI Travel Copilot'],
        githubUrl: 'https://github.com/ravirio06/SMART-TOURIST-SAFTY-SYSTEM',
        liveUrl: 'https://github.com/ravirio06/SMART-TOURIST-SAFTY-SYSTEM',
        demoUrl: 'https://github.com/ravirio06/SMART-TOURIST-SAFTY-SYSTEM',
        startDate: '2024',
        endDate: 'Present',
        featured: true,
        published: true,
        displayOrder: 1,
        order: 1,
        seoTitle: 'Smart Tourist Safety System — Real-Time Travel Intelligence & Emergency SOS',
        seoDescription: 'Full-stack travel security platform featuring interactive hazard maps, risk analysis, emergency SOS dispatch, and AI travel advisory by Ravinithishkumar S.'
      },
      {
        id: 'niecp-ai',
        title: 'NIECP-AI',
        slug: 'niecp-ai',
        shortDescription: 'National Industrial Ease, Compliance & Regulatory Intelligence Platform accelerating statutory clearances and NSWS single-window workflows.',
        detailedDescription: 'NIECP-AI is an enterprise regulatory intelligence platform engineered to streamline industrial clearances, environmental approvals, and cross-departmental statutory compliance. Features automated application readiness scoring, dynamic regulatory roadmaps, an interactive AI Regulatory Copilot, and robust API integration adapters for national single window portals (NSWS / API Setu) with zero-trust IDOR security.',
        summary: 'Enterprise intelligence platform accelerating industrial compliance, statutory approvals, and national single window integrations with an AI regulatory copilot.',
        category: 'AI & Enterprise Systems',
        image: '/assets/projects/niecp-ai.jpg',
        gallery: ['/assets/projects/niecp-ai.jpg'],
        technologies: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite', 'AI Copilot', 'NSWS API'],
        techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite', 'AI Copilot', 'NSWS API'],
        metrics: ['7+ Govt Portals Tracked', 'Sub-100ms UI Renders', 'Zero-Trust Security'],
        githubUrl: 'https://github.com/ravirio06/NIECP-AI',
        liveUrl: 'https://github.com/ravirio06/NIECP-AI',
        demoUrl: 'https://github.com/ravirio06/NIECP-AI',
        startDate: '2024',
        endDate: 'Present',
        featured: true,
        published: true,
        displayOrder: 1,
        order: 1,
        seoTitle: 'NIECP-AI — National Industrial Ease & Compliance Platform',
        seoDescription: 'AI-driven industrial compliance and statutory regulatory intelligence platform engineered by Ravinithishkumar S.'
      },
      {
        id: 'buildai',
        title: 'buildAI',
        slug: 'buildai',
        shortDescription: 'AI-assisted code builder and developer copilot designed to streamline software architecture workflows.',
        detailedDescription: 'buildAI is an intelligent developer acceleration suite leveraging advanced generative models and AST parsing to scaffold full-stack boilerplates, analyze potential security issues, and suggest architecture refactorings in real-time.',
        summary: 'AI-driven application builder simplifying rapid prototyping and architectural analysis.',
        category: 'AI & Web',
        image: '/assets/projects/neuralpulse.jpg',
        gallery: [
          '/assets/projects/neuralpulse.jpg',
          '/assets/projects/devcanvas.jpg'
        ],
        technologies: ['React', 'AI', 'JavaScript', 'Node.js', 'FastAPI'],
        techStack: ['React', 'AI', 'JavaScript', 'Node.js', 'FastAPI'],
        metrics: ['Sub-100ms Inference Streaming', '10+ Scaffolding Blueprints', 'Zero Lock-in'],
        githubUrl: 'https://github.com/ravirio06/buildAI',
        liveUrl: 'https://buildai.ravinithish.dev',
        demoUrl: 'https://buildai.ravinithish.dev',
        startDate: '2024',
        endDate: 'Present',
        featured: true,
        published: true,
        displayOrder: 1,
        order: 1,
        seoTitle: 'buildAI — Autonomous Application Scaffolding',
        seoDescription: 'Intelligent developer copilot and code generator built with React and AI models.',
      },
      {
        id: 'nexstore-cloud',
        title: 'NexStore Enterprise Cloud',
        slug: 'nexstore-cloud',
        shortDescription: 'High-throughput distributed e-commerce engine with real-time stock sync and zero inventory lock contention.',
        detailedDescription: 'Engineered for high-concurrency flash sales utilizing Redis Redlock for distributed transactional locking. Integrates Stripe webhooks and MongoDB compound indexing to process 5,000+ orders/min under 45ms latency.',
        summary: 'Resilient multi-vendor commerce platform engineered to process 5,000+ orders/min with Redis Redlock.',
        category: 'Full Stack',
        image: '/assets/projects/nexstore.jpg',
        gallery: ['/assets/projects/nexstore.jpg'],
        technologies: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker', 'Stripe API'],
        techStack: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker', 'Stripe API'],
        metrics: ['5,000+ ops/sec', '<45ms latency', 'Zero downtime'],
        githubUrl: 'https://github.com/ravirio06/nexstore-enterprise',
        liveUrl: 'https://nexstore-demo.ravinithish.dev',
        demoUrl: 'https://nexstore-demo.ravinithish.dev',
        startDate: '2023',
        endDate: '2024',
        featured: true,
        published: true,
        displayOrder: 2,
        order: 2,
      },
      {
        id: 'neuralpulse-ai',
        title: 'NeuralPulse AI Analytics Hub',
        slug: 'neuralpulse-ai',
        shortDescription: 'Predictive machine learning telemetry dashboard streaming 100k events/sec with 60 FPS HTML5 canvas charts.',
        detailedDescription: 'Visualizes real-time machine learning model training loss, GPU throughput, and predictive anomalies with zero frame drops using custom WebSockets multiplexing and requestAnimationFrame canvas rendering.',
        summary: 'Predictive intelligence dashboard visualizing real-time metrics with zero frame drops.',
        category: 'AI & Data Telemetry',
        image: '/assets/projects/neuralpulse.jpg',
        gallery: ['/assets/projects/neuralpulse.jpg'],
        technologies: ['React', 'FastAPI', 'Python', 'WebSockets', 'Canvas API', 'PostgreSQL'],
        techStack: ['React', 'FastAPI', 'Python', 'WebSockets', 'Canvas API', 'PostgreSQL'],
        metrics: ['60 FPS canvas streaming', '100k events/sec', '99.98% anomaly precision'],
        githubUrl: 'https://github.com/ravirio06/neuralpulse-ai',
        liveUrl: 'https://neuralpulse.ravinithish.dev',
        demoUrl: 'https://neuralpulse.ravinithish.dev',
        startDate: '2023',
        endDate: '2024',
        featured: true,
        published: true,
        displayOrder: 3,
        order: 3,
      },
      {
        id: 'cryptasync-protocol',
        title: 'CryptaSync Multi-Chain Bridge',
        slug: 'cryptasync-protocol',
        shortDescription: 'Decentralized liquidity and EVM gas spike telemetry explorer monitoring 12 blockchains with sub-second alert lag.',
        detailedDescription: 'High-throughput block parser processing 10,000+ EVM blocks per hour with deduplicated state caching in Redis and real-time gas slippage simulation.',
        summary: 'Multi-chain liquidity explorer monitoring cross-chain EVM transactions and gas spikes.',
        category: 'Web3 & Financial Telemetry',
        image: '/assets/projects/cryptasync.jpg',
        gallery: ['/assets/projects/cryptasync.jpg'],
        technologies: ['TypeScript', 'Node.js', 'Ethers.js', 'Redis', 'PostgreSQL'],
        techStack: ['TypeScript', 'Node.js', 'Ethers.js', 'Redis', 'PostgreSQL'],
        metrics: ['12 Blockchains', '<1s Alert Lag', '$14M+ Tracked'],
        githubUrl: 'https://github.com/ravirio06/cryptasync-protocol',
        liveUrl: 'https://cryptasync.ravinithish.dev',
        demoUrl: 'https://cryptasync.ravinithish.dev',
        startDate: '2023',
        endDate: '2023',
        featured: false,
        published: true,
        displayOrder: 4,
        order: 4,
      },
      {
        id: 'devcanvas-workspace',
        title: 'DevCanvas Live Collaboration',
        slug: 'devcanvas-workspace',
        shortDescription: 'Real-time multi-user interactive canvas for designing system topologies, sketching algorithms, and pair-programming.',
        detailedDescription: 'Built with CRDT (Conflict-free Replicated Data Types) to eradicate concurrent editing conflicts. Employs WebRTC data channels for sub-20ms peer cursor and vector stroke broadcasts.',
        summary: 'Interactive real-time whiteboard allowing engineering teams to design system topologies concurrently.',
        category: 'Frontend & Realtime Systems',
        image: '/assets/projects/devcanvas.jpg',
        gallery: ['/assets/projects/devcanvas.jpg'],
        technologies: ['HTML5 Canvas', 'Vanilla JS', 'WebRTC', 'Socket.io', 'Node.js'],
        techStack: ['HTML5 Canvas', 'Vanilla JS', 'WebRTC', 'Socket.io', 'Node.js'],
        metrics: ['Sub-20ms P2P Lag', 'Infinite 4K Canvas', 'CRDT Resolution'],
        githubUrl: 'https://github.com/ravirio06/devcanvas-workspace',
        liveUrl: 'https://devcanvas.ravinithish.dev',
        demoUrl: 'https://devcanvas.ravinithish.dev',
        startDate: '2022',
        endDate: '2023',
        featured: false,
        published: true,
        displayOrder: 5,
        order: 5,
      },
      {
        id: 'cybersentinel-guard',
        title: 'CyberSentinel Cloud Inspector',
        slug: 'cybersentinel-guard',
        shortDescription: 'Security orchestration CLI and web dashboard auditing AWS and Docker configurations against CIS benchmarks.',
        detailedDescription: 'Parses Dockerfiles and AWS IAM policies for root escalation vulnerabilities and over-permissive trust relationships, automatically exporting audit reports.',
        summary: 'Security scanner assessing cloud configurations and Docker container setups.',
        category: 'DevOps & Security',
        image: '/assets/projects/cybersentinel.jpg',
        gallery: ['/assets/projects/cybersentinel.jpg'],
        technologies: ['Node.js', 'Docker API', 'AWS SDK', 'Express', 'SQLite'],
        techStack: ['Node.js', 'Docker API', 'AWS SDK', 'Express', 'SQLite'],
        metrics: ['150+ Compliance Rules', 'Zero False Positives', 'PDF Audits'],
        githubUrl: 'https://github.com/ravirio06/cybersentinel-guard',
        liveUrl: 'https://cybersentinel.ravinithish.dev',
        demoUrl: 'https://cybersentinel.ravinithish.dev',
        startDate: '2022',
        endDate: '2023',
        featured: false,
        published: true,
        displayOrder: 6,
        order: 6,
      }
    ],
    experience: [
      {
        id: 'exp-1',
        jobTitle: 'Software Engineering Intern',
        company: 'Apex Technologies',
        location: 'Bengaluru, India (Hybrid)',
        startDate: 'Jan 2024',
        endDate: 'Present',
        currentlyWorking: true,
        description: 'Contributing to high-throughput microservices pipelines, developing reusable UI components, and optimizing database query latencies across customer management platforms.',
        technologies: ['Node.js', 'React', 'MongoDB', 'Docker', 'REST APIs'],
        companyLogo: '',
        isPublished: true,
        displayOrder: 1,
      }
    ],
    achievements: [
      {
        id: 'ach-1',
        title: 'Finalist — National Smart India Hackathon',
        organization: 'Ministry of Education & AICTE',
        date: '2023',
        description: 'Engineered an automated emergency vehicle routing system using real-time GPS telemetry and adaptive traffic signal switching.',
        certificateUrl: '',
        url: 'https://sih.gov.in',
        featured: true,
        displayOrder: 1,
      },
      {
        id: 'ach-2',
        title: '1st Place — College TechFest Algorithm Sprint',
        organization: 'Department of Computer Science',
        date: '2023',
        description: 'Solved complex dynamic programming and graph algorithm challenges with optimal time and space complexity.',
        certificateUrl: '',
        url: '',
        featured: false,
        displayOrder: 2,
      }
    ],
    certificates: [
      {
        id: 'cert-cisco',
        title: 'Generative AI & Cisco Architecture',
        issuer: 'CISCO & Tech Forum',
        issueDate: '2025',
        credentialId: 'CISCO-GENAI-2025',
        credentialUrl: '',
        certificateUrl: '',
        description: 'Beyond the textbook: Concept to creation — Generative AI and Cisco enterprise networking certification.',
        displayOrder: 1,
      },
      {
        id: 'cert-bsnl',
        title: 'BSNL Industrial Telecommunications Certification',
        issuer: 'Bharat Sanchar Nigam Limited (BSNL)',
        issueDate: '2025',
        credentialId: 'BSNL-TELECOM-2025',
        credentialUrl: '',
        certificateUrl: '',
        description: 'In-plant industrial telecom training spanning digital switching networks, optical fiber communications, and broadband transmission.',
        displayOrder: 2,
      },
      {
        id: 'cert-gcp',
        title: 'Google Cloud Computing Certificate',
        issuer: 'Google Cloud',
        issueDate: '2026',
        credentialId: '9745349',
        credentialUrl: '',
        certificateUrl: '',
        description: 'Enterprise cloud computing fundamentals, compute virtual machines, container orchestration, and cloud service architectures.',
        displayOrder: 3,
      }
    ],
    resumes: [
      {
        id: 'res-1',
        title: 'Ravinithishkumar_S_Software_Engineer_CV.pdf',
        filename: 'Ravinithishkumar_S_Software_Engineer_CV.pdf',
        fileUrl: '/assets/resume.pdf',
        fileSizeBytes: 245000,
        isCurrent: true,
      }
    ],
    socialLinks: [
      {
        id: 'soc-1',
        platform: 'GitHub',
        url: 'https://github.com/ravirio06',
        icon: 'bxl-github',
        displayOrder: 1,
        isVisible: true,
      },
      {
        id: 'soc-2',
        platform: 'LinkedIn',
        url: 'https://www.linkedin.com/in/ravi-nithishkumar-s-81a246332/',
        icon: 'bxl-linkedin',
        displayOrder: 2,
        isVisible: true,
      },
      {
        id: 'soc-3',
        platform: 'X / Twitter',
        url: 'https://x.com/ravinithish',
        icon: 'bxl-twitter',
        displayOrder: 3,
        isVisible: true,
      },
      {
        id: 'soc-4',
        platform: 'Email',
        url: 'mailto:ravinithishkumar.dev@gmail.com',
        icon: 'bx-envelope',
        displayOrder: 4,
        isVisible: true,
      }
    ],
    contactMessages: [
      {
        id: 'msg-seed-1',
        name: 'Sarah Connor',
        email: 'sarah.connor@cyberdyne.org',
        message: 'High-priority inquiry regarding cloud infrastructure scalability and microservices optimization for our upcoming enterprise rollout.',
        status: 'new',
        ipAddress: '127.0.0.1',
        userAgent: 'Demo Client',
        createdAt: new Date().toISOString(),
      }
    ],
    siteSettings: {
      siteName: 'Ravinithishkumar.dev',
      logo: '<R/>',
      favicon: '/assets/avatar.jpg',
      primaryColor: '#6366f1',
      secondaryColor: '#06b6d4',
      theme: 'dark',
      contactEmail: 'ravinithishkumar.dev@gmail.com',
      contactPhone: '+91 98765 43210',
      location: 'Chennai, Tamil Nadu, India',
      footerText: 'Engineering scalable distributed architectures, robust backend microservices, and interactive modern web applications.',
      copyrightText: '© 2024-2026 Ravinithishkumar S. All rights reserved.',
      sectionsOrder: [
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
      enabledSections: {
        hero: true,
        about: true,
        skills: true,
        projects: true,
        experience: true,
        education: true,
        achievements: true,
        certificates: true,
        contact: true,
        particles: true,
        terminal: true,
        audio: true,
      },
      emailTemplates: {
        adminNotificationSubject: '⚡ New Portfolio Inquiry Received',
        visitorConfirmationSubject: 'Thank you for reaching out — Ravinithishkumar S',
        visitorConfirmationBody: 'Hi {name},\n\nThank you for reaching out! I have received your message regarding "{messageSnippet}" and will get back to you shortly.\n\nBest regards,\nRavinithishkumar S',
      },
    },
    media: [
      {
        id: 'med-1',
        filename: 'avatar.jpg',
        originalName: 'avatar.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 676579,
        url: '/assets/avatar.jpg',
        uploadedAt: new Date().toISOString(),
      },
      {
        id: 'med-2',
        filename: 'nexstore.jpg',
        originalName: 'nexstore.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 567457,
        url: '/assets/projects/nexstore.jpg',
        uploadedAt: new Date().toISOString(),
      },
      {
        id: 'med-3',
        filename: 'neuralpulse.jpg',
        originalName: 'neuralpulse.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 748317,
        url: '/assets/projects/neuralpulse.jpg',
        uploadedAt: new Date().toISOString(),
      },
      {
        id: 'med-4',
        filename: 'cryptasync.jpg',
        originalName: 'cryptasync.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 656604,
        url: '/assets/projects/cryptasync.jpg',
        uploadedAt: new Date().toISOString(),
      },
      {
        id: 'med-5',
        filename: 'devcanvas.jpg',
        originalName: 'devcanvas.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 659147,
        url: '/assets/projects/devcanvas.jpg',
        uploadedAt: new Date().toISOString(),
      },
      {
        id: 'med-6',
        filename: 'cybersentinel.jpg',
        originalName: 'cybersentinel.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 688529,
        url: '/assets/projects/cybersentinel.jpg',
        uploadedAt: new Date().toISOString(),
      },
      {
        id: 'med-7',
        filename: 'hyperstream.jpg',
        originalName: 'hyperstream.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 791552,
        url: '/assets/projects/hyperstream.jpg',
        uploadedAt: new Date().toISOString(),
      }
    ],
    activityLogs: [
      {
        id: 'log-1',
        admin: 'admin',
        action: 'SYSTEM_BOOT',
        details: 'Portfolio CMS Engine Initialized Successfully',
        ipAddress: '127.0.0.1',
        timestamp: new Date().toISOString(),
      }
    ],
    seoSettings: {
      siteTitle: 'Ravinithishkumar S — Software Engineer & ECE Technologist',
      metaDescription: 'Production-ready full-stack portfolio for Ravinithishkumar S. Explore featured projects, engineering skills, and system architectures.',
      keywords: 'Ravinithishkumar S, Software Engineer, Electronics and Communication Engineering, Full Stack Developer, Node.js, React, AI',
      author: 'Ravinithishkumar S',
      ogTitle: 'Ravinithishkumar S — Portfolio & Engineering Console',
      ogDescription: 'Building intelligent solutions with code, creativity, and technology.',
      ogImage: '/assets/avatar.jpg',
      twitterCardImage: '/assets/avatar.jpg',
      favicon: '/assets/avatar.jpg',
    }
  };
};

// Load or initialize store
let store = null;

const loadStore = () => {
  if (store) return store;
  try {
    if (fs.existsSync(storeFilePath)) {
      const raw = fs.readFileSync(storeFilePath, 'utf8');
      store = JSON.parse(raw);
    } else {
      store = createInitialSeed();
      saveStore();
    }
  } catch (err) {
    console.error('Error loading cms_store.json, creating initial seed:', err.message);
    store = createInitialSeed();
  }
  return store;
};

const saveStore = () => {
  try {
    if (!store) return;
    fs.writeFileSync(storeFilePath, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving to cms_store.json:', err.message);
  }
};

export const memoryStore = {
  // Direct access to state
  getStore: () => loadStore(),
  save: () => saveStore(),

  // Generic collection operations
  getCollection: (name) => {
    const col = typeof name === 'string' ? name : 'messages';
    const s = loadStore();
    return s[col] || [];
  },

  getItem: (key) => {
    if (typeof key !== 'string') return null;
    const s = loadStore();
    return s[key] || null;
  },

  setItem: (key, data) => {
    if (typeof key !== 'string') return null;
    const s = loadStore();
    s[key] = { ...(s[key] || {}), ...data, updatedAt: new Date().toISOString() };
    saveStore();
    return s[key];
  },

  // Collection CRUD (supports both ('collection', data) and legacy ('messages', data) fallback)
  find: (collection, query = {}) => {
    let col = collection;
    let q = query;
    if (typeof col === 'object' || col === undefined) {
      q = col || {};
      col = 'messages';
    }
    const s = loadStore();
    let list = Array.isArray(s[col]) ? [...s[col]] : [];

    if (q.published !== undefined) {
      list = list.filter(item => item.published === q.published || item.isPublished === q.published);
    }
    if (q.category) {
      list = list.filter(item => item.category?.toLowerCase() === q.category.toLowerCase());
    }
    if (q.featured !== undefined) {
      list = list.filter(item => item.featured === q.featured);
    }
    if (q.status && q.status !== 'all') {
      list = list.filter(item => item.status === q.status);
    }

    return list;
  },

  findById: (collection, id) => {
    let col = collection;
    let targetId = id;
    if (targetId === undefined) {
      targetId = col;
      col = 'messages';
    }
    const s = loadStore();
    const list = s[col] || [];
    return list.find(item => item.id === targetId || item._id === targetId || item.slug === targetId) || null;
  },

  create: (collection, data) => {
    let col = typeof collection === 'string' ? collection : 'messages';
    let itemData = (typeof collection === 'object' && data === undefined) ? collection : (data || {});
    const s = loadStore();
    if (!Array.isArray(s[col])) {
      s[col] = [];
    }

    const id = itemData.id || itemData.slug || crypto.randomUUID();
    const now = new Date().toISOString();
    const record = {
      _id: id,
      id,
      ...itemData,
      createdAt: now,
      updatedAt: now,
    };

    s[col].unshift(record);
    saveStore();
    return record;
  },

  findByIdAndUpdate: (collection, id, updates) => {
    let col = typeof collection === 'string' ? collection : 'messages';
    let targetId = id;
    let itemUpdates = updates;
    if (itemUpdates === undefined && typeof targetId === 'object') {
      itemUpdates = targetId;
      targetId = collection;
      col = 'messages';
    }
    const s = loadStore();
    const list = s[col] || [];
    const index = list.findIndex(item => item.id === targetId || item._id === targetId || item.slug === targetId);
    if (index === -1) return null;

    list[index] = {
      ...list[index],
      ...itemUpdates,
      updatedAt: new Date().toISOString(),
    };
    saveStore();
    return list[index];
  },

  findByIdAndDelete: (collection, id) => {
    let col = typeof collection === 'string' ? collection : 'messages';
    let targetId = id !== undefined ? id : collection;
    const s = loadStore();
    const list = s[col] || [];
    const index = list.findIndex(item => item.id === targetId || item._id === targetId || item.slug === targetId);
    if (index === -1) return null;

    const [deleted] = list.splice(index, 1);
    saveStore();
    return deleted;
  },

  // Specialized operations
  reorder: (collection, ids) => {
    const s = loadStore();
    const list = s[collection] || [];
    const idMap = new Map(list.map(item => [item.id || item._id, item]));

    const reordered = [];
    ids.forEach((id, idx) => {
      const item = idMap.get(id);
      if (item) {
        item.displayOrder = idx + 1;
        item.order = idx + 1;
        reordered.push(item);
        idMap.delete(id);
      }
    });

    // Append remaining
    for (const remaining of idMap.values()) {
      reordered.push(remaining);
    }

    s[collection] = reordered;
    saveStore();
    return reordered;
  },

  logActivity: (admin, action, details, ipAddress = '127.0.0.1') => {
    const s = loadStore();
    if (!Array.isArray(s.activityLogs)) {
      s.activityLogs = [];
    }

    const logEntry = {
      id: crypto.randomUUID(),
      admin: admin || 'admin',
      action,
      details,
      ipAddress,
      timestamp: new Date().toISOString(),
    };

    s.activityLogs.unshift(logEntry);
    if (s.activityLogs.length > 200) {
      s.activityLogs = s.activityLogs.slice(0, 200);
    }
    saveStore();
    return logEntry;
  }
};
