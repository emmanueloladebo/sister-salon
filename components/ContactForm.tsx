"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SITE } from "@/lib/site";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState("Hair appointment");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setError("Please fill in your name, contact detail, and message.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, topic, message }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not send message. Please try WhatsApp.");
        return;
      }
      setSubmitted(true);
      setName("");
      setContact("");
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-brand/25 bg-cream-alt p-6 text-ink">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div>
            <h3 className="font-serif text-xl font-bold">Message received</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              Thank you for reaching out. For the fastest reply, you can also
              message us directly on WhatsApp at{" "}
              <a
                href={SITE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand underline underline-offset-4"
              >
                {SITE.phoneDisplay}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-4 text-xs font-semibold text-brand underline underline-offset-4"
            >
              Send another message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="contact-name"
          className="mb-1.5 block text-xs font-semibold text-ink"
        >
          Your name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink placeholder:text-ink-soft/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <div>
        <label
          htmlFor="contact-info"
          className="mb-1.5 block text-xs font-semibold text-ink"
        >
          Phone number or email
        </label>
        <input
          id="contact-info"
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="How should we reply?"
          className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink placeholder:text-ink-soft/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <div>
        <label
          htmlFor="contact-topic"
          className="mb-1.5 block text-xs font-semibold text-ink"
        >
          What is this about?
        </label>
        <select
          id="contact-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        >
          <option value="Hair appointment">Hair appointment</option>
          <option value="TSS Café inquiry">TSS Café inquiry</option>
          <option value="Wig services">Wig services</option>
          <option value="Product order">Product order</option>
          <option value="General question">General question</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-semibold text-ink"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you need..."
          className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink placeholder:text-ink-soft/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      {error && <p className="text-xs font-medium text-brand">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60 sm:w-auto"
      >
        {submitting ? "Sending..." : "Send message"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
