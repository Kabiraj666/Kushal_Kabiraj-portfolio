import { PORTFOLIO_DATA } from '../data/portfolioData';
import type { ProjectData, SkillItem } from '../data/portfolioData';

export type AIIntentCategory =
  | 'PROFILE'
  | 'PROJECTS'
  | 'COMPARE'
  | 'SKILLS'
  | 'ROLE MATCH'
  | 'EDUCATION'
  | 'CERTIFICATIONS'
  | 'TIMELINE'
  | 'RESUME'
  | 'CONTACT'
  | 'CS CONCEPT'
  | 'ACTION'
  | 'GUIDE';

export interface ChatContext {
  lastTopic?: AIIntentCategory | 'GENERAL';
  lastProjectId?: ProjectData['id'];
  lastSkillName?: string;
  discussedTopics?: string[];
  turnCount?: number;
  lastQuery?: string;
}

export interface AIAction {
  label: string;
  targetId?: string;
  actionType: 'scroll' | 'open_project' | 'open_resume' | 'open_url' | 'copy_text';
  url?: string;
  copyValue?: string;
  projectData?: ProjectData;
  icon?: 'external' | 'project' | 'resume' | 'contact' | 'code' | 'copy';
}

export interface AIResponse {
  text: string;
  category: AIIntentCategory;
  actions?: AIAction[];
  followUps?: string[];
  updatedContext: ChatContext;
}

// ── Fuzzy Matching & Normalization Helpers ───────────────────────────────────

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(input: string): string[] {
  return normalizeText(input)
    .split(' ')
    .filter((w) => w.length > 0);
}

// Optimal String Alignment (Damerau-Levenshtein) distance so adjacent key
// transpositions like "proejcts", "resuem", "pyhton", "javascirpt" count as 1.
function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (a === b) return 0;
  if (!m) return n;
  if (!n) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function hasFuzzyToken(tokens: string[], targets: string[], maxDist = 1): boolean {
  for (const t of tokens) {
    for (const target of targets) {
      if (t === target) return true;
      const allowed = target.length >= 7 ? Math.max(maxDist, 2) : maxDist;
      if (target.length >= 4 && Math.abs(t.length - target.length) <= allowed) {
        if (damerauLevenshtein(t, target) <= allowed) return true;
      }
    }
  }
  return false;
}

function getProjectById(id: string): ProjectData | undefined {
  return PORTFOLIO_DATA.projects.find((p) => p.id === id);
}

function matchProjectsInQuery(q: string, tokens: string[]): ProjectData[] {
  const matched: ProjectData[] = [];
  const rules: { id: string; phrases: string[]; fuzzy: string[] }[] = [
    {
      id: 'chess',
      phrases: ['chess', 'fide', 'checkmate', 'castling', 'en passant', 'board game', 'vercel game'],
      fuzzy: ['chess', 'checkmate'],
    },
    {
      id: 'neuroguess',
      phrases: ['neuroguess', 'number guess', 'guessing game', 'guess game', 'bayesian', 'neural matrix'],
      fuzzy: ['neuroguess', 'guessing', 'guess'],
    },
    {
      id: 'student-result',
      phrases: ['student result', 'result system', 'sgpa', 'cgpa', 'academic portal', 'grade distribution', 'marksheet'],
      fuzzy: ['student', 'result', 'results', 'sgpa', 'cgpa'],
    },
    {
      id: 'calculator',
      phrases: ['calculator', 'ktc nexus', 'ktc', 'nexus', 'scientific calc', 'matrix calc', 'programmer calc'],
      fuzzy: ['calculator', 'calculus', 'nexus'],
    },
  ];
  for (const rule of rules) {
    if (rule.phrases.some((p) => q.includes(p)) || hasFuzzyToken(tokens, rule.fuzzy, 1)) {
      const found = getProjectById(rule.id);
      if (found) matched.push(found);
    }
  }
  return matched;
}

function matchSkillInQuery(q: string, tokens: string[]): SkillItem | undefined {
  const skillMap: { match: string[]; name: string }[] = [
    { match: ['java'], name: 'Java' },
    { match: ['python', 'opencv', 'numpy', 'pandas'], name: 'Python' },
    { match: ['c++', 'cpp', 'stl'], name: 'C++' },
    { match: ['c#', 'csharp', '.net', 'dotnet'], name: 'C#' },
    { match: ['javascript', 'js', 'es6', 'dom'], name: 'JavaScript' },
    { match: ['html', 'css', 'tailwind', 'flexbox', 'grid'], name: 'HTML & CSS' },
    { match: ['full-stack', 'fullstack', 'full stack', 'rest api', 'backend'], name: 'Full-Stack Dev' },
    { match: ['dsa', 'oop', 'data structure', 'object oriented'], name: 'OOP / DSA' },
    { match: ['problem solving', 'leetcode', 'competitive'], name: 'Problem Solving' },
  ];
  for (const entry of skillMap) {
    if (entry.match.some((m) => (m.length <= 2 ? tokens.includes(m) : q.includes(m)))) {
      return PORTFOLIO_DATA.skills.find((s) => s.name === entry.name);
    }
  }
  if (tokens.includes('c') || q.includes('c language') || q.includes('pointers')) {
    return PORTFOLIO_DATA.skills.find((s) => s.name === 'C Language');
  }
  return undefined;
}

function formatProjectDeepDive(proj: ProjectData, aspect?: 'stack' | 'features' | 'problem' | 'links'): string {
  if (aspect === 'stack') {
    return `### ${proj.title} — Tech Stack & Engineering\n• **Technologies**: ${proj.tags.map((t) => `\`${t}\``).join(' ')}\n• **Category**: ${proj.category}${proj.deployPlatform ? ` · Deployed on **${proj.deployPlatform}**` : ''}\n• **Engineering Solution**: ${proj.solution}`;
  }
  if (aspect === 'features') {
    return `### ${proj.title} — Key Capabilities\n${proj.features.map((f) => `• ${f}`).join('\n')}`;
  }
  if (aspect === 'problem') {
    return `### ${proj.title} — Problem & Solution\n• **Problem**: ${proj.problem}\n• **Solution**: ${proj.solution}`;
  }
  if (aspect === 'links') {
    return `### ${proj.title} — Live Links\n• **Live Demo**: [Open Application](${proj.demoUrl})\n• **Source Code**: [GitHub Repository](${proj.gitUrl})\n• **Platform**: ${proj.deployPlatform ?? 'Cloud'}${proj.year ? ` (${proj.year})` : ''}`;
  }
  return [
    `### ${proj.title}`,
    `${proj.subtitle}. ${proj.description}`,
    '',
    `• **Problem**: ${proj.problem}`,
    `• **Approach**: ${proj.solution}`,
    `• **Highlights**: ${proj.features.slice(0, 3).join('; ')}`,
    `• **Stack**: ${proj.tags.map((t) => `\`${t}\``).join(' ')}`,
    `• **Deployment**: ${proj.deployPlatform ?? 'Live'}${proj.year ? ` · ${proj.year}` : ''} · [Live Demo](${proj.demoUrl})`,
  ].join('\n');
}

function buildProjectActions(proj: ProjectData): AIAction[] {
  return [
    { label: 'Inspect Details', actionType: 'open_project', projectData: proj, icon: 'project' },
    { label: 'Live Demo', actionType: 'open_url', url: proj.demoUrl, icon: 'external' },
    { label: 'GitHub Repo', actionType: 'open_url', url: proj.gitUrl, icon: 'code' },
  ];
}

function compareProjects(p1: ProjectData, p2: ProjectData): string {
  return [
    `### ${p1.title} vs. ${p2.title}`,
    `• **Category**: ${p1.category} vs. ${p2.category}`,
    `• **Stack**: ${p1.tags.join(', ')} **vs.** ${p2.tags.join(', ')}`,
    `• **Hosting**: ${p1.deployPlatform ?? 'Cloud'} (${p1.year ?? '—'}) **vs.** ${p2.deployPlatform ?? 'Cloud'} (${p2.year ?? '—'})`,
    `• **Focus**: ${p1.subtitle} **vs.** ${p2.subtitle}`,
    '',
    `**Takeaway**: Pick **${p1.title}** to review ${p1.category.toLowerCase()} execution, or **${p2.title}** for ${p2.category.toLowerCase()} design.`,
  ].join('\n');
}

// ── Role / Job Fit Evaluator ─────────────────────────────────────────────────

function evaluateRoleFit(q: string): AIResponse | null {
  const roleTrigger = /(fit for|good fit|suitable for|hire for|looking for|need a|we need|jd|job description|match for|qualified for|ready for|intern(ship)? role|role as)/i;
  if (!roleTrigger.test(q)) return null;

  const techKeywords: { term: string; skill: string }[] = [
    { term: 'java', skill: 'Java' },
    { term: 'python', skill: 'Python' },
    { term: 'c++', skill: 'C++' },
    { term: 'cpp', skill: 'C++' },
    { term: 'c#', skill: 'C#' },
    { term: 'javascript', skill: 'JavaScript' },
    { term: 'js', skill: 'JavaScript' },
    { term: 'html', skill: 'HTML & CSS' },
    { term: 'css', skill: 'HTML & CSS' },
    { term: 'frontend', skill: 'HTML & CSS' },
    { term: 'front-end', skill: 'HTML & CSS' },
    { term: 'react', skill: 'Full-Stack Dev' },
    { term: 'web', skill: 'Full-Stack Dev' },
    { term: 'full stack', skill: 'Full-Stack Dev' },
    { term: 'fullstack', skill: 'Full-Stack Dev' },
    { term: 'backend', skill: 'Java' },
    { term: 'dsa', skill: 'OOP / DSA' },
    { term: 'algorithm', skill: 'Problem Solving' },
    { term: 'oop', skill: 'OOP / DSA' },
    { term: 'ai', skill: 'Python' },
    { term: 'ml', skill: 'Python' },
    { term: 'machine learning', skill: 'Python' },
    { term: 'computer vision', skill: 'Python' },
    { term: 'opencv', skill: 'Python' },
    { term: 'software engineer', skill: 'OOP / DSA' },
    { term: 'sde', skill: 'Problem Solving' },
  ];

  const matchedNames = new Set<string>();
  for (const kw of techKeywords) {
    const regex = new RegExp(`(^|[^a-z0-9])${kw.term.replace('+', '\\+')}([^a-z0-9]|$)`, 'i');
    if (regex.test(q)) matchedNames.add(kw.skill);
  }

  const matchedSkills = PORTFOLIO_DATA.skills.filter((s) => matchedNames.has(s.name));
  const avgLevel = matchedSkills.length
    ? Math.round(matchedSkills.reduce((sum, s) => sum + s.level, 0) / matchedSkills.length)
    : 81;

  const relatedProjectNames = new Set<string>();
  matchedSkills.forEach((s) => s.projectsUsedIn.forEach((p) => relatedProjectNames.add(p)));

  const matchedProjects = PORTFOLIO_DATA.projects.filter(
    (p) =>
      relatedProjectNames.has(p.title) ||
      [...relatedProjectNames].some((name) => p.title.toLowerCase().includes(name.toLowerCase())) ||
      (matchedSkills.length === 0 && true)
  );

  const lines: string[] = [
    '### Role Fit Assessment',
    matchedSkills.length
      ? `Based on the skills mentioned in your query, Kushal shows strong alignment (avg. portfolio rating **${avgLevel}%** across **${matchedSkills.length}** matched areas):`
      : 'Evaluating Kushal against general software engineering & AI/ML internship requirements:',
    '',
    matchedSkills.length
      ? `• **Matched Skills**: ${matchedSkills.map((s) => `${s.name} (\`${s.level}%\`)`).join(', ')}`
      : `• **Core Stack**: Java, Python, C++, C, JavaScript, HTML/CSS, OOP & DSA`,
    `• **Relevant Shipped Work**: ${matchedProjects.slice(0, 3).map((p) => `**${p.title}** (${p.category})`).join(', ')}`,
    `• **Education**: 3rd Year B.Tech CSE (AI & ML), Asansol Engineering College`,
    `• **Transparency Note**: Kushal is an undergraduate builder — strongest in core CS, OOP, algorithms, and frontend/logic systems; actively deepening production backend & ML deployment experience.`,
  ];

  return {
    category: 'ROLE MATCH',
    text: lines.join('\n'),
    actions: [
      { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
      { label: 'Contact Kushal', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
      { label: 'Copy Email', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.email, icon: 'copy' },
    ],
    followUps: ['Show all projects', 'What is his strongest skill?', 'Show his certifications'],
    updatedContext: { lastTopic: 'ROLE MATCH', lastQuery: q },
  };
}

// ── Technical CS / AI / Engineering Knowledge Base ───────────────────────────

interface ConceptEntry {
  title: string;
  triggers: string[];
  body: string;
  projectLinkId?: ProjectData['id'];
  followUps: string[];
}

const CS_CONCEPTS: ConceptEntry[] = [
  {
    title: 'Binary Search',
    triggers: ['binary search', 'o(log n)', 'log n search'],
    projectLinkId: 'neuroguess',
    body: [
      '### Binary Search — $O(\\log n)$',
      'Divide-and-conquer search on a **sorted** search space. Each step checks the midpoint and discards half the remaining candidates.',
      '```cpp',
      'int binarySearch(const vector<int>& a, int target) {',
      '  int lo = 0, hi = (int)a.size() - 1;',
      '  while (lo <= hi) {',
      '    int mid = lo + (hi - lo) / 2; // avoids overflow',
      '    if (a[mid] == target) return mid;',
      '    if (a[mid] < target) lo = mid + 1;',
      '    else hi = mid - 1;',
      '  }',
      '  return -1;',
      '}',
      '```',
      '• **Portfolio link**: Applied conceptually in **NeuroGuess AI** to narrow numeric guess intervals with minimal steps.',
    ].join('\n'),
    followUps: ['Tell me about NeuroGuess AI', 'Explain Big-O complexity', 'Compare Java vs C++'],
  },
  {
    title: 'Time & Space Complexity (Big-O)',
    triggers: ['big o', 'big-o', 'time complexity', 'space complexity', 'asymptotic'],
    body: [
      '### Big-O Complexity Quick Reference',
      'Measures how runtime or memory grows relative to input size $n$:',
      '• **$O(1)$** — Constant: hash map lookup, array indexing',
      '• **$O(\\log n)$** — Logarithmic: binary search, balanced BST ops',
      '• **$O(n)$** — Linear: single array pass, two-pointers',
      '• **$O(n \\log n)$** — Linearithmic: Merge Sort, Quick Sort (avg)',
      '• **$O(n^2)$** — Quadratic: nested loops over all pairs',
      '• **Space tip**: Prefer iterative or in-place algorithms when stack/heap memory is constrained.',
    ].join('\n'),
    followUps: ['Explain Binary Search', 'Explain Dynamic Programming', 'Show DSA skills'],
  },
  {
    title: 'Dynamic Programming (DP)',
    triggers: ['dynamic programming', 'memoization', 'tabulation', 'dp problem'],
    body: [
      '### Dynamic Programming (DP)',
      'Solves problems with **overlapping subproblems** and **optimal substructure** by caching intermediate results instead of recomputing them.',
      '• **Top-Down (Memoization)**: Recursion + hash map / array cache.',
      '• **Bottom-Up (Tabulation)**: Iterative DP table from base cases upward.',
      '```cpp',
      '// O(n) time, O(1) space Fibonacci via rolling state',
      'int fib(int n) {',
      '  if (n <= 1) return n;',
      '  int a = 0, b = 1;',
      '  for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }',
      '  return b;',
      '}',
      '```',
      '• **Tip**: Define state, recurrence relation, base case, and transition order before coding.',
    ].join('\n'),
    followUps: ['Explain Big-O complexity', 'Explain BFS vs DFS', 'Show DSA skills'],
  },
  {
    title: 'BFS vs DFS',
    triggers: ['bfs', 'dfs', 'breadth first', 'depth first', 'graph traversal', 'tree traversal'],
    body: [
      '### BFS vs. DFS Graph & Tree Traversal',
      '• **BFS (Queue)** — Explores level-by-level. Guarantees the **shortest path** in unweighted graphs. Time: $O(V + E)$.',
      '• **DFS (Stack / Recursion)** — Explores branch-by-branch. Ideal for cycle detection, topological sort, backtracking, and connected components. Time: $O(V + E)$.',
      '```java',
      '// Iterative BFS template',
      'Queue<Integer> q = new ArrayDeque<>();',
      'visited[start] = true; q.add(start);',
      'while (!q.isEmpty()) {',
      '  int u = q.poll();',
      '  for (int v : adj.get(u)) if (!visited[v]) {',
      '    visited[v] = true; q.add(v);',
      '  }',
      '}',
      '```',
    ].join('\n'),
    followUps: ['Explain Dynamic Programming', 'Explain Big-O complexity', 'Explain OOP'],
  },
  {
    title: 'Object-Oriented Programming (OOP)',
    triggers: ['oop', 'object oriented', 'encapsulation', 'polymorphism', 'inheritance', 'abstraction'],
    projectLinkId: 'student-result',
    body: [
      '### Object-Oriented Programming — 4 Pillars',
      '• **Encapsulation**: Keep internal state private; expose validated methods.',
      '• **Abstraction**: Depend on interfaces/contracts rather than implementation details.',
      '• **Inheritance**: Reuse shared structure through disciplined class hierarchies.',
      '• **Polymorphism**: Swap implementations behind a shared method signature.',
      '```java',
      'public class Student {',
      '  private final String id;',
      '  private double sgpa;',
      '  public Student(String id, double sgpa) { this.id = id; this.sgpa = sgpa; }',
      '  public double getSgpa() { return sgpa; }',
      '}',
      '```',
      '• **Portfolio link**: Used throughout **Student Result System** in Java with CRUD operations and file I/O persistence.',
    ].join('\n'),
    followUps: ['Tell me about Student Result System', 'Compare Java vs C++', 'What is his strongest skill?'],
  },
  {
    title: 'Java vs C++',
    triggers: ['java vs c++', 'java vs cpp', 'c++ vs java', 'difference between java and c++'],
    body: [
      '### Java vs. C++',
      '• **Memory**: C++ offers explicit control (RAII, smart pointers, stack vs. heap). Java uses managed memory with Garbage Collection.',
      '• **Execution**: C++ compiles directly to native machine code for peak latency control. Java compiles to JVM bytecode for portability.',
      '• **Standard library**: C++ STL (`vector`, `map`, `priority_queue`) excels in competitive speed; Java Collections & OOP ergonomics shine in structured apps.',
      '• **In this portfolio**: **C++** drives *NeuroGuess AI*, while **Java** structures the *Student Result System*.',
    ].join('\n'),
    followUps: ['Tell me about Student Result System', 'Tell me about NeuroGuess AI', 'Show all skills'],
  },
  {
    title: 'Computer Vision & rPPG',
    triggers: ['rppg', 'computer vision', 'opencv', 'heart rate', 'vital signs', 'vitalsense', 'photoplethysmography'],
    body: [
      '### Computer Vision & rPPG (Remote Photoplethysmography)',
      '**rPPG** estimates subtle physiological signals (such as pulse/heart rate) from standard webcam video without contact sensors:',
      '1. **Face & ROI Detection** — Track forehead/cheek regions using facial landmarks.',
      '2. **RGB Signal Extraction** — Average pixel intensities per frame to capture tiny blood-volume color shifts.',
      '3. **Bandpass Filtering & FFT** — Isolate the cardiac frequency band (typically 0.7–4.0 Hz, ~42–240 BPM) and reject lighting noise.',
      '• **Related skills in portfolio**: Python, OpenCV, NumPy/Pandas, and ongoing B.Tech CSE (AI & ML) research.',
    ].join('\n'),
    followUps: ['Show Python & AI skills', 'Tell me about his education', 'Who is Kushal?'],
  },
  {
    title: 'Machine Learning Basics',
    triggers: ['machine learning', 'supervised', 'unsupervised', 'neural network', 'overfitting', 'underfitting'],
    body: [
      '### Machine Learning — Core Mental Model',
      '• **Supervised Learning**: Learn from labeled `(x, y)` pairs (classification & regression).',
      '• **Unsupervised Learning**: Discover structure without labels (clustering, PCA).',
      '• **Bias vs. Variance**: High bias causes *underfitting* (too simple); high variance causes *overfitting* (memorizes noise). Combat with cross-validation, regularization, and cleaner features.',
      '• **Stack**: Python, NumPy, Pandas, OpenCV.',
    ].join('\n'),
    followUps: ['Explain rPPG & Computer Vision', 'Show AI / ML skills', 'What projects has he built?'],
  },
  {
    title: 'React, JavaScript & Web Engineering',
    triggers: ['react', 'event loop', 'async await', 'promise', 'frontend', 'javascript', 'dom', 'closure'],
    projectLinkId: 'chess',
    body: [
      '### Modern Web Engineering & Event Loop',
      '• **JS Event Loop**: Synchronous call stack runs first; microtasks (`Promise.then` / `await`) drain before macrotasks (`setTimeout` / paint).',
      '• **React**: Pure UI derived from state — keep state minimal, avoid unnecessary re-renders, and throttle layout-sensitive listeners.',
      '• **Portfolio link**: Pure JavaScript move/state validation powers **Online Chess Game** (Vercel), while **React + TypeScript + Tailwind** power this portfolio.',
    ].join('\n'),
    followUps: ['Tell me about Online Chess Game', 'Tell me about KTC Nexus', 'Show Web Dev skills'],
  },
  {
    title: 'Git & REST APIs',
    triggers: ['rest api', 'http', 'git', 'github workflow', 'crud'],
    body: [
      '### REST APIs & Git Essentials',
      '• **HTTP Methods**: `GET` (read), `POST` (create), `PUT`/`PATCH` (update), `DELETE` (remove). Return proper status codes (`200`, `201`, `400`, `401`, `404`, `500`).',
      '• **Git Workflow**: Small focused commits, feature branches, pull requests, and clean `.gitignore` so secrets and build artifacts stay out of history.',
    ].join('\n'),
    followUps: ['Open GitHub Profile', 'Show all projects', 'Show Full-Stack skills'],
  },
];

// ── Main Engine Entry Point ──────────────────────────────────────────────────

export function processUserQuery(query: string, context: ChatContext = {}): AIResponse {
  const rawQuery = query.trim();
  const q = normalizeText(rawQuery);
  const tokens = tokenize(rawQuery);
  const discussed = new Set(context.discussedTopics ?? []);
  const turnCount = (context.turnCount ?? 0) + 1;

  const baseCtx = (
    category: AIIntentCategory,
    extra: Partial<ChatContext> = {}
  ): ChatContext => {
    discussed.add(category);
    return {
      ...context,
      ...extra,
      lastTopic: category,
      lastQuery: rawQuery,
      turnCount,
      discussedTopics: [...discussed],
    };
  };

  // ── 1. Direct Agentic Navigation / Actions ────────────────────────────────
  const directActionMatch =
    /^(open|go to|navigate to|jump to|scroll to|take me to|show me|copy)\s+(.+)$/i.exec(q);
  if (directActionMatch) {
    const verb = directActionMatch[1];
    const target = directActionMatch[2];

    if (verb === 'copy' && (target.includes('email') || target.includes('mail'))) {
      return {
        category: 'ACTION',
        text: `Ready — click **Copy Email** below to copy \`${PORTFOLIO_DATA.personal.email}\` to your clipboard.`,
        actions: [{ label: 'Copy Email', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.email, icon: 'copy' }],
        followUps: ['Copy phone number', 'Go to Contact', 'Open Resume'],
        updatedContext: baseCtx('CONTACT'),
      };
    }
    if (verb === 'copy' && (target.includes('phone') || target.includes('number'))) {
      return {
        category: 'ACTION',
        text: `Ready — click **Copy Phone** below to copy \`${PORTFOLIO_DATA.personal.phone}\`.`,
        actions: [{ label: 'Copy Phone', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.phone, icon: 'copy' }],
        followUps: ['Copy email', 'Go to Contact'],
        updatedContext: baseCtx('CONTACT'),
      };
    }
    if (target.includes('resume') || target.includes('cv')) {
      return {
        category: 'ACTION',
        text: 'Opening Kushal\'s **Resume** preview — click below to launch it and print or save as PDF.',
        actions: [{ label: 'Open Resume', actionType: 'open_resume', icon: 'resume' }],
        followUps: ['Why hire Kushal?', 'Contact Kushal'],
        updatedContext: baseCtx('RESUME'),
      };
    }
    if (target.includes('github')) {
      return {
        category: 'ACTION',
        text: `Here is Kushal's GitHub profile: [${PORTFOLIO_DATA.personal.github}](${PORTFOLIO_DATA.personal.github})`,
        actions: [{ label: 'Open GitHub', actionType: 'open_url', url: PORTFOLIO_DATA.personal.github, icon: 'external' }],
        followUps: ['Open LinkedIn', 'Show all projects'],
        updatedContext: baseCtx('CONTACT'),
      };
    }
    if (target.includes('linkedin')) {
      return {
        category: 'ACTION',
        text: `Here is Kushal's LinkedIn profile: [linkedin.com/in/kushal-kabiraj-36642532a](${PORTFOLIO_DATA.personal.linkedin})`,
        actions: [{ label: 'Open LinkedIn', actionType: 'open_url', url: PORTFOLIO_DATA.personal.linkedin, icon: 'external' }],
        followUps: ['Open GitHub', 'Open Resume'],
        updatedContext: baseCtx('CONTACT'),
      };
    }
    const navSections: { match: string[]; id: string; label: string; cat: AIIntentCategory }[] = [
      { match: ['about', 'bio'], id: '#about', label: 'About', cat: 'PROFILE' },
      { match: ['skill', 'stack', 'solar'], id: '#skills', label: 'Skills', cat: 'SKILLS' },
      { match: ['project', 'work'], id: '#projects', label: 'Projects', cat: 'PROJECTS' },
      { match: ['timeline', 'experience', 'journey'], id: '#experience', label: 'Timeline', cat: 'TIMELINE' },
      { match: ['cert'], id: '#certifications', label: 'Certifications', cat: 'CERTIFICATIONS' },
      { match: ['contact', 'message', 'hire'], id: '#contact', label: 'Contact', cat: 'CONTACT' },
    ];
    for (const sec of navSections) {
      if (sec.match.some((m) => target.includes(m))) {
        return {
          category: 'ACTION',
          text: `Use the shortcut below to jump straight to the **${sec.label}** section.`,
          actions: [{ label: `Jump to ${sec.label}`, targetId: sec.id, actionType: 'scroll', icon: 'project' }],
          followUps: ['Show all projects', 'Open Resume', 'Who is Kushal?'],
          updatedContext: baseCtx(sec.cat),
        };
      }
    }
  }

  // ── 2. Role / Job Description Fit Evaluator ───────────────────────────────
  const roleFit = evaluateRoleFit(q);
  if (roleFit) {
    return {
      ...roleFit,
      updatedContext: baseCtx('ROLE MATCH'),
    };
  }

  // ── 3. Greetings, Thanks, Farewells & Identity ────────────────────────────
  if (/^(hi+|h+e+l+o+|h+e+y+|hola|sup|yo+|namaste|good (morning|afternoon|evening))(\b|$)/i.test(q) && tokens.length <= 5) {
    return {
      category: 'GUIDE',
      text: [
        'Hello — I\'m **K A I**, the portfolio assistant for **Kushal Kabiraj**.',
        '',
        'What I can do:',
        '• **Deep-dive & compare** his 4 deployed projects (architecture, code stack, live demos)',
        '• **Evaluate role fit** — paste an internship role like *"Looking for a Java & DSA intern"*',
        '• **Explain CS / AI topics** with concise code examples (Binary Search, DP, BFS/DFS, OOP, rPPG, React)',
        '• **Navigate & act** — say *"open resume"*, *"copy email"*, or *"jump to skills"*',
      ].join('\n'),
      actions: [
        { label: 'Explore Projects', targetId: '#projects', actionType: 'scroll', icon: 'project' },
        { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
        { label: 'Contact Kushal', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
      ],
      followUps: [
        'Compare Chess and NeuroGuess',
        'Is he a fit for a Java & DSA intern?',
        'Explain Binary Search with code',
      ],
      updatedContext: baseCtx('GUIDE'),
    };
  }

  if (/^(thanks|thank you|thx|tysm|great|awesome|cool|nice|perfect|helpful|good job|well done)(\b|$)/i.test(q)) {
    return {
      category: 'GUIDE',
      text: 'Glad that helped. Ask another question anytime — you can compare projects, test a role match, or request code explanations.',
      actions: [
        { label: 'Browse Projects', targetId: '#projects', actionType: 'scroll', icon: 'project' },
        { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
      ],
      followUps: ['Copy email', 'What is his strongest skill?', 'Explain OOP'],
      updatedContext: baseCtx('GUIDE'),
    };
  }

  if (/^(bye|goodbye|cya|see ya|later|take care)(\b|$)/i.test(q)) {
    return {
      category: 'CONTACT',
      text: `Thanks for stopping by. You can always reach Kushal at \`${PORTFOLIO_DATA.personal.email}\`.`,
      actions: [
        { label: 'Copy Email', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.email, icon: 'copy' },
        { label: 'Leave a Message', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
      ],
      updatedContext: baseCtx('CONTACT'),
    };
  }

  if (/(who are you|what are you|what can you do|your name|help|commands|capabilities|who built you)/i.test(q)) {
    return {
      category: 'GUIDE',
      text: [
        '### K A I — Capabilities',
        'I run locally in the browser with fuzzy search, multi-turn context memory, and a structured knowledge base covering Kushal\'s real work plus core CS/AI fundamentals.',
        '',
        '• **Projects**: Deep dives, stack lookup, live links, side-by-side comparisons',
        '• **Role Matching**: Check fit against skills/internships transparently',
        '• **CS & AI Explainer**: Code-backed explanations (C++, Java, JS, ML, rPPG)',
        '• **Quick Actions**: `open resume`, `copy email`, `open github`, `jump to skills`',
      ].join('\n'),
      actions: [
        { label: 'View Projects', targetId: '#projects', actionType: 'scroll', icon: 'project' },
        { label: 'View Skills', targetId: '#skills', actionType: 'scroll', icon: 'code' },
      ],
      followUps: ['Show all projects', 'Compare Chess and NeuroGuess', 'Is he a fit for a web intern?'],
      updatedContext: baseCtx('GUIDE'),
    };
  }

  // ── 4. Project Comparison ─────────────────────────────────────────────────
  const mentionedProjects = matchProjectsInQuery(q, tokens);
  const wantsCompare = /(compare|versus|\bvs\b|difference between|which is better|better between)/i.test(q);
  if (wantsCompare && mentionedProjects.length >= 2) {
    const [p1, p2] = mentionedProjects;
    return {
      category: 'COMPARE',
      text: compareProjects(p1, p2),
      actions: [
        { label: `Inspect ${p1.title.split('(')[0].trim()}`, actionType: 'open_project', projectData: p1, icon: 'project' },
        { label: `Inspect ${p2.title.split('(')[0].trim()}`, actionType: 'open_project', projectData: p2, icon: 'project' },
      ],
      followUps: [`Live links for ${p1.title.split('(')[0].trim()}`, `Features of ${p2.title.split('(')[0].trim()}`, 'Show all projects'],
      updatedContext: baseCtx('COMPARE', { lastProjectId: p1.id }),
    };
  }
  if (wantsCompare && mentionedProjects.length === 1 && context.lastProjectId && context.lastProjectId !== mentionedProjects[0].id) {
    const p2 = getProjectById(context.lastProjectId)!;
    const p1 = mentionedProjects[0];
    return {
      category: 'COMPARE',
      text: compareProjects(p1, p2),
      actions: [
        { label: `Inspect ${p1.title.split('(')[0].trim()}`, actionType: 'open_project', projectData: p1, icon: 'project' },
        { label: `Inspect ${p2.title.split('(')[0].trim()}`, actionType: 'open_project', projectData: p2, icon: 'project' },
      ],
      followUps: ['Show all projects', 'What is his strongest skill?'],
      updatedContext: baseCtx('COMPARE', { lastProjectId: p1.id }),
    };
  }

  // ── 5. Multi-Turn Contextual Follow-Ups ("it", "tell me more", "stack?") ──
  const isFollowUp =
    /\b(it|this|that|its|more|details|tell me more|elaborate|how does it work|features|stack|tech|demo|link|repo|github|problem|solution|hosting|deployed)\b/i.test(q);
  if (context.lastProjectId && mentionedProjects.length === 0 && isFollowUp && (context.lastTopic === 'PROJECTS' || context.lastTopic === 'COMPARE' || q.split(' ').length <= 5)) {
    const proj = getProjectById(context.lastProjectId);
    if (proj && !/(all projects|list projects|what projects|who is kushal|contact|email|phone|resume|certif)/i.test(q)) {
      let aspect: 'stack' | 'features' | 'problem' | 'links' | undefined;
      if (/(stack|tech|language|built with|tool)/i.test(q)) aspect = 'stack';
      else if (/(feature|capabilit|what can it do)/i.test(q)) aspect = 'features';
      else if (/(problem|why build|solve|challenge)/i.test(q)) aspect = 'problem';
      else if (/(demo|link|url|live|git|repo|source|code|play|try|host|deploy)/i.test(q)) aspect = 'links';

      return {
        category: 'PROJECTS',
        text: formatProjectDeepDive(proj, aspect),
        actions: buildProjectActions(proj),
        followUps: aspect === 'stack'
          ? ['Features?', 'Problem it solves?', 'Live links?']
          : aspect === 'features'
            ? ['What tech stack?', 'Live links?', 'Show all projects']
            : ['What tech stack?', 'Features?', 'Show all projects'],
        updatedContext: baseCtx('PROJECTS', { lastProjectId: proj.id }),
      };
    }
  }

  // ── 6. Specific Project Lookup (1 matched project) ────────────────────────
  if (mentionedProjects.length === 1) {
    const proj = mentionedProjects[0];
    let aspect: 'stack' | 'features' | 'problem' | 'links' | undefined;
    if (/(stack|tech|language|built with)/i.test(q)) aspect = 'stack';
    else if (/(feature|capabilit)/i.test(q)) aspect = 'features';
    else if (/(problem|why)/i.test(q)) aspect = 'problem';
    else if (/(demo|link|live|repo|github|source)/i.test(q) && tokens.length <= 6) aspect = 'links';

    return {
      category: 'PROJECTS',
      text: formatProjectDeepDive(proj, aspect),
      actions: buildProjectActions(proj),
      followUps: ['What tech stack does it use?', 'Key features?', 'Compare with another project'],
      updatedContext: baseCtx('PROJECTS', { lastProjectId: proj.id }),
    };
  }

  // ── 7. Platform / Tech Filter Over Projects ───────────────────────────────
  if (/(vercel|render)/i.test(q) && /(project|host|deploy|app|which)/i.test(q)) {
    const platform = q.includes('vercel') ? 'vercel' : 'render';
    const matches = PORTFOLIO_DATA.projects.filter((p) => (p.deployPlatform ?? '').toLowerCase().includes(platform));
    return {
      category: 'PROJECTS',
      text: `### Projects Deployed on ${platform === 'vercel' ? 'Vercel' : 'Render'}\n${matches.map((p) => `• **${p.title}** (${p.category}) — [Live Demo](${p.demoUrl})`).join('\n')}`,
      actions: matches.slice(0, 3).map((p) => ({
        label: p.title.split('(')[0].trim(),
        actionType: 'open_project',
        projectData: p,
        icon: 'project',
      })),
      followUps: ['Show all projects', 'Compare Chess and NeuroGuess'],
      updatedContext: baseCtx('PROJECTS', { lastProjectId: matches[0]?.id }),
    };
  }

  // ── 8. All Projects Overview ──────────────────────────────────────────────
  if (
    /(what|all|list|show|built|portfolio)\s+(projects|work|apps)/i.test(q) ||
    hasFuzzyToken(tokens, ['projects', 'project', 'portfolio'], 1)
  ) {
    if (!/(who is|about kushal|skill|contact|email|resume)/i.test(q) || /(project|built)/i.test(q)) {
      const wantsOnly = mentionedProjects.length === 0;
      if (wantsOnly) {
        return {
          category: 'PROJECTS',
          text: [
            '### Deployed Projects (4)',
            ...PORTFOLIO_DATA.projects.map(
              (p, i) => `${i + 1}. **${p.title}** · *${p.category}* (${p.deployPlatform ?? 'Live'}) — ${p.subtitle}`
            ),
            '',
            'Ask about any project for its architecture, tech stack, or live demo — or ask me to compare two of them.',
          ].join('\n'),
          actions: [
            { label: 'View Projects Section', targetId: '#projects', actionType: 'scroll', icon: 'project' },
            { label: 'NeuroGuess AI', actionType: 'open_project', projectData: getProjectById('neuroguess'), icon: 'project' },
            { label: 'Online Chess Game', actionType: 'open_project', projectData: getProjectById('chess'), icon: 'project' },
          ],
          followUps: ['Compare Chess and NeuroGuess', 'Tell me about Student Result System', 'Tell me about KTC Nexus'],
          updatedContext: baseCtx('PROJECTS'),
        };
      }
    }
  }

  // ── 9. CS / AI / ML Concept Knowledge Base (with code examples) ──────────
  for (const concept of CS_CONCEPTS) {
    if (concept.triggers.some((t) => q.includes(t))) {
      // Avoid intercepting short direct skill queries like "java skills" or "python proficiency"
      const isDirectSkillQuery = /(skill|proficiency|rating|level|strongest|know)/i.test(q) && concept.title.includes('Web');
      if (isDirectSkillQuery) continue;

      const linkedProj = concept.projectLinkId ? getProjectById(concept.projectLinkId) : undefined;
      return {
        category: 'CS CONCEPT',
        text: concept.body,
        actions: linkedProj ? buildProjectActions(linkedProj).slice(0, 2) : [{ label: 'Explore Skills', targetId: '#skills', actionType: 'scroll', icon: 'code' }],
        followUps: concept.followUps,
        updatedContext: baseCtx('CS CONCEPT', linkedProj ? { lastProjectId: linkedProj.id } : {}),
      };
    }
  }

  // ── 10. Specific Skill Deep-Dive ──────────────────────────────────────────
  const matchedSkill = matchSkillInQuery(q, tokens);
  if (matchedSkill && /(skill|level|rating|know|use|experience|project|strong|good|tell me|how)/i.test(q)) {
    const linked = PORTFOLIO_DATA.projects.filter((p) =>
      matchedSkill.projectsUsedIn.some((name) => p.title.toLowerCase().includes(name.toLowerCase()))
    );
    return {
      category: 'SKILLS',
      text: [
        `### ${matchedSkill.name} (${matchedSkill.category})`,
        `• **Portfolio Rating**: \`${matchedSkill.level}%\``,
        `• **Focus**: ${matchedSkill.description}`,
        `• **Applied In**: ${matchedSkill.projectsUsedIn.join(', ')}`,
      ].join('\n'),
      actions: [
        { label: 'View 3D Skills', targetId: '#skills', actionType: 'scroll', icon: 'code' },
        ...linked.slice(0, 2).map((p) => ({
          label: `Open ${p.title.split('(')[0].trim()}`,
          actionType: 'open_project' as const,
          projectData: p,
          icon: 'project' as const,
        })),
      ],
      followUps: ['What is his strongest skill?', 'Show all skills', 'Open Resume'],
      updatedContext: baseCtx('SKILLS', { lastSkillName: matchedSkill.name }),
    };
  }

  // ── 11. Compound / Multi-Intent Check (Skills + Contact / Bio + Skills) ──
  const wantsSkills = hasFuzzyToken(tokens, ['skills', 'skill', 'stack', 'technologies', 'languages', 'tools', 'strongest'], 1) || /(tech stack|programming language)/i.test(q);
  const wantsContact = hasFuzzyToken(tokens, ['contact', 'email', 'mail', 'phone', 'reach', 'location', 'address', 'linkedin', 'github'], 1);
  const wantsBio = /(who is kushal|about kushal|tell me about|bio|profile|background|introduce)/i.test(q);
  const wantsEdu = hasFuzzyToken(tokens, ['education', 'college', 'university', 'degree', 'btech', 'academics', 'aec', 'asansol'], 1);
  const wantsCerts = hasFuzzyToken(tokens, ['certifications', 'certification', 'certificates', 'certificate', 'credentials', 'awards'], 1);
  const wantsTimeline = hasFuzzyToken(tokens, ['timeline', 'experience', 'journey', 'history'], 1);
  const wantsHire = /(hire|recruit|why hire|why should|internship|opportunity|candidate)/i.test(q);
  const wantsResume = hasFuzzyToken(tokens, ['resume', 'cv', 'biodata', 'pdf'], 1);

  if (wantsSkills && wantsContact) {
    return {
      category: 'SKILLS',
      text: [
        '### Technical Stack & Direct Contact',
        '• **Languages**: Java, Python, C, C++, C#, JavaScript',
        '• **Web & Core CS**: HTML5, CSS3, React, Tailwind CSS, DSA, OOP',
        '• **Email**: `' + PORTFOLIO_DATA.personal.email + '`',
        '• **Phone**: `' + PORTFOLIO_DATA.personal.phone + '`',
        '• **Links**: [GitHub](https://github.com/Kabiraj666) · [LinkedIn](https://www.linkedin.com/in/kushal-kabiraj-36642532a/)',
      ].join('\n'),
      actions: [
        { label: 'Copy Email', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.email, icon: 'copy' },
        { label: 'Explore Skills', targetId: '#skills', actionType: 'scroll', icon: 'code' },
        { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
      ],
      followUps: ['Show all projects', 'Is he a fit for a Java intern?'],
      updatedContext: baseCtx('SKILLS'),
    };
  }

  if (wantsSkills) {
    const isStrongest = /(strongest|best|top|primary|main|favorite)/i.test(q);
    if (isStrongest) {
      const top = [...PORTFOLIO_DATA.skills].sort((a, b) => b.level - a.level).slice(0, 4);
      return {
        category: 'SKILLS',
        text: [
          '### Strongest Areas (By Portfolio Rating)',
          ...top.map((s) => `• **${s.name}** (\`${s.level}%\` · ${s.category}) — ${s.description}`),
        ].join('\n'),
        actions: [
          { label: 'View 3D Skills', targetId: '#skills', actionType: 'scroll', icon: 'code' },
          { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
        ],
        followUps: ['Compare Java vs C++', 'Show all projects', 'Is he a fit for a Java & DSA intern?'],
        updatedContext: baseCtx('SKILLS'),
      };
    }

    const byCat = (cat: SkillItem['category']) =>
      PORTFOLIO_DATA.skills
        .filter((s) => s.category === cat)
        .map((s) => `${s.name} (\`${s.level}%\`)`)
        .join(', ');

    return {
      category: 'SKILLS',
      text: [
        '### Technical Stack (10 Core Areas)',
        `• **AI / ML**: ${byCat('AI / ML')}`,
        `• **Programming**: ${byCat('Programming')}`,
        `• **Web Dev**: ${byCat('Web Dev')}`,
        `• **Core & DSA**: ${byCat('Core & DSA')}`,
      ].join('\n'),
      actions: [
        { label: 'View 3D Skills', targetId: '#skills', actionType: 'scroll', icon: 'code' },
        { label: 'GitHub Profile', actionType: 'open_url', url: PORTFOLIO_DATA.personal.github, icon: 'external' },
      ],
      followUps: ['What is his strongest skill?', 'Explain Big-O complexity', 'Show all projects'],
      updatedContext: baseCtx('SKILLS'),
    };
  }

  if (wantsContact) {
    return {
      category: 'CONTACT',
      text: [
        '### Direct Contact Details',
        `• **Email**: \`${PORTFOLIO_DATA.personal.email}\``,
        `• **Phone**: \`${PORTFOLIO_DATA.personal.phone}\``,
        `• **Location**: ${PORTFOLIO_DATA.personal.location}`,
        `• **LinkedIn**: [linkedin.com/in/kushal-kabiraj-36642532a](${PORTFOLIO_DATA.personal.linkedin})`,
        `• **GitHub**: [github.com/Kabiraj666](${PORTFOLIO_DATA.personal.github})`,
      ].join('\n'),
      actions: [
        { label: 'Copy Email', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.email, icon: 'copy' },
        { label: 'Copy Phone', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.phone, icon: 'copy' },
        { label: 'Contact Form', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
      ],
      followUps: ['Open Resume', 'Why hire Kushal?', 'Show all projects'],
      updatedContext: baseCtx('CONTACT'),
    };
  }

  if (wantsHire) {
    return {
      category: 'ROLE MATCH',
      text: [
        '### Why Consider Kushal Kabiraj',
        '1. **Core CS Fundamentals**: Consistent practice in Data Structures, Algorithms, and OOP using Java and C++.',
        '2. **Shipped Projects**: 4 deployed web and logic applications across Vercel and Render.',
        '3. **Full-Stack Range**: Comfortable spanning C++ logic, Java OOP systems, and modern React/TypeScript UIs.',
        '4. **Honest Builder Mindset**: Focused on readable architecture, measurable optimizations, and continuous learning.',
      ].join('\n'),
      actions: [
        { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
        { label: 'Contact Kushal', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
        { label: 'Copy Email', actionType: 'copy_text', copyValue: PORTFOLIO_DATA.personal.email, icon: 'copy' },
      ],
      followUps: ['Is he a fit for a Java & DSA intern?', 'Show all projects', 'Show his certifications'],
      updatedContext: baseCtx('ROLE MATCH'),
    };
  }

  if (wantsResume) {
    return {
      category: 'RESUME',
      text: 'Kushal\'s interactive resume includes his education at AEC, technical competencies, project summaries, and contact details. You can print or save it as PDF directly.',
      actions: [
        { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
        { label: 'Contact Kushal', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
      ],
      followUps: ['Why hire Kushal?', 'Copy email'],
      updatedContext: baseCtx('RESUME'),
    };
  }

  if (wantsCerts) {
    return {
      category: 'CERTIFICATIONS',
      text: [
        '### Certifications & Coursework',
        ...PORTFOLIO_DATA.certifications.map(
          (c, i) => `${i + 1}. **${c.title}** — ${c.issuer} (${c.date})`
        ),
      ].join('\n'),
      actions: [
        { label: 'View Certifications', targetId: '#certifications', actionType: 'scroll', icon: 'project' },
        { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
      ],
      followUps: ['Tell me about his education', 'Show all skills'],
      updatedContext: baseCtx('CERTIFICATIONS'),
    };
  }

  if (wantsTimeline) {
    return {
      category: 'TIMELINE',
      text: [
        '### Academic & Engineering Timeline',
        ...PORTFOLIO_DATA.experiences.map(
          (e) => `• **${e.period}** — **${e.role}** (${e.organization})\n  ${e.description}`
        ),
      ].join('\n'),
      actions: [
        { label: 'Jump to Timeline', targetId: '#experience', actionType: 'scroll', icon: 'project' },
        { label: 'View Projects', targetId: '#projects', actionType: 'scroll', icon: 'project' },
      ],
      followUps: ['Show all projects', 'Tell me about his education'],
      updatedContext: baseCtx('TIMELINE'),
    };
  }

  if (wantsEdu) {
    return {
      category: 'EDUCATION',
      text: [
        '### Education & Academic Background',
        `• **Degree**: ${PORTFOLIO_DATA.personal.education}`,
        `• **Institution**: ${PORTFOLIO_DATA.personal.institution}`,
        `• **Started**: ${PORTFOLIO_DATA.personal.admissionYear}`,
        '• **Core Coursework**: Data Structures & Algorithms, OOP, Operating Systems, Machine Learning Foundations, Computer Vision, and Web Technologies.',
      ].join('\n'),
      actions: [
        { label: 'View Timeline', targetId: '#experience', actionType: 'scroll', icon: 'project' },
        { label: 'View Certifications', targetId: '#certifications', actionType: 'scroll', icon: 'project' },
      ],
      followUps: ['Show his certifications', 'What is his strongest skill?', 'Open Resume'],
      updatedContext: baseCtx('EDUCATION'),
    };
  }

  if (wantsBio) {
    return {
      category: 'PROFILE',
      text: [
        '### About Kushal Kabiraj',
        PORTFOLIO_DATA.personal.bio,
        '',
        `• **College**: ${PORTFOLIO_DATA.personal.institution} (${PORTFOLIO_DATA.personal.currentYear})`,
        `• **Location**: ${PORTFOLIO_DATA.personal.location}`,
        `• **Shipped Work**: 4 live deployments across AI logic, Java OOP, and web engineering`,
      ].join('\n'),
      actions: [
        { label: 'Read About Section', targetId: '#about', actionType: 'scroll', icon: 'project' },
        { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
      ],
      followUps: ['Show all projects', 'What is his strongest skill?', 'How can I contact him?'],
      updatedContext: baseCtx('PROFILE'),
    };
  }

  // ── 12. Smart Fallback With Helpful Guidance ──────────────────────────────
  return {
    category: 'GUIDE',
    text: [
      `I don't have a specific entry matching **"${rawQuery}"** yet.`,
      '',
      'Try one of these:',
      '• **Projects**: *"Compare Chess and NeuroGuess"* or *"What projects are on Vercel?"*',
      '• **Role Fit**: *"Is Kushal a fit for a Java & DSA intern?"*',
      '• **CS / AI Topics**: *"Explain Binary Search"*, *"Explain DP"*, *"BFS vs DFS"*, or *"Explain rPPG"*',
      '• **Quick Actions**: *"open resume"*, *"copy email"*, or *"jump to skills"*',
    ].join('\n'),
    actions: [
      { label: 'Explore Projects', targetId: '#projects', actionType: 'scroll', icon: 'project' },
      { label: 'Open Resume', actionType: 'open_resume', icon: 'resume' },
      { label: 'Contact Kushal', targetId: '#contact', actionType: 'scroll', icon: 'contact' },
    ],
    followUps: ['Show all projects', 'Compare Chess and NeuroGuess', 'Explain Binary Search with code'],
    updatedContext: baseCtx('GUIDE'),
  };
}
