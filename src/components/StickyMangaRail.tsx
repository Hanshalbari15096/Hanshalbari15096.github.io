import {
  BERSERK_EASTER_EGG,
  CHAPTER_PANELS,
  ENDURANCE_EASTER_EGG,
  PRESSURE_EASTER_EGG,
} from '../data/portfolioData';
import { BloodImageKey } from '../lib/bloodConfigs';
import { SectionId } from '../types';
import { BloodOverlay } from './BloodOverlay';

interface StickyMangaRailProps {
  activeSection: SectionId;
  berserkMode: boolean;
  hoverPressure: boolean;
  hoverEndurance: boolean;
  scrollProgress: number;
  onSelectSection: (section: SectionId) => void;
}

const SECTION_ORDER: SectionId[] = ['projects', 'arsenal', 'about', 'contact'];

const PANEL_IMAGES: Array<{ key: BloodImageKey; src: string; alt: string }> = [
  { key: 'projects', src: '/images/panel-projects.webp', alt: 'Guts on moonlit windowsill' },
  { key: 'arsenal', src: '/images/panel-arsenal.webp', alt: 'Guts in full Berserker Armor wielding Dragonslayer' },
  { key: 'about', src: '/images/panel-about.webp', alt: 'Battle-scarred Guts in Berserker collar' },
  { key: 'contact', src: '/images/panel-contact.webp', alt: 'Guts with a calm grounded smile' },
  { key: 'pressure', src: '/images/panel-pressure.webp', alt: 'Guts roaring in Berserk frenzy' },
  { key: 'endurance', src: '/images/panel-endurance.webp', alt: 'Scarred Guts enduring with iron cannon arm' },
  { key: 'berserk', src: '/images/panel-berserk.webp', alt: 'Guts manic grin — Berserk Mode' },
];

export function StickyMangaRail({
  activeSection,
  berserkMode,
  hoverPressure,
  hoverEndurance,
  scrollProgress,
  onSelectSection,
}: StickyMangaRailProps) {
  const activeConfig = CHAPTER_PANELS[activeSection];

  const activeImageKey = berserkMode
    ? 'berserk'
    : hoverPressure
      ? 'pressure'
      : hoverEndurance
        ? 'endurance'
        : activeSection;

  const isSpecialMode = berserkMode || hoverPressure || hoverEndurance;

  const displayLabel = berserkMode
    ? BERSERK_EASTER_EGG.chapterLabel
    : hoverPressure
      ? PRESSURE_EASTER_EGG.chapterLabel
      : hoverEndurance
        ? ENDURANCE_EASTER_EGG.chapterLabel
        : activeConfig.chapterLabel;

  const displayQuote = berserkMode
    ? BERSERK_EASTER_EGG.quote
    : hoverPressure
      ? PRESSURE_EASTER_EGG.quote
      : hoverEndurance
        ? ENDURANCE_EASTER_EGG.quote
        : activeConfig.quote;

  const displayStatus = berserkMode
    ? BERSERK_EASTER_EGG.statusLine
    : hoverPressure
      ? PRESSURE_EASTER_EGG.statusLine
      : hoverEndurance
        ? ENDURANCE_EASTER_EGG.statusLine
        : activeConfig.statusLine;

  return (
    <aside className="sticky-rail" aria-label="Active manga chapter panel">
      <div className="scroll-progress-spine" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ height: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>

      <div className={`panel-frame ${isSpecialMode ? 'is-berserk' : ''}`}>
        {isSpecialMode && (
          <span className="panel-berserk-badge">
            {berserkMode
              ? 'BERSERK MODE // ACTIVE'
              : hoverPressure
                ? 'UNDER PRESSURE // SPRINT'
                : 'ETHOS // THE STRUGGLER'}
          </span>
        )}
        <div className="panel-image-stage">
          {PANEL_IMAGES.map((img) => {
            const isVisible = activeImageKey === img.key;
            return (
              <div
                key={img.key}
                className={`panel-crossfade-layer ${isVisible ? 'is-visible' : ''}`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="panel-crossfade-img"
                />
                <BloodOverlay
                  imageKey={img.key}
                  active={isVisible}
                  objectPosition={[0.5, 0.2]}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="rail-meta">
        <div className="rail-chapter-row">
          <span className="rail-chapter-title">{displayLabel}</span>

          <div className="rail-dots" role="tablist" aria-label="Chapter quick navigation">
            {SECTION_ORDER.map((sectionId, idx) => (
              <button
                key={sectionId}
                type="button"
                role="tab"
                aria-selected={activeSection === sectionId}
                aria-label={`Jump to chapter 0${idx + 1}: ${CHAPTER_PANELS[sectionId].title}`}
                title={`0${idx + 1} // ${CHAPTER_PANELS[sectionId].title}`}
                className={`rail-dot-btn hover-enlarge ${
                  activeSection === sectionId ? 'is-active' : ''
                }`}
                onClick={() => onSelectSection(sectionId)}
              />
            ))}
          </div>
        </div>

        <blockquote className="rail-quote">{displayQuote}</blockquote>

        <div className="rail-status-pill">
          <span
            style={{
              width: 7,
              height: 7,
              backgroundColor: 'var(--accent-crimson)',
              display: 'inline-block',
            }}
          />
          <span>{displayStatus}</span>
        </div>
      </div>
    </aside>
  );
}
