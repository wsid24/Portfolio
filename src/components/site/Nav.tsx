"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import MotionToggle from "./MotionToggle";

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#work", label: "Work" },
  { href: "#arena", label: "Arena" },
  { href: "#recognition", label: "Recognition" },
  { href: "#toolkit", label: "Skills" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
        <div className="nav-brand">
          <a href="#top" className="wordmark" aria-label="Siddhant Wani — home">
            Siddhant Wani
          </a>
          <MotionToggle />
        </div>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          <ThemeToggle />
          <a href="#contact" className="nav-cta">
            Let&apos;s talk <span aria-hidden="true">↗</span>
          </a>
        </nav>
        <ThemeToggle className="theme-toggle-mobile" />
        <button className="menu-btn mono" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          {open ? "Close" : "Menu"}
        </button>
      </header>
      <div id="mobile-menu" className={`mobile-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        {[...LINKS, { href: "#contact", label: "Contact" }].map((l, i) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
            <span>0{i + 1}</span>
            {l.label}
          </a>
        ))}
        <div className="mobile-menu-foot">
          <ThemeToggle withLabel />
          <MotionToggle className="in-menu" />
        </div>
      </div>
    </>
  );
}
