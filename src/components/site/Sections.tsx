import {
  SiCplusplus, SiPython, SiJavascript, SiReact, SiNodedotjs, SiOpenjdk, SiC, SiSpringboot, SiJsonwebtokens,
  SiMongodb, SiGit, SiDocker, SiMysql, SiLangchain, SiCmake,
} from "react-icons/si";
import {
  FaBrain, FaDatabase, FaDesktop, FaServer, FaNetworkWired, FaCubes, FaSitemap, FaPlug, FaSearch,
  FaProjectDiagram, FaBug, FaVial, FaSyncAlt, FaCode,
} from "react-icons/fa";
import { ACHIEVEMENTS, CLUB, EDUCATION, EXPERIENCE } from "@/lib/content";
import Photo from "./Photo";

export function Recognition() {
  return (
    <section className="chapter solid" id="recognition">
      <div className="section-label mono">
        <span>05 / Recognition</span>
        <span>Competitions &amp; hackathons</span>
      </div>
      <h2 style={{ marginTop: 70 }}>
        Tested against
        <br />
        <em>the best.</em>
      </h2>
      <div className="recog-list" data-stagger>
        {ACHIEVEMENTS.map((a) => (
          <article key={a.title} className="recog-item">
            <span className="date mono">{a.date}</span>
            <div>
              <h3>{a.title}</h3>
              <div className="org mono">{a.organization}</div>
            </div>
            <div>
              <div className="rank">{a.rank}</div>
              <p>{a.description}</p>
            </div>
            <a className="text-link" href={a.link} target="_blank" rel="noopener noreferrer">
              {a.linkLabel} ↗
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

const TOOLKIT = [
  {
    title: "Languages",
    feature: true,
    items: [
      { name: "Java", icon: <SiOpenjdk /> },
      { name: "C++", icon: <SiCplusplus /> },
      { name: "Python", icon: <SiPython /> },
      { name: "C", icon: <SiC /> },
      { name: "JavaScript", icon: <SiJavascript /> },
      { name: "SQL", icon: <FaDatabase /> },
    ],
  },
  {
    title: "Backend",
    items: [
      { name: "Spring Boot", icon: <SiSpringboot /> },
      { name: "REST APIs", icon: <FaPlug /> },
      { name: "JWT", icon: <SiJsonwebtokens /> },
      { name: "Node.js", icon: <SiNodedotjs /> },
    ],
  },
  {
    title: "Databases",
    items: [
      { name: "MySQL", icon: <SiMysql /> },
      { name: "MongoDB", icon: <SiMongodb /> },
      { name: "ChromaDB", icon: <FaDatabase /> },
    ],
  },
  {
    title: "AI & Frameworks",
    items: [
      { name: "LangChain", icon: <SiLangchain /> },
      { name: "LangGraph", icon: <FaBrain /> },
      { name: "RAG", icon: <FaSearch /> },
      { name: "HNSW", icon: <FaProjectDiagram /> },
      { name: "FAISS", icon: <FaSearch /> },
      { name: "React", icon: <SiReact /> },
    ],
  },
  {
    title: "Tools & Practices",
    items: [
      { name: "Git", icon: <SiGit /> },
      { name: "Docker", icon: <SiDocker /> },
      { name: "CMake", icon: <SiCmake /> },
      { name: "AddressSanitizer", icon: <FaBug /> },
      { name: "Agile / SDLC", icon: <FaSyncAlt /> },
      { name: "Unit Testing", icon: <FaVial /> },
    ],
  },
  {
    title: "CS Core",
    items: [
      { name: "DSA", icon: <FaCode /> },
      { name: "OOP", icon: <FaCubes /> },
      { name: "System Design", icon: <FaSitemap /> },
      { name: "Operating Systems", icon: <FaDesktop /> },
      { name: "DBMS", icon: <FaServer /> },
      { name: "Computer Networks", icon: <FaNetworkWired /> },
    ],
  },
];

export function Experience() {
  return (
    <section className="chapter solid" id="experience">
      <div className="section-label mono">
        <span>02 / Experience</span>
        <span>Where I work</span>
      </div>
      <h2 style={{ marginTop: 70 }}>
        Where I&apos;m
        <br />
        <em>building now.</em>
      </h2>
      <div className="exp-list" data-stagger>
        {EXPERIENCE.map((x) => (
          <article key={x.company} className="exp-item">
            <span className="period mono">{x.period}</span>
            <a className="exp-company" href={x.href} target="_blank" rel="noopener noreferrer">
              <span className={`exp-logo ${x.logo ? "" : "is-mono"}`}>
                {x.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={x.logo} alt={`${x.company} logo`} width={40} height={40} />
                ) : (
                  <span className="mono">{x.monogram ?? x.company.slice(0, 2)}</span>
                )}
              </span>
              <span>
                <h3>{x.company}</h3>
                <span className="role">{x.role}</span>
                {x.meta && <span className="exp-meta mono">{x.meta}</span>}
              </span>
            </a>
            <ul className="exp-bullets">
              {x.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <span className={`exp-status mono ${x.status === "Current" ? "is-current" : x.status === "Completed" ? "is-done" : ""}`}>
              {x.status === "Current" && <span className="pulse" />}
              {x.status}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Club() {
  const { name, short, lead, activities, session, photos } = CLUB;
  return (
    <section className="chapter solid" id="club">
      <div className="section-label mono">
        <span>07 / Club &amp; contributions</span>
        <span>
          {name} ({short})
        </span>
      </div>
      <div className="arena-head">
        <h2>
          Club &amp; other
          <br />
          <em>contributions.</em>
        </h2>
        <p data-reveal>
          With <strong>{name} ({short})</strong>, I help run what keeps a coding community going — contests, post-contest
          discussions, special interest groups, teaching and mentoring.
        </p>
      </div>

      <div className="club-lead">
        <span className="mono club-lead-role">{lead.role}</span>
        <div className="club-lead-stats" data-stagger>
          {lead.stats.map((x) => (
            <div key={x.label}>
              <strong>{x.value}</strong>
              <span className="mono">{x.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="club-activities" data-stagger>
        {activities.map((a, i) => (
          <article key={a.title}>
            <span className="mono">{String(i + 1).padStart(2, "0")}</span>
            <h3>{a.title}</h3>
            <p>{a.copy}</p>
          </article>
        ))}
      </div>

      <div className="club-session">
        <Photo src={photos.stage} className="club-session-photo" cursor="On stage" />
        <div className="club-session-card" data-reveal>
          <span className="mono eyebrow">Featured session · {short}</span>
          <h3>{session.title}</h3>
          <div className="club-session-stat">
            <strong>{session.attendees}</strong>
            <span className="mono">Juniors attended</span>
          </div>
          <p>{session.copy}</p>
        </div>
      </div>
      <Photo
        src={photos.audience}
        className="club-audience"
        cursor="The room"
        caption={`The room — ${session.attendees} juniors at “${session.title}”`}
      />
    </section>
  );
}

export function Toolkit() {
  return (
    <section className="chapter solid" id="toolkit">
      <div className="section-label mono">
        <span>06 / Skills</span>
        <span>Skills &amp; tools</span>
      </div>
      <h2 style={{ marginTop: 70 }}>
        The tools
        <br />
        <em>behind the work.</em>
      </h2>
      <div className="toolkit-grid" data-stagger>
        {TOOLKIT.map((c, i) => (
          <div key={c.title} className={`toolkit-cell ${c.feature ? "feature" : ""}`}>
            <span className="mono">
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span>{c.items.length} items</span>
            </span>
            <h3>{c.title}</h3>
            <ul>
              {c.items.map((s) => (
                <li key={s.name}>
                  {s.icon}
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section className="chapter solid" id="education">
      <div className="section-label mono">
        <span>08 / Foundations</span>
        <span>Education</span>
      </div>
      <h2 style={{ marginTop: 70 }}>
        Where it
        <br />
        <em>all began.</em>
      </h2>
      <div className="edu-list" data-stagger>
        {EDUCATION.map((e) => (
          <article key={e.institution} className={`edu-item ${e.highlight ? "highlight" : ""}`}>
            <span className="period mono">
              {e.period} · {e.location}
            </span>
            <div>
              <h3>{e.institution}</h3>
              <div className="degree">{e.degree}</div>
            </div>
            <div className="score">
              {e.score}
              <small className="mono">{e.scoreLabel}</small>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
