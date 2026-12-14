interface IconProps {
  className?: string;
}

/**
 * Authored 16x16 geometric icon (1.75 stroke matching Lucide):
 * Battery outline with explicit diagonal slash so "Battery-Free" reads clearly at 50ms glance.
 */
export function NoBatteryIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 14v-4" />
      <path d="M7 7h10a2 2 0 0 1 2 2v6a2 2 0 0 1-.4 1.2" />
      <path d="M14.5 17H5a2 2 0 0 1-2-2V9c0-.7.35-1.3.9-1.65" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

/**
 * Authored 16x16 geometric icon (1.75 stroke matching Lucide):
 * Droplet outline with explicit diagonal slash so "Dry / Zero Liquid" reads unambiguously.
 */
export function NoLiquidIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.69l4.95 4.95a7 7 0 0 1 1.72 7.05" />
      <path d="M16.12 18.88A7 7 0 0 1 6.3 9.1l1.2-1.2" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

/**
 * Authored 16x16 geometric icon (1.85 stroke matching NoBatteryIcon & NoLiquidIcon):
 * Horseshoe magnet with explicit diagonal slash so "No magnet" reads unambiguously.
 */
export function NoMagnetIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 4v9a6 6 0 0 1-.56 2.53" />
      <path d="M14.3 18.55A6 6 0 0 1 6 13V9.5" />
      <path d="M14 4h4" />
      <path d="M14 4v6.5" />
      <path d="M10 13a2 2 0 0 0 2 2" />
      <path d="M3 3l18 18" />
    </svg>
  );
}
