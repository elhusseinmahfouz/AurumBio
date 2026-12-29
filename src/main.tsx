import { createRoot } from "react-dom/client";
import { Component, useState, useEffect, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Dna,
  Presentation,
  ArrowRight,
  Database,
  ChevronDown,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import Research from "./Research";
import { EvidenceLibrary } from "./Evidence";
import { Molecule } from "./Molecule";
import Metrics from "./Metrics";
import { sample } from "./data";
import "./style.css";

const chapters = {
  overview: "Overview",
  introduction: "Introduction",
  question: "Research question",
  methods: "Methodology",
  dataset: "Dataset",
  sequence: "Sequence analysis",
  phylogeny: "Phylogenetics",
  properties: "Protein properties",
  domains: "InterPro domains",
  pathway: "Sulfur metabolism",
  secondary: "Secondary structure",
  structure: "3D structure & residues",
  restriction: "Restriction mapping",
  discussion: "Discussion",
  references: "References",
};
const ids = Object.keys(chapters);
function Navigation() {
  const [current, set] = useState(0),
    [open, menu] = useState(false),
    [present, enter] = useState(false);
  function go(i) {
    document.getElementById(ids[i])?.scrollIntoView({ behavior: "instant" });
    menu(false);
  }
  function exit() {
    if (document.fullscreenElement) document.exitFullscreen();
    enter(false);
  }
  useEffect(() => {
    function scroll() {
      let i = 0;
      ids.forEach((id, j) => {
        if (
          document.getElementById(id)?.getBoundingClientRect().top <=
          innerHeight * 0.32
        )
          i = j;
      });
      set(i);
      document.documentElement.style.setProperty(
        "--read",
        (scrollY / (document.documentElement.scrollHeight - innerHeight)) *
          100 +
          "%",
      );
    }
    scroll();
    window.addEventListener("scroll", scroll);
    window.addEventListener("resize", scroll);
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    );
    document
      .querySelectorAll(".section-head,.timeline,.intro,.conclusion")
      .forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      removeEventListener("scroll", scroll);
      removeEventListener("resize", scroll);
    };
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector(".evidence-dialog[open]")) return;
      if ((e.target as HTMLElement)?.closest?.(".reaction-studio") && e.key !== "Escape") return;
      if (e.key === "Escape") {
        menu(false);
        if (
          present &&
          (!document.fullscreenElement ||
            document.fullscreenElement === document.documentElement)
        )
          exit();
      }
      if (
        !present ||
        ["SELECT", "INPUT"].includes((e.target as HTMLElement).tagName)
      )
        return;
      if (e.key === "ArrowRight") go(current + 1);
      if (e.key === "ArrowLeft") go(current - 1);
    }
    function full() {
      if (!document.fullscreenElement) enter(false);
    }
    addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", full);
    return () => {
      removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", full);
    };
  }, [current, present]);
  return (
    <header className={present ? "present" : ""}>
      <div className="wrap flex items-center justify-between">
        <a className="brand" href="#overview" onClick={() => menu(false)}>
          <Dna size={34} />
          Aurum<span>Bio</span>
        </a>
        {present ? (
          <div className="row">
            <button
              aria-label="Previous"
              disabled={!current}
              onClick={() => go(current - 1)}
            >
              <ChevronLeft />
            </button>
            <span>
              {current + 1} / {ids.length} <em>{chapters[ids[current]]}</em>
            </span>
            <button
              aria-label="Next"
              disabled={current === ids.length - 1}
              onClick={() => go(current + 1)}
            >
              <ChevronRight />
            </button>
            <button aria-label="Exit presentation" onClick={exit}>
              <X />
            </button>
          </div>
        ) : (
          <>
            <nav>
              {[0, 1, 3, 4, 5, 13, 14].map((i) =>
                i === 5 ? (
                  <button
                    key={i}
                    aria-expanded={open}
                    className={current >= 5 && current < 13 ? "active" : ""}
                    onClick={() => menu(!open)}
                  >
                    Analysis <ChevronDown />
                  </button>
                ) : (
                  <a
                    key={i}
                    className={
                      i === current || (current === 2 && i === 1) ? "active" : ""
                    }
                    href={"#" + ids[i]}
                    onClick={() => menu(false)}
                  >
                    {chapters[ids[i]]}
                  </a>
                ),
              )}
            </nav>
            <div className="row">
              <button
                className="presentBtn"
                onClick={() => {
                  menu(false);
                  enter(true);
                  document.documentElement
                    .requestFullscreen?.()
                    .catch(() => {});
                  go(current);
                }}
              >
                <Presentation /> Present
              </button>
              <button
                className="mobile"
                aria-label="Sections"
                aria-expanded={open}
                onClick={() => menu(!open)}
              >
                {open ? <X /> : <Menu />}
              </button>
            </div>
            {open && (
              <>
                <div className="backdrop" onClick={() => menu(false)} />
                <div className="menu">
                  {ids.map((id, i) => (
                    <a key={id} href={"#" + id} onClick={() => menu(false)}>
                      <small>{String(i + 1).padStart(2, "0")}</small>
                      {chapters[id]}
                    </a>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </header>
  );
}
function Hero() {
  const reduce = useReducedMotion();
  return (
    <section
      id="overview"
      onPointerMove={(e) => {
        if (!reduce)
          e.currentTarget.style.setProperty(
            "--mx",
            (e.clientX / innerWidth - 0.5) * 18 + "px",
          );
      }}
    >
      <div className="wrap hero">
        <motion.div
          className="lead"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48 }}
        >
          <div className="uni-badge">
            <img
              src="./assets/ejust-logo.png"
              alt="Egypt-Japan University of Science and Technology (E-JUST)"
            />
          </div>
          <p className="eyebrow">Comparative bioinformatics</p>
          <h1>
            Aurum<span>Bio</span>
          </h1>
          <p className="title">
            Comparative Phylogenetic and Structural Analysis of Sulfide:Quinone
            Oxidoreductase Homologs in Acidophilic Bacteria and Archaea
            Relevant to Biomining (Type V Reference-Guided)
          </p>
          <div className="actions">
            <a className="primary" href="#introduction">
              Explore Research <ArrowRight />
            </a>
            <a href="#dataset">
              <Database /> View Dataset
            </a>
            <EvidenceLibrary hero />
          </div>
          <div className="project-meta">
            <div className="meta-line">
              <span className="meta-label">Project by</span>{" "}
              <strong className="meta-name">
                El Hussein Mohamed Ahmed Abdelrhman Mahfouz
              </strong>
            </div>
            <div className="meta-details">
              <span>720240080</span>
              <i />
              <span>Level 3</span>
              <i />
              <span>Fall 2026/2027</span>
            </div>
            <div className="meta-line">
              <span className="meta-course">
                TMI-313 Introduction to Bioinformatics
              </span>
              <i />
              <span>
                <span className="meta-label">Submitted to</span>{" "}
                <strong className="meta-prof">Prof. Mohamed Ghazy</strong>
              </span>
            </div>
          </div>
        </motion.div>
        <div className="orbit">
          <div className="dust">
            {Array.from({ length: 130 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 17.41) % 100) + "%",
                  top: ((i * i * 1.37) % 100) + "%",
                  opacity: 0.16 + (i % 6) * 0.11,
                  animationDelay: (-i % 8) + "s",
                }}
              />
            ))}
          </div>
          <div className="rings">
            <div />
          </div>
          <Molecule hero s={sample("A01")} />
        </div>
        <a className="down" href="#introduction">
          <ArrowDown /> Scroll to explore
        </a>
      </div>
    </section>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <p>
        Unable to display this section. Reload the page or check the local
        research files.
      </p>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")!).render(
  <>
    <Navigation />
    <main>
      <Boundary>
        <Hero />
      </Boundary>
      <div className="wrap content">
        <Metrics />
        <Boundary>
          <Research />
        </Boundary>
      </div>
    </main>
  </>,
);
