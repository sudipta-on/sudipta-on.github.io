import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiFileText, FiExternalLink, FiCopy, FiCheck, FiChevronDown, FiMail } from "react-icons/fi";
import { TbQuote } from "react-icons/tb";
import SectionHeading from "../components/ui/SectionHeading";
import Reveal from "../components/ui/Reveal";
import { PAPERS, RESEARCH_WORKS } from "../data/content";
import { SITE, SOCIALS } from "../data/site";
import { apa, bibtex } from "../lib/cite";

const scholar = SOCIALS.find((s) => s.id === "scholar");
const ALL = "All";

/** Newest first; within a year keep the order from content.js. */
const byYear = (list) => [...list].sort((a, b) => Number(b.year) - Number(a.year));
const PAPERS_SORTED = byYear(PAPERS);
const SORTED = byYear(RESEARCH_WORKS);
const TYPES = [ALL, ...new Set(SORTED.map((p) => p.type))];
const ALL_WORKS = [...PAPERS_SORTED, ...SORTED];
const AREAS = [...new Set(ALL_WORKS.flatMap((p) => p.tags))];
const YEARS = ALL_WORKS.map((p) => Number(p.year));

const collapse = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
};

function CopyButton({ text }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  };
  return (
    <button type="button" className={`cite-copy ${done ? "is-done" : ""}`} onClick={copy} aria-live="polite">
      {done ? <><FiCheck aria-hidden="true" /> Copied</> : <><FiCopy aria-hidden="true" /> Copy</>}
    </button>
  );
}

function CitePanel({ pub }) {
  const [fmt, setFmt] = useState("bibtex");
  const text = fmt === "bibtex" ? bibtex(pub, SITE.name) : apa(pub, SITE.name);
  return (
    <div className="cite-panel">
      <div className="cite-head">
        <div className="cite-tabs" role="tablist" aria-label="Citation format">
          {[["bibtex", "BibTeX"], ["apa", "APA"]].map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={fmt === id}
              className={`cite-tab ${fmt === id ? "is-active" : ""}`} onClick={() => setFmt(id)}>
              {label}
            </button>
          ))}
        </div>
        <CopyButton text={text} />
      </div>
      <pre className={`cite-text ${fmt}`}><code>{text}</code></pre>
    </div>
  );
}

function Authors({ list }) {
  if (!list?.length) return null;
  return (
    <p className="pub-authors">
      {list.map((a, i) => (
        <span key={a}>
          {a === SITE.name ? <strong className="pub-me">{a}</strong> : a}
          {i < list.length - 1 ? ", " : ""}
        </span>
      ))}
    </p>
  );
}

function PubEntry({ pub, index, prefix = "" }) {
  const [open, setOpen] = useState(null); // "abstract" | "cite" | null
  const toggle = (k) => setOpen((o) => (o === k ? null : k));

  return (
    <motion.article
      layout
      className={`pub-entry type-${pub.type.toLowerCase()}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35 }}
      aria-labelledby={`${pub.id}-title`}
    >
      <div className="pub-body">
        <p className="pub-meta">
          <span className="pub-index">{prefix}{String(index + 1).padStart(2, "0")}</span>
          <span className="pub-type">{pub.type}</span>
          <span className="pub-year">{pub.year}</span>
        </p>
        <h2 id={`${pub.id}-title`} className="pub-title">{pub.title}</h2>
        <Authors list={pub.authors} />
        <p className="pub-venue">
          <em>{pub.venue}</em>, {pub.institution}
        </p>

        <ul className="pub-tags" aria-label="Keywords">
          {pub.tags.map((t) => <li key={t}>{t}</li>)}
        </ul>

        <div className="pub-actions">
          <button type="button" className={`pub-btn ${open === "abstract" ? "is-open" : ""}`}
            onClick={() => toggle("abstract")} aria-expanded={open === "abstract"} aria-controls={`${pub.id}-abs`}>
            Abstract <FiChevronDown aria-hidden="true" />
          </button>
          <button type="button" className={`pub-btn ${open === "cite" ? "is-open" : ""}`}
            onClick={() => toggle("cite")} aria-expanded={open === "cite"} aria-controls={`${pub.id}-cite`}>
            <TbQuote aria-hidden="true" /> Cite
          </button>
          {pub.pdfLink && (
            <a href={pub.pdfLink} target="_blank" rel="noopener noreferrer" className="pub-btn">
              <FiFileText aria-hidden="true" /> PDF
            </a>
          )}
          {pub.link && (
            <a href={pub.link} target="_blank" rel="noopener noreferrer" className="pub-btn">
              <FiExternalLink aria-hidden="true" /> Link
            </a>
          )}
        </div>

        <AnimatePresence initial={false} mode="wait">
          {open === "abstract" && (
            <motion.div key="abs" id={`${pub.id}-abs`} className="pub-collapse" {...collapse}>
              <p className="pub-abstract">{pub.description}</p>
            </motion.div>
          )}
          {open === "cite" && (
            <motion.div key="cite" id={`${pub.id}-cite`} className="pub-collapse" {...collapse}>
              <CitePanel pub={pub} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

/** Shown while PAPERS is empty. */
function PapersPending() {
  return (
    <Reveal className="pub-empty">
      <img
        className="pe-art"
        src="/illustrations/sudipta-writing.webp"
        alt="Illustration of Sudipta at a late-night desk, chin in hand, staring at a laptop with a draft research paper, a tangled thought bubble and crumpled pages"
        width="900"
        height="600"
        loading="lazy"
        decoding="async"
      />

      <div className="pe-copy">
        <p className="pe-status"><span className="pe-dot" /> Status: measurement pending</p>
        <h3>My papers are still in superposition</h3>
        <p className="pe-ket">
          |paper⟩ = α|writing⟩ + β|re-running simulations⟩
        </p>
        <p className="pe-text">
          Results from my Ph.D. work on quantum optimization and quantum machine learning are being written up.
          Until a referee performs the measurement, this list stays empty. Meanwhile, the posters I’ve presented
          are listed under <Link to="/experience#events" className="text-link">conferences &amp; workshops</Link>.
        </p>
        <div className="pe-bar" aria-hidden="true"><span /></div>
        <div className="pe-actions">
          <a href={scholar.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            Follow on Google Scholar <FiExternalLink aria-hidden="true" />
          </a>
          <Link to="/contact" className="btn btn-ghost">
            <FiMail aria-hidden="true" /> Ask about ongoing work
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

export default function Publications() {
  const [type, setType] = useState(ALL);
  const list = useMemo(() => (type === ALL ? SORTED : SORTED.filter((p) => p.type === type)), [type]);
  const count = (t) => (t === ALL ? SORTED.length : SORTED.filter((p) => p.type === t).length);

  return (
    <section className="section page-top" aria-labelledby="pub-title">
      <div className="container narrow">
        <SectionHeading
          level={1}
          id="pub-title"
          eyebrow="Research output"
          accent="Publications"
          subtitle="Papers and preprints from my research. Open an entry for its abstract or a ready-made citation."
        />

        {/* <Reveal className="pub-summary">
          <div className="pub-stat">
            <strong>{ALL_WORKS.length}</strong>
            <span>research works</span>
          </div>
          <div className="pub-stat">
            <strong>{Math.min(...YEARS)}–{Math.max(...YEARS)}</strong>
            <span>active years</span>
          </div>
          <div className="pub-areas">
            <span className="pub-areas-label">Areas</span>
            <ul>
              {AREAS.slice(0, 6).map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
        </Reveal> */}

        <h2 className="pub-group-title">
          Papers &amp; preprints <span>{PAPERS_SORTED.length}</span>
        </h2>
        {PAPERS_SORTED.length ? (
          <div className="pub-list">
            {PAPERS_SORTED.map((pub, i) => <PubEntry key={pub.id} pub={pub} index={i} prefix="P" />)}
          </div>
        ) : (
          <PapersPending />
        )}

        {/* Theses, posters & projects: shown once RESEARCH_WORKS has entries. */}
        {SORTED.length > 0 && (
          <>
            <h2 className="pub-group-title">
              Theses, posters &amp; projects <span>{SORTED.length}</span>
            </h2>
            {TYPES.length > 2 && (
              <div className="pub-filter" role="tablist" aria-label="Filter by type">
                {TYPES.map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={type === t}
                    className={`pub-filter-btn ${type === t ? "is-active" : ""}`} onClick={() => setType(t)}>
                    {type === t && <motion.span layoutId="pub-filter-pill" className="pub-filter-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <span className="pub-filter-label">{t}</span>
                    <span className="pub-filter-count">{count(t)}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="pub-list">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((pub) => (
                  <PubEntry key={pub.id} pub={pub} index={SORTED.indexOf(pub)} />
                ))}
              </AnimatePresence>
            </div>
          </>
        )}

        {PAPERS_SORTED.length > 0 && (
        <Reveal className="pub-cta">
          <div>
            <h2>Looking for the complete list?</h2>
            <p>New papers and preprints appear on Google Scholar first.</p>
          </div>
          <a href={scholar.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            Google Scholar <FiExternalLink aria-hidden="true" />
          </a>
        </Reveal>
        )}
      </div>
    </section>
  );
}
