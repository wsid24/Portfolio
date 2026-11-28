// Shared, non-reactive animation state read inside render loops.
export const narrative = {
  hero: 0, // 0 → 1 as the hero scrolls out
  pointerX: 0, // -0.5 … 0.5
  pointerY: 0,
};

export function motionEnabled() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return document.documentElement.dataset.motion !== "off";
}
