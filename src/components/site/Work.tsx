"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/lib/content";
import { useTheme } from "@/lib/theme";

const INTERVAL = 2800; // ms per step
const N = PROJECTS.length;

function usePerView() {
  const [n, setN] = useState(3);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1100px)");
    const mid = window.matchMedia("(min-width: 700px)");
    const f = () => setN(wide.matches ? 3 : mid.matches ? 2 : 1);
    f();
    wide.addEventListener("change", f);
    mid.addEventListener("change", f);
    return () => {
      wide.removeEventListener("change", f);
      mid.removeEventListener("change", f);
    };
  }, []);
  return n;
}

/**
 * Equal-width project cards in an auto-advancing loop.
 * The first `perView` cards are cloned onto the end so the loop wraps seamlessly.
 */
export default function Work() {
  const perView = usePerView();
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const indexRef = useRef(0);
  const pendingPrev = useRef(false);
  indexRef.current = index;

  const slides = [...PROJECTS, ...PROJECTS.slice(0, perView)];

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const next = useCallback(() => {
    setAnimate(true);
    setIndex((i) => i + 1);
  }, []);

  const prev = useCallback(() => {
    if (indexRef.current > 0) {
      setAnimate(true);
      setIndex(indexRef.current - 1);
      return;
    }
    // at the start: snap (no animation) to the cloned end, then step back one
    pendingPrev.current = true;
    setAnimate(false);
    setIndex(N);
  }, []);

  const goTo = (i: number) => {
    setAnimate(true);
    setIndex(i);
  };

  // autoplay
  useEffect(() => {
    if (paused || !visible || reduced) return;
    const id = setTimeout(next, INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, visible, reduced, next]);

  // seamless wrap: once we land on the clone of slide 0, snap back to the real one
  const onTransitionEnd = () => {
    if (index >= N) {
      setAnimate(false);
      setIndex(index - N);
    }
  };

  // re-enable animation after an instant snap (two frames so the snap paints first)
  useEffect(() => {
    if (animate) return;
    let id2 = 0;
    const id = requestAnimationFrame(() => {
      id2 = requestAnimationFrame(() => {
        setAnimate(true);
        if (pendingPrev.current) {
          pendingPrev.current = false;
          setIndex(N - 1);
        }
      });
    });
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(id2);
    };
  }, [animate]);

  // keep index valid when perView changes
  useEffect(() => {
    setAnimate(false);
    setIndex((i) => i % N);
  }, [perView]);

  const active = index % N;

  return (
    <section className="chapter solid" id="work">
      <div className="section-label mono">
        <span>03 / Selected work</span>
        <span>{String(N).padStart(2, "0")} projects</span>
      </div>

      <div className="work-head">
        <h2>
          Things I&apos;ve built.
          <br />
          <em>End to end.</em>
        </h2>
        <div className="work-controls" data-reveal>
          <p>Backend systems, AI / RAG platforms and algorithms — built end to end.</p>
          <div className="work-nav">
            <button className="work-arrow" onClick={prev} aria-label="Previous project">
              ←
            </button>
            <span className="mono work-count">
              {String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
            </span>
            <button className="work-arrow" onClick={next} aria-label="Next project">
              →
            </button>
          </div>
        </div>
      </div>

      <div
        ref={wrap}
        className="work-viewport"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
          setPaused(true);
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          setPaused(false);
          if (start == null) return;
          const dx = e.changedTouches[0].clientX - start;
          if (dx < -40) next();
          else if (dx > 40) prev();
        }}
        aria-roledescription="carousel"
        aria-label="Projects"
      >
        <div
          className="work-track"
          style={{
            ["--per" as string]: perView,
            transform: `translateX(calc(${-index} * (100% + var(--gap)) / var(--per)))`,
            transition: animate ? undefined : "none",
          }}
          onTransitionEnd={(e) => e.target === e.currentTarget && onTransitionEnd()}
        >
          {slides.map((p, i) => {
            const real = i % N;
            const shown = i >= index && i < index + perView;
            return (
              <article
                key={`${p.title}-${i}`}
                className="work-card"
                aria-hidden={!shown}
                aria-roledescription="slide"
                aria-label={`${real + 1} of ${N}: ${p.title}`}
              >
                <a
                  className="work-card-art"
                  href={p.live ?? p.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={shown ? 0 : -1}
                  data-cursor={p.live && !p.live.includes("linkedin") ? "Live ↗" : "View ↗"}
                  aria-label={`Open ${p.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={theme === "light" && p.imageLight ? p.imageLight : p.image} alt="" loading="lazy" />
                  <span className="mono work-card-index">{String(real + 1).padStart(2, "0")}</span>
                  <span className="mono work-card-badge">{p.badge}</span>
                </a>
                <div className="work-card-body">
                  <h3>{p.title}</h3>
                  <span className="tagline">{p.tagline}</span>
                  <p>{p.description}</p>
                  <div className="work-tech mono">
                    {p.tech.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="work-links">
                    <a className="text-link" href={p.repo} target="_blank" rel="noopener noreferrer" tabIndex={shown ? 0 : -1}>
                      Source ↗
                    </a>
                    {p.live && (
                      <a className="text-link" href={p.live} target="_blank" rel="noopener noreferrer" tabIndex={shown ? 0 : -1}>
                        {p.live.includes("linkedin") ? "Writeup ↗" : "Live demo ↗"}
                      </a>
                    )}
                    {p.paper && (
                      <a className="text-link" href={p.paper} target="_blank" rel="noopener noreferrer" tabIndex={shown ? 0 : -1}>
                        Paper ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="work-progress">
        <div className="work-dots" role="tablist" aria-label="Choose project">
          {PROJECTS.map((p, i) => (
            <button
              key={p.title}
              role="tab"
              aria-selected={active === i}
              aria-label={p.title}
              className={active === i ? "is-active" : ""}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <div className="work-bar" aria-hidden="true">
          <i key={`${index}-${paused}-${visible}`} className={!paused && visible && !reduced ? "is-running" : ""} />
        </div>
      </div>
    </section>
  );
}
