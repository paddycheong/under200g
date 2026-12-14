"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Info, X } from "lucide-react";
import { SATURATION_LABELS } from "@/lib/i18n";
import type { SaturationLevel } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

interface SaturationBadgeProps {
  level: SaturationLevel;
  showLabelPrefix?: boolean;
  interactive?: boolean;
  size?: "sm" | "md";
}

const SATURATION_STYLE: Record<SaturationLevel, string> = {
  Untapped: "bg-jade-tint text-jade border-jade/25",
  Early: "bg-[#E8EFFB] text-[#1E40AF] border-[#1E40AF]/25",
  Rising: "bg-amber-tint text-amber-ink border-amber-ink/25",
};

function RadarDensityGlyph({ level }: { level: SaturationLevel }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity={level === "Untapped" ? 0.95 : 0.45}
      />
      {level === "Untapped" ? (
        <circle cx="8" cy="8" r="2" fill="currentColor" />
      ) : null}
      {level === "Early" ? (
        <>
          <path
            d="M8 2 A6 6 0 0 1 14 8 L8 8 Z"
            fill="currentColor"
            opacity="0.75"
          />
          <circle cx="8" cy="8" r="2.2" fill="currentColor" />
        </>
      ) : null}
      {level === "Rising" ? (
        <>
          <circle cx="8" cy="8" r="4.4" fill="currentColor" opacity="0.35" />
          <circle cx="8" cy="8" r="2.6" fill="currentColor" />
        </>
      ) : null}
    </svg>
  );
}

export function SaturationBadge({
  level,
  showLabelPrefix = false,
  interactive = false,
}: SaturationBadgeProps) {
  const { locale, t } = useLanguage();
  const badgeClass = SATURATION_STYLE[level];
  const localeMap = SATURATION_LABELS[locale];
  const info = localeMap[level];

  const [open, setOpen] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const popoverId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function updatePosition() {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popWidth = Math.min(320, window.innerWidth - 32);
      const maxRight = window.innerWidth - 16;
      const overflowRight = rect.left + popWidth - maxRight;
      if (overflowRight > 0) {
        const clamped = Math.max(-(rect.left - 16), -overflowRight);
        setOffsetX(clamped);
      } else {
        setOffsetX(0);
      }
    }

    updatePosition();

    function onDocClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", updatePosition);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open]);

  const badgeLabel = showLabelPrefix
    ? `${t.saturation.prefix} ${info.label}`
    : info.label;

  if (!interactive) {
    return (
      <span
        title={info.shortMeaning}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${badgeClass}`}
      >
        <RadarDensityGlyph level={level} />
        <span>{badgeLabel}</span>
      </span>
    );
  }

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={popoverId}
        className="-my-1.5 inline-flex min-h-11 items-center rounded-full cursor-pointer sm:my-0 sm:min-h-9"
      >
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap transition-opacity hover:opacity-90 ${badgeClass}`}
        >
          <RadarDensityGlyph level={level} />
          <span>{badgeLabel}</span>
          <Info className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
        </span>
      </button>

      {open ? (
        <div
          id={popoverId}
          role="region"
          aria-label="Western saturation scale explanation"
          style={{ left: `${offsetX}px` }}
          className="absolute top-full z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-hairline-strong bg-surface p-3.5 text-left text-xs text-ink shadow-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-ink">
              {t.saturation.whatMeansPrefix}
              {info.label}
              {t.saturation.whatMeansSuffix}
            </p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label={t.saturation.closeAria}
              className="-mr-2 -mt-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-muted hover:bg-surface-tint hover:text-ink cursor-pointer sm:-mr-1 sm:-mt-1 sm:h-7 sm:w-7"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-pretty leading-relaxed text-ink-secondary">
            {info.shortMeaning}
          </p>
          <dl className="mt-3 space-y-1.5 border-t border-hairline pt-2.5">
            <div>
              <dt className="inline font-semibold text-jade">
                {localeMap.Untapped.label}:
              </dt>{" "}
              <dd className="inline text-ink-secondary">
                {localeMap.Untapped.legend}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#1E40AF]">
                {localeMap.Early.label}:
              </dt>{" "}
              <dd className="inline text-ink-secondary">
                {localeMap.Early.legend}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-amber-ink">
                {localeMap.Rising.label}:
              </dt>{" "}
              <dd className="inline text-ink-secondary">
                {localeMap.Rising.legend}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
