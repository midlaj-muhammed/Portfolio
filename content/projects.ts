import { asset } from "@/lib/asset";

export type AppScreen = { src: string; alt: string; tone?: "light" | "dark" };

export type Project = {
  slug: string;
  title: string;
  kicker: string;
  year: number;
  summary: string;
  role: string;
  stack: string[];
  live?: string;
  liveLabel?: string;
  repo: string;
  extra?: { label: string; href: string };
  image: string;
  screens?: AppScreen[];
  frameLabel?: string;
  problem: string;
  highlights: string[];
  flow: string[];
  notes: string;
};

const gh = (repo: string) => `https://github.com/midlaj-muhammed/${repo}`;

export const projects: Project[] = [
  {
    slug: "riskradar",
    title: "RiskRadar",
    kicker: "Supply-chain security",
    year: 2026,
    summary: "Finds the CVEs that actually reach your code, plans the fix, and ships it behind human approval.",
    role: "Solo builder: product, backend, CLI, dashboard",
    stack: ["TypeScript", "Next.js", "Node.js", "OSV", "EPSS", "CISA KEV", "MCP", "Telegram"],
    live: "https://tryriskradar.vercel.app",
    repo: gh("RiskRadar"),
    extra: { label: "npm", href: "https://www.npmjs.com/package/riskradar-cli" },
    image: asset("/projects/riskradar.webp"),
    problem:
      "Dependency scanners flood teams with vulnerability alerts, most of which never touch running code. Teams either ignore the noise or lose days triaging it, and the real risks hide in the pile.",
    highlights: [
      "Scans Node.js and Python projects against live OSV data, from the dashboard or with `npx riskradar-cli scan`.",
      "Enriches every finding with EPSS exploit probability and CISA KEV status to rank what matters first.",
      "Tags each finding with reachability (VEX-lite) so packages your code actually imports get fixed first.",
      "Shows blast radius and records audit receipts for every decision.",
      "Gates remediation through Telegram human-in-the-loop approval before any pull request is opened.",
      "Reports unconfigured integrations as `not_configured`, so the dashboard never pretends.",
    ],
    flow: ["Inventory", "OSV scan", "EPSS + KEV", "Reachability", "Plan fix", "Human approval", "Pull request"],
    notes:
      "The CLI exits non-zero with `--fail-on high`, which makes it a drop-in CI gate. The hardest part was being honest about state: every integration either runs for real or says so.",
  },
  {
    slug: "calorai",
    title: "CalorAI",
    kicker: "Mobile app · Vision AI",
    year: 2026,
    summary: "Snap a photo of your meal and get calories and macros in seconds. A cross-platform nutrition tracker powered by Gemini.",
    role: "Solo builder: mobile app, AI backend, data sync",
    stack: ["React Native", "Expo", "TypeScript", "Node.js / Express", "Gemini 2.5 Flash", "Firebase"],
    live: "https://calor-ai-web-tau.vercel.app/",
    liveLabel: "Get the app",
    repo: gh("CalorAI"),
    image: asset("/projects/calorai/food-analysis.webp"),
    frameLabel: "CalorAI · React Native app",
    screens: [
      { src: asset("/projects/calorai/onboarding.webp"), alt: "CalorAI onboarding screen", tone: "dark" },
      { src: asset("/projects/calorai/log-food.webp"), alt: "CalorAI Log Food screen with the AI food scanner" },
      { src: asset("/projects/calorai/food-analysis.webp"), alt: "CalorAI food analysis results with detected items and macros" },
      { src: asset("/projects/calorai/progress-screen.webp"), alt: "CalorAI progress screen with weekly charts" },
    ],
    problem:
      "Calorie tracking fails because logging is tedious. Searching food databases and weighing portions for every meal is why most people give up within a week.",
    highlights: [
      "Photograph a meal and Gemini 2.5 Flash returns the detected items with calories, protein, carbs and fat, ready to review and log.",
      "Or describe it in plain language, like `300g grilled chicken with rice`, and let AI parse it.",
      "Dynamic calorie targets from maintenance calories and your goal: lose, maintain or gain.",
      "Hydration, intermittent fasting and workout logging in one app, with 7-day calorie and macro charts.",
      "An AI recipe generator for high-protein, low-carb, vegetarian or quick meals.",
      "Firebase Auth with Google Sign-In, Firestore backup, fast local caching and a secure data wipe on logout.",
    ],
    flow: ["Snap meal", "Express API", "Gemini 2.5 Flash", "Items + macros", "Review", "Log + sync"],
    notes:
      "Users review the detected items before anything is logged. Treating the model's output as a suggestion, not a fact, kept the numbers honest and made the AI feel like an assistant.",
  },
  {
    slug: "replay",
    title: "Replay",
    kicker: "Semantic search · CLI",
    year: 2026,
    summary: "An AI memory layer for your terminal, so you never have to work out the same fix twice.",
    role: "Solo builder: CLI, indexing, packaging",
    stack: ["Python", "Embeddings", "Hugging Face", "OpenAI", "PyPI"],
    live: "https://replay-ai-memory-layer-for-humanity.vercel.app/",
    repo: gh("Replay-AI_Memory_Layer_for_Humanity"),
    extra: { label: "PyPI", href: "https://pypi.org/project/replay-ai/" },
    image: asset("/projects/replay.webp"),
    problem:
      "Developers solve the same problems again and again because shell history is only searchable by exact text, not by what you meant.",
    highlights: [
      "Install with `pip install replay-ai`, then index with `replay init`.",
      "Reads Atuin, bash and zsh history, and merges all sources if you want.",
      "Lets you search in plain language, like `replay search \"how did I fix Docker\"`.",
      "Ranks matches with a similarity score, working directory, exit code and time.",
      "Works with a free Hugging Face token or an OpenAI key.",
    ],
    flow: ["Shell history", "Normalise", "Embed", "Index", "Natural-language query", "Ranked matches"],
    notes:
      "Exit codes turned out to be a strong signal. A command that ended with `exit:0` is usually the fix, and the failures before it are usually the attempts.",
  },
  {
    slug: "carvalue-uae",
    title: "CarValue UAE",
    kicker: "Machine learning · Pricing",
    year: 2026,
    summary: "Instant market value in AED for used cars, trained on 10,000+ real UAE listings.",
    role: "Solo builder: model, API, frontend",
    stack: ["Python", "XGBoost", "FastAPI", "React", "TypeScript"],
    live: "https://trycarvalue.vercel.app",
    repo: gh("carvalue-uae"),
    image: asset("/projects/carvalue.webp"),
    problem:
      "Used-car prices in the UAE vary widely across emirates, makes and listing density. Sellers and buyers have no quick, honest reference point.",
    highlights: [
      "An XGBoost regressor trained on 10,000+ listings across all seven emirates.",
      "Covers 65 makes, from Toyota and Nissan to BMW and Mercedes-Benz.",
      "Confidence tiers (High / Medium / Low) based on listing volume per make and model.",
      "A FastAPI backend with full OpenAPI, Swagger and ReDoc documentation.",
      "A mobile-first editorial frontend with smart defaults to reduce form friction.",
    ],
    flow: ["Listings", "Cleaning", "Features", "XGBoost", "Confidence tier", "FastAPI", "React UI"],
    notes:
      "Showing a confidence tier alongside the price did more for trust than squeezing out another point of accuracy. Users can see when the model is guessing.",
  },
  {
    slug: "faceattend",
    title: "FaceAttend",
    kicker: "Computer vision · Privacy",
    year: 2026,
    summary: "A privacy-first attendance system that replaces roll call with a glance. Face recognition runs entirely in the browser.",
    role: "Solo builder: CV pipeline, app, data model",
    stack: ["TypeScript", "TensorFlow.js", "React", "WebRTC"],
    live: "https://face-attend-ai-powered-attendance-s.vercel.app/",
    repo: gh("FaceAttend-AI-Powered-Attendance-System"),
    image: asset("/projects/faceattend.webp"),
    problem:
      "Manual roll calls waste class time, while most face-recognition systems upload biometric photos to someone else's server.",
    highlights: [
      "Recognition runs client-side with TensorFlow.js, so photos never leave the device.",
      "Stores only encrypted 128-dimensional face descriptors, never images.",
      "Blink-based liveness detection blocks photo and video spoofing.",
      "Verifies identity in under a second on any device with a webcam.",
      "Zero AI infrastructure cost, because the browser does the inference.",
    ],
    flow: ["Webcam", "Face detection", "Liveness check", "128-d descriptor", "Match", "Mark present"],
    notes: "Moving inference to the client was a privacy decision first, and it turned out to be the cost decision too.",
  },
  {
    slug: "bidrank",
    title: "BidRank",
    kicker: "Realtime SaaS · Payments",
    year: 2026,
    summary: "A live pay-to-rank leaderboard where founders bid for visibility and rankings update instantly for every visitor.",
    role: "Solo builder: product, realtime backend, payments",
    stack: ["Next.js 16", "React 19", "Convex", "Razorpay", "Tailwind CSS v4", "TypeScript"],
    live: "https://bidrank-live.vercel.app",
    repo: gh("bidrank"),
    image: asset("/projects/bidrank.webp"),
    problem:
      "Product directories rank listings in ways nobody can see. Founders pay for placement without knowing what it bought or how long it will last.",
    highlights: [
      "A realtime leaderboard on Convex, ranked by cumulative bid, with earliest-bid tie-breaks.",
      "Incremental pricing: founders pay only the difference to climb, never the full amount again.",
      "A verified Razorpay pipeline with server-side orders, HMAC-SHA256 signature checks and idempotent webhooks.",
      "Outbound click attribution through `/go/[productId]` redirects, plus a live feed of rank movements.",
      "An admin portal with revenue metrics, listing suspend and restore, and seeding tools.",
    ],
    flow: ["List product", "Place bid", "Razorpay order", "Verify signature", "Idempotent webhook", "Live re-rank"],
    notes:
      "Rankings only move after a verified payment, never on the client's word. Making the webhook idempotent means a retried payment event can never count a bid twice.",
  },
];

export type MiniProject = { title: string; summary: string; year: number; stack: string; href: string; image?: string };

export const moreProjects: MiniProject[] = [
  {
    title: "Enterprise RAG Chatbot",
    summary: "Django + React RAG over company data with LangGraph, Qdrant and PII redaction",
    year: 2026,
    stack: "Django · React · Gemini · Qdrant",
    href: gh("AI-Powered-RAG-Chatbot"),
  },
  {
    title: "LeafLens",
    summary: "AI plant identification from a photo or a description, with care guides",
    year: 2026,
    stack: "TypeScript · Vision AI · Clerk",
    href: "https://leaf-lens-one.vercel.app",
    image: asset("/projects/leaflens.webp"),
  },
  {
    title: "IdeaStruct",
    summary: "Turns a rough app idea into a structured technical blueprint with Gemini",
    year: 2025,
    stack: "Next.js · Supabase · Gemini",
    href: "https://idea-struct.vercel.app",
    image: asset("/projects/ideastruct.webp"),
  },
  {
    title: "VeedUndo",
    summary: "Kerala's hyperlocal rental board for houses, apartments and rooms",
    year: 2026,
    stack: "Next.js · TypeScript",
    href: "https://veedundo.vercel.app",
    image: asset("/projects/veedundo.webp"),
  },
  {
    title: "WriteGenuine",
    summary: "Detects AI-generated text, checks plagiarism and humanises drafts",
    year: 2025,
    stack: "TypeScript · NLP",
    href: "https://writegenuine.netlify.app/",
    image: asset("/projects/writegenuine.webp"),
  },
  {
    title: "Explainable AI Credit Scoring",
    summary: "Predicts credit default risk and explains each decision",
    year: 2025,
    stack: "Python · scikit-learn · Streamlit",
    href: "https://explainable-ai-credit-scoring.streamlit.app/",
  },
];

export const githubProfile = "https://github.com/midlaj-muhammed";
