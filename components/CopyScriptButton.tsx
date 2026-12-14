"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";

interface CopyScriptButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  copiedAnnouncement?: string;
  failedAnnouncement?: string;
  variant?: "light" | "dark";
  className?: string;
  tabIndex?: number;
  onCopyFail?: () => void;
}

export function CopyScriptButton({
  text,
  label = "Copy Hook Script",
  copiedLabel = "Copied Script",
  failedLabel = "Select text to copy",
  copiedAnnouncement = "Hook script copied to clipboard.",
  failedAnnouncement,
  variant = "light",
  className,
  tabIndex,
  onCopyFail,
}: CopyScriptButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function resetLater() {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setState("idle"), 2400);
  }

  async function handleCopy() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        setState("copied");
        resetLater();
        return;
      }
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const succeeded = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (succeeded) {
        setState("copied");
      } else {
        setState("failed");
        onCopyFail?.();
      }
      resetLater();
    } catch {
      setState("failed");
      onCopyFail?.();
      resetLater();
    }
  }

  const stateColorClass =
    state === "copied"
      ? variant === "dark"
        ? "border-[#2F7C73] bg-[#162C2A] text-[#76DCD1]"
        : "border-jade/40 bg-jade-tint text-jade"
      : state === "failed"
      ? variant === "dark"
        ? "border-[#FF9B7D]/60 bg-signal/25 text-[#FFD7CA]"
        : "border-signal/40 bg-signal-tint text-signal-text"
      : variant === "dark"
      ? "border-white/25 bg-white/10 text-white hover:border-white/50 hover:bg-white/15"
      : "border-hairline-strong bg-surface text-ink hover:border-ink hover:bg-surface-tint";

  const baseClass =
    className ??
    "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap";

  const resolvedFailedAnnouncement =
    failedAnnouncement ??
    (onCopyFail
      ? "Clipboard unavailable. Jumping to storyboard so you can copy manually."
      : "Clipboard unavailable. Select the text manually to copy.");

  return (
    <div className="inline-flex items-center">
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={handleCopy}
        className={`${baseClass} ${stateColorClass}`}
      >
        {state === "copied" ? (
          <>
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{copiedLabel}</span>
          </>
        ) : state === "failed" ? (
          <>
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{failedLabel}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 shrink-0" />
            <span>{label}</span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {state === "copied"
          ? copiedAnnouncement
          : state === "failed"
          ? resolvedFailedAnnouncement
          : ""}
      </span>
    </div>
  );
}
