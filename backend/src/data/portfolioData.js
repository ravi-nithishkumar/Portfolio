export const portfolioData = {
  profile: {
    name: "Ravinithishkumar S",
    title: "Full-Stack Engineer & Creative Architect",
    tagline: "Engineering scalable distributed systems, high-performance backends, and immersive interactive digital experiences.",
    location: "Chennai, Tamil Nadu, India",
    email: "ravinithishkumar.dev@gmail.com",
    github: "https://github.com/ravirio06",
    linkedin: "https://www.linkedin.com/in/ravi-nithishkumar-s-81a246332/",
    twitter: "https://x.com/ravinithish",
    bio: "Passionate software engineer with 4+ years of hands-on experience architecting robust web applications, microservices, and reactive frontend experiences. Obsessed with clean code, ultra-low latency, modern design systems, and delightful developer experiences.",
    stats: {
      yearsExperience: "4+",
      completedProjects: "28+",
      codeCommits: "1,450+",
      uptimeReliability: "99.99%",
      clientSatisfaction: "100%"
    },
    availability: "Available for High-Impact Roles & Consulting"
  },
  skills: [
    {
      category: "Frontend Engineering",
      icon: "code",
      technologies: [
        { name: "JavaScript (ESNext)", level: 96, experience: "4 yrs", icon: "devicon-javascript-plain" },
        { name: "TypeScript", level: 92, experience: "3 yrs", icon: "devicon-typescript-plain" },
        { name: "React.js / Next.js", level: 94, experience: "3.5 yrs", icon: "devicon-react-original" },
        { name: "HTML5 & Semantic SEO", level: 98, experience: "4 yrs", icon: "devicon-html5-plain" },
        { name: "Modern CSS3 / SCSS / PostCSS", level: 95, experience: "4 yrs", icon: "devicon-css3-plain" },
        { name: "State Management (Redux/Zustand)", level: 90, experience: "3 yrs", icon: "devicon-redux-original" },
        { name: "WebSockets & WebRTC", level: 86, experience: "2 yrs", icon: "devicon-socketio-original" },
        { name: "Three.js / WebGL", level: 78, experience: "1.5 yrs", icon: "devicon-threejs-original" }
      ]
    },
    {
      category: "Backend & Systems",
      icon: "server",
      technologies: [
        { name: "Node.js & Express", level: 95, experience: "4 yrs", icon: "devicon-nodejs-plain" },
        { name: "RESTful API Architecture", level: 96, experience: "4 yrs", icon: "devicon-express-original" },
        { name: "GraphQL APIs", level: 85, experience: "2 yrs", icon: "devicon-graphql-plain" },
        { name: "Python / FastAPI", level: 84, experience: "2 yrs", icon: "devicon-python-plain" },
        { name: "Microservices & Message Queues", level: 82, experience: "2 yrs", icon: "devicon-apachekafka-original" },
        { name: "Authentication (OAuth2/JWT/RBAC)", level: 94, experience: "3.5 yrs", icon: "devicon-oauth-plain" }
      ]
    },
    {
      category: "Databases & Storage",
      icon: "database",
      technologies: [
        { name: "MongoDB & Mongoose", level: 93, experience: "3.5 yrs", icon: "devicon-mongodb-plain" },
        { name: "PostgreSQL & Prisma", level: 88, experience: "3 yrs", icon: "devicon-postgresql-plain" },
        { name: "Redis Caching & PubSub", level: 89, experience: "2.5 yrs", icon: "devicon-redis-plain" },
        { name: "Vector DBs (Pinecone/Milvus)", level: 80, experience: "1.5 yrs", icon: "devicon-devicon-plain" }
      ]
    },
    {
      category: "DevOps & Cloud",
      icon: "cloud",
      technologies: [
        { name: "Docker & Containerization", level: 90, experience: "3 yrs", icon: "devicon-docker-plain" },
        { name: "AWS (S3, EC2, Lambda, CloudFront)", level: 86, experience: "2.5 yrs", icon: "devicon-amazonwebservices-original" },
        { name: "CI/CD (GitHub Actions)", level: 91, experience: "3 yrs", icon: "devicon-githubactions-plain" },
        { name: "Linux Administration & Nginx", level: 88, experience: "3 yrs", icon: "devicon-linux-plain" },
        { name: "Kubernetes Orchestration", level: 75, experience: "1.5 yrs", icon: "devicon-kubernetes-plain" }
      ]
    }
  ],
  projects: [
    {
      id: "smart-tourist-safety-system",
      title: "Smart Tourist Safety System",
      subtitle: "Full-Stack Travel Intelligence, Hazard Mapping & Emergency SOS Response",
      category: "AI & Full Stack",
      featured: true,
      image: "/assets/projects/tourist-safety.jpg",
      summary: "A real-time travel intelligence and emergency response platform featuring interactive risk maps, safe corridor navigation, emergency SOS routing, and an AI safety advisor.",
      metrics: ["Live Threat Telemetry", "Interactive Safe Corridors", "One-Touch SOS Dispatch", "AI Travel Copilot"],
      techStack: ["React 19", "TypeScript", "Tailwind CSS", "Vite", "Express API", "Leaflet Maps", "AI Advisor"],
      demoUrl: "https://github.com/ravirio06/SMART-TOURIST-SAFTY-SYSTEM",
      githubUrl: "https://github.com/ravirio06/SMART-TOURIST-SAFTY-SYSTEM",
      highlights: [
        "Interactive geospatial danger mapping with safe corridor paths, hazard alerts, and real-time safe zone routing",
        "Instant one-touch SOS emergency routing to local authorities, police dispatch, medical units, and embassies",
        "AI Travel Safety Advisor providing contextual advisories, weather risk analytics, and preparation checklists"
      ]
    },
    {
      id: "niecp-ai",
      title: "NIECP-AI",
      subtitle: "National Industrial Ease, Compliance & Regulatory Intelligence Platform",
      category: "AI & Full Stack",
      featured: true,
      image: "/assets/projects/niecp-ai.jpg",
      summary: "An enterprise regulatory intelligence platform accelerating statutory clearances and NSWS single-window workflows with an interactive AI Regulatory Copilot.",
      metrics: ["7+ Govt Portals Tracked", "Sub-100ms UI Renders", "Zero-Trust Security"],
      techStack: ["React 19", "TypeScript", "Tailwind CSS v4", "Vite", "AI Copilot", "NSWS API"],
      demoUrl: "https://github.com/ravirio06/NIECP-AI",
      githubUrl: "https://github.com/ravirio06/NIECP-AI",
      highlights: [
        "Interactive AI Regulatory Copilot guiding industrial applicants through statutory compliance mandates",
        "Dynamic multi-stage regulatory roadmap tracking clearances across 7+ state and central ministries",
        "NSWS & API Setu integration adapters with strict IDOR prevention and allowlisted secure redirects"
      ]
    },
    {
      id: "nexstore-cloud",
      title: "NexStore Enterprise Cloud",
      subtitle: "High-performance distributed e-commerce engine with real-time stock sync",
      category: "Full Stack",
      featured: true,
      image: "/assets/projects/nexstore.jpg",
      summary: "A resilient multi-vendor commerce platform engineered to process 5,000+ orders/min. Features distributed Redis locks, Stripe webhook queues, and dynamic product recommendations.",
      metrics: ["5000+ ops/sec", "<45ms latency", "Zero downtime"],
      techStack: ["Node.js", "Express", "MongoDB", "Redis", "Docker", "Stripe API"],
      demoUrl: "https://nexstore-demo.ravinithish.dev",
      githubUrl: "https://github.com/ravirio06/nexstore-enterprise",
      highlights: [
        "Distributed lock orchestration with Redis Redlock to eradicate race conditions during flash sales",
        "Sub-50ms product catalog search using MongoDB compound indexing and LRU caching",
        "Automated event-driven invoice generation using asynchronous worker threads"
      ]
    },
    {
      id: "neuralpulse-ai",
      title: "NeuralPulse AI Analytics Hub",
      subtitle: "Real-time telemetry and predictive intelligence dashboard",
      category: "AI & Full Stack",
      featured: true,
      image: "/assets/projects/neuralpulse.jpg",
      summary: "Next-gen telemetry visualization dashboard powered by predictive machine learning algorithms and high-frequency WebSocket streams.",
      metrics: ["60 FPS canvas charts", "100k events/sec", "99.98% anomaly detection"],
      techStack: ["React", "FastAPI", "Python", "WebSockets", "Canvas API", "PostgreSQL"],
      demoUrl: "https://neuralpulse.ravinithish.dev",
      githubUrl: "https://github.com/ravirio06/neuralpulse-ai",
      highlights: [
        "Custom Canvas-accelerated charting engine rendering 50,000 points at butter-smooth 60fps",
        "Bidirectional WebSocket multiplexing supporting automated reconnection and message backpressure",
        "Automated statistical anomaly detection with alert thresholds"
      ]
    },
    {
      id: "cryptasync-protocol",
      title: "CryptaSync Multi-Chain Bridge",
      subtitle: "Real-time asset telemetry & smart contract auditing interface",
      category: "Web3 & Cloud",
      featured: true,
      image: "/assets/projects/cryptasync.jpg",
      summary: "Decentralized liquidity telemetry explorer monitoring cross-chain EVM transactions, gas price spikes, and contract execution status.",
      metrics: ["12 Chains Monitored", "<1s alert lag", "$14M+ volume tracked"],
      techStack: ["TypeScript", "Node.js", "Ethers.js", "Redis", "PostgreSQL", "Tailored CSS"],
      demoUrl: "https://cryptasync.ravinithish.dev",
      githubUrl: "https://github.com/ravirio06/cryptasync-protocol",
      highlights: [
        "WebSocket listener parsing 10,000+ EVM blocks per hour with deduplicated state caching",
        "Visual transaction simulator calculating slippage and estimated gas units beforehand",
        "Real-time dark mode telemetry dashboard with customizable audio triggers"
      ]
    },
    {
      id: "devcanvas-workspace",
      title: "DevCanvas Live Collaboration",
      subtitle: "Multiplayer architectural whiteboard & synchronous code editor",
      category: "Frontend & Realtime",
      featured: false,
      image: "/assets/projects/devcanvas.jpg",
      summary: "Figma-meets-VSCode real-time interactive canvas allowing engineering teams to design system topologies, sketch algorithms, and pair program concurrently.",
      metrics: ["Sub-20ms P2P lag", "Infinite 4K canvas", "CRDT conflict resolution"],
      techStack: ["HTML5 Canvas", "Vanilla JavaScript", "WebRTC", "Socket.io", "Node.js"],
      demoUrl: "https://devcanvas.ravinithish.dev",
      githubUrl: "https://github.com/ravirio06/devcanvas-workspace",
      highlights: [
        "Implemented Conflict-free Replicated Data Types (CRDT) for flawless real-time multiplayer consistency",
        "Vector-based infinite canvas with hardware-accelerated pan, zoom, and SVG export",
        "Built-in code syntax highlighter and real-time execution playground"
      ]
    },
    {
      id: "cybersentinel-guard",
      title: "CyberSentinel Cloud Inspector",
      subtitle: "Automated vulnerability scanner & compliance auditor",
      category: "DevOps & Security",
      featured: false,
      image: "/assets/projects/cybersentinel.jpg",
      summary: "Security orchestration CLI and web dashboard assessing AWS & Docker container setups against CIS benchmarks and OWASP Top 10 vulnerabilities.",
      metrics: ["150+ checks", "Automated PDF reports", "Zero false positives"],
      techStack: ["Node.js", "Docker API", "AWS SDK", "Express", "SQLite"],
      demoUrl: "https://cybersentinel.ravinithish.dev",
      githubUrl: "https://github.com/ravirio06/cybersentinel-guard",
      highlights: [
        "Automated Dockerfile AST parser identifying insecure layers, root user runs, and unpinned tags",
        "AWS IAM least-privilege analysis identifying wildcard permissions and orphaned keys",
        "Instant one-click remediation script generator for DevOps pipelines"
      ]
    },
    {
      id: "hyperstream-cdn",
      title: "HyperStream Edge Image Pipeline",
      subtitle: "Smart on-the-fly image transcoding and global caching gateway",
      category: "Cloud & Performance",
      featured: false,
      image: "/assets/projects/hyperstream.jpg",
      summary: "Global asset delivery gateway converting legacy image formats to next-gen WebP/AVIF at the edge, reducing bandwidth footprints by up to 72%.",
      metrics: ["72% smaller payload", "18ms edge TTFB", "1.2M monthly requests"],
      techStack: ["Cloudflare Workers", "Node.js", "Sharp", "Redis", "TypeScript"],
      demoUrl: "https://hyperstream.ravinithish.dev",
      githubUrl: "https://github.com/ravirio06/hyperstream-cdn",
      highlights: [
        "Dynamic content negotiation parsing browser Accept headers for AVIF/WebP preference",
        "Intelligent blur-up LQIP (Low Quality Image Placeholder) generator for zero cumulative layout shift",
        "Automatic perceptual hashing to prevent redundant duplicate image uploads"
      ]
    }
  ],
  experiences: [
    {
      role: "Senior Full-Stack Engineer",
      company: "ApexCloud Innovations",
      period: "2023 - Present",
      location: "Bengaluru, India",
      description: "Spearheading the core platform team building cloud infrastructure orchestration tools and customer-facing management consoles.",
      achievements: [
        "Refactored legacy monolith into event-driven microservices, slashing API p99 latency from 450ms to 62ms",
        "Architected unified design system and reusable component library adopted across 6 cross-functional engineering squads",
        "Mentored 8 junior and mid-level developers in testing patterns, CI/CD automation, and clean architecture"
      ]
    },
    {
      role: "Full-Stack Software Developer",
      company: "Synthetix Labs",
      period: "2021 - 2023",
      location: "Bengaluru, India",
      description: "Engineered scalable web applications, REST/GraphQL APIs, and high-frequency real-time notification microservices.",
      achievements: [
        "Designed and shipped real-time collaboration suite with Socket.io handling 30k concurrent active connections",
        "Automated deployment pipelines with GitHub Actions and Docker, reducing release cycle from 3 days to 25 minutes",
        "Achieved 98% Lighthouse performance scores across all customer web portals"
      ]
    },
    {
      role: "Software Engineering Intern",
      company: "Veloce Technologies",
      period: "2020 - 2021",
      location: "Chennai, India",
      description: "Contributed to front-end feature implementations, bug squashing, responsive UI development, and unit test coverage.",
      achievements: [
        "Developed 20+ responsive accessible UI views adhering to WCAG 2.1 AA standards",
        "Created mock testing harness that accelerated end-to-end integration test execution by 40%"
      ]
    }
  ],
  education: [
    {
      degree: "Bachelor of Technology in Computer Science & Engineering",
      institution: "Anna University",
      period: "2017 - 2021",
      grade: "First Class with Distinction (8.8/10 CGPA)",
      highlights: [
        "Lead Organizer, National Level Technical Symposium",
        "Winner, Inter-College 36-Hour Hackathon 2020",
        "Published research paper on High-Performance Distributed Systems"
      ]
    }
  ]
};
