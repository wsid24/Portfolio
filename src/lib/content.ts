// All site copy lives here so new content can be added in one place.

export const PROFILE = {
  name: "Siddhant Wani",
  headline: "Software Engineer · Backend & Distributed Systems",
  email: "siddhantpwani@gmail.com",
  location: "Pune, India",
  resume: "https://drive.google.com/file/d/1DwqkqKK1Ai4MGuImS7VM8TJgxypJQvCn/view?usp=sharing",
  problemsSolved: 3000, // across all platforms
  contests: 300, // across all platforms
};

/**
 * Intro portrait. To switch back to an earlier version, swap `HERO_PORTRAIT` for one of the
 * saved variants below (both image files are kept in public/images/).
 */
export const PORTRAIT_VARIANTS = {
  // v5 (current): garden photo, black polo, head → chest
  polo: {
    src: "/images/siddhant-polo.webp",
    srcLight: "/images/siddhant-polo-light.webp",
    height: "clamp(320px, calc(100svh - 360px), 660px)",
  },
  // v4: standing photo, zoomed head & shoulders, plain black tee
  tee: {
    src: "/images/siddhant-tee.webp",
    srcLight: "/images/siddhant-tee-light.webp",
    height: "clamp(320px, calc(100svh - 360px), 660px)",
  },
  // v3 (unused): studio headshot — low-key on black (dark) / high-key cutout (light)
  studio: {
    src: "/images/siddhant-studio.webp",
    srcLight: "/images/siddhant-studio-light.webp",
    height: "clamp(320px, calc(100svh - 360px), 640px)",
  },
  // v2: beach photo, wider crop with full shoulders
  wide: {
    src: "/images/siddhant-bust-wide.webp",
    srcLight: "/images/siddhant-bust-wide-light.webp",
    height: "clamp(320px, calc(100svh - 360px), 660px)",
  },
  // v1: tighter head-and-shoulders bust
  bust: {
    src: "/images/siddhant-bust.webp",
    srcLight: "/images/siddhant-bust-light.webp",
    height: "clamp(260px, calc(100svh - 440px), 520px)",
  },
};
export const HERO_PORTRAIT = PORTRAIT_VARIANTS.polo;

export const SOCIALS = [
  { label: "GitHub", href: "https://github.com/wsid24" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/siddhant-wani-6059972a5/" },
  { label: "LeetCode", href: "https://leetcode.com/u/w_SiD24/" },
  { label: "Codeforces", href: "https://codeforces.com/profile/w_SiD24" },
  { label: "CodeChef", href: "https://www.codechef.com/users/insane_007" },
  { label: "X", href: "https://x.com/w_SiD1024" },
];

export const KEYWORDS = [
  "Backend", "Distributed Systems", "System Design", "Java", "Spring Boot", "C++",
  "RAG", "LangGraph", "GenAI", "Competitive Programming", "DSA", "OOP", "DBMS",
];

export type Shape = "lattice" | "ascent" | "network" | "tree";
export const SHAPE_INDEX: Record<Shape, number> = { lattice: 0, ascent: 1, network: 2, tree: 3 };

// Ordered by priority.
export const DISCIPLINES: {
  name: string;
  shape: Shape;
  title: string;
  copy: string;
  tags: string;
}[] = [
  {
    name: "Software Development",
    shape: "lattice",
    title: "Backend & distributed systems.",
    copy:
      "JWT-authenticated REST APIs, sub-second WebSocket sync and indexed data models — down to SIMD-optimised C++ when latency matters. Shipping to production at takeUforward; joining JUSPAY as an SDE intern.",
    tags: "Java · Spring Boot · C++ · Node.js · REST · MySQL · MongoDB · Docker",
  },
  {
    name: "AI · RAG · GenAI",
    shape: "network",
    title: "AI systems that reason over data.",
    copy:
      "Retrieval-augmented pipelines, LangGraph agents and vector search — from a 9-node natural-language-to-SQL workflow that cut prompt tokens by 85% to an HNSW engine written from scratch.",
    tags: "LangChain · LangGraph · RAG · ChromaDB · HNSW · FAISS · LLMs",
  },
  {
    name: "Competitive Programming",
    shape: "ascent",
    title: "Rated in public.",
    copy:
      "300+ contests across platforms — LeetCode Guardian (2362), Codeforces Expert (1818), CodeChef 4★ (1866) and a Meta Hacker Cup semi-final, global rank 186 of 20,000+.",
    tags: "C++ · Contests · Graphs · DP · Number theory · Greedy",
  },
  {
    name: "Problem Solving",
    shape: "tree",
    title: "Breaking hard problems down.",
    copy:
      "3000+ problems solved across platforms, and 100+ authored with optimal reference solutions — reasoning about edge cases and complexity bounds before writing a line.",
    tags: "DSA · Search · IDA* · Complexity analysis · Problem setting",
  },
];

export const PROJECTS: {
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  repo: string;
  live: string | null;
  paper?: string;
  image: string;
  imageLight?: string; // cover used in light mode (falls back to `image`)
  badge: string;
}[] = [
  {
    title: "DBQueryGPT",
    tagline: "Natural Language-to-SQL platform",
    description:
      "A 9-node LangGraph workflow turns plain English into SQL across 40+ MySQL tables. A two-stage RAG pipeline on ChromaDB cuts prompt tokens by 85%, with LLM-as-Judge validation at ~5s latency.",
    tech: ["LangGraph", "RAG", "ChromaDB", "MySQL", "Python", "React"],
    repo: "https://github.com/wsid24/DBQueryGPT",
    live: null,
    image: "/projects/dbquerygpt.svg",
    imageLight: "/projects/dbquerygpt-light.svg",
    badge: "AI / RAG",
  },
  {
    title: "SLATE — Collaborative Board",
    tagline: "Real-time collaborative whiteboard",
    description:
      "Multi-user whiteboard with JWT-authenticated REST APIs and sub-second WebSocket sync. Indexed MongoDB data models improved API response times by 30%.",
    tech: ["React", "Node.js", "Socket.IO", "MongoDB", "JWT"],
    repo: "https://github.com/wsid24/WB",
    live: "https://collaborativewhiteboard-five.vercel.app",
    image: "/projects/slate.svg",
    imageLight: "/projects/slate-light.svg",
    badge: "Full-stack · Real-time",
  },
  {
    title: "Rubik's Cube Solver",
    tagline: "Korf's IDA* algorithm",
    description:
      "3×3 simulator with BFS and IDDFS solving 8-move scrambles in under 3s. Korf's IDA* with pattern databases solves 13-move scrambles in 10s, cutting search states by 60%.",
    tech: ["C++", "CMake", "IDA*", "Pattern DBs"],
    repo: "https://github.com/wsid24/rubiks_cube",
    live: null,
    paper: "https://www.cs.princeton.edu/courses/archive/fall06/cos402/papers/korfrubik.pdf",
    image: "/rubik.jpg",
    badge: "Algorithms · C++",
  },
  {
    title: "HNSW Vector Search Engine",
    tagline: "From-scratch ANN search in C++",
    description:
      "A dependency-free C++ implementation of HNSW for approximate nearest-neighbour search over raw float embeddings — flat memory arena, ARM NEON SIMD acceleration, custom disk persistence and a lightweight JSON REST API. Zero external ANN libraries, benchmarked against FAISS, memory-safe under AddressSanitizer.",
    tech: ["C++", "ARM NEON SIMD", "CMake", "REST API", "ASan"],
    repo: "https://github.com/wsid24/HNSW-Vector-Search-Engine",
    live: null,
    paper: "https://arxiv.org/abs/1603.09320",
    image: "/projects/hnsw.svg",
    imageLight: "/projects/hnsw-light.svg",
    badge: "Systems · C++",
  },
  {
    title: "CourseForge",
    tagline: "Text-to-Course platform",
    description: "Text-to-Course platform, React, Node.js, Groq, Gemini, MongoDB, Redis, Auth0, LangChain.",
    tech: ["React", "Node.js", "Groq", "LangChain"],
    repo: "https://github.com/wsid24/Text-To-Course",
    live: "https://text2course-nu.vercel.app",
    image: "/projects/courseforge.svg",
    imageLight: "/projects/courseforge-light.svg",
    badge: "Full-stack · GenAI",
  },
  {
    title: "Orchestrate AI Support Agent",
    tagline: "HackerRank Orchestrate 2026 · Global Rank 151",
    description: "AI support agent architecture with hybrid retrieval — Python, LangChain, ChromaDB, Llama 3, Groq.",
    tech: ["Python", "LangChain", "Llama 3", "Groq"],
    repo: "https://github.com/wsid24/orchestrate_hackerrank",
    live: "https://www.linkedin.com/feed/update/urn:li:activity:7460983995749715970/",
    image: "/orchestrate.png",
    badge: "Hackathon · AI Agent",
  },
];

export const ACHIEVEMENTS = [
  {
    title: "Meta Hacker Cup — Semi-Finalist",
    organization: "Meta",
    rank: "Global Rank 186 / 20,000+",
    date: "Oct 2025",
    description:
      "Advanced to the semi-finals of the global programming competition, demonstrating advanced algorithmic problem-solving skills against top developers worldwide.",
    link: "https://drive.google.com/file/d/1fyfoUT58o77GQvvdOLx5EOk-yZCI_JSN/view?usp=sharing",
    linkLabel: "View certificate",
  },
  {
    title: "Barclays Hack-O-Hire — Finalist",
    organization: "Barclays",
    rank: "Top 100 of 25,000+ applicants",
    date: "2025",
    description:
      "Secured a finalist position in a highly competitive nationwide hackathon focused on building innovative fintech solutions.",
    link: "https://www.linkedin.com/posts/siddhant-wani-6059972a5_hackohire-teamgenify-barclayshackathon-ugcPost-7323579469355540483-EGRN",
    linkLabel: "LinkedIn",
  },
  {
    title: "HackerRank Orchestrate 2026",
    organization: "HackerRank",
    rank: "Global Rank 151",
    date: "May 2026",
    description:
      "Secured Global Rank 151 for an AI agent architecture — hybrid retrieval with Llama 3 and ChromaDB for complex multi-step queries.",
    link: "https://drive.google.com/file/d/1WoE9ROYWrkma7mOKqEWdrT484zrkU5Bj/view?usp=sharing",
    linkLabel: "View certificate",
  },
];

export const EDUCATION = [
  {
    institution: "Pune Institute of Computer Technology",
    degree: "BE — Artificial Intelligence & Data Science",
    score: "9.40",
    scoreLabel: "CGPA / 10",
    period: "Aug 2023 — May 2027",
    location: "Pune",
    highlight: true,
  },
  {
    institution: "Maharana Pratap High School",
    degree: "HSC — 12th Grade",
    score: "78%",
    scoreLabel: "HSC",
    period: "2021 — 2023",
    location: "Dhule",
  },
  {
    institution: "North Point School",
    degree: "ICSE Board — 10th Grade",
    score: "96%",
    scoreLabel: "ICSE",
    period: "2011 — 2021",
    location: "Dhule",
  },
];

export const EXPERIENCE: {
  company: string;
  logo?: string;
  monogram?: string; // shown in the logo tile when there's no logo image
  href: string;
  role: string;
  meta: string;
  period: string;
  status: "Current" | "Incoming" | "Completed";
  bullets: string[];
}[] = [
  {
    company: "JUSPAY",
    logo: "/logos/juspay.png",
    href: "https://juspay.io",
    role: "SDE Intern",
    meta: "",
    period: "From Jan 2027",
    status: "Incoming",
    bullets: ["Joining JUSPAY as a Software Development Engineer intern in January 2027."],
  },
  {
    company: "takeUforward",
    logo: "/logos/takeuforward.png",
    href: "https://takeuforward.org",
    role: "Software Engineering Intern",
    meta: "Problem Setting & Platform · Remote",
    period: "Oct 2026 — Present",
    status: "Current",
    bullets: [
      "Authored 100+ algorithmic problems with optimal C++ reference solutions, technical specs and complexity bounds.",
      "Engineered C++ and Python test generators and input validators for edge and TLE cases, cutting QA bugs by 35%.",
      "Deployed problem modules and custom judge checkers to the production platform via Git.",
    ],
  },
  {
    company: "In-house Internship (PICT – AI&DS)",
    logo: "/logos/pict.png",
    href: "https://pict.edu",
    role: "AI/ML Engineering Intern",
    meta: "Project: DBQueryGPT · Pune",
    period: "Feb 2026 — May 2026",
    status: "Completed",
    bullets: [
      "Built DBQueryGPT, a natural-language-to-SQL platform — architected the backend as a 9-node LangGraph workflow across 40+ MySQL tables.",
      "Built a two-stage RAG pipeline with ChromaDB vector search, reducing prompt token usage by 85%.",
      "Delivered the full-stack app (Python backend, React UI) with LLM-as-Judge query validation at 5s latency.",
    ],
  },
];

// Drop the photos into public/images/ with these names.
export const CLUB = {
  name: "PICT Coder's League",
  short: "PCL",
  lead: {
    role: "DSA & CP Lead",
    stats: [
      { value: "30+", label: "Students mentored" },
      { value: "3", label: "Contests organised" },
      { value: "50+", label: "Problems authored" },
      { value: "40%", label: "Less grading time" },
    ],
  },
  activities: [
    { title: "Contests", copy: "Creating and conducting contests — from setting the problems to running the round." },
    { title: "Post-Contest Discussions", copy: "PCDs that walk through every problem, the approaches and the editorial after a contest." },
    { title: "SIGs", copy: "Special Interest Group sessions that go deep on DSA and competitive programming topics." },
    { title: "Teaching", copy: "Sessions that take juniors from fundamentals to contest-ready." },
    { title: "Mentoring", copy: "Guiding juniors on how to practise, compete and prepare for placements." },
  ],
  session: {
    title: "Insights on Cracking a Dream Offer!",
    attendees: "200–250",
    copy: "A PCL session for juniors on what it takes to crack the dream offer — the preparation, the process and the lessons learned along the way.",
  },
  photos: {
    stage: "/images/talk-speaker.jpg", // speaking at the podium
    audience: "/images/talk-room.jpg", // the room
  },
};
