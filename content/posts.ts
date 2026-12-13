export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "code"; text: string }
  | { type: "quote"; text: string };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  body: Block[];
};

export const posts: Post[] = [
  {
    slug: "agents-should-not-touch-main",
    title: "Your AI agent should never touch main",
    excerpt: "What I learned designing CodexFlow: treat the model as one untrusted step in a pipeline, not as the pipeline.",
    date: "2026-09-22",
    tags: ["Agentic AI", "DevTools"],
    body: [
      {
        type: "p",
        text: "Coding agents are good enough now that the interesting question is no longer whether they can write code. It is what happens between the model producing a diff and that diff landing on a branch your team depends on.",
      },
      { type: "h2", text: "The gap" },
      {
        type: "p",
        text: "When you give an agent direct access to a repository, you lose four things at once: you cannot see the plan before code changes, changes are not isolated, test results are often the model's claim rather than a real run, and delivery is hard to trace afterwards.",
      },
      { type: "h2", text: "A pipeline, not a prompt" },
      {
        type: "p",
        text: "CodexFlow puts a supervisor in front of the agents and routes every task through explicit stages. Each stage has one job and produces an artefact the next stage can check.",
      },
      { type: "code", text: "Task → Planner → Coder → Reviewer → Tester → Repair → Risk → Human approval → PR → SHA check" },
      {
        type: "ul",
        items: [
          "Every change runs in its own git worktree, so main is never the scratchpad.",
          "Tests are executed and their exit codes recorded. A model saying “tests pass” counts for nothing.",
          "A failed test triggers a bounded repair loop instead of an open-ended retry.",
          "A human approves with the plan, diff, test output and risk in front of them.",
        ],
      },
      { type: "h2", text: "Verify the delivery too" },
      {
        type: "p",
        text: "The last check surprised me with how often it mattered. A pull request only counts as delivered when the local commit SHA, the remote branch head and the PR head SHA all agree. Anything else means something moved underneath you.",
      },
      {
        type: "quote",
        text: "The model is one untrusted step. The pipeline around it is what makes the output trustworthy.",
      },
      {
        type: "p",
        text: "None of this makes the model smarter. It makes its mistakes visible, small and reversible, which in production is worth more.",
      },
    ],
  },
  {
    slug: "voice-agent-language-switching",
    title: "Switching languages mid-call: notes from a Malayalam + Hindi voice agent",
    excerpt: "Why I replaced “let the LLM figure out the language” with a small deterministic tracker, and what that fixed.",
    date: "2026-08-10",
    tags: ["Voice AI", "Pipecat"],
    body: [
      {
        type: "p",
        text: "Callers in Kerala rarely stick to one language. A sentence starts in Malayalam, picks up English nouns and sometimes finishes in Hindi. A voice agent that handles real Indian telephony has to follow along without making the caller feel odd.",
      },
      { type: "h2", text: "The stack" },
      {
        type: "ul",
        items: [
          "Pipecat to orchestrate the real-time audio pipeline.",
          "Sarvam speech-to-text, tuned for Indian languages.",
          "An LLM layer with fallback across providers (Groq, OpenRouter), so one outage doesn't drop the call.",
          "Human transfer as a first-class path, not an error state.",
        ],
      },
      { type: "h2", text: "Don't ask the LLM which language it is" },
      {
        type: "p",
        text: "My first version let the model infer the reply language from the transcript. It mostly worked, which is the dangerous kind of working. One English loan word could flip the whole reply.",
      },
      {
        type: "p",
        text: "The fix was a small deterministic tracker. It counts language evidence across the last few turns and switches only when the evidence is sustained. The LLM is told the language; it doesn't decide it.",
      },
      { type: "code", text: "turn → detect script + lexicon hits → update rolling window → switch only if threshold held for N turns" },
      { type: "h2", text: "What it fixed" },
      {
        type: "p",
        text: "Replies stopped flickering between languages, prompts got shorter, and every switch became something I could log, test and explain. The general lesson: when a behaviour must be predictable, take it away from the model and give it a rule.",
      },
    ],
  },
  {
    slug: "fix-what-is-reachable",
    title: "Fix what's reachable: cutting CVE noise in RiskRadar",
    excerpt: "Most dependency alerts never touch running code. Ranking by exploit likelihood and reachability changes what you fix first.",
    date: "2026-06-20",
    tags: ["Security", "Supply chain"],
    body: [
      {
        type: "p",
        text: "Run any dependency scanner on a medium-sized project and you get a wall of red. Teams learn to ignore it, and that is exactly how the one vulnerability that matters gets through.",
      },
      { type: "h2", text: "Three signals instead of one" },
      {
        type: "ul",
        items: [
          "OSV tells you a vulnerable version is installed.",
          "EPSS estimates how likely it is to be exploited in the wild, and CISA KEV says whether it already is.",
          "Reachability (a lightweight VEX) asks whether your code actually imports the affected package.",
        ],
      },
      {
        type: "p",
        text: "Each signal alone is noisy. Together they sort a list of hundreds into a handful worth fixing today.",
      },
      { type: "h2", text: "Put it where developers already are" },
      { type: "code", text: "npx riskradar-cli scan ./my-app --fail-on high --json" },
      {
        type: "p",
        text: "The CLI exits non-zero above a severity you choose, so it becomes a CI gate with one line. The dashboard adds blast radius and an audit receipt for every decision.",
      },
      { type: "h2", text: "Humans approve, machines do the typing" },
      {
        type: "p",
        text: "RiskRadar can plan a fix and open a pull request, but only after someone approves it in Telegram. Automation proposes; a person decides. For security changes, that line felt non-negotiable.",
      },
    ],
  },
];

export const readingTime = (post: Post) => {
  const words = post.body
    .map((b) => ("text" in b ? b.text : b.items.join(" ")))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
