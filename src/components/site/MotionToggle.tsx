"use client";

import { useEffect, useState } from "react";

/** Small "Motion on/off" pill. SiteShell owns the state; this asks it to flip via a window event. */
export default function MotionToggle({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setOn(root.dataset.motion !== "off");
    read();
    setReady(true);
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    return () => mo.disconnect();
  }, []);

  if (!ready) return null;
  return (
    <button
      type="button"
      className={`motion-toggle mono ${className}`}
      aria-pressed={on}
      aria-label={on ? "Motion on — pause animations" : "Motion off — enable animations"}
      onClick={() => window.dispatchEvent(new Event("motion-toggle"))}
    >
      <span className="dot" />
      Motion {on ? "on" : "off"}
    </button>
  );
}
