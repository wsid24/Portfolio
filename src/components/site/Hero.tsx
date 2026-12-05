"use client";

import { useEffect, useState } from "react";
import { useStats } from "@/lib/useStats";
import { PROFILE } from "@/lib/content";

function useClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () =>
      setT(
        new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(
          new Date(),
        ),
      );
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M3 11L11 3M11 3H4.5M11 3V9.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export default function Hero() {
  const clock = useClock();
  const s = useStats();
  const cfMaxRank = (s.cf.maxRank ?? s.cf.rank).replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <>
    <section className="hero" id="top">
      <div className="hero-grid" aria-hidden="true" />

      <div className="hero-topline mono hero-fade">
        <span className="live">
          <span className="pulse" /> {PROFILE.headline.split(" · ")[0]}
          <span className="topline-rest"> · {PROFILE.headline.split(" · ").slice(1).join(" · ")}</span>
        </span>
        <span className="hide-sm">Based in {PROFILE.location} · IST {clock}</span>
      </div>

      {/* side rails around the portrait */}
      <aside className="hero-rail hero-rail-left mono hero-fade" aria-label="Focus areas">
        <span className="rail-label">01 / Presence</span>
        <span className="rail-plus" aria-hidden="true">+</span>
        <ul>
          <li>Software development</li>
          <li>AI · RAG · GenAI systems</li>
          <li>Competitive programming</li>
          <li>Problem solving</li>
        </ul>
      </aside>
      <aside className="hero-rail hero-rail-right mono hero-fade" aria-label="Current roles">
        <div>
          <span className="rail-label">Now</span>
          <span>Software Engineering Intern</span>
          <span className="rail-dim">@ takeUforward</span>
        </div>
        <div>
          <span className="rail-label">Next · Jan 2027</span>
          <span>SDE Intern</span>
          <span className="rail-dim">@ JUSPAY</span>
        </div>
      </aside>

      <div className="hero-content">
        <p className="hero-kicker mono hero-fade">
          <span className="kicker-pre">Undergraduate at </span>PICT · AI &amp; Data Science
        </p>

        <h1>
          <span className="line-mask">
            <span className="reveal-line">
              Siddhant <em>Wani</em>
            </span>
          </span>
        </h1>

        <p className="hero-sub hero-fade">
          I build scalable software and AI / RAG systems,
          <br className="hide-sm" /> and solve hard algorithmic problems along the way.
        </p>
        <div className="hero-ctas hero-fade">
          <a href="#work" className="pill">
            Explore my work <span aria-hidden="true">↓</span>
          </a>
          <a href="#contact" className="text-cta">
            Start a conversation <Arrow />
          </a>
        </div>
      </div>

    </section>

    <div className="proof-strip" data-stagger>
      <div className="hero-stat">
        <strong>{s.lc.maxRating ?? 2362}</strong>
        <span className="mono">LeetCode · Guardian · Peak</span>
      </div>
      <div className="hero-stat">
        <strong>{s.cf.maxRating}</strong>
        <span className="mono">Codeforces · {cfMaxRank} · Peak</span>
      </div>
      <div className="hero-stat">
        <strong>{s.cc.highest}</strong>
        <span className="mono">CodeChef · {s.cc.stars}★ · Peak</span>
      </div>
      <div className="hero-stat">
        <strong>{PROFILE.problemsSolved}+</strong>
        <span className="mono">Problems solved · All platforms</span>
      </div>
      <div className="hero-stat">
        <strong>{PROFILE.contests}+</strong>
        <span className="mono">Contests · All platforms</span>
      </div>
      <div className="hero-stat">
        <strong>#186</strong>
        <span className="mono">Meta Hacker Cup · Global</span>
      </div>
    </div>
    </>
  );
}
