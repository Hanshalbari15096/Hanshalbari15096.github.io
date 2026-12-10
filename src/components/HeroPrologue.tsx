import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ParticleMorphTitle } from './ParticleMorphTitle';
import { BloodOverlay } from './BloodOverlay';

interface HeroPrologueProps {
  berserkMode?: boolean;
  onExploreArcs: () => void;
  onOpenResume: () => void;
}

export function HeroPrologue({
  berserkMode = false,
  onExploreArcs,
  onOpenResume,
}: HeroPrologueProps) {
  const [emerged, setEmerged] = useState(false);
  const marqueeText = `${PROFILE.role} · ${PROFILE.tagline}`;

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEmerged(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      id="hero"
      className={`hero-section ${emerged ? 'is-emerged' : ''}`}
      aria-label="Prologue"
    >
      <img
        src="/images/hero-eclipse.webp"
        alt="Guts facing the Eclipse — monochrome manga banner"
        className="hero-bg-img hero-emerge-img"
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />

      <BloodOverlay
        src="/images/hero-eclipse.webp"
        active={emerged}
        triggerKey={berserkMode ? 'hero-surge' : 'hero-default'}
        emergenceDelayMs={380}
        objectPosition={[0.5, 0.42]}
      />

      <div className="hero-scrim" aria-hidden="true" />

      <div className="hero-legend">
        <p className="hero-legend-en">
          “He died doing what he wanted,
          <br />
          no matter what, right?”
        </p>
        <p className="hero-legend-jp" lang="ja">
          やりたいことをやって死んだんだ
          <br />
          何があってもな
        </p>
      </div>

      <div className="hero-content">
        <ParticleMorphTitle text={PROFILE.name} berserkMode={berserkMode} />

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