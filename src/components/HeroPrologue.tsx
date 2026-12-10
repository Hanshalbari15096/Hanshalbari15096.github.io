import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, FileText } from 'lucide-react';
import { HERO_QUOTE, PROFILE } from '../data/portfolioData';
import { BloodOverlay } from './BloodOverlay';
import { ParticleMorphTitle } from './ParticleMorphTitle';

interface HeroPrologueProps {
  onExploreArcs: () => void;
  onOpenResume: () => void;
}

export function HeroPrologue({
  onExploreArcs,
  onOpenResume,
}: HeroPrologueProps) {
  const marqueeText = `${PROFILE.role} · ${PROFILE.tagline}`;
  const sectionRef = useRef<HTMLElement | null>(null);

  // Place the eclipse corona exactly over the black disk in the artwork.
  // The image is object-fit: cover / object-position: center 42%, so the same
  // cover math is mirrored here and re-run whenever the hero is resized.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const IMG_W = 2400;
    const IMG_H = 1350;
    // Measured from hero-eclipse.webp: disk centre and radius (fractions of
    // the image) and the corona diameter relative to that disk.
    const CX = 0.498;
    const CY = 0.0793;
    const R = 0.0558;
    const CORONA = 3.3;

    const place = () => {
      const rect = section.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      const scale = Math.max(rect.width / IMG_W, rect.height / IMG_H);
      const renderedW = IMG_W * scale;
      const renderedH = IMG_H * scale;
      const drawX = (rect.width - renderedW) * 0.5;
      const drawY = (rect.height - renderedH) * 0.42;

      section.style.setProperty('--eclipse-x', `${drawX + CX * renderedW}px`);
      section.style.setProperty('--eclipse-y', `${drawY + CY * renderedH}px`);
      section.style.setProperty('--eclipse-size', `${R * 2 * CORONA * renderedW}px`);
    };

    place();
    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(section);
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <section id="hero" className="hero-section" aria-label="Prologue" ref={sectionRef}>
      <img
        src="/images/hero-eclipse.webp"
        alt="Guts facing the Eclipse — monochrome manga banner"
        className="hero-bg-img"
        loading="eager"
        {...({ fetchpriority: 'high' } as Record<string, string>)}
        decoding="async"
      />
      <div className="hero-scrim" aria-hidden="true" />
      <div className="eclipse-glow" aria-hidden="true" />
      <BloodOverlay
        imageKey="hero"
        active={true}
        objectPosition={[0.5, 0.42]}
        className="hero-blood-overlay"
      />

      <div className="hero-content">
        <ParticleMorphTitle text={PROFILE.name} />

        <div className="hero-actions">
          <button
            type="button"
            className="btn-ink-solid hover-enlarge"
            onClick={onExploreArcs}
          >
            <span>EXPLORE ARCS</span>
            <ArrowRight size={15} />
          </button>

          <button
            type="button"
            className="btn-ink-outline hover-enlarge"
            onClick={onOpenResume}
          >
            <FileText size={15} />
            <span>RESUME</span>
          </button>
        </div>

        <div className="hero-quote" aria-label="Guts quote, English and Japanese">
          <p className="hero-quote-en">{HERO_QUOTE.en}</p>
          <p className="hero-quote-jp" lang="ja">
            {HERO_QUOTE.jp}
          </p>
        </div>
      </div>

      <button
        type="button"
        className="hero-scroll-cue"
        onClick={onExploreArcs}
      >
        <span>SCROLL TO ENTER // CHAPTER 01</span>
        <ArrowDown size={13} />
      </button>

      <div className="hero-marquee">
        <p className="hero-marquee-accessible">{marqueeText}</p>
        <div className="hero-marquee-viewport" aria-hidden="true">
          <div className="hero-marquee-track">
            {[0, 1].map((group) => (
              <div className="hero-marquee-group" key={group}>
                {[0, 1].map((item) => (
                  <span className="hero-marquee-copy" key={item}>
                    {marqueeText}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
