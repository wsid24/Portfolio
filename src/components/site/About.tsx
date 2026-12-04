"use client";

import { useEffect, useRef, useState } from "react";
import { DISCIPLINES, KEYWORDS, SHAPE_INDEX } from "@/lib/content";
import { getTheme, useTheme } from "@/lib/theme";
import { mountSignalField } from "./signalField";

export default function About() {
  const [active, setActive] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<ReturnType<typeof mountSignalField> | null>(null);
  const copy = useRef<HTMLDivElement>(null);

  // underline sweep under the key phrases, once, when the paragraph scrolls into view
  useEffect(() => {
    const el = copy.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-inview");
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!host.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    field.current = mountSignalField(host.current, 0, getTheme() === "light");
    return () => field.current?.dispose();
  }, []);

  const theme = useTheme();
  useEffect(() => {
    field.current?.setLight(theme === "light");
  }, [theme]);

  const pick = (i: number) => {
    setActive(i);
    field.current?.set(SHAPE_INDEX[DISCIPLINES[i].shape]);
  };
  const d = DISCIPLINES[active];

  return (
    <section className="chapter about" id="about">
      <div className="section-label mono">
        <span>01 / Presence</span>
        <span>The person behind the work</span>
      </div>

      <div className="about-head">
        <h2>
          Building intelligent systems.
          <br />
          <em>Optimizing algorithms.</em>
        </h2>
        <div className="about-copy" data-reveal ref={copy}>
          <p>
            I am a <strong>Software Engineer</strong> focused on <strong>backend &amp; distributed systems</strong> and{" "}
            <strong>AI / RAG systems</strong>. Competitive programming is where it started — LeetCode Guardian,
            Codeforces Expert, CodeChef 4★ — and it still shapes how I engineer.
          </p>
          <p>
            I build fast, robust software end to end — production problem-setting infrastructure, a natural-language-to-SQL
            platform on LangGraph, a SIMD-optimised vector search engine and real-time collaborative tools.
          </p>
          <div className="keyword-row">
            {KEYWORDS.map((k) => (
              <span key={k}>{k}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="signal" data-reveal>
        <div className="signal-visual" ref={host} aria-hidden="true">
          <span className="corner tl mono">Priorities</span>
          <span className="corner tr mono">0{active + 1} / 0{DISCIPLINES.length}</span>
          <span className="corner bl mono">Move your cursor</span>
          <span className="corner br mono">{d.shape}</span>
        </div>
        <div className="signal-side">
          <div className="signal-options" role="group" aria-label="Explore disciplines">
            {DISCIPLINES.map((x, i) => (
              <button key={x.name} aria-pressed={active === i} onClick={() => pick(i)} onMouseEnter={() => pick(i)}>
                {x.name}
                <span className="mono">0{i + 1}</span>
              </button>
            ))}
          </div>
          <div className="signal-story" aria-live="polite">
            <div key={active} className="signal-story-inner">
              <h3>{d.title}</h3>
              <p>{d.copy}</p>
              <p className="tags mono">{d.tags}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
