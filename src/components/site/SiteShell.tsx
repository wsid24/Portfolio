"use client";

import { useEffect, useRef, useState } from "react";
import { narrative } from "@/lib/narrative";
import { HERO_PORTRAIT } from "@/lib/content";
import { useTheme } from "@/lib/theme";
import { mountPortraitField } from "./portraitField";


function readMotionPref() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem("motion") !== "off";
  } catch {
    return true;
  }
}

export default function SiteShell() {
  const [motion, setMotion] = useState(true);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLImageElement>(null);
  const theme = useTheme();
  const portraitSrc = theme === "light" ? HERO_PORTRAIT.srcLight : HERO_PORTRAIT.src;
  const mountedOnce = useRef(false);

  // initial preference
  useEffect(() => {
    setMotion(readMotionPref());
    setReady(true);
  }, []);

  // the nav's MotionToggle asks to flip motion via a window event
  useEffect(() => {
    const flip = () =>
      setMotion((m) => {
        try {
          sessionStorage.setItem("motion", m ? "off" : "on");
        } catch {}
        return !m;
      });
    window.addEventListener("motion-toggle", flip);
    return () => window.removeEventListener("motion-toggle", flip);
  }, []);

  // reflect on <html>
  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.motion = motion ? "on" : "off";
  }, [motion, ready]);

  // smooth scroll + scroll-driven motion
  useEffect(() => {
    if (!ready) return;
    let killed = false;
    let teardown = () => {};

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (killed) return;
      gsap.registerPlugin(ScrollTrigger);

      let lenis: import("lenis").default | null = null;
      const tick = (t: number) => lenis?.raf(t * 1000);
      if (motion && window.matchMedia("(pointer: fine)").matches) {
        const { default: Lenis } = await import("lenis");
        if (killed) return;
        lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        // in-page anchors through lenis
        document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
          a.addEventListener("click", (e) => {
            const id = a.getAttribute("href");
            if (!id || id === "#") return;
            const el = document.querySelector(id);
            if (!el) return;
            e.preventDefault();
            lenis?.scrollTo(el as HTMLElement, { offset: -20, duration: 1.4 });
          });
        });
      }

      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          // the portrait finishes disintegrating by the time the name reaches the top (just under the nav)
          trigger: ".hero",
          start: "top top",
          endTrigger: ".hero h1",
          end: "top 18%",
          onUpdate: (s) => (narrative.hero = s.progress),
        });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (s) => {
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${s.progress})`;
          },
        });

        if (!motion) {
          document.documentElement.classList.remove("intro-pending");
          return;
        }

        // hero intro
        // explicit y:0 so GSAP doesn't bake the CSS pre-hide transform into its pixel offset
        const tl = gsap.timeline();
        tl.fromTo(
          ".hero .reveal-line",
          { y: 0, yPercent: 110, filter: "blur(6px)" },
          { y: 0, yPercent: 0, filter: "blur(0px)", duration: 1.3, stagger: 0.12, ease: "power4.out", clearProps: "filter,transform" },
          0.15,
        ).fromTo(
          ".hero-fade",
          { opacity: 0, y: 14, filter: "blur(4px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.08, ease: "power2.out", clearProps: "filter,transform" },
          0.55,
        );
        // GSAP now owns the from-state (immediateRender), so the CSS pre-hide can go
        document.documentElement.classList.remove("intro-pending");

        gsap.to(".hero-content", {
          y: -80,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "30% top", end: "bottom top", scrub: 1 },
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.95, ease: "power3.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 92%", once: true } },
          );
        });
        gsap.utils.toArray<HTMLElement>(".chapter h2").forEach((el) => {
          gsap.fromTo(
            el,
            { filter: "blur(10px)", y: 24, opacity: 0.4 },
            { filter: "blur(0px)", y: 0, opacity: 1, duration: 1, ease: "power2.out", clearProps: "filter,transform", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
          );
        });
        gsap.utils.toArray<HTMLElement>(".work-art").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(8% 6% 8% 6%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: 0.6 } },
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
          gsap.fromTo(
            group.children,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: "power3.out", clearProps: "transform", scrollTrigger: { trigger: group, start: "top 88%", once: true } },
          );
        });
        gsap.fromTo(
          ".footer-giant",
          { xPercent: 6 },
          { xPercent: -6, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom bottom", scrub: 1 } },
        );
      });

      const onPointer = (e: PointerEvent) => {
        narrative.pointerX = e.clientX / window.innerWidth - 0.5;
        narrative.pointerY = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      teardown = () => {
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis?.destroy();
        window.removeEventListener("pointermove", onPointer);
      };
    })();

    return () => {
      killed = true;
      teardown();
    };
  }, [motion, ready]);

  // Size & place the portrait from the real layout of the hero on this device: just below the top
  // line, with its faded bottom tucked behind the kicker chip, never wider than the screen allows.
  useEffect(() => {
    const img = anchor.current;
    if (!img) return;
    const docTop = (el: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y; // offsets ignore transforms, so intro / parallax animations don't skew the measurement
    };
    let lastW = 0;
    const fit = (force = false) => {
      const vw = window.innerWidth;
      const narrow = vw <= 860;
      // on phones the browser toolbar changes the height while scrolling — only refit on width changes
      if (!force && narrow && vw === lastW) return;
      lastW = vw;
      const topline = document.querySelector<HTMLElement>(".hero-topline");
      const kicker = document.querySelector<HTMLElement>(".hero-kicker") ?? document.querySelector<HTMLElement>(".hero-content");
      if (!topline || !kicker) return;
      let top = narrow ? docTop(topline) + topline.offsetHeight + 12 : 100;
      const room = docTop(kicker) + kicker.offsetHeight * 0.5 - top;
      const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.3;
      // phones may run a little wider than the screen: the image's side margins are transparent
      const maxH = Math.min((vw * (narrow ? 1.22 : 0.62)) / aspect, narrow ? 600 : Math.min(980, window.innerHeight * 0.76));
      const h = Math.max(narrow ? 190 : 280, Math.min(room / 0.86, maxH));
      // if it's capped, centre it in the space instead of leaving a gap above the name
      const leftover = room - h * 0.86;
      if (leftover > 0) top += leftover * 0.5;
      img.style.setProperty("--portrait-top", `${Math.round(top)}px`);
      img.style.setProperty("--portrait-h", `${Math.round(h)}px`);
    };
    const refit = () => fit();
    const force = () => fit(true);
    force();
    img.addEventListener("load", force);
    window.addEventListener("resize", refit);
    window.addEventListener("orientationchange", force);
    document.fonts?.ready.then(force);
    return () => {
      img.removeEventListener("load", force);
      window.removeEventListener("resize", refit);
      window.removeEventListener("orientationchange", force);
    };
  }, [portraitSrc, ready]);

  // portrait point cloud
  useEffect(() => {
    if (!ready || !motion || !canvasHost.current || !anchor.current) {
      setWebgl(false);
      return;
    }
    let ok = false;
    try {
      ok = !!document.createElement("canvas").getContext("webgl2");
    } catch {}
    if (!ok) {
      setWebgl(false);
      return;
    }
    // a theme switch remounts with the other image — skip the load-in reveal the second time
    const skipIntro = mountedOnce.current;
    mountedOnce.current = true;
    const dispose = mountPortraitField({
      container: canvasHost.current,
      anchor: anchor.current,
      src: portraitSrc,
      light: theme === "light",
      crisp: true, // real image at rest in both themes; dots take over on scroll
      skipIntro,
      onReady: () => setWebgl(true),
      onFail: () => setWebgl(false),
    });
    return dispose;
  }, [motion, ready, theme, portraitSrc]);

  return (
    <>
      <div className="scroll-progress" ref={progressRef} />
      <div className="grain" aria-hidden="true" />
      <div className="scene-backdrop" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={anchor}
          src={portraitSrc}
          alt=""
          className={`portrait-fallback ${webgl ? "is-crisp" : ""}`}
          fetchPriority="high"
        />
        <div ref={canvasHost} style={{ position: "absolute", inset: 0 }} />
      </div>
    </>
  );
}
