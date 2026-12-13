"use client";

import { useState } from "react";

const FOCUS_ITEMS = [
  {
    id: "RAG",
    label: "RAG",
    detail: "Hybrid vector retrieval tuned for production accuracy and low latency.",
    stack: "Qdrant · LangChain · FastAPI",
  },
  {
    id: "Voice Agents",
    label: "Voice Agents",
    detail: "Real-time telephony agents switching Malayalam, Hindi and English mid-call.",
    stack: "Pipecat · Sarvam · WebRTC",
  },
  {
    id: "Agentic AI",
    label: "Agentic AI",
    detail: "Bounded LangGraph workflows with verification and human-in-the-loop gates.",
    stack: "LangGraph · MCP · Tooling",
  },
] as const;

export default function HeroFocus() {
  const [active, setActive] = useState(0);
  const current = FOCUS_ITEMS[active];

  return (
    <div className="mt-6 max-w-[44ch]">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Core AI focus areas">
        {FOCUS_ITEMS.map((item, i) => {
          const isSelected = i === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-all ${
                isSelected
                  ? "border-accent bg-accent text-paper shadow-[0_8px_20px_-8px_rgba(59,43,255,0.65)]"
                  : "border-ink/15 bg-card/75 text-ink-2 backdrop-blur-sm hover:border-ink/40 hover:bg-card"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-live="polite"
        className="mt-3.5 rounded-2xl border border-line bg-card/75 px-4 py-3 backdrop-blur-md"
      >
        <p className="text-sm font-medium leading-snug text-ink">{current.detail}</p>
        <p className="mt-1 font-mono text-[11px] text-accent">{current.stack}</p>
      </div>
    </div>
  );
}
