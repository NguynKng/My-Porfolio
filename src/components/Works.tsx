import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type WheelEvent } from "react";
import { Link } from "react-router-dom";
import { projects } from "../data/projects";
import { ease } from "../lib/motion-utils";
import { Item, Stagger } from "./motion";
import TechChip from "./TechChip";

const projectCount = projects.length;

function slideOffset(index: number, active: number) {
  const offset = (index - active + projectCount) % projectCount;
  return offset > projectCount / 2 ? offset - projectCount : offset;
}

export default function Works() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const lastWheel = useRef(0);
  const project = projects[active];
  const liveLink = project.links.find((link) => link.label === "Visit website");

  function move(direction: number) {
    setActive((current) => (current + direction + projectCount) % projectCount);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowRight" ? 1 : -1);
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (Math.abs(event.deltaX) < Math.abs(event.deltaY) || Math.abs(event.deltaX) < 20) return;
    const now = performance.now();
    if (now - lastWheel.current < 600) return;
    lastWheel.current = now;
    move(event.deltaX > 0 ? 1 : -1);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    suppressClick.current = true;
    move(deltaX < 0 ? 1 : -1);
  }

  return (
    <section className="section works" aria-labelledby="works-title">
      <div className="section-shell works-heading">
        <Stagger className="section-heading">
          <Item as="p" className="eyebrow">Featured projects</Item>
          <Item as="h2" className="section-title">
            <span id="works-title">Things I've built</span>
          </Item>
          <Item as="p" className="section-intro">From a live F&amp;B platform used in real shops to a social network and an AI photo editor.</Item>
        </Stagger>
      </div>

      <motion.div
        className="works-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured projects"
        onKeyDown={handleKeyDown}
        initial={reduced ? false : { opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: reduced ? 0 : 0.6, ease }}
      >
        <div
          className="works-stage"
          onWheel={handleWheel}
          onPointerDown={(event) => {
            suppressClick.current = false;
            pointerStart.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => { pointerStart.current = null; }}
          onClickCapture={(event) => {
            if (!suppressClick.current) return;
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }}
        >
          {projects.map((item, index) => {
            const offset = slideOffset(index, active);
            const current = offset === 0;
            const screenshot = item.detailMedia.find((media) => media.type === "image");
            return (
              <button
                key={item.slug}
                type="button"
                className={`works-slide${current ? " is-active" : ""}`}
                style={{
                  "--slide-x": `${Math.sign(offset) * Math.min(Math.abs(offset), 2) * 78}%`,
                  "--slide-scale": current ? 1 : 0.68,
                  zIndex: 10 - Math.abs(offset),
                  opacity: current ? 1 : Math.abs(offset) === 1 ? 0.5 : 0,
                } as CSSProperties}
                tabIndex={Math.abs(offset) <= 1 ? 0 : -1}
                aria-label={current ? `${item.projectName}, current project` : `Show ${item.projectName}`}
                aria-current={current ? "true" : undefined}
                aria-controls="works-project-details"
                onClick={() => { if (!current) setActive(index); }}
              >
                {item.thumbnailImages ? (
                  (Object.entries(item.thumbnailImages)).map(([imageTheme, src]) => (
                    <img
                      key={imageTheme}
                      className={`works-thumbnail works-thumbnail--${imageTheme}`}
                      src={src}
                      alt=""
                      aria-hidden="true"
                      width={screenshot?.width ?? 1920}
                      height={screenshot?.height ?? 912}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  ))
                ) : <img
                  src={screenshot?.src ?? item.previewImage}
                  alt={`${item.projectName} ${screenshot?.label ?? "website preview"}`}
                  width={screenshot?.width ?? 1920}
                  height={screenshot?.height ?? 912}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />}
              </button>
            );
          })}
        </div>

        <div className="works-controls">
          <button type="button" className="works-nav" onClick={() => move(-1)} aria-label="Previous project">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <div className="works-dots" role="group" aria-label="Choose a project">
            {projects.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                className="works-dot"
                aria-label={`Go to ${item.projectName}`}
                aria-pressed={active === index}
                aria-controls="works-project-details"
                onClick={() => setActive(index)}
              ><span /></button>
            ))}
          </div>
          <button type="button" className="works-nav" onClick={() => move(1)} aria-label="Next project">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>

        <div id="works-project-details" className="works-details" aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={project.slug}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -8 }}
              transition={{ duration: reduced ? 0 : 0.3, ease }}
            >
              <h3>{project.projectName}</h3>
              <p className="works-project-type">{project.type}</p>
              <p className="works-description">{project.description}</p>
              <ul className="works-tags" aria-label="Technologies">
                {project.technologies.slice(0, 5).map((tech) => <li key={tech}><TechChip name={tech} /></li>)}
              </ul>
              <div className="works-actions">
                <Link to={`/projects/${project.slug}`} className="btn btn-primary works-case-link">
                  View case study <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                {liveLink && (
                  <a href={liveLink.href} className="btn btn-ghost works-live-link" target="_blank" rel="noopener noreferrer">
                    Visit website <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
