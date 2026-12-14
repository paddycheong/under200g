"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AffiliateLink } from "./AffiliateLink";
import { CopyScriptButton } from "./CopyScriptButton";
import { useLanguage } from "./LanguageProvider";

interface MobileTeardownDockProps {
  dropId: string;
  cjSlug: string;
  bundlePackSize: number;
  marginFormatted: string;
  viralHookScript: string;
  sourcePage: string;
}

export function MobileTeardownDock({
  dropId,
  cjSlug,
  bundlePackSize,
  marginFormatted,
  viralHookScript,
  sourcePage,
}: MobileTeardownDockProps) {
  const { t } = useLanguage();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const targets = [
      document.getElementById("source-drop-box"),
      document.getElementById("drop-newsletter"),
    ].filter((el): el is HTMLElement => Boolean(el));

    if (targets.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const visibleIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }
        setHidden(visibleIds.size > 0);
      },
      { threshold: 0.15 }
    );

    for (const target of targets) {
      observer.observe(target);
    }

    return () => observer.disconnect();
  }, []);

  function scrollToStoryboard() {
    const el = document.getElementById("tiktok-storyboard");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      aria-hidden={hidden}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-hairline-strong bg-surface/95 px-3 py-2.5 shadow-lg backdrop-blur-sm transition-all duration-200 lg:hidden ${
        hidden
          ? "pointer-events-none translate-y-full opacity-0"
          : "translate-y-0 opacity-100"
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center gap-2 pb-[env(safe-area-inset-bottom)]">
        <AffiliateLink
          slug={cjSlug}
          partner="CJdropshipping"
          sourcePage={`${sourcePage}#mobile-dock`}
          tabIndex={hidden ? -1 : undefined}
          aria-label={`Source Drop #${dropId} on CJdropshipping (${marginFormatted} / ${bundlePackSize}x)`}
          className="flex min-h-11 flex-1 items-center justify-between gap-2 rounded-xl bg-signal px-3.5 py-2 text-white transition-colors hover:bg-signal-hover"
        >
          <span className="truncate text-xs font-semibold sm:text-sm">
            {t.affiliateBox.mobileCjCta} · {marginFormatted}{" "}
            {t.affiliateBox.mobileProfit}
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </AffiliateLink>

        <CopyScriptButton
          text={viralHookScript}
          label={t.affiliateBox.copyHook}
          copiedLabel={t.affiliateBox.copied}
          failedLabel={t.affiliateBox.viewHook}
          tabIndex={hidden ? -1 : undefined}
          onCopyFail={scrollToStoryboard}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        />
      </div>
    </div>
  );
}
