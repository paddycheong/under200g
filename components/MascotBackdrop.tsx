/**
 * Editorial continuous-line mascot backdrop for Under200g:
 * - Top-right: "Pip" — plump aviator courier bird with goggles, vermilion scarf,
 *   mini parcel, and paper plane gliding across the archival paper margin.
 * - Bottom-left: Cute smiling <200g parcel balanced against a feather on a vintage scale.
 *
 * Uses `mix-blend-multiply` with subtle brightness/contrast boost so the pure white
 * illustration canvas melts completely into the `#f6f3ec` archival paper with zero
 * rectangular edge, while foreground cards (`bg-surface` on `z-10`) remain 100% crisp.
 */
export function MascotBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle archival dot-grid postage paper texture */}
      <div
        className="absolute inset-0 opacity-[0.32]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(18, 20, 23, 0.08) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Primary Line-Art Mascot: Aviator Courier Bird (Top-Right Margin) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/mascot/pip-courier.jpg"
        alt=""
        width={420}
        height={420}
        decoding="async"
        className="absolute -right-12 top-12 w-[260px] mix-blend-multiply opacity-[0.22] contrast-[1.08] brightness-[1.04] sm:-right-6 sm:top-14 sm:w-[340px] lg:right-2 lg:top-12 lg:w-[400px] xl:right-6"
        style={{
          maskImage:
            "radial-gradient(closest-side, black 78%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(closest-side, black 78%, transparent 100%)",
        }}
      />

      {/* Companion Line-Art Vignette: Smiling Parcel & Feather Scale (Bottom-Left Margin) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/mascot/pip-scale.jpg"
        alt=""
        width={300}
        height={300}
        decoding="async"
        className="absolute -left-10 bottom-6 hidden w-[220px] mix-blend-multiply opacity-[0.2] contrast-[1.08] brightness-[1.04] md:block lg:left-0 lg:bottom-10 lg:w-[270px] xl:left-4"
        style={{
          maskImage:
            "radial-gradient(closest-side, black 78%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(closest-side, black 78%, transparent 100%)",
        }}
      />
    </div>
  );
}
