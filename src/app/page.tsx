import SiteShell from "@/components/site/SiteShell";
import Nav from "@/components/site/Nav";
import Hero from "@/components/site/Hero";
import About from "@/components/site/About";
import Work from "@/components/site/Work";
import Arena from "@/components/site/Arena";
import { Experience, Recognition, Club, Toolkit, Education } from "@/components/site/Sections";
import Contact from "@/components/site/Contact";
import Cursor from "@/components/site/Cursor";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteShell />
      <Cursor />
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Experience />
        <Work />
        <Arena />
        <Recognition />
        <Toolkit />
        <Club />
        <Education />
        <Contact />
      </main>
    </>
  );
}
