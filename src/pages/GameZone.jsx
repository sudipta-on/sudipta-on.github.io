import { FiArrowUpRight } from "react-icons/fi";
import SectionHeading from "../components/ui/SectionHeading";
import TiltCard from "../components/ui/TiltCard";
import Reveal from "../components/ui/Reveal";
import { GAMES } from "../data/content";

export default function GameZone() {
  return (
    <section className="section page-top" aria-labelledby="games-title">
      <div className="container">
        <SectionHeading level={1} id="games-title" eyebrow="Play" accent="Game" title="Zone" />
        <div className="card-grid">
          {GAMES.map((g, i) => (
            <Reveal key={g.title} delay={i * 0.06}>
              <TiltCard as="a" href={g.link} target="_blank" rel="noopener noreferrer" className="card game-card">
                <div className="game-thumb">
                  <img src={g.img} alt={`${g.title} screenshot`} loading="lazy" />
                </div>
                <h2 className="game-name">{g.title} <FiArrowUpRight aria-hidden="true" /></h2>
                <p className="muted">{g.desc}</p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
        <p className="center-text muted coming-soon">✨ More games coming soon… ✨</p>
      </div>
    </section>
  );
}
