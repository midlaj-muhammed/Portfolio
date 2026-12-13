export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const profile = {
  name: "Muhammed Midlaj",
  first: "Muhammed",
  last: "Midlaj",
  role: "AI Engineer",
  focus: ["RAG", "Voice Agents", "Agentic AI"],
  location: "Calicut, Kerala, India",
  city: "Calicut",
  timezone: "Asia/Kolkata",
  tagline: "Building practical AI that solves real-world problems.",
  email: "midlajvalappil@gmail.com",
  resume: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/resume.pdf`,
  availability: "Available for new opportunities",
  year: 2026,
  socials: [
    { label: "LinkedIn", handle: "in/midlajvalappil", href: "https://www.linkedin.com/in/midlajvalappil/" },
    { label: "GitHub", handle: "midlaj-muhammed", href: "https://github.com/midlaj-muhammed/" },
    { label: "X", handle: "@midlaj_valappil", href: "https://x.com/midlaj_valappil" },
    { label: "Instagram", handle: "@ft.midlaaj", href: "https://instagram.com/ft.midlaaj/" },
  ],
  about:
    "I'm an AI engineer at Codely.ai in Kozhikode. I build retrieval pipelines that find the right answer, voice agents that switch between Malayalam, Hindi and English mid-call, and agentic workflows that take repetitive work off people's desks. I care less about demos and more about systems that hold up in production: measured, observable and safe to hand to a real user.",
  stats: [
    { value: "1+", label: "years shipping production AI" },
    { value: "50+", label: "public repositories on GitHub" },
    { value: "04", label: "certifications across AI, security and data" },
    { value: "01", label: "national hackathon win, Bangalore" },
  ],
} as const;

export const marquee = [
  "Retrieval-Augmented Generation",
  "Voice Agents",
  "Agentic Workflows",
  "LangGraph",
  "Vector Search",
  "FastAPI",
  "Next.js",
  "Security",
];
