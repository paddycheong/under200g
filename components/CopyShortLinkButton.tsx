"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Link2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface CopyShortLinkButtonProps {
  dropId: string;
}

export function CopyShortLinkButton({ dropId }: CopyShortLinkButtonProps) {
  const { t } = useLanguage();
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  function resetLater() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setState("idle"), 2400);
  }

  async function handleCopy() {
    const shortUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/${dropId}`
        : `/${dropId}`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shortUrl);
        setState("copied");
        resetLater();
        return;
      }

      const textarea = document.createElement("textarea");
      textarea.value = shortUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const succeeded = document.execCommand("copy");
      document.body.removeChild(textarea);
      setState(succeeded ? "copied" : "failed");
      resetLater();
    } catch {
      setState("failed");
      resetLater();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`${t.copyShortLink.copy} /${dropId}`}
        className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
          state === "copied"
            ? "border-jade/40 bg-jade-tint text-jade"
            : state === "failed"
            ? "border-signal/40 bg-signal-tint text-signal-text"
            : "border-hairline-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
        }`}
      >
        {state === "copied" ? (
          <>
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t.copyShortLink.copied} /{dropId}
            </span>
          </>
        ) : state === "failed" ? (
          <>
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{t.copyShortLink.failed}</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t.copyShortLink.copy} /{dropId}
            </span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {state === "copied"
          ? `${t.copyShortLink.copied} /${dropId}`
          : state === "failed"
          ? t.copyShortLink.failed
          : ""}
      </span>
    </>
  );
}
