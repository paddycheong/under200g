"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/i18n";
import type { DropCategory, Locale } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

export interface QuickSearchDrop {
  id: string;
  slug: string;
  title: string;
  localizedTitles?: Partial<Record<Exclude<Locale, "en">, string>>;
  category: DropCategory;
  weightGrams: number;
  estLandedCostUsd: number;
  estGrossMarginUsd: number;
  searchText?: string;
}

interface QuickSearchPaletteProps {
  open: boolean;
  onClose: () => void;
  items: QuickSearchDrop[];
}

export function QuickSearchPalette({
  open,
  onClose,
  items,
}: QuickSearchPaletteProps) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setQuery("");
    setSelectedIndex(0);

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 20);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'input, button, [href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.hasAttribute("disabled"));

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 6);
    const num = q.replace(/^#/, "");
    return items.filter((item) => {
      if (
        item.id.includes(num) ||
        `#${item.id}`.includes(q) ||
        (/^\d+$/.test(num) &&
          Number.parseInt(item.id, 10) === Number.parseInt(num, 10))
      ) {
        return true;
      }
      const haystack =
        item.searchText ?? `${item.title} ${item.category}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query]);

  if (!open) return null;

  const activeItem = matches[selectedIndex];
  const activeOptionId = activeItem ? `quick-option-${activeItem.id}` : undefined;

  function navigateTo(slug: string) {
    onClose();
    router.push(`/drops/${slug}`);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        matches.length ? (prev + 1) % matches.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        matches.length ? (prev - 1 + matches.length) % matches.length : 0
      );
    } else if (e.key === "Enter" && activeItem) {
      e.preventDefault();
      navigateTo(activeItem.slug);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/45 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label={t.quickSearch.dialogLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-hairline-strong bg-surface shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-hairline px-4 py-3 focus-within:ring-2 focus-within:ring-inset focus-within:ring-signal">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="quick-search-listbox"
            aria-autocomplete="list"
            aria-activedescendant={activeOptionId}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={t.quickSearch.placeholder}
            aria-label={t.directory.searchAria}
            className="h-9 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedIndex(0);
                inputRef.current?.focus();
              }}
              className="inline-flex min-h-9 shrink-0 items-center rounded-md px-2 text-xs font-semibold text-ink-secondary hover:bg-surface-tint hover:text-ink cursor-pointer"
            >
              {t.quickSearch.clear}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.quickSearch.close}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-tint hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          id="quick-search-listbox"
          role="listbox"
          aria-label="Matching drops"
          className="max-h-80 space-y-1 overflow-y-auto p-2"
        >
          {matches.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="break-words text-sm font-medium text-ink">
                {t.quickSearch.noMatchesPrefix} &ldquo;{query}&rdquo;.
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {t.quickSearch.tryDropId}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setQuery(items[0]?.id ?? "014");
                    setSelectedIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="font-mono font-semibold text-signal-text underline underline-offset-4 cursor-pointer"
                >
                  #{items[0]?.id ?? "014"}
                </button>{" "}
                {t.quickSearch.or}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="font-semibold text-ink underline underline-offset-4 hover:text-signal-text cursor-pointer"
                >
                  {t.quickSearch.clearSearch}
                </button>
                .
              </p>
            </div>
          ) : (
            matches.map((item, idx) => {
              const active = idx === selectedIndex;
              const displayTitle =
                locale !== "en" && item.localizedTitles?.[locale]
                  ? item.localizedTitles[locale]
                  : item.title;
              const displayCat =
                CATEGORY_LABELS[locale][item.category] ?? item.category;

              return (
                <button
                  key={item.id}
                  id={`quick-option-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => navigateTo(item.slug)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    active ? "bg-surface-tint" : "hover:bg-surface-tint/60"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-signal-text tabular-nums">
                        #{item.id}
                      </span>
                      <span className="truncate text-sm font-semibold text-ink">
                        {displayTitle}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
                      {displayCat} · {item.weightGrams}g · {t.quickSearch.landed} $
                      {item.estLandedCostUsd.toFixed(2)} · {t.quickSearch.margin} +$
                      {item.estGrossMarginUsd.toFixed(2)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-hairline bg-paper/70 px-4 py-2.5 text-xs text-ink-muted">
          <span>{t.quickSearch.arrowsHint}</span>
          <span className="font-mono">{t.quickSearch.escHint}</span>
        </div>
      </div>
    </div>
  );
}
