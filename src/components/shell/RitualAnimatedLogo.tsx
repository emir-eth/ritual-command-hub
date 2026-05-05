export type RitualAnimatedLogoContext = "sidebar" | "preloader";

type RitualAnimatedLogoProps = {
  context?: RitualAnimatedLogoContext;
  className?: string;
};

const SIZE_PX: Record<RitualAnimatedLogoContext, number> = {
  sidebar: 140,
  preloader: 224,
};

export function RitualAnimatedLogo({ context = "sidebar", className = "" }: RitualAnimatedLogoProps) {
  const size = SIZE_PX[context];
  const sceneClass =
    context === "preloader" ? "ritual-logo-scene ritual-logo-scene--preloader" : "ritual-logo-scene";
  const spinClass =
    context === "preloader" ? "ritual-logo-spin ritual-logo-spin--preloader" : "ritual-logo-spin";

  return (
    <div className={`${sceneClass} ${className}`.trim()} aria-hidden="true">
      <div className={spinClass} style={{ width: size, height: size }}>
        <div className="ritual-logo-stack">
          <img src="/ritual-logo.svg" alt="" width={size} height={size} decoding="async" />
          <img src="/ritual-logo.svg" alt="" width={size} height={size} decoding="async" />
          <img src="/ritual-logo.svg" alt="" width={size} height={size} decoding="async" />
        </div>
      </div>
    </div>
  );
}
