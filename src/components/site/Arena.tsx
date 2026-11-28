"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useStats, type RatingPoint } from "@/lib/useStats";

function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);
  const done = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off") {
      setN(value);
      return;
    }
    if (!done.current) setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      done.current = true;
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1700);
        setN(Math.round(value * (1 - Math.pow(1 - p, 4))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return (
    <span ref={ref}>
      {n.toLocaleString("en-IN")}
      {suffix && <sup>{suffix}</sup>}
    </span>
  );
}

function niceTicks(min: number, max: number, count = 4) {
  const span = Math.max(1, max - min);
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => x >= raw) ?? raw;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = lo; v <= hi + 1e-6; v += step) out.push(Math.round(v));
  return out;
}

const fmtDate = (t: number) =>
  new Date(t * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function RatingChart({ data }: { data: RatingPoint[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);
  const H = 260;
  const pad = { l: 44, r: 14, t: 16, b: 28 };

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setDrawn(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const g = useMemo(() => {
    if (data.length < 2 || w < 50) return null;
    const rs = data.map((d) => d.rating);
    const ticks = niceTicks(Math.min(...rs), Math.max(...rs));
    const lo = ticks[0], hi = ticks[ticks.length - 1];
    const t0 = data[0].timestamp, t1 = data[data.length - 1].timestamp;
    const X = (t: number) => pad.l + ((t - t0) / Math.max(1, t1 - t0)) * (w - pad.l - pad.r);
    const Y = (r: number) => pad.t + (1 - (r - lo) / Math.max(1, hi - lo)) * (H - pad.t - pad.b);
    const pts = data.map((d) => [X(d.timestamp), Y(d.rating)] as [number, number]);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
    const area = `${line}L${pts[pts.length - 1][0]},${H - pad.b}L${pts[0][0]},${H - pad.b}Z`;
    const peak = rs.indexOf(Math.max(...rs));
    const years: { x: number; label: string }[] = [];
    const y0 = new Date(t0 * 1000).getFullYear(), y1 = new Date(t1 * 1000).getFullYear();
    for (let y = y0 + 1; y <= y1; y++) years.push({ x: X(Date.UTC(y, 0, 1) / 1000), label: String(y) });
    return { pts, line, area, ticks, Y, peak, years };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, w]);

  const onMove = (e: React.PointerEvent) => {
    if (!g || !wrap.current) return;
    const x = e.clientX - wrap.current.getBoundingClientRect().left;
    let best = 0;
    for (let i = 1; i < g.pts.length; i++) if (Math.abs(g.pts[i][0] - x) < Math.abs(g.pts[best][0] - x)) best = i;
    setHover(best);
  };

  const h = hover != null && g ? { p: g.pts[hover], d: data[hover], prev: data[hover - 1] } : null;

  return (
    <div ref={wrap} className="chart-wrap" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
      {!g ? (
        <div className="chart-empty mono">{data.length < 2 ? "Live history unavailable" : ""}</div>
      ) : (
        <svg width={w} height={H} role="img" aria-label={`Rating history across ${data.length} contests`}>
          <defs>
            <linearGradient id="rg" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" className="chart-stop" stopOpacity=".26" />
              <stop offset="1" className="chart-stop" stopOpacity="0" />
            </linearGradient>
            <clipPath id="reveal">
              <rect x="0" y="0" height={H} width={drawn ? w : 0} className="chart-reveal" />
            </clipPath>
          </defs>
          {g.ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={g.Y(t)} y2={g.Y(t)} className="chart-grid" strokeDasharray="2 6" />
              <text x={pad.l - 10} y={g.Y(t) + 3} textAnchor="end" className="chart-tick">
                {t}
              </text>
            </g>
          ))}
          {g.years.map((y) => (
            <text key={y.label} x={y.x} y={H - 8} textAnchor="middle" className="chart-tick">
              {y.label}
            </text>
          ))}
          <g clipPath="url(#reveal)">
            <path d={g.area} fill="url(#rg)" />
            <path d={g.line} fill="none" className="chart-line" strokeWidth="1.6" strokeLinejoin="round" />
            {g.pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={i === g.pts.length - 1 ? 4 : 1.6} className={i === g.pts.length - 1 ? "chart-dot-last" : "chart-dot"} />
            ))}
            <circle cx={g.pts[g.peak][0]} cy={g.pts[g.peak][1]} r="6" fill="none" className="chart-peak" />
          </g>
          {h && (
            <g pointerEvents="none">
              <line x1={h.p[0]} x2={h.p[0]} y1={pad.t} y2={H - pad.b} className="chart-cross" />
              <circle cx={h.p[0]} cy={h.p[1]} r="5" className="chart-hover" strokeWidth="2" />
            </g>
          )}
        </svg>
      )}
      {h && (
        <div className="chart-tip" style={{ left: Math.min(Math.max(h.p[0], 110), w - 110), top: h.p[1] }}>
          <strong>{h.d.rating}</strong>
          {h.prev && (
            <span className={h.d.rating >= h.prev.rating ? "up" : "down"}>
              {h.d.rating >= h.prev.rating ? "+" : ""}
              {h.d.rating - h.prev.rating}
            </span>
          )}
          <em>{h.d.name}</em>
          <small className="mono">{fmtDate(h.d.timestamp)}</small>
        </div>
      )}
    </div>
  );
}

// AtCoder ranks move every 200 points: 10 Kyu below 200 … 1 Kyu at 1800–1999, then 1 Dan from 2000.
function atcoderTier(r: number) {
  if (r >= 2000) return `${Math.floor((r - 2000) / 200) + 1} Dan`;
  return `${Math.min(10, Math.max(1, 10 - Math.floor(r / 200)))} Kyu`;
}

export default function Arena() {
  const s = useStats();
  const [tab, setTab] = useState(0);
  const cfRank = s.cf.rank.charAt(0).toUpperCase() + s.cf.rank.slice(1);

  const tabs = [
    { name: "Codeforces", data: s.cf.history, current: s.cf.rating, peak: s.cf.maxRating, note: `${cfRank} · ${s.cf.contests} contests` },
    { name: "LeetCode", data: s.lc.history, current: s.lc.rating ?? 0, peak: s.lc.maxRating ?? s.lc.rating ?? 0, note: `Guardian · ${s.lc.contests} contests` },
    { name: "CodeChef", data: s.cc.history, current: s.cc.rating, peak: s.cc.highest, note: `${s.cc.stars}★ · ${s.cc.contests} contests` },
    { name: "AtCoder", data: s.ac.history, current: s.ac.rating, peak: s.ac.maxRating, note: `${s.ac.contests} contests` },
  ];
  const t = tabs[tab];

  const platforms = [
    { name: "LeetCode", tier: "Guardian", val: `${s.lc.rating ?? 2228} rating · ${s.lc.totalSolved} solved`, href: "https://leetcode.com/u/w_SiD24/" },
    { name: "Codeforces", tier: cfRank, val: `${s.cf.rating} rating · max ${s.cf.maxRating}`, href: "https://codeforces.com/profile/w_SiD24" },
    { name: "CodeChef", tier: `${s.cc.stars} Star`, val: `${s.cc.rating} rating · max ${s.cc.highest}`, href: "https://www.codechef.com/users/insane_007" },
    { name: "AtCoder", tier: atcoderTier(s.ac.rating), val: `${s.ac.rating} rating · ${s.ac.contests} contests`, href: "https://atcoder.jp/users/w_SiD24" },
    {
      name: "Meta Hacker Cup",
      tier: "Top 200 Global",
      val: "Round 3 · Rank 186",
      href: "https://drive.google.com/file/d/1fyfoUT58o77GQvvdOLx5EOk-yZCI_JSN/view",
    },
  ];

  return (
    <section className="chapter solid" id="arena">
      <div className="section-label mono">
        <span>04 / The arena</span>
        <span>{s.live ? "Live from the judges" : "Competitive programming"}</span>
      </div>

      <div className="arena-head">
        <h2>
          Rated in public.
          <br />
          <em>Every contest.</em>
        </h2>
        <p data-reveal>
          Competitive programming is where it started. These numbers are pulled live from LeetCode, Codeforces, CodeChef
          and AtCoder every time this page loads.
        </p>
      </div>

      <div className="arena-stats" data-stagger>
        <div className="arena-stat">
          <strong>
            <CountUp value={s.totalSolved} suffix="+" />
          </strong>
          <span className="mono">Problems solved</span>
        </div>
        <div className="arena-stat">
          <strong>
            <CountUp value={s.totalContests} suffix="+" />
          </strong>
          <span className="mono">Contests · All platforms</span>
        </div>
        <div className="arena-stat">
          <strong>
            <CountUp value={s.cf.rating} />
          </strong>
          <span className="mono">Codeforces · {cfRank}</span>
        </div>
        <div className="arena-stat">
          <strong>
            <CountUp value={s.lc.rating ?? 2228} />
          </strong>
          <span className="mono">LeetCode · Guardian</span>
        </div>
      </div>

      <div className="rating-panel" data-reveal>
        <div className="rating-info">
          <span className="mono muted">Rating history</span>
          <h3>{t.name}</h3>
          <p className="muted">{t.note}</p>
          <div className="rating-tabs" role="group" aria-label="Choose platform">
            {tabs.map((x, i) => (
              <button key={x.name} className="mono" aria-pressed={tab === i} onClick={() => setTab(i)}>
                {x.name}
              </button>
            ))}
          </div>
        </div>
        <div className="rating-chart">
          <div className="peak">
            <strong>{t.current}</strong>
            <span className="mono muted">
              Current · peak {t.peak} · {t.data.length} rated
            </span>
          </div>
          <RatingChart key={t.name} data={t.data} />
        </div>
      </div>

      <div className="platforms" data-stagger>
        {platforms.map((p, i) => (
          <a key={p.name} className="platform-row" href={p.href} target="_blank" rel="noopener noreferrer">
            <span className="idx mono">{String(i + 1).padStart(2, "0")}</span>
            <span className="name">{p.name}</span>
            <span className="tier mono">{p.tier}</span>
            <span className="val mono">{p.val}</span>
            <span className="arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
