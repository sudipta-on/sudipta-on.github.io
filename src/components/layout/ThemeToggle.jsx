import { FiMonitor, FiSun, FiMoon } from "react-icons/fi";
import { useTheme } from "../../context/ThemeContext";

const OPTIONS = [
  { value: "system", label: "System", Icon: FiMonitor },
  { value: "light", label: "Light", Icon: FiSun },
  { value: "dark", label: "Dark", Icon: FiMoon },
];

/** Segmented control: System default / Light / Dark. */
export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div className="theme-switch" role="radiogroup" aria-label="Colour theme">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={preference === value}
          className={`theme-option ${preference === value ? "is-active" : ""}`}
          onClick={(e) => {
            // Reveal from the click point (or the button's centre for keyboard use).
            const r = e.currentTarget.getBoundingClientRect();
            const fromPointer = e.clientX || e.clientY;
            setPreference(value, {
              x: fromPointer ? e.clientX : r.left + r.width / 2,
              y: fromPointer ? e.clientY : r.top + r.height / 2,
            });
          }}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
