"use client";

import { useEffect, useState, FormEvent } from "react";
import { X, Mail, ArrowRight, CheckCircle2 } from "lucide-react";

const DISMISS_KEY = "sitecroft_newsletter_dismissed";
const SUBSCRIBED_KEY = "sitecroft_newsletter_subscribed";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export default function NewsletterPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (localStorage.getItem(SUBSCRIBED_KEY)) return;

    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);

    if (dismissedAt && Date.now() - dismissedAt < SEVEN_DAYS) return;

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 15000);

    return () => window.clearTimeout(timer);
  }, []);

  function closePopup() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setIsOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!firstName.trim() || !email.trim()) return;

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          email: email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      localStorage.setItem(SUBSCRIBED_KEY, "true");
      setStatus("success");
      setMessage(data.message || "You're subscribed! Welcome to Sitecroft.");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={closePopup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="newsletter-title"
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#0a1020] p-7 shadow-2xl shadow-cyan-950/30 sm:p-9"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-blue-500 to-cyan-400" />

        <button
          type="button"
          onClick={closePopup}
          aria-label="Close newsletter popup"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>

        {status === "success" ? (
          <div className="py-5 text-center">
            <CheckCircle2 className="mx-auto mb-5 text-cyan-400" size={48} />
            <h2 className="mb-3 text-2xl font-bold text-white">
              You're on the list!
            </h2>
            <p className="text-sm leading-7 text-slate-400">{message}</p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mt-7 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 font-semibold text-white transition hover:opacity-90"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-400">
              <Mail size={23} />
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
              The Sitecroft Newsletter
            </p>

            <h2
              id="newsletter-title"
              className="mb-3 text-3xl font-bold leading-tight text-white"
            >
              Better websites start with better ideas.
            </h2>

            <p className="mb-7 text-sm leading-7 text-slate-400">
              Get practical web development tips, useful tools, updates, and
              exclusive offers delivered straight to your inbox.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="Your first name"
                aria-label="Your first name"
                required
                className="w-full rounded-xl border border-white/10 bg-[#060b14] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60"
              />

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                aria-label="Your email address"
                required
                className="w-full rounded-xl border border-white/10 bg-[#060b14] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60"
              />

              {status === "error" && (
                <p role="alert" className="text-sm text-red-400">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-5 py-3.5 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "loading" ? "Subscribing..." : "Join the newsletter"}
                {status !== "loading" && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500">
              No spam. Just useful updates. Unsubscribe whenever you want.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
