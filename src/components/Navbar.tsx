import { Flame, Github, Moon, Sun, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { SectionId } from '../types';

interface NavbarProps {
  activeSection: SectionId;
  is404: boolean;
  theme: 'eclipse' | 'paper';
  berserkMode: boolean;
  onNavigateSection: (id: SectionId) => void;
  onToggleTheme: () => void;
  onToggleBerserk: () => void;
  onOpenResume: () => void;
  onGoHome: () => void;
}

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'projects', label: 'ARCS' },
  { id: 'arsenal', label: 'ARSENAL' },
  { id: 'about', label: 'ABOUT' },
  { id: 'contact', label: 'CONTACT' },
];

export function Navbar({
  activeSection,
  is404,
  theme,
  berserkMode,
  onNavigateSection,
  onToggleTheme,
  onToggleBerserk,
  onOpenResume,
  onGoHome,
}: NavbarProps) {
  return (
    <header className="site-navbar">
      <a
        href="#hero"
        className="nav-brand hover-enlarge"
        onClick={(e) => {
          e.preventDefault();
          onGoHome();
        }}
      >
        <svg
          width="16"
          height="22"
          viewBox="0 0 16 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 1L13 7L8 12L3 7L8 1ZM8 12L13 17L8 23L3 17L8 12ZM8 1V23M3 7L13 17M13 7L3 17"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
        <span className="nav-brand-name">{PROFILE.name}</span>
        <span className="nav-brand-meta">VOL. 01 // DEV</span>
      </a>

      <nav className="nav-links" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-link-btn nav-desktop-only hover-enlarge ${
              !is404 && activeSection === item.id ? 'is-active' : ''
            }`}
            onClick={() => onNavigateSection(item.id)}
          >
            {item.label}
          </button>
        ))}

        <button
          type="button"
          className="nav-icon-btn nav-desktop-only hover-enlarge"
          onClick={onOpenResume}
          title="View Resume"
        >
          <FileText size={13} />
          <span>RESUME</span>
        </button>

        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="nav-icon-btn nav-desktop-only hover-enlarge"
          aria-label="GitHub profile"
        >
          <Github size={13} />
          <span>GITHUB</span>
        </a>

        <button
          type="button"
          className={`nav-icon-btn hover-enlarge ${berserkMode ? 'is-berserk' : ''}`}
          onClick={onToggleBerserk}
          title="Toggle Berserk Mode panel"
          aria-pressed={berserkMode}
        >
          <Flame size={13} />
          <span className="nav-desktop-only">
            {berserkMode ? 'BERSERK ON' : 'BERSERK'}
          </span>
        </button>

        <button
          type="button"
          className="nav-icon-btn hover-enlarge"
          onClick={onToggleTheme}
          title={theme === 'eclipse' ? 'Switch to Paper Light mode' : 'Switch to Eclipse Dark mode'}
          aria-label="Toggle Paper or Eclipse theme"
        >
          {theme === 'eclipse' ? <Sun size={13} /> : <Moon size={13} />}
          <span className="nav-desktop-only">
            {theme === 'eclipse' ? 'PAPER' : 'ECLIPSE'}
          </span>
        </button>
      </nav>
    </header>
  );
}
