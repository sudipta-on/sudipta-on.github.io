import Reveal from "./Reveal";

/**
 * Consistent section header. Use `level={1}` once per page (the page title)
 * so every route has exactly one <h1> for SEO.
 */
export default function SectionHeading({ eyebrow, title, accent, subtitle, level = 2, id }) {
  const H = `h${level}`;
  return (
    <Reveal className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <H id={id} className="section-title">
        {accent && <span className="text-gradient">{accent}</span>}
        {accent && title ? " " : null}
        {title}
      </H>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </Reveal>
  );
}
