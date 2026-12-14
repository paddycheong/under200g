"use client";

import { useLanguage } from "./LanguageProvider";

interface WeightGaugeProps {
  weightGrams: number;
  bundlePackSize: number;
  bundleWeightGrams: number;
  compact?: boolean;
}

/**
 * Signature Under200g domain artifact:
 * Precision 0g–200g air-packet weight gauge visualizing single-unit mass and bundle headroom.
 */
export function WeightGauge({
  weightGrams,
  bundlePackSize,
  bundleWeightGrams,
  compact = false,
}: WeightGaugeProps) {
  const { t } = useLanguage();
  const singlePct = Math.min(100, Math.max(4, Math.round((weightGrams / 200) * 100)));
  const bundlePct = Math.min(
    100,
    Math.max(singlePct, Math.round((bundleWeightGrams / 200) * 100))
  );
  const bundleUnder200 = bundleWeightGrams <= 200;

  return (
    <div
      className="w-full"
      role="img"
      aria-label={`${weightGrams}g (${bundlePackSize}x = ${bundleWeightGrams}g / 200g)`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 text-xs">
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono font-semibold text-ink tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full bg-jade"
              aria-hidden="true"
            />
            <span>{weightGrams}g</span>
            <span className="font-sans font-normal text-ink-muted">
              {t.weightGauge.single}
            </span>
          </span>
          <span className="text-ink-muted" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full border ${
                bundleUnder200
                  ? "border-jade/50 bg-jade/30"
                  : "border-amber-ink/60 bg-amber-ink/35"
              }`}
              aria-hidden="true"
            />
            <span className="font-sans font-normal text-ink-muted">
              {bundlePackSize}x = {bundleWeightGrams}g
            </span>
          </span>
        </span>
        {bundleUnder200 ? (
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {t.weightGauge.cap}
          </span>
        ) : (
          <span className="rounded bg-amber-tint px-1.5 py-0.5 font-mono text-xs font-semibold text-amber-ink tabular-nums">
            {t.weightGauge.over200gBundle}
          </span>
        )}
      </div>

      {/* Precision graduation track */}
      <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-tint">
        <div
          className={`absolute inset-y-0 left-0 rounded-full ${
            bundleUnder200 ? "bg-jade/30" : "bg-amber-ink/30"
          }`}
          style={{ width: `${bundlePct}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-jade"
          style={{ width: `${singlePct}%` }}
        />
        <span
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-surface/90"
          aria-hidden="true"
        />
      </div>

      {!compact ? (
        <div className="mt-1.5 flex items-center justify-between font-mono text-xs text-ink-muted tabular-nums">
          <span>0g</span>
          <span>100g</span>
          <span>{t.weightGauge.max}</span>
        </div>
      ) : null}
    </div>
  );
}
