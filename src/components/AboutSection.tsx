import { CHAPTER_PANELS, ENGINEERING_PRINCIPLES } from '../data/portfolioData';
import { BloodOverlay } from './BloodOverlay';

interface AboutSectionProps {
  onHoverEnduranceStart: () => void;
  onHoverEnduranceEnd: () => void;
}

export function AboutSection({
  onHoverEnduranceStart,
  onHoverEnduranceEnd,
}: AboutSectionProps) {
  const panel = CHAPTER_PANELS.about;

  return (
    <section id="about" className="manga-section" aria-labelledby="heading-about">
      <div className="mobile-panel-crop">
        <img
          src={panel.image}
          alt={panel.mobileImageAlt}
          width={1810}
          height={2095}
          loading="lazy"
        />
        <BloodOverlay
          imageKey="about"
          active={true}
          fit="contain"
          objectPosition={[0.5, 0.2]}
        />
      </div>

      <div className="section-header-block">
        <h2 id="heading-about" className="section-heading">
          THE STRUGGLER
        </h2>
        <p className="section-subline">
          SECTION 03 // ENGINEERING PHILOSOPHY &amp; CRAFT
        </p>
      </div>

      <div className="about-card">
        <p className="about-bio">
          I build AI and full-stack software engineered to hold up under unforgiving constraints.
          Whether it is an offline-first recovery engine running on local SQLite, or a multilingual
          voice RAG grounding Sanskrit and regional legal texts without hallucination, my focus stays
          fixed on reliability when the network drops or the data turns messy. Good engineering is quiet
          persistence: strip away fragile abstractions, measure latency at the edge, and ship systems
          people can rely on when it matters.
        </p>

        <div
          className="principles-grid"
          onMouseEnter={onHoverEnduranceStart}
          onMouseLeave={onHoverEnduranceEnd}
          onFocus={onHoverEnduranceStart}
          onBlur={onHoverEnduranceEnd}
        >
          {ENGINEERING_PRINCIPLES.map((p) => (
            <div key={p.code} className="principle-box hover-enlarge-cell" tabIndex={0}>
              <span className="principle-code">// {p.code}</span>
              <h3 className="principle-title">{p.title}</h3>
              <p className="principle-text">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
