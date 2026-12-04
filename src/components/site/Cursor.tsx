"use client";

import { useEffect, useRef } from "react";

/**
 * Minimal blend cursor: one small dot drawn with mix-blend-mode: difference, so it is white on dark
 * and black on light automatically. Over links/buttons it grows into a disc that inverts what's
 * beneath; over anything marked data-cursor="<label>" it becomes a solid labelled disc.
 * Also drives a subtle magnetic pull on the main buttons.
 */
const MAGNETIC = ".pill, .nav-cta, .text-cta, .work-arrow, .theme-toggle, .menu-btn";

export default function Cursor() {
  const disc = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!fine.matches) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -100, y = -100;
    let visible = false;
    let magnet: HTMLElement | null = null;

    const release = () => {
      if (!magnet) return;
      magnet.style.transform = "";
      magnet.classList.remove("is-magnet");
      magnet = null;
    };

    const update = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const labelled = el?.closest<HTMLElement>("[data-cursor]");
      const interactive = el?.closest("a, button, [role='button'], summary");
      const d = disc.current!;
      d.classList.toggle("is-label", !!labelled);
      d.classList.toggle("is-hover", !labelled && !!interactive);
      if (label.current) label.current.textContent = labelled?.dataset.cursor ?? "";

      // magnetic pull (subtle): the hovered button drifts a few px toward the pointer
      const m = reduce || root.dataset.motion === "off" ? null : el?.closest<HTMLElement>(MAGNETIC) ?? null;
      if (m !== magnet) release();
      if (m) {
        magnet = m;
        m.classList.add("is-magnet");
        const b = m.getBoundingClientRect();
        const dx = x - (b.left + b.width / 2), dy = y - (b.top + b.height / 2);
        m.style.transform = `translate3d(${dx * 0.18}px, ${dy * 0.28}px, 0)`;
      }
    };

    // the cursor tracks the pointer exactly — positioned straight from the event, no easing / frame delay
    const place = () => {
      const t = `translate3d(${x}px, ${y}px, 0)`;
      if (disc.current) disc.current.style.transform = t;
      if (label.current) label.current.style.transform = t;
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      place();
      if (!visible) {
        visible = true;
        root.classList.add("cursor-visible");
      }
      update(e.target);
    };
    const onLeave = () => {
      visible = false;
      root.classList.remove("cursor-visible");
      release();
    };
    const onDown = () => disc.current?.classList.add("is-down");
    const onUp = () => disc.current?.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    // keep the hover state right while the page scrolls under a still pointer
    const onScroll = () => visible && update(document.elementFromPoint(x, y));
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      release();
      root.classList.remove("has-cursor", "cursor-visible");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div ref={disc} className="cursor-disc" aria-hidden="true" />
      <span ref={label} className="cursor-label mono" aria-hidden="true" />
    </>
  );
}
