export interface ProjectData {
  id: string;
  title: string;
  subtitle: string;
  category: 'AI/ML' | 'Web' | 'Systems';
  description: string;
  problem: string;
  solution: string;
  features: string[];
  tags: string[];
  demoUrl: string;
  gitUrl: string;
  image: string;
  architectureSteps?: { title: string; desc: string; icon: string }[];
  isFlagship?: boolean;
  deployPlatform?: string;
  status?: string;
  year?: string;
}

export interface SkillItem {
  name: string;
  category: 'AI / ML' | 'Programming' | 'Web Dev' | 'Core & DSA';
  level: number;
  description: string;
  projectsUsedIn: string[];
  color: string;
  iconName?: string;
}

export interface CertificationData {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: 'AI/ML' | 'Development' | 'Academic';
  description: string;
  skills: string[];
  credentialUrl?: string;
  verified: boolean;
}

export interface ExperienceData {
  period: string;
  role: string;
  organization: string;
  description: string;
  highlights: string[];
  icon: string;
}

export const PORTFOLIO_DATA = {
  personal: {
    name: 'Kushal Kabiraj',
    shortName: 'Kushal',
    title: 'AI/ML Developer & Full-Stack Engineer',
    education: 'B.Tech CSE (AI & ML) | 3rd Year (2026)',
    institution: 'Asansol Engineering College',
    admissionYear: 2024,
    currentYear: '3rd Year (2026)',
    location: 'Andal, Dakshin Khanda 713321',
    email: 'suklakabiraj2@gmail.com',
    phone: '+91 8116293565',
    github: 'https://github.com/Kabiraj666',
    linkedin: 'https://www.linkedin.com/in/kushal-kabiraj-36642532a/',
    bio: 'Highly motivated B.Tech Computer Science student specializing in Artificial Intelligence & Machine Learning at Asansol Engineering College. Passionate about building intelligent applications, algorithm optimization, and scalable web platforms with clean software engineering practices.',
    metrics: [
      { label: 'Major Projects', value: '04+' },
      { label: 'Technologies', value: '10+' },
      { label: 'Academic Standing', value: '3rd Yr AIML' },
      { label: 'Dev / Hackathons', value: '05+' },
    ],
  },

  projects: [
    {
      id: 'neuroguess',
      title: 'Number Guessing Game (NeuroGuess AI)',
      subtitle: 'AI Cognitive Prediction & Adaptive Learning Core',
      category: 'AI/ML',
      deployPlatform: 'Render Cloud',
      status: 'ACTIVE',
      year: '2026',
      description: 'Interactive AI prediction system demonstrating heuristic search intervals, Bayesian probability estimation, and adaptive learning loops.',
      problem: 'Static guessing games lack intelligent progression and fail to demonstrate machine learning fundamentals interactively.',
      solution: 'Engineered an adaptive core that calculates search interval entropy, tracks human decision telemetry, and converges rapidly using binary search heuristic bounds.',
      features: [
        'Adaptive Probability & Binary Search Interval Engine',
        'Interactive Cognitive Prediction Telemetry Dashboard',
        '3 Difficulty Modes (Novice, Adaptive, Neural Matrix)',
        'Real-time Leaderboard & Move Analytics',
      ],
      tags: ['C++', 'AI/ML', 'Logic', 'Web App'],
      demoUrl: 'https://neuroguess-ai-frontend.onrender.com',
      gitUrl: 'https://github.com/Kabiraj666/NeuroGuess-AI',
      image: '/neuroguess-preview.png',
    },
    {
      id: 'chess',
      title: 'Online Chess Game',
      subtitle: 'Real-time Web Chess with Move Logic & State Management',
      category: 'Web',
      deployPlatform: 'Vercel Edge',
      status: 'ACTIVE',
      year: '2025',
      description: 'Full-featured interactive browser chess application with complete move validation rules, turn timers, move history logging, and responsive UI.',
      problem: 'Building robust chess engines in pure web technologies requires precise state management, move generation logic, and zero-latency UI reactivity.',
      solution: 'Implemented modular JavaScript piece validation algorithms handling castling, en passant, pawn promotion, and check/checkmate detection with clean DOM synchronization.',
      features: [
        'Complete FIDE Rules Move Generator',
        'Turn Timers & Move History Inspector',
        'Board Flip & Sound Feedback Toggle',
        'Deployed Live on Vercel Edge CDN',
      ],
      tags: ['JavaScript', 'HTML', 'CSS', 'Vercel'],
      demoUrl: 'https://v0-chess-game-three.vercel.app',
      gitUrl: 'https://github.com/Kabiraj666',
      image: '/chess-preview.png',
    },
    {
      id: 'student-result',
      title: 'Student Result System',
      subtitle: 'Academic Management Portal & Java CLI Simulator',
      category: 'Systems',
      deployPlatform: 'Render Cloud',
      status: 'ACTIVE',
      year: '2025',
      description: 'Comprehensive academic portal for recording student profiles, computing SGPA/CGPA analytics, and managing grade distribution records using Java OOP.',
      problem: 'Manual academic score keeping is prone to computational errors, data loss, and inefficient query lookups.',
      solution: 'Created an Object-Oriented Java data management architecture supporting full CRUD operations, file I/O persistence, and automated SGPA aggregation.',
      features: [
        'Full CRUD Operations for Student Profiles',
        'Automated SGPA & Class Average Analytics',
        'File I/O Data Persistence System',
        'Class Topper & Grade Distribution Visualizer',
      ],
      tags: ['Java', 'OOP', 'Data Structures', 'Web Portal'],
      demoUrl: 'https://student-result-system-95so.onrender.com',
      gitUrl: 'https://github.com/Kabiraj666',
      image: '/student-result-preview.png',
    },
    {
      id: 'calculator',
      title: 'Web Calculator (KTC Nexus)',
      subtitle: 'Multi-Mode Scientific & Programmer Calculator',
      category: 'Web',
      deployPlatform: 'Render Cloud',
      status: 'ACTIVE',
      year: '2025',
      description: 'Sleek cyber-themed calculator application supporting Scientific, Programmer, Matrix, and Statistical calculation modes with keyboard shortcuts.',
      problem: 'Standard web calculators are limited to basic arithmetic and lack specialized scientific or matrix computation tools.',
      solution: 'Built a multi-tab calculation suite with scientific functions (trig, log, powers), memory registers, and mathematical expression history.',
      features: [
        'Scientific, Programmer & Matrix Calculation Modes',
        'Memory Storage Registers (M+, M-, MR, MC)',
        'Expression History & Calculation Statistics',
        'Full Keyboard Input Listener Support',
      ],
      tags: ['HTML', 'CSS', 'JavaScript', 'UI/UX'],
      demoUrl: 'https://ktc-nexus-calculator.onrender.com',
      gitUrl: 'https://github.com/Kabiraj666/Ktc-Nexus-Calculator',
      image: '/calculator-preview.png',
    },
  ] as ProjectData[],

  skills: [
    { name: 'Java', category: 'Programming', level: 85, description: 'Core Java, OOP principles, collection framework, file handling, and backend logic building.', projectsUsedIn: ['Student Result System'], color: '#f89820' },
    { name: 'Python', category: 'AI / ML', level: 77, description: 'Machine Learning scripts, OpenCV image processing, NumPy/Pandas data manipulation.', projectsUsedIn: ['VitalSense AI', 'NeuroGuess AI'], color: '#4B8BBE' },
    { name: 'C Language', category: 'Programming', level: 85, description: 'Pointers, memory allocation, procedural structures, and low-level algorithm optimization.', projectsUsedIn: ['Algorithm Practice'], color: '#00AEEF' },
    { name: 'C++', category: 'Programming', level: 76, description: 'STL containers, speed-critical problem solving, and object-oriented architecture.', projectsUsedIn: ['Number Guessing Game (NeuroGuess AI)'], color: '#659BD3' },
    { name: 'C#', category: 'Programming', level: 76, description: 'Object-oriented application building, .NET basics, and structured software logic.', projectsUsedIn: ['Desktop Utility Labs'], color: '#9B4F96' },
    { name: 'HTML & CSS', category: 'Web Dev', level: 95, description: 'Modern responsive layouts, Flexbox/Grid systems, CSS custom properties, glassmorphism.', projectsUsedIn: ['Web Calculator', 'Online Chess Game', 'Portfolio'], color: '#E34F26' },
    { name: 'JavaScript', category: 'Web Dev', level: 72, description: 'ES6+ syntax, async/await DOM manipulation, event loops, and interactive web logic.', projectsUsedIn: ['Online Chess Game', 'Web Calculator', 'Portfolio'], color: '#F7DF1E' },
    { name: 'Full-Stack Dev', category: 'Web Dev', level: 80, description: 'Connecting reactive frontend interfaces to REST APIs and deployed cloud services.', projectsUsedIn: ['Student Result System', 'VitalSense AI'], color: '#8B5CF6' },
    { name: 'OOP / DSA', category: 'Core & DSA', level: 82, description: 'Data structures (arrays, trees, stacks, queues), sorting/searching, encapsulation, inheritance.', projectsUsedIn: ['Student Result System', 'NeuroGuess AI', 'Online Chess Game'], color: '#A78BFA' },
    { name: 'Problem Solving', category: 'Core & DSA', level: 85, description: 'Daily problem solving on LeetCode & competitive programming platforms focusing on time/space complexity.', projectsUsedIn: ['All Projects'], color: '#FF004C' },
  ] as SkillItem[],

  certifications: [
    {
      id: 'cert-1',
      title: 'Artificial Intelligence & Machine Learning Specialization',
      issuer: 'Asansol Engineering College / Academic Curriculum',
      date: '2024 - 2026',
      category: 'AI/ML',
      description: 'Comprehensive study of Machine Learning fundamentals, Supervised/Unsupervised algorithms, Neural Networks, and Computer Vision.',
      skills: ['Python', 'Machine Learning', 'Computer Vision', 'Pattern Recognition'],
      verified: true,
    },
    {
      id: 'cert-2',
      title: 'Object-Oriented Programming & Data Structures in Java',
      issuer: 'AEC Computer Science Department',
      date: '2025',
      category: 'Development',
      description: 'Advanced certification covering Java collection frameworks, memory management, exception handling, and Object-Oriented design patterns.',
      skills: ['Java', 'OOP', 'Data Structures', 'File I/O'],
      verified: true,
    },
    {
      id: 'cert-3',
      title: 'Web Engineering & Frontend System Design',
      issuer: 'Self-Directed & Project Mastery',
      date: '2025',
      category: 'Development',
      description: 'Mastery of modern JavaScript ES6+, responsive DOM architecture, CSS animations, and cloud deployment pipelines on Render & Vercel.',
      skills: ['JavaScript', 'HTML5', 'CSS3', 'Web Deployment'],
      verified: true,
    },
    {
      id: 'cert-4',
      title: 'Competitive Programming & Algorithm Design',
      issuer: 'LeetCode / Coding Platforms',
      date: '2024 - Present',
      category: 'Academic',
      description: 'Demonstrated mastery in solving algorithmic challenges involving dynamic programming, graph traversal, and array manipulation.',
      skills: ['C++', 'Java', 'DSA', 'Algorithm Design'],
      verified: true,
    },
  ] as CertificationData[],

  experiences: [
    {
      period: '2026 (Present)',
      role: '3rd Year B.Tech CSE (AI & ML)',
      organization: 'Asansol Engineering College',
      description: 'Deepening research in Computer Vision, rPPG signal analysis, and building production-grade web applications.',
      highlights: [
        'Developed VitalSense AI contactless monitoring system',
        'Solving daily LeetCode algorithms with focus on optimal time complexity',
        'Deploying full-stack web applications on Render & Vercel',
      ],
      icon: 'GraduationCap',
    },
    {
      period: '2024 - 2025',
      role: 'Foundational CS & Core Programming',
      organization: 'Asansol Engineering College',
      description: 'Mastered core programming in C, C++, Java, Python, and full-stack web basics.',
      highlights: [
        'Built Student Result System in Java OOP',
        'Developed Online Chess Game engine in JavaScript',
        'Achieved strong academic performance in CSE coursework',
      ],
      icon: 'Code',
    },
    {
      period: '2024',
      role: 'Joined B.Tech Computer Science (AIML)',
      organization: 'Asansol Engineering College',
      description: 'Commenced undergraduate degree in Computer Science & Engineering with AI/ML specialization.',
      highlights: [
        'Enrolled in 4-year CSE (AIML) degree program',
        'Established GitHub repository workspace and open-source habit',
      ],
      icon: 'Award',
    },
  ] as ExperienceData[],

  aiPrompts: [
    'Who is Kushal?',
    'What projects has Kushal built?',
    'Tell me about NeuroGuess AI.',
    'What are his core technical skills?',
    'Show me his certifications.',
    'How can I contact Kushal?',
    'Why should I hire Kushal?',
    'What is Kushal\'s education background?',
  ],
};
