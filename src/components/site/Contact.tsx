"use client";

import { useEffect, useState } from "react";
import { PROFILE, SOCIALS } from "@/lib/content";

export default function Contact() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const f = () =>
      setTime(new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date()));
    f();
    const id = setInterval(f, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="chapter solid contact" id="contact">
      <div className="section-label mono">
        <span>09 / Contact</span>
        <span>{PROFILE.location}</span>
      </div>
      <h2>
        Let&apos;s build
        <br />
        <em>something.</em>
      </h2>
      <div className="contact-row" data-reveal>
        <a className="contact-mail" href={`mailto:${PROFILE.email}`}>
          {PROFILE.email}
        </a>
        <div className="hero-ctas">
          <a className="pill primary" href={`mailto:${PROFILE.email}`}>
            Say hello ↗
          </a>
          <a className="pill" href={PROFILE.resume} target="_blank" rel="noopener noreferrer">
            View résumé ↗
          </a>
        </div>
      </div>

      <footer className="footer mono">
        <span>© {new Date().getFullYear()} Siddhant Wani</span>
        <nav className="footer-socials" aria-label="Social">
          {SOCIALS.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label} ↗
            </a>
          ))}
        </nav>
        <span>
          {PROFILE.location} · {time} IST
        </span>
      </footer>
      <div className="footer-giant" aria-hidden="true">
        Siddhant Wani
      </div>
    </section>
  );
}
