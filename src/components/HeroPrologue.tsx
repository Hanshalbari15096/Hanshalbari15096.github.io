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
  // (not the section box), re-measured every frame while the hero is on
  // screen. The vars carry the glow's TOP-LEFT corner in px, so centering
  // never depends on percentage transforms resolving against a stale box
  // (which misplaced the corona on real Android browsers).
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

    let lastKey = '';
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

      const size = R * 2 * CORONA * renderedW;
      const left = drawX - sRect.x + CX * renderedW - size / 2;
      const top = drawY - sRect.y + CY * renderedH - size / 2;
      const key = `${left.toFixed(1)}|${top.toFixed(1)}|${size.toFixed(1)}`;
      if (key === lastKey) return;
      lastKey = key;
      section.style.setProperty('--eclipse-x', `${left}px`);
      section.style.setProperty('--eclipse-y', `${top}px`);
      section.style.setProperty('--eclipse-size', `${size}px`);
    };

    place();
    img.addEventListener('load', place);
    document.fonts?.ready.then(place).catch(() => undefined);

    // Re-measure per frame while visible: covers resize, rotation, mobile
    // chrome show/hide, font swaps and any late layout settling, with no
    // reliance on individual resize events firing.
    let raf = 0;
    const loop = () => {
      place();
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          if (!raf) raf = requestAnimationFrame(loop);
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 }
    );
    io.observe(section);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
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
