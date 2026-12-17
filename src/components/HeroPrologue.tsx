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
  // Measured from the rendered <img> box + its computed object-position
  // (not the section box) so the corona tracks the disk through any
  // resize, rotation, mobile chrome show/hide, or font/layout shift.
  useEffect(() => {
    const section = sectionRef.current;
    const img = section?.querySelector<HTMLImageElement>('.hero-bg-img');
    if (!section || !img) return;

    // Measured from hero-eclipse.webp: disk centre and radius (fractions of
    // the image) and the corona diameter relative to that disk.
    const CX = 0.498;
    const CY = 0.0793;
    const R = 0.0558;
    const CORONA = 3.3;

    const place = () => {
      const sRect = section.getBoundingClientRect();
      const iRect = img.getBoundingClientRect();
      if (sRect.width < 4 || iRect.width < 4 || iRect.height < 4) return;

      const natW = img.naturalWidth || 2400;
      const natH = img.naturalHeight || 1350;
      const pos = getComputedStyle(img).objectPosition.split(/\s+/);
      const parsePos = (v: string | undefined, fallback: number) => {
        if (!v || v === 'center') return 0.5;
        const n = parseFloat(v);
        return Number.isFinite(n) && v.includes('%') ? n / 100 : fallback;
      };
      const px = parsePos(pos[0], 0.5);
      const py = parsePos(pos[1], 0.42);

      const scale = Math.max(iRect.width / natW, iRect.height / natH);
      const renderedW = natW * scale;
      const renderedH = natH * scale;
      const drawX = iRect.x + (iRect.width - renderedW) * px;
      const drawY = iRect.y + (iRect.height - renderedH) * py;

      section.style.setProperty('--eclipse-x', `${drawX - sRect.x + CX * renderedW}px`);
      section.style.setProperty('--eclipse-y', `${drawY - sRect.y + CY * renderedH}px`);
      section.style.setProperty('--eclipse-size', `${R * 2 * CORONA * renderedW}px`);
    };

    place();
    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(section);
    resizeObserver.observe(img);
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);
    img.addEventListener('load', place);
    document.fonts?.ready.then(place).catch(() => undefined);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', place);
      window.visualViewport?.removeEventListener('resize', place);
      img.removeEventListener('load', place);
    };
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
