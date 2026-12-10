import { Flame } from 'lucide-react';
import { ARSENAL_ITEMS, CHAPTER_PANELS, HACKATHON_MILESTONES } from '../data/portfolioData';
import { BloodOverlay } from './BloodOverlay';

interface ArsenalSectionProps {
  onHoverPressureStart: () => void;
  onHoverPressureEnd: () => void;
}

const CATEGORIES: Array<'Core Languages' | 'AI & Data Systems' | 'Frameworks & Tooling'> = [
  'Core Languages',
  'AI & Data Systems',
  'Frameworks & Tooling',
];

export function ArsenalSection({
  onHoverPressureStart,
  onHoverPressureEnd,
}: ArsenalSectionProps) {
  const panel = CHAPTER_PANELS.arsenal;

  return (
    <section id="arsenal" className="manga-section" aria-labelledby="heading-arsenal">
      <div className="mobile-panel-crop">
        <img src={panel.image} alt={panel.mobileImageAlt} loading="lazy" />
        <BloodOverlay imageKey="arsenal" active={true} objectPosition={[0.5, 0.2]} />
      </div>

      <div className="section-header-block">
        <h2 id="heading-arsenal" className="section-heading">
          THE ARSENAL
        </h2>
        <p className="section-subline">
          SECTION 02 // CORE LANGUAGES · AI &amp; DATA SYSTEMS · FRAMEWORKS &amp; TOOLING
        </p>
      </div>

      {/* Category Headers Row for 3-column bento clarity */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '0.75rem',
          marginBottom: '0.55rem',
        }}
        className="nav-desktop-only"
      >
        {CATEGORIES.map((cat) => (
          <div
            key={cat}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              letterSpacing: '0.1em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
            }}
          >
            [ {cat} ]
          </div>
        ))}
      </div>

      {/* 3-Column Bordered Bento Grid */}
      <div className="arsenal-bento">
        {ARSENAL_ITEMS.map((item) => (
          <div key={item.name} className="arsenal-cell hover-enlarge-cell" tabIndex={0}>
            <div className="arsenal-cell-top">
              <span className="arsenal-name">{item.name}</span>
              <span className="arsenal-role">[ {item.role} ]</span>
            </div>
            <p className="arsenal-detail">{item.detail}</p>
          </div>
        ))}
      </div>

      {/* Hackathons & Milestones Timeline — Hovering triggers Image 3 Manic Grin */}
      <div
        className="timeline-block"
        onMouseEnter={onHoverPressureStart}
        onMouseLeave={onHoverPressureEnd}
        onFocus={onHoverPressureStart}
        onBlur={onHoverPressureEnd}
      >
        <div className="timeline-header">
          <h3 className="timeline-title">HACKATHONS &amp; SHIPPING UNDER PRESSURE</h3>
          <span className="timeline-easter-hint">
            <Flame size={11} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            HOVER FOR BERSERK MODE
          </span>
        </div>

        <div className="timeline-list">
          {HACKATHON_MILESTONES.map((item) => (
            <div
              key={item.id}
              className="timeline-item hover-enlarge-card"
              tabIndex={0}
            >
              <span className="timeline-node" aria-hidden="true" />
              <div className="timeline-item-head">
                <span className="timeline-event">{item.event}</span>
                <span className="arc-year">{item.year}</span>
              </div>
              <p className="timeline-build">{item.build}</p>
              <p className="timeline-outcome">{item.outcome}</p>
              <p className="timeline-pressure">FIELD NOTE // {item.pressureNote}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
