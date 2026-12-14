"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { trackAffiliateClick } from "@/lib/analytics";

interface AffiliateLinkProps
  extends Pick<ComponentPropsWithoutRef<"a">, "aria-label" | "title" | "tabIndex"> {
  slug: string;
  partner: string;
  sourcePage: string;
  className?: string;
  children: ReactNode;
}

export function AffiliateLink({
  slug,
  partner,
  sourcePage,
  className,
  children,
  "aria-label": ariaLabel,
  title,
  tabIndex,
}: AffiliateLinkProps) {
  const computedAriaLabel = ariaLabel
    ? /new tab/i.test(ariaLabel)
      ? ariaLabel
      : `${ariaLabel} (opens in a new tab)`
    : undefined;

  return (
    <a
      href={`/go/${encodeURIComponent(slug)}`}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      aria-label={computedAriaLabel}
      title={title}
      tabIndex={tabIndex}
      onClick={() =>
        trackAffiliateClick({
          slug,
          partner,
          sourcePage,
        })
      }
      className={className}
    >
      {children}
      {!computedAriaLabel ? (
        <span className="sr-only"> (opens in a new tab)</span>
      ) : null}
    </a>
  );
}
