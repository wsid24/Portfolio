"use client";

import { useEffect, useState } from "react";

export type Theme = "dark" | "light";

const THEME_COLOR: Record<Theme, string> = { dark: "#040404", light: "#f3f0ea" };

export function getTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function setTheme(t: Theme) {
  const root = document.documentElement;
  // brief cross-fade of colours while switching
  root.classList.add("theme-anim");
  window.setTimeout(() => root.classList.remove("theme-anim"), 500);
  root.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[t]);
  window.dispatchEvent(new CustomEvent<Theme>("themechange", { detail: t }));
}

export function useTheme(): Theme {
  const [theme, set] = useState<Theme>("dark");
  useEffect(() => {
    set(getTheme());
    const on = (e: Event) => set((e as CustomEvent<Theme>).detail);
    window.addEventListener("themechange", on);
    return () => window.removeEventListener("themechange", on);
  }, []);
  return theme;
}
