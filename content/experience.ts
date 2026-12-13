export type Role = {
  period: string;
  title: string;
  org: string;
  place: string;
  points: string[];
  current?: boolean;
};

export const experience: Role[] = [
  {
    period: "Mar 2026 — Now",
    title: "AI Engineer",
    org: "Codely.ai",
    place: "Kozhikode",
    current: true,
    points: [
      "Build RAG pipelines with vector databases, LangChain and LLMs, tuning retrieval quality and latency for production.",
      "Develop multilingual voice agents for customer support with real-time conversation across languages.",
      "Design agentic workflows that automate support, lead qualification and business processes.",
    ],
  },
  {
    period: "Jan — Mar 2026",
    title: "Full-Stack AI Developer Intern",
    org: "Scanntek IT Solutions",
    place: "KINFRA, Kozhikode",
    points: [
      "Built an enterprise RAG chatbot with Django 5, React 19, Gemini 2.5 Flash, Qdrant, Redis, PostgreSQL and Docker.",
      "Implemented a cyclic LangGraph agent flow with Presidio PII redaction and Keycloak authentication.",
      "Migrated the vector store from Weaviate to Qdrant and documented deployment on Oracle Cloud.",
    ],
  },
  {
    period: "Nov — Dec 2025",
    title: "Software Development Engineer Intern",
    org: "Bluestock Fintech",
    place: "India",
    points: ["Worked on REST APIs (Node.js, Django), React and Next.js frontends, and PostgreSQL."],
  },
];

export const education = [
  { period: "2026 — 2028", title: "MCA, Artificial Intelligence", org: "Indira Gandhi National Open University", note: "Pursuing" },
  {
    period: "2023 — 2026",
    title: "BCA, AI, ML & Robotics",
    org: "Yenepoya University",
    note: "First Class with Distinction",
  },
];

export const certifications = [
  "CompTIA Security+",
  "IBM RAG and Agentic AI",
  "Microsoft Power BI",
  "AI Product Management",
];

export const achievements = ["National hackathon winner, Bangalore", "ET AI Hackathon 2026", "YUKTHI ’26 CTF"];

export type SkillLevel = "core" | "working" | "exploring";
export type Skill = { name: string; level: SkillLevel; note?: string };

const core = (name: string, note?: string): Skill => ({ name, level: "core", note });
const working = (name: string, note?: string): Skill => ({ name, level: "working", note });
const exploring = (name: string, note?: string): Skill => ({ name, level: "exploring", note });

export const skills: { group: string; items: Skill[] }[] = [
  {
    group: "AI / ML",
    items: [
      core("RAG", "Production retrieval pipelines at Codely.ai and an enterprise RAG chatbot at Scanntek."),
      core("LLM apps"),
      core("LangChain", "RAG pipelines tuned for retrieval quality and latency at Codely.ai."),
      core("LangGraph", "Cyclic agent flow with Presidio PII redaction at Scanntek."),
      working("CrewAI"),
      working("Pipecat"),
      working("XGBoost"),
      working("NLP"),
      core("Qdrant", "Migrated the vector store from Weaviate to Qdrant at Scanntek."),
      working("Weaviate", "Original vector store at Scanntek, replaced during the Qdrant migration."),
      working("ChromaDB"),
    ],
  },
  { group: "Languages", items: [core("Python"), core("TypeScript"), working("SQL")] },
  {
    group: "Backend",
    items: [
      core("FastAPI"),
      core("Django", "Django 5 behind the Scanntek RAG chatbot; REST APIs at Bluestock."),
      working("Node.js", "REST APIs at Bluestock."),
      exploring("NestJS"),
      core("REST"),
    ],
  },
  {
    group: "Frontend",
    items: [
      core("React", "React 19 chat interface at Scanntek."),
      core("Next.js", "Frontends at Bluestock and most of my own projects."),
      core("Tailwind CSS"),
    ],
  },
  {
    group: "Data & Infra",
    items: [
      working("PostgreSQL", "Used at both Scanntek and Bluestock."),
      working("Redis", "Part of the Scanntek RAG stack."),
      working("Docker", "Containerised the Scanntek stack and documented deployment on Oracle Cloud."),
      exploring("AWS"),
      working("Vercel"),
    ],
  },
  {
    group: "Security",
    items: [working("SOC automation"), working("CTF", "YUKTHI \u201926 CTF."), exploring("Vulnerability research")],
  },
];

export type PathArt = "ai" | "stack" | "code" | "cap" | "grad";
export type PathStop = {
  ghost: string;
  label: string;
  range: string;
  title: string;
  org: string;
  blurb: string;
  tags: string[];
  art: PathArt;
};

export const pathStops: PathStop[] = [
  {
    ghost: "2026",
    label: "Now",
    range: "Mar 2026 to now",
    title: "AI Engineer",
    org: "Codely.ai",
    blurb: "RAG pipelines, multilingual voice agents and agentic workflows for support and lead qualification.",
    tags: ["RAG", "Voice agents", "LangChain"],
    art: "ai",
  },
  {
    ghost: "2026",
    label: "Jan 26",
    range: "Jan to Mar 2026",
    title: "Full-Stack AI Developer Intern",
    org: "Scanntek IT Solutions",
    blurb: "Enterprise RAG chatbot with a cyclic LangGraph flow, Presidio PII redaction and Keycloak auth.",
    tags: ["Django 5", "Qdrant", "LangGraph"],
    art: "stack",
  },
  {
    ghost: "2025",
    label: "Nov 25",
    range: "Nov to Dec 2025",
    title: "Software Development Engineer Intern",
    org: "Bluestock Fintech",
    blurb: "REST APIs in Node.js and Django, with React and Next.js frontends on PostgreSQL.",
    tags: ["Node.js", "Django", "Next.js"],
    art: "code",
  },
  {
    ghost: "2028",
    label: "2026-28",
    range: "2026 to 2028",
    title: "MCA, Artificial Intelligence",
    org: "Indira Gandhi National Open University",
    blurb: "Postgraduate study in AI alongside full-time work.",
    tags: ["Pursuing", "AI"],
    art: "cap",
  },
  {
    ghost: "2023",
    label: "2023",
    range: "2023 to 2026",
    title: "BCA, AI, ML & Robotics",
    org: "Yenepoya University",
    blurb: "First Class with Distinction. Hackathon and CTF wins on the side.",
    tags: ["Distinction", "Hackathon winner", "CTF"],
    art: "grad",
  },
];
