import { FaGithub, FaLinkedin, FaGoogleScholar } from "react-icons/fa6";
import { SiResearchgate } from "react-icons/si";
import { SOCIALS } from "../../data/site";

const ICONS = {
  github: FaGithub,
  linkedin: FaLinkedin,
  scholar: FaGoogleScholar,
  researchgate: SiResearchgate,
};

export default function SocialLinks({ className = "social-links", size }) {
  return (
    <ul className={className} style={size ? { fontSize: size } : undefined}>
      {SOCIALS.map(({ id, label, url }) => {
        const Icon = ICONS[id];
        return (
          <li key={id}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label={label}
              title={label}
              className="icon-btn"
            >
              <Icon aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
