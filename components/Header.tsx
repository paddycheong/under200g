"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { SITE_NAME } from "@/lib/site";
import { useLanguage } from "./LanguageProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
import {
  QuickSearchPalette,
  type QuickSearchDrop,
} from "./QuickSearchPalette";

interface HeaderProps {
  quickSearchItems: QuickSearchDrop[];
  latestDropId: string;
}

export function Header({ quickSearchItems, latestDropId }: HeaderProps) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);

  const navLinks = [
    {
      href: "/#fresh-drops",
      label: t.header.freshDrops,
      matchPrefix: "/drops",
      matchExact: "/",
    },
    {
      href: "/stack",
      label: t.header.sourcingStack,
      matchPrefix: "/stack",
      matchExact: "/stack",
    },
    {
      href: "/about",
      label: t.header.methodology,
      matchPrefix: "/about",
      matchExact: "/about",
    },
  ];

  // Lock body scroll, move initial focus into drawer, and trap Tab focus strictly inside dialog
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(
      () => closeDrawerBtnRef.current?.focus(),
      20
    );

    function onDrawerKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileOpen(false);
        menuBtnRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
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

    window.addEventListener("keydown", onDrawerKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onDrawerKeyDown);
    };
  }, [mobileOpen]);

  // Global Cmd+K / Ctrl+K / `/` quick-jump shortcut
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (
        e.key === "/" &&
        !searchOpen &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        setMobileOpen(false);
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  function closeMobileDrawer() {
    setMobileOpen(false);
    menuBtnRef.current?.focus();
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hairline bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          {/* Brand Mark */}
          <Link
            href="/"
            className="group flex min-h-11 shrink-0 items-center gap-2.5 text-ink sm:gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <span className="flex h-9 w-11 items-center justify-center rounded-lg bg-surface-dark font-mono text-xs font-bold tracking-tight text-[#FFFDF9] transition-colors group-hover:bg-signal">
              &lt;200
            </span>
            <div className="flex flex-col">
              <span className="font-display text-base font-bold tracking-tight leading-none text-ink">
                {SITE_NAME}
              </span>
              <span className="mt-1 hidden text-xs font-medium leading-none text-ink-muted sm:inline">
                {t.header.brandSubtitle}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {navLinks.map((item) => {
              const isActive =
                pathname === item.matchExact ||
                (item.matchPrefix !== "/" && pathname.startsWith(item.matchPrefix));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-surface-tint text-ink"
                      : "text-ink-secondary hover:bg-surface-tint/70 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions + 1-Click Language Switcher */}
          <div className="hidden items-center gap-2 lg:flex">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-hairline-strong bg-surface px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink cursor-pointer whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              <span>{t.header.searchDrops}</span>
              <kbd className="rounded bg-surface-tint px-1.5 py-0.5 font-mono text-xs text-ink-secondary">
                /
              </kbd>
            </button>
            <Link
              href="/#weekly-radar"
              className="inline-flex h-10 items-center rounded-lg bg-surface-dark px-3.5 text-xs font-semibold text-white transition-colors hover:bg-signal whitespace-nowrap"
            >
              {t.header.fridayRadar}
            </Link>
          </div>

          {/* Mobile/Tablet Controls (1-click EN/ES/中文 + 44x44px search & menu) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <LanguageSwitcher compact />
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
              aria-label={t.header.searchDrops}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline-strong bg-surface text-ink cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? t.header.closeMenu : t.header.openMenu}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline-strong bg-surface text-ink cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Self-contained Mobile Navigation Sheet rendered OUTSIDE <header> with internal close bar & focus trap */}
      {mobileOpen ? (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[1px]"
            onClick={closeMobileDrawer}
            aria-hidden="true"
          />
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t.header.siteNavigation}
            className="fixed inset-x-0 top-0 z-50 border-b border-hairline-strong bg-surface shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-hairline bg-paper px-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center gap-3 text-ink"
              >
                <span className="flex h-9 w-11 items-center justify-center rounded-lg bg-surface-dark font-mono text-xs font-bold tracking-tight text-[#FFFDF9]">
                  &lt;200
                </span>
                <span className="font-display text-base font-bold tracking-tight text-ink">
                  {SITE_NAME}
                </span>
              </Link>
              <button
                ref={closeDrawerBtnRef}
                type="button"
                onClick={closeMobileDrawer}
                aria-label={t.header.closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline-strong bg-surface text-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav
              className="flex flex-col gap-1 px-4 py-4"
              aria-label="Mobile Navigation"
            >
              {navLinks.map((item) => {
                const isActive =
                  pathname === item.matchExact ||
                  (item.matchPrefix !== "/" &&
                    pathname.startsWith(item.matchPrefix));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-11 items-center rounded-lg px-3.5 text-sm transition-colors ${
                      isActive
                        ? "bg-surface-tint font-semibold text-ink"
                        : "font-medium text-ink-secondary hover:bg-surface-tint/70 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href={`/${latestDropId}`}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center justify-between rounded-lg px-3.5 text-sm font-medium text-signal-text hover:bg-signal-tint"
              >
                <span>
                  {t.header.latestDrop} #{latestDropId}
                </span>
                <span className="font-mono text-xs">/{latestDropId}</span>
              </Link>
              <Link
                href="/#weekly-radar"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-signal px-4 text-sm font-semibold text-white hover:bg-signal-hover"
              >
                {t.header.getFreeFridayRadar}
              </Link>
            </nav>
          </div>
        </div>
      ) : null}

      <QuickSearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={quickSearchItems}
      />
    </>
  );
}
