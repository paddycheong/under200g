"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface StickyScrollRailProps {
  children: ReactNode;
}

/**
 * Sticky desktop sidebar container that surfaces a subtle bottom fade & scroll cue
 * whenever content exceeds the viewport (e.g. expanded Platform Toolkit or 720p laptops).
 */
export function StickyScrollRail({ children }: StickyScrollRailProps) {
  const { locale } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);
  const moreBelowLabel =
    locale === "zh"
      ? "向下查看更多"
      : locale === "es"
      ? "Ver más abajo"
      : "More below";

  const checkOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isScrollable = el.scrollHeight > el.clientHeight + 4;
    const remaining = el.scrollHeight - (el.scrollTop + el.clientHeight);
    setHasMoreBelow(isScrollable && remaining > 10);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    checkOverflow();

    const resizeObserver = new ResizeObserver(checkOverflow);
    resizeObserver.observe(el);
    if (el.firstElementChild) {
      resizeObserver.observe(el.firstElementChild);
    }

    const mutationObserver = new MutationObserver(() => {
      window.requestAnimationFrame(checkOverflow);
    });
    mutationObserver.observe(el, { childList: true, subtree: true });

    window.addEventListener("resize", checkOverflow);
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", checkOverflow);
    };
  }, [checkOverflow]);

  function scrollDown() {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ top: 240, behavior: "smooth" });
  }

  return (
    <div className="relative lg:sticky lg:top-20">
      <div
        ref={scrollRef}
        onScroll={checkOverflow}
        className="space-y-3.5 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pr-1"
      >
        {children}
      </div>

      {hasMoreBelow ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden justify-center bg-gradient-to-t from-paper via-paper/90 to-transparent pb-1.5 pt-8 lg:flex">
          <button
            type="button"
            onClick={scrollDown}
            className="pointer-events-auto inline-flex min-h-8 items-center gap-1 rounded-full border border-hairline-strong bg-surface px-3 text-xs font-semibold text-ink shadow-sm transition-colors hover:border-ink hover:text-signal-text cursor-pointer"
          >
            <span>{moreBelowLabel}</span>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
