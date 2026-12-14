"use client";

import { Clapperboard, MessageSquareQuote } from "lucide-react";
import { CopyScriptButton } from "./CopyScriptButton";
import { useLanguage } from "./LanguageProvider";

interface TikTokStoryboardProps {
  script: string;
}

function parseHookScript(raw: string): {
  visualCue: string;
  textOverlay: string | null;
} {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let visualCue = raw.trim();
  let textOverlay: string | null = null;

  const overlayLine = lines.find((l) => /^text overlay\s*:/i.test(l));
  if (overlayLine) {
    textOverlay = overlayLine
      .replace(/^text overlay\s*:\s*/i, "")
      .replace(/^["“]|["”]$/g, "")
      .trim();
    const otherLines = lines.filter((l) => l !== overlayLine);
    if (otherLines.length > 0) {
      visualCue = otherLines
        .join(" ")
        .replace(/^\[|\]$/g, "")
        .trim();
    }
  }

  return { visualCue, textOverlay };
}

export function TikTokStoryboard({ script }: TikTokStoryboardProps) {
  const { t } = useLanguage();
  const { visualCue, textOverlay } = parseHookScript(script);
  const protocolBeatNumber = textOverlay ? 3 : 2;

  return (
    <section
      id="tiktok-storyboard"
      className="scroll-mt-20 rounded-2xl border border-hairline bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Clapperboard
            className="h-5 w-5 shrink-0 text-signal-text"
            aria-hidden="true"
          />
          <h2 className="font-display text-lg font-bold tracking-tight text-ink">
            {t.storyboard.title}
          </h2>
        </div>
        <CopyScriptButton
          text={script}
          label={t.storyboard.copyHookScript}
          copiedLabel={t.storyboard.copiedScript}
          failedLabel={t.storyboard.selectToCopy}
        />
      </div>

      {/* Beat 1: Camera & Audio Direction */}
      <div className="mt-4 rounded-xl bg-paper p-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t.storyboard.beat1}
        </p>
        <p className="mt-1.5 max-w-[56ch] text-pretty text-sm leading-relaxed text-ink">
          {visualCue}
        </p>
      </div>

      {/* Beat 2: High-Contrast On-Screen Text Overlay Quote */}
      {textOverlay ? (
        <div className="mt-3 rounded-xl bg-surface-dark p-4 text-[#F5F2EB] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#FF9B7D]">
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.storyboard.beat2}</span>
            </div>
            <CopyScriptButton
              text={textOverlay}
              label={t.storyboard.copyOverlay}
              copiedLabel={t.storyboard.copied}
              failedLabel={t.storyboard.selectText}
              variant="dark"
              className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            />
          </div>
          <p className="mt-2 font-display text-balance text-base font-semibold leading-snug text-white sm:text-lg">
            &ldquo;{textOverlay}&rdquo;
          </p>
        </div>
      ) : null}

      {/* Final Beat: Filming Execution Note */}
      <p className="mt-3.5 max-w-[54ch] text-pretty text-xs leading-relaxed text-ink-muted">
        <strong className="text-ink-secondary">
          Beat {protocolBeatNumber} · {t.storyboard.beatProtocolPrefix}
        </strong>{" "}
        {t.storyboard.beatProtocolBody}
      </p>
    </section>
  );
}
