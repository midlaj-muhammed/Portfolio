"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";

type Lang = "en" | "ml" | "hi";

const SAMPLES: Record<
  Lang,
  {
    code: string;
    label: string;
    bcp47: string;
    line: string;
    gloss?: string;
    latency: string;
  }
> = {
  en: {
    code: "EN",
    label: "English",
    bcp47: "en-IN",
    line: "Hi, I'm Midlaj. I build RAG pipelines and voice agents that hold up in production.",
    latency: "180ms · Pipecat",
  },
  ml: {
    code: "ML",
    label: "Malayalam",
    bcp47: "ml-IN",
    line: "ഹായ്, ഞാൻ മിദ്‌ലാജ്. പ്രൊഡക്ഷനിൽ വർക്ക് ചെയ്യുന്ന AI സിസ്റ്റങ്ങളാണ് ഞാൻ നിർമ്മിക്കുന്നത്.",
    gloss: "Hi, I'm Midlaj — building AI systems that hold up in production.",
    latency: "210ms · Sarvam STT",
  },
  hi: {
    code: "HI",
    label: "Hindi",
    bcp47: "hi-IN",
    line: "हाय, मैं मिदलाज हूँ। मैं प्रोडक्शन-रेडी RAG और वॉइस एजेंट्स बनाता हूँ।",
    gloss: "Hi, I'm Midlaj — building production-ready RAG and voice agents.",
    latency: "195ms · Mid-call switch",
  },
};

const BARS = [0.35, 0.72, 0.5, 0.95, 0.64, 0.88, 0.42, 0.92, 0.58, 0.78, 0.46, 0.85, 0.52, 0.68, 0.4];

export default function VoiceGreeting() {
  const [lang, setLang] = useState<Lang>("en");
  const [playing, setPlaying] = useState(false);
  const [wordCount, setWordCount] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const sample = SAMPLES[lang];
  const words = sample.line.split(" ");

  const stopPlayback = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
    setWordCount(null);
  };

  const startPlayback = (targetLang: Lang) => {
    stopPlayback();
    const target = SAMPLES[targetLang];
    const targetWords = target.line.split(" ");
    setPlaying(true);
    setWordCount(1);

    let count = 1;
    timerRef.current = window.setInterval(() => {
      count += 1;
      if (count >= targetWords.length) {
        setWordCount(targetWords.length);
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        window.setTimeout(() => {
          setPlaying(false);
          setWordCount(null);
        }, 1200);
        return;
      }
      setWordCount(count);
    }, 150);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        const utter = new SpeechSynthesisUtterance(target.line);
        utter.lang = target.bcp47;
        utter.rate = 1.02;
        window.speechSynthesis.speak(utter);
      } catch {
        // Visual waveform + streaming transcript still run if speech synthesis is unavailable.
      }
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggle = () => {
    if (playing) stopPlayback();
    else startPlayback(lang);
  };

  const handleLang = (next: Lang) => {
    setLang(next);
    if (playing) startPlayback(next);
    else setWordCount(null);
  };

  const visibleText = wordCount === null ? sample.line : words.slice(0, wordCount).join(" ");

  return (
    <div className="mt-6 max-w-[44ch] rounded-2xl border border-line bg-card/85 p-4 shadow-[0_14px_34px_-24px_rgba(13,13,11,0.35)] backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span
              className={`absolute inline-flex size-full rounded-full bg-signal opacity-75 ${
                playing ? "animate-ping" : ""
              }`}
            />
            <span className="relative inline-flex size-2 rounded-full bg-signal" />
          </span>
          <span className="label text-ink-2">Voice Agent · {sample.latency}</span>
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Switch voice language">
          {(Object.keys(SAMPLES) as Lang[]).map((key) => {
            const active = lang === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleLang(key)}
                aria-pressed={active}
                className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                  active ? "bg-accent text-paper" : "text-muted hover:bg-paper-2 hover:text-ink"
                }`}
              >
                {SAMPLES[key].code}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-3">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={playing ? `Stop ${sample.label} voice preview` : `Play ${sample.label} voice preview`}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-colors hover:bg-accent"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-[1px]" />}
        </button>

        <div
          className="flex h-9 flex-1 items-center gap-[3px] overflow-hidden rounded-xl border border-line bg-paper/70 px-3"
          aria-hidden="true"
        >
          {BARS.map((height, i) => (
            <span
              key={i}
              className={`w-full rounded-full transition-all duration-300 ${
                playing ? "greeting-bar bg-accent" : "bg-ink/25"
              }`}
              style={{
                height: `${Math.round(height * 100)}%`,
                animationDelay: `${i * 70}ms`,
              }}
            />
          ))}
        </div>

        <Volume2 className={`size-4 shrink-0 ${playing ? "text-accent" : "text-muted"}`} aria-hidden="true" />
      </div>

      <p className="mt-3 min-h-[2.75rem] text-sm leading-relaxed text-ink" aria-live="polite">
        “{visibleText}”
      </p>

      <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-2.5 text-xs text-muted">
        <span className="truncate">{sample.gloss ?? "Deterministic mid-call language tracker"}</span>
        <Link href="/blog/voice-agent-language-switching" className="shrink-0 font-mono text-[11px] text-accent hover:underline">
          How it works →
        </Link>
      </div>
    </div>
  );
}
