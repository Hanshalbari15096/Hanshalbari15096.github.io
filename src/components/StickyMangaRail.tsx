import { useEffect, useRef, useState } from 'react';
import { CHAPTER_PANELS } from '../data/portfolioData';
import { SectionId } from '../types';
import { BloodOverlay } from './BloodOverlay';

interface StickyMangaRailProps {
  activeSection: SectionId;
  berserkMode: boolean;
  hoverPressure: boolean;
  hoverEndurance: boolean;
  scrollProgress: number;
  onSelectSection: (id: SectionId) => void;
}

const SECTION_ORDER: SectionId[] = ['projects', 'arsenal', 'about', 'contact'];

const SECTION_FALLBACK_META: Record<
  SectionId,
  { chapter: string; label: string; quote: string }
> = {
  projects: {
    chapter: 'CHAPTER 01 / 04',
    label: 'THE STRUGGLER // SHIPPED ARCS',
    quote: '“He died doing what he wanted, no matter what, right?”',
  },
  arsenal: {
    chapter: 'CHAPTER 02 / 04',
    label: 'THE ARSENAL // SYSTEMS & STACK',
    quote: '“A sword is not wielded by wishful thinking—only iron and repetition.”',
  },
  about: {
    chapter: 'CHAPTER 03 / 04',
    label: 'THE STRUGGLER // PHILOSOPHY',
    quote: '“Even if we painstakingly piece together something lost, it doesn’t mean things will ever return to how they were.”',
  },
  contact: {
    chapter: 'CHAPTER 04 / 04',
    label: 'THE BONFIRE // TRANSMISSION',
    quote: '“There’s no paradise for you to escape to. What you’ll find is just a battlefield—and a bonfire.”',
  },
};

export function StickyMangaRail({
  activeSection,
  berserkMode,
  hoverPressure,
  hoverEndurance,
  scrollProgress,
  onSelectSection,
}: StickyMangaRailProps) {
  const railRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [emerged, setEmerged] = useState(false);

  // Determine active panel image based on interactive overrides + scroll section
  let activeImage = CHAPTER_PANELS[activeSection].image;
  let activeAlt = CHAPTER_PANELS[activeSection].mobileImageAlt;
  let badgeText: string | null = null;

  if (berserkMode) {
    activeImage = '/images/panel-berserk.webp';
    activeAlt = 'Guts in Berserker Armor — Berserk Mode';
    badgeText = 'BERSERK MODE // ACTIVE';
  } else if (hoverPressure) {
    activeImage = '/images/panel-pressure.webp';
    activeAlt = 'Guts grinning under pressure';
    badgeText = 'SHIPPING UNDER PRESSURE';
  } else if (hoverEndurance) {
    activeImage = '/images/panel-endurance.webp';
    activeAlt = 'Guts enduring in chains';
    badgeText = 'RELENTLESS ENDURANCE';
  }

  const panelKey = `${activeSection}-${activeImage}`;

  // Trigger emergence once rail enters viewport
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Re-trigger emergence veil whenever the active character panel swaps
  useEffect(() => {
    if (!inView) return;
    setEmerged(false);
    const raf = requestAnimationFrame(() => {
      setEmerged(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [inView, panelKey]);

  const panelData = CHAPTER_PANELS[activeSection];
  const fallback = SECTION_FALLBACK_META[activeSection];
  const chapterCode = panelData.chapterLabel ?? fallback.chapter;
  const quoteText = panelData.quote ?? fallback.quote;

  return (
    <aside ref={railRef} className="sticky-rail" aria-label="Active Manga Chapter Panel">
      <div className="scroll-progress-spine" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ height: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
        />
      </div>

      <div
        className={`panel-frame ${
          berserkMode || hoverPressure || emerged ? 'is-berserk' : ''
        }`}
      >
        <div className="panel-image-stage">
          {badgeText && <span className="panel-berserk-badge">{badgeText}</span>}

          <div
            key={panelKey}
            className={`panel-crossfade-layer panel-emerge-stage ${
              emerged ? 'is-visible is-emerged' : ''
            }`}
          >
            <img
              src={activeImage}
              alt={activeAlt}
              className="panel-crossfade-img"
              decoding="async"
            />
          </div>

          <BloodOverlay
            src={activeImage}
            active={inView}
            triggerKey={panelKey}
            emergenceDelayMs={300}
            objectPosition={[0.5, 0.2]}
          />
        </div>
      </div>

      <div className="rail-meta">
        <div className="rail-chapter-row">
          <span className="rail-chapter-title">{chapterCode}</span>

          <div className="rail-dots" role="tablist" aria-label="Jump to chapter">
            {SECTION_ORDER.map((id, idx) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeSection === id}
                aria-label={`Jump to chapter 0${idx + 1}: ${id}`}
                className={`rail-dot-btn hover-enlarge ${
                  activeSection === id ? 'is-active' : ''
                }`}
                onClick={() => onSelectSection(id)}
              />
            ))}
          </div>
        </div>

        <p className="rail-quote">{quoteText}</p>

        <div className="rail-status-pill">
          <span
            style={{
              width: 8,
              height: 8,
              backgroundColor: 'var(--accent-crimson)',
              display: 'inline-block',
            }}
          />
          <span>STATUS: ACTIVE // GANDHINAGAR, IN</span>
        </div>
      </div>
    </aside>
  );
}