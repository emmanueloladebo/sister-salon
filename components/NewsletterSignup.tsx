"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "success">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "website" }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        alreadySubscribed?: boolean;
      };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not save your email. Please try again.");
        return;
      }
      setStatus("success");
      setMessage(
        data.message || "You're on the list. We'll only send updates worth reading."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div className="w-full max-w-md">
      {status === "success" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-brand/25 bg-white px-4 py-3.5 text-sm text-ink">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div>
            <p className="font-semibold">All set</p>
            <p className="mt-0.5 text-xs text-ink-soft">{message}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") {
                    setStatus("idle");
                    setMessage("");
                  }
                }}
                placeholder="Enter your email"
                className="w-full rounded-full border border-border bg-white py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink-soft/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
            >
              {status === "submitting" ? "Joining..." : "Join list"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {status === "error" && (
            <p className="pl-2 text-xs font-medium text-brand">{message}</p>
          )}

          <p className="pl-2 text-xs text-ink-soft">
            New styles, café updates, and special promos. No spam.
          </p>
        </form>
      )}
    </div>
  );
}
