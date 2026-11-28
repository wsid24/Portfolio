"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import { PROFILE } from "./content";

const PROBLEMS_SOLVED = PROFILE.problemsSolved;
const CONTESTS = PROFILE.contests;

export interface RatingPoint {
  rating: number;
  timestamp: number; // unix seconds
  name: string;
}

const ts = (v: any) => (typeof v === "string" ? Math.round(Date.parse(v) / 1000) : Number(v) || 0);

export interface Stats {
  lc: {
    rating: number | null;
    maxRating?: number;
    totalSolved: number;
    contests: number;
    latest?: { title: string; titleSlug: string } | null;
    history: RatingPoint[];
  };
  cf: { rating: number; maxRating: number; rank: string; maxRank?: string; contests: number; history: RatingPoint[] };
  cc: { rating: number; highest: number; stars: number; solved: number; contests: number; history: RatingPoint[] };
  ac: { rating: number; maxRating: number; contests: number; history: RatingPoint[] };
  totalSolved: number;
  totalContests: number;
  live: boolean;
}

// Fallbacks mirror the API routes' own fallbacks so the page never renders empty.
export const FALLBACK: Stats = {
  lc: { rating: 2169, maxRating: 2362, totalSolved: 1423, contests: 62, latest: null, history: [] },
  cf: { rating: 1818, maxRating: 1818, rank: "expert", maxRank: "expert", contests: 59, history: [] },
  cc: { rating: 1862, highest: 1866, stars: 4, solved: 0, contests: 40, history: [] },
  ac: { rating: 857, maxRating: 857, contests: 15, history: [] },
  totalSolved: PROBLEMS_SOLVED,
  totalContests: CONTESTS,
  live: false,
};

const j = (u: string, init?: RequestInit) => fetch(u, init).then((r) => r.json()).catch(() => null);

let cache: Promise<Stats> | null = null;

function load(): Promise<Stats> {
  if (cache) return cache;
  cache = Promise.all([
    j("/api/leetcode"),
    j("/api/codeforces"),
    j("/api/codechef", { cache: "no-store" }),
    j("/api/atcoder"),
  ]).then(([lc, cf, cc, ac]: any[]) => {
    const s: Stats = JSON.parse(JSON.stringify(FALLBACK));
    if (lc) {
      s.lc = {
        rating: lc.rating ?? s.lc.rating,
        maxRating: lc.maxRating,
        totalSolved: lc.totalSolved ?? s.lc.totalSolved,
        contests: lc.contestsAttended ?? s.lc.contests,
        latest: lc.latestSolvedProblem ?? null,
        history: (lc.ratingHistory ?? []).map((h: any) => ({ rating: h.rating, timestamp: ts(h.timestamp), name: h.contestName })),
      };
    }
    if (cf) {
      s.cf = {
        rating: cf.rating ?? s.cf.rating,
        maxRating: cf.maxRating ?? s.cf.maxRating,
        rank: cf.rank ?? s.cf.rank,
        maxRank: cf.maxRank ?? cf.rank ?? s.cf.rank,
        contests: cf.contests ?? s.cf.contests,
        history: (cf.ratingHistory ?? []).map((h: any) => ({ rating: h.newRating, timestamp: ts(h.timestamp), name: h.contestName })),
      };
    }
    if (cc) {
      s.cc = {
        rating: cc.currentRating ?? s.cc.rating,
        highest: cc.highestRating ?? s.cc.highest,
        stars: cc.stars ?? s.cc.stars,
        solved: cc.totalProblemsSolved ?? 0,
        contests: cc.contestsParticipated ?? s.cc.contests,
        history: (cc.ratingHistory ?? []).map((h: any) => ({ rating: h.rating, timestamp: ts(h.timestamp), name: h.contestName })),
      };
    }
    if (ac) {
      s.ac = {
        rating: ac.currentRating ?? s.ac.rating,
        maxRating: ac.maxRating ?? s.ac.maxRating,
        contests: ac.contests ?? s.ac.contests,
        history: (ac.ratingHistory ?? []).map((h: any) => ({ rating: h.rating, timestamp: ts(h.timestamp), name: h.contestName })),
      };
    }
    // Live APIs only see rated contests on four judges, so never show less than the known totals.
    const solved = (lc?.totalSolved || 0) + (cc?.totalProblemsSolved || 0);
    const contests = (lc?.contestsAttended || 0) + (cf?.contests || 0) + (cc?.contestsParticipated || 0) + (ac?.contests || 0);
    // live platform counts undercount (not every judge exposes solves), so never show less than the known total
    s.totalSolved = Math.max(PROBLEMS_SOLVED, Math.floor(solved / 500) * 500);
    s.totalContests = Math.max(CONTESTS, Math.floor(contests / 50) * 50);
    s.live = !!(lc || cf || cc || ac);
    return s;
  });
  return cache;
}

export function useStats() {
  const [stats, setStats] = useState<Stats>(FALLBACK);
  useEffect(() => {
    let alive = true;
    load().then((s) => alive && setStats(s));
    return () => {
      alive = false;
    };
  }, []);
  return stats;
}
