import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiUser, FiMapPin, FiAward, FiChevronDown, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { TbMicroscope, TbTools, TbPresentation, TbCalendarEvent, TbCertificate } from "react-icons/tb";
import SectionHeading from "../components/ui/SectionHeading";
import FlipCard from "../components/ui/FlipCard";
import Reveal from "../components/ui/Reveal";
import { RESEARCH_EXPERIENCE, PROJECTS, TALKS, EVENTS, CERTIFICATIONS } from "../data/content";

/** How many entries a list shows before "Show more". */
const LIMIT = { talks: 3, events: 3 };

const SECTIONS = [
  { id: "research", label: "Research", Icon: TbMicroscope, items: RESEARCH_EXPERIENCE },
  { id: "projects", label: "Projects", Icon: TbTools, items: PROJECTS },
  { id: "talks", label: "Talks & Outreach", Icon: TbPresentation, items: TALKS },
  { id: "events", label: "Conferences & Workshops", Icon: TbCalendarEvent, items: EVENTS },
  { id: "certifications", label: "Certifications", Icon: TbCertificate, items: CERTIFICATIONS },
].filter((s) => s.items.length);

const stop = (e) => e.stopPropagation();
const expand = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
};

/** Highlights the section currently in view. */
function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

function Block({ id, title, Icon, count, children }) {
  return (
    <section id={id} className="xp-block" aria-labelledby={`${id}-title`}>
      <Reveal className="xp-block-head">
        <span className="xp-block-icon" aria-hidden="true"><Icon /></span>
        <h2 id={`${id}-title`}>{title}</h2>
        <span className="xp-block-count">{String(count).padStart(2, "0")}</span>
      </Reveal>
      {children}
    </section>
  );
}

/**
 * Shows the first `limit` items; the rest sit behind a floating
 * "Show more" pill over a fade. Collapsing scrolls the list back into view.
 */
function ShowMore({ total, limit, children, id }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const hidden = total - limit;
  if (hidden <= 0) return children(total);

  const toggle = () => {
    if (open) ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setOpen((o) => !o);
  };

  return (
    <div className={`xp-more ${open ? "is-open" : ""}`} ref={ref} style={{ scrollMarginTop: "calc(var(--header-h) + 100px)" }}>
      <div id={id}>{children(open ? total : limit)}</div>
      <div className="xp-more-bar">
        <button type="button" className="xp-more-btn" onClick={toggle} aria-expanded={open} aria-controls={id}>
          {open ? "Show less" : `Show ${hidden} more`}
          <FiChevronDown aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function ResearchList() {
  const [openId, setOpenId] = useState(null);
  return (
    <ol className="xp-research">
      {RESEARCH_EXPERIENCE.map((r, i) => {
        const key = r.role + r.org;
        const open = openId === key;
        return (
          <Reveal as="li" key={key} className="card xp-role" delay={i * 0.06}>
            <header className="xp-role-head">
              <div>
                <h3>{r.role}</h3>
                <p className="xp-org">{r.org}</p>
              </div>
              <span className="xp-date">{r.period}</span>
            </header>
            <p className="xp-project">{r.project}</p>
            <p className="xp-meta"><FiUser aria-hidden="true" /> {r.supervisor}</p>
            <ul className="xp-tags" aria-label="Keywords">
              {r.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div key="pts" className="xp-collapse" id={`pts-${i}`} {...expand}>
                  <ul className="xp-points">
                    {r.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

            <footer className="xp-role-foot">
              <button type="button" className={`xp-toggle ${open ? "is-open" : ""}`} onClick={() => setOpenId(open ? null : key)}
                aria-expanded={open} aria-controls={`pts-${i}`}>
                {open ? "Hide highlights" : "Highlights"} <FiChevronDown aria-hidden="true" />
              </button>
              {r.link && (
                <a href={r.link} target="_blank" rel="noopener noreferrer" className="text-link xp-small-link">
                  {r.linkText || "View"} <FiArrowUpRight aria-hidden="true" />
                </a>
              )}
            </footer>
          </Reveal>
        );
      })}
    </ol>
  );
}

function ProjectCarousel() {
  return (
    <Carousel label="Projects" noun="projects">
      {PROJECTS.map((p) => (
        <div key={p.title} className="xp-carousel-item">
          <FlipCard
            label={p.title}
            actions={
              p.link && (
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="xp-link-btn" onClick={stop}>
                  {p.linkText || "View project"} <FiArrowUpRight aria-hidden="true" />
                </a>
              )
            }
            front={
              <>
                <p className="xp-kind">{p.kind}</p>
                <h3 className="flip-title">{p.title}</h3>
                <p className="flip-desc">{p.summary}</p>
                <ul className="xp-tags">
                  {p.tags.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </>
            }
            back={
              <>
                <p className="xp-kind">{p.title}</p>
                <ul className="xp-points">
                  {p.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
              </>
            }
          />
        </div>
      ))}
    </Carousel>
  );
}

function TalkList() {
  return (
    <ShowMore total={TALKS.length} limit={LIMIT.talks} id="talks-list">
      {(n) => (
        <ul className="xp-talks">
          {TALKS.slice(0, n).map((t) => (
            <motion.li key={t.title} className="xp-talk" layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <span className={`xp-type type-${t.type.toLowerCase().replace(/\W+/g, "-")}`}>{t.type}</span>
              <div className="xp-talk-body">
                <h3>{t.title}</h3>
                <p className="xp-org">
                  {t.event}
                  {t.place && <span> · {t.place}</span>}
                </p>
                {t.text && <p className="xp-talk-text">{t.text}</p>}
              </div>
              {t.date && <span className="xp-date">{t.date}</span>}
            </motion.li>
          ))}
        </ul>
      )}
    </ShowMore>
  );
}

/** `highlight` on an event: true / "award" (gold) or "poster" (accent). */
const HIGHLIGHT = {
  award: { cls: "is-award", Icon: FiAward },
  poster: { cls: "is-poster", Icon: TbPresentation },
};
const highlightOf = (e) => HIGHLIGHT[e.highlight === true ? "award" : e.highlight];

function EventList() {
  return (
    <ShowMore total={EVENTS.length} limit={LIMIT.events} id="events-list">
      {(n) => {
        const shown = EVENTS.slice(0, n);
        const years = [...new Set(shown.map((e) => e.year))];
        return (
          <div className="xp-events">
            {years.map((y) => (
              <div key={y} className="xp-year">
                <p className="xp-year-label">{y}</p>
                <ul>
                  {shown.filter((e) => e.year === y).map((e) => {
                    const hl = highlightOf(e);
                    return (
                      <motion.li key={e.title} className={`xp-event ${hl ? `is-highlight ${hl.cls}` : ""}`} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                        <div>
                          <h3>{e.title}</h3>
                          <p className="xp-org"><FiMapPin aria-hidden="true" /> {e.place}</p>
                          <p className="xp-event-text">{e.text}</p>
                        </div>
                        <span className={`xp-role-badge ${hl ? hl.cls : ""}`}>
                          {hl && <hl.Icon aria-hidden="true" />} {e.role}
                        </span>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        );
      }}
    </ShowMore>
  );
}

/** Horizontal, snap-scrolling track with edge fades and prev/next buttons. */
function Carousel({ label, noun, children }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const step = (dir) => {
    const el = track.current;
    const card = el?.firstElementChild;
    const w = card ? card.getBoundingClientRect().width + 18 : el.clientWidth * 0.8;
    el?.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  return (
    <div className={`xp-carousel ${edge.start ? "at-start" : ""} ${edge.end ? "at-end" : ""}`}>
      <div className="xp-carousel-track" ref={track} onScroll={update} tabIndex={0} aria-label={`${label}, scroll horizontally`}>
        {children}
      </div>
      {!(edge.start && edge.end) && (
        <div className="xp-carousel-nav">
          <button type="button" className="icon-btn" onClick={() => step(-1)} disabled={edge.start} aria-label={`Previous ${noun}`}>
            <FiChevronLeft />
          </button>
          <button type="button" className="icon-btn" onClick={() => step(1)} disabled={edge.end} aria-label={`Next ${noun}`}>
            <FiChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}

function CertCarousel() {
  return (
    <Carousel label="Certifications" noun="certificates">
      {CERTIFICATIONS.map((c) => (
        <div key={c.title} className="xp-carousel-item">
          <FlipCard
            label={c.title}
            className="cert-card"
            front={
              <>
                <p className="xp-kind">{c.issuer} · {c.year}</p>
                <h3 className="flip-title">{c.title}</h3>
                {c.link && (
                  <a href={c.link} target="_blank" rel="noopener noreferrer" className="text-link xp-cert-link" onClick={stop}>
                    Verify credential <FiArrowUpRight aria-hidden="true" />
                  </a>
                )}
              </>
            }
            back={
              <>
                <p className="xp-kind">What it covered</p>
                <p className="flip-desc">{c.details}</p>
              </>
            }
          />
        </div>
      ))}
    </Carousel>
  );
}

const RENDER = { research: ResearchList, projects: ProjectCarousel, talks: TalkList, events: EventList, certifications: CertCarousel };
const IDS = SECTIONS.map((s) => s.id);

export default function Experience() {
  const active = useScrollSpy(IDS);

  return (
    <div className="section page-top">
      <div className="container">
        <SectionHeading
          level={1}
          id="exp-title"
          eyebrow="Journey so far"
          accent="Experience"
          subtitle="Research positions, projects, talks and the events that shaped my work."
        />

        <nav className="xp-nav" aria-label="Experience sections">
          {SECTIONS.map(({ id, label, Icon, items }) => (
            <a key={id} href={`#${id}`} className={`xp-nav-link ${active === id ? "is-active" : ""}`}
              aria-current={active === id ? "true" : undefined}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
              <span className="xp-nav-count">{items.length}</span>
            </a>
          ))}
        </nav>

        {SECTIONS.map(({ id, label, Icon, items }) => {
          const Body = RENDER[id];
          return (
            <Block key={id} id={id} title={label} Icon={Icon} count={items.length}>
              <Body />
            </Block>
          );
        })}
      </div>
    </div>
  );
}
