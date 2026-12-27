/** Remote deep-space fallback (Pexels CDN) if the local file is unavailable. */
export const SPACE_BACKGROUND_REMOTE =
  "https://images.pexels.com/photos/37269546/pexels-photo-37269546.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200";

export const SPACE_BACKGROUND_LOCAL = "/images/space-background.jpg";

/** Rocket booster landing — local recreation + remote real-photography fallback. */
export const ROCKET_BACKGROUND_REMOTE =
  "https://images.pexels.com/photos/7327336/pexels-photo-7327336.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200";

export const ROCKET_BACKGROUND_LOCAL = "/images/rocket-hero.jpg";

/**
 * Resilient cinematic backdrop (deep-space or rocket-landing variant).
 * Layered CSS: local file first, remote photo beneath it, near-black base.
 * If a layer fails to load, the layers beneath still render, so the
 * background never appears broken. Callers add their own dark overlays.
 */
export default function SpaceBackdrop({
  position = "center",
  kenburns = false,
  className = "",
  variant = "space",
}: {
  position?: string;
  kenburns?: boolean;
  className?: string;
  variant?: "space" | "rocket";
}) {
  const local = variant === "rocket" ? ROCKET_BACKGROUND_LOCAL : SPACE_BACKGROUND_LOCAL;
  const remote = variant === "rocket" ? ROCKET_BACKGROUND_REMOTE : SPACE_BACKGROUND_REMOTE;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className={`absolute inset-0 ${kenburns ? "hero-kenburns" : ""}`}
        style={{
          backgroundColor: "#050505",
          backgroundImage: `url('${local}'), url('${remote}')`,
          backgroundSize: "cover, cover",
          backgroundPosition: `${position}, center`,
          backgroundRepeat: "no-repeat, no-repeat",
        }}
      />
    </div>
  );
}
