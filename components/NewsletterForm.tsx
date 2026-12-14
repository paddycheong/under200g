"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import { trackNewsletterSignup } from "@/lib/analytics";
import { useLanguage } from "./LanguageProvider";

interface NewsletterFormProps {
  source?: string;
  variant?: "light" | "dark";
}

const CLIENT_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm({
  source = "home_section",
  variant = "light",
}: NewsletterFormProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const helperId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const isDark = variant === "dark";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    const trimmed = email.trim();
    if (!trimmed) {
      setStatus("error");
      setFeedback(t.newsletter.emptyError);
      inputRef.current?.focus();
      return;
    }

    if (!CLIENT_EMAIL_REGEX.test(trimmed)) {
      setStatus("error");
      setFeedback(t.newsletter.invalidError);
      inputRef.current?.focus();
      return;
    }

    setStatus("loading");
    setFeedback("");

    try {
      const formEndpoint =
        process.env.NEXT_PUBLIC_FORM_ENDPOINT?.trim() ||
        "https://formspree.io/f/xljnngzn";
      const response = await fetch(formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: trimmed,
          source,
          _subject: "New Under200g Friday Radar Subscriber",
        }),
      });

      const contentType = response.headers.get("content-type") ?? "";
      const data = contentType.includes("application/json")
        ? ((await response.json()) as {
            ok?: boolean;
            message?: string;
            error?: string;
            errors?: { message?: string }[];
          })
        : { ok: response.ok };

      if (!response.ok || data.ok === false) {
        setStatus("error");
        setFeedback(
          data.error ??
            data.errors?.[0]?.message ??
            t.newsletter.genericError
        );
        return;
      }

      trackNewsletterSignup(source);
      setStatus("success");
      setFeedback(data.message ?? t.newsletter.defaultSuccess);
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback(t.newsletter.networkError);
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border p-4 text-sm ${
          isDark
            ? "border-[#2F7C73] bg-[#162C2A] text-[#E8F6F4]"
            : "border-jade/30 bg-jade-tint text-ink"
        }`}
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              isDark ? "text-[#63D2C6]" : "text-jade"
            }`}
          />
          <div className="space-y-2">
            <p className="font-semibold">{t.newsletter.successHeading}</p>
            <p
              className={`text-xs leading-relaxed ${
                isDark ? "text-[#CDE7E4]" : "text-ink-secondary"
              }`}
            >
              {feedback}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <Link
                href="/#fresh-drops"
                className={`font-semibold underline underline-offset-4 ${
                  isDark ? "text-white hover:text-[#FF9B7D]" : "text-signal-text"
                }`}
              >
                {t.newsletter.browseLive}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setFeedback("");
                  window.requestAnimationFrame(() => inputRef.current?.focus());
                }}
                className={`underline underline-offset-4 cursor-pointer ${
                  isDark ? "text-[#C6C0B4] hover:text-white" : "text-ink-muted hover:text-ink"
                }`}
              >
                {t.newsletter.addAnother}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Mail
            className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
              isDark ? "text-[#BDB6A8]" : "text-ink-muted"
            }`}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") {
                setStatus("idle");
                setFeedback("");
              }
            }}
            placeholder={t.newsletter.placeholder}
            aria-label={t.newsletter.ariaLabel}
            aria-invalid={status === "error"}
            aria-describedby={
              status === "error" && feedback
                ? `${errorId} ${helperId}`
                : helperId
            }
            className={`h-11 w-full rounded-lg border pl-10 pr-3.5 text-sm transition-colors ${
              isDark
                ? "border-white/25 bg-white/10 text-white placeholder:text-[#C5BFB2] focus:border-[#FF9B7D]"
                : "border-hairline-strong bg-surface text-ink placeholder:text-ink-muted focus:border-ink"
            }`}
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer whitespace-nowrap ${
            isDark
              ? "bg-signal text-white hover:bg-signal-hover"
              : "bg-surface-dark text-white hover:bg-signal"
          }`}
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t.newsletter.joining}</span>
            </>
          ) : (
            <>
              <span>{t.newsletter.submitCta}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {status === "error" && feedback ? (
        <p
          id={errorId}
          role="alert"
          className={`mt-2 text-xs font-medium ${
            isDark ? "text-[#FF9B85]" : "text-signal-text"
          }`}
        >
          {feedback}
        </p>
      ) : null}

      <p
        id={helperId}
        className={`mt-2.5 text-pretty text-xs ${
          isDark ? "text-[#CFC9BC]" : "text-ink-muted"
        }`}
      >
        {t.newsletter.helper}
      </p>
    </form>
  );
}
