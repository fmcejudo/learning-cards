import { Link } from "react-router";
import cosmicWeb from "./cosmic-web.jpg";
import "./HomePage.css";

export function HomePage() {
  return (
    <div className="home-page">
      <div className="home-hero">
        <img
          className="home-hero-image"
          src={cosmicWeb}
          alt=""
          width="1280"
          height="720"
          fetchPriority="high"
        />
        <div className="home-hero-content">
          <p className="home-eyebrow">A universe of ideas</p>
          <h1>A galaxy of knowledge.</h1>
          <p className="home-introduction">
            Every little discovery connects to something bigger. Take a moment,
            follow your curiosity, and learn one card at a time.
          </p>
          <Link className="home-link" to="/study">
            Explore topics <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <section className="home-welcome">
        <p className="home-welcome-label">A quieter way to learn</p>
        <h2>Small steps. Infinite possibilities.</h2>
        <p>
          Make space for the things you want to remember. There’s no rush — just
          a little progress, at your own pace.
        </p>
      </section>

      <footer className="home-footer">
        Cosmic web visualization:{" "}
        <a href="https://svs.gsfc.nasa.gov/10118/">
          NASA/NCSA University of Illinois
        </a>
        ; visualization by Frank Summers, Space Telescope Science Institute;
        simulation by Martin White and Lars Hernquist, Harvard University.
      </footer>
    </div>
  );
}
