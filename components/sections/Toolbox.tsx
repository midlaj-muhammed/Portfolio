"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SectionLabel } from "@/components/ui/primitives";
import { skills, type SkillLevel } from "@/content/experience";
import { moreProjects, projects } from "@/content/projects";


type Filter = "all" | SkillLevel;

const levels: Record<SkillLevel, { label: string; blurb: string; dot: string }> = {
  core: { label: "Core", blurb: "Daily driver, shipped to production", dot: "bg-accent" },
  working: { label: "Working", blurb: "Used on real projects", dot: "bg-ink/60" },
  exploring: { label: "Exploring", blurb: "Learning and experimenting", dot: "border border-ink/50 bg-transparent" },
};

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "core", label: "Core" },
  { id: "working", label: "Working" },
  { id: "exploring", label: "Exploring" },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function matcher(tool: string) {
  const re = new RegExp(`^${esc(tool)}(\\s+v?[\\d.]+)?(\\s*/.*)?$`, "i");
  return (entry: string) => re.test(entry.trim());
}

function usedIn(tool: string) {
  const match = matcher(tool);
  const full = projects
    .filter((p) => p.stack.some(match))
    .map((p) => ({ title: p.title, href: `/work/${p.slug}`, external: false }));
  const mini = moreProjects
    .filter((p) => p.stack.split("·").some(match))
    .map((p) => ({ title: p.title, href: p.href, external: true }));
  return [...full, ...mini];
}

export default function Toolbox() {
  const all = useMemo(() => skills.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group }))), []);
  const [active, setActive] = useState(all.find((s) => s.level === "core")?.name ?? all[0].name);
  const [filter, setFilter] = useState<Filter>("all");

  const current = all.find((s) => s.name === active) ?? all[0];
  const related = useMemo(() => usedIn(current.name), [current.name]);
  const pairs = useMemo(
    () => all.filter((s) => s.group === current.group && s.name !== current.name && s.level !== "exploring").slice(0, 4),
    [all, current],
  );
  const counts = useMemo(
    () => ({
      all: all.length,
      core: all.filter((s) => s.level === "core").length,
      working: all.filter((s) => s.level === "working").length,
      exploring: all.filter((s) => s.level === "exploring").length,
    }),
    [all],
  );

  return (
    <section id="toolbox" className="container-x pb-24 md:pb-36">
      <SectionLabel index="04">Toolbox</SectionLabel>
      <h2 data-reveal="lines" className="display mt-8 max-w-[14ch] text-[clamp(3rem,7vw,7rem)]">
        The stack I ship with
      </h2>
      <p className="mt-6 max-w-xl text-lg text-ink-2">
        Production tools first, experiments marked. Pick any tool to see where I&apos;ve used it.
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <div role="group" aria-label="Filter by proficiency" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors duration-300 ${
                filter === f.id ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink"
              }`}
            >
              {f.label} <span className="opacity-60">{counts[f.id]}</span>
            </button>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted" aria-label="Legend">
          {(Object.keys(levels) as SkillLevel[]).map((l) => (
            <li key={l} className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${levels[l].dot}`} aria-hidden="true" />
              {levels[l].label}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="border-t border-ink md:col-span-8">
          {skills.map((g) => (
            <div key={g.group} className="grid gap-4 border-b border-line py-6 md:grid-cols-8">
              <h3 className="label pt-2 text-muted md:col-span-2">
                {g.group} <span className="tabular-nums opacity-60">· {g.items.length}</span>
              </h3>
              <ul data-reveal="stagger" className="flex flex-wrap gap-2 md:col-span-6">
                {g.items.map((s) => {
                  const dimmed = filter !== "all" && s.level !== filter;
                  const selected = s.name === current.name;
                  return (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setActive(s.name)}
                        onMouseEnter={() => setActive(s.name)}
                        onFocus={() => setActive(s.name)}
                        className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          selected
                            ? "border-accent bg-accent text-paper"
                            : "border-ink/15 bg-card hover:border-accent"
                        } ${dimmed ? "opacity-25" : "opacity-100"}`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${selected ? "bg-paper" : levels[s.level].dot}`}
                          aria-hidden="true"
                        />
                        {s.name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <aside className="md:col-span-4" aria-live="polite">
          <div className="md:sticky md:top-32">
            <div key={current.name} className="panel-in rounded-3xl border border-line bg-card p-7 md:p-8">
              <p className="label text-muted">{current.group}</p>
              <h3 className="display mt-3 text-[clamp(2.2rem,3.4vw,3.2rem)]">{current.name}</h3>
              <p className="mt-4 flex items-center gap-2 text-sm">
                <span className={`size-2 rounded-full ${levels[current.level].dot}`} aria-hidden="true" />
                <span className="font-semibold">{levels[current.level].label}</span>
                <span className="text-muted">· {levels[current.level].blurb}</span>
              </p>
              {current.note && <p className="mt-5 text-ink-2">{current.note}</p>}

              {related.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="label text-muted">Used in</p>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                    {related.map((r) => (
                      <li key={r.title}>
                        {r.external ? (
                          <a href={r.href} target="_blank" rel="noopener noreferrer" className="link-u">
                            {r.title} ↗
                          </a>
                        ) : (
                          <Link href={r.href} className="link-u" data-cursor="Read">
                            {r.title} →
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pairs.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="label text-muted">Pairs well with</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {pairs.map((p) => (
                      <li key={p.name}>
                        <button
                          type="button"
                          onClick={() => setActive(p.name)}
                          className="rounded-full border border-ink/15 px-3 py-1 text-sm transition-colors duration-300 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          {p.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
