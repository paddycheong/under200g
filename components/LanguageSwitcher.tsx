"use client";

import { LOCALE_META, SUPPORTED_LOCALES } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";

interface LanguageSwitcherProps {
  compact?: boolean;
}

/**
 * 1-click segmented EN / ES / 中文 language toggle.
 * Always accessible directly in the header with zero nested menus.
 */
export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.header.languageLabel}
      className={`inline-flex items-center rounded-lg border border-hairline-strong bg-surface p-0.5 ${
        compact ? "h-11" : "h-10"
      }`}
    >
      {SUPPORTED_LOCALES.map((code) => {
        const active = locale === code;
        const meta = LOCALE_META[code];
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            aria-label={meta.nativeName}
            title={meta.nativeName}
            className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md font-mono text-xs font-semibold transition-colors cursor-pointer ${
              compact ? "h-9 px-2" : "h-8 px-2.5"
            } ${
              active
                ? "bg-surface-dark text-[#FFFDF9]"
                : "text-ink-secondary hover:bg-surface-tint hover:text-ink"
            }`}
          >
            {meta.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
