"use client";

import { useState, type FormEvent } from "react";
import { announcePlane } from "@/lib/plane-events";
import { profile } from "@/content/profile";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-xl border border-ink/15 bg-paper/70 px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:bg-card";

const mailto = (name: string, message: string) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${name || "your portfolio"}`)}&body=${encodeURIComponent(message)}`;

export default function ContactForm({ firstFieldId = "cf-name" }: { firstFieldId?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    setNote("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        form.reset();
        setStatus("sent");
        announcePlane("sent");
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 404 || body.error === "not_configured") {
        setStatus("idle");
        setNote("Opening your mail app to send directly.");
        window.location.href = mailto(data.name, data.message);
        return;
      }
      setStatus("error");
      setNote(
        body.error === "rate_limited"
          ? "Too many messages from this connection. Try again in a few minutes."
          : (body.error ?? "Something went wrong. Please email me directly."),
      );
    } catch {
      setStatus("error");
      setNote("Network error. Please email me directly.");
    }
  };

  if (status === "sent") {
    return (
      <div className="py-6 text-center" role="status">
        <p className="text-2xl font-semibold tracking-tight">Message received.</p>
        <p className="mt-2 text-muted">Thanks for writing. I&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-3 text-left">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="label text-muted">Name</span>
          <input id={firstFieldId} name="name" required maxLength={80} autoComplete="name" placeholder="Your name" className={field} />
        </label>
        <label className="grid gap-1.5">
          <span className="label text-muted">Email</span>
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="you@company.com"
            className={field}
          />
        </label>
      </div>
      <label className="grid gap-1.5">
        <span className="label text-muted">Message</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={4}
          placeholder="A role, a project, or an AI problem you're stuck on…"
          className={`${field} resize-none`}
        />
      </label>
      <label className="hidden" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <p className="min-h-5 text-sm text-muted" aria-live="polite">
          {note}
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          data-magnetic
          className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send message →"}
        </button>
      </div>
    </form>
  );
}
