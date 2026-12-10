import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { ARSENAL_ITEMS, PROFILE, PROJECT_ARCS } from '../data/portfolioData';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="arc-tag">DOSSIER // CURRICULUM VITAE</span>
            <h2
              id="resume-modal-title"
              style={{
                margin: '0.35rem 0 0',
                fontFamily: 'var(--font-display)',
                fontSize: '1.5rem',
                letterSpacing: '0.05em',
              }}
            >
              {PROFILE.name}
            </h2>
            <p
              style={{
                margin: '0.25rem 0 0',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
              }}
            >
              {PROFILE.role} · {PROFILE.location} · {PROFILE.email}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="drawer-close-btn hover-enlarge"
              onClick={() => window.print()}
              aria-label="Print or save resume as PDF"
              title="Print / Save as PDF"
            >
              <Printer size={16} />
            </button>
            <button
              type="button"
              className="drawer-close-btn hover-enlarge"
              onClick={onClose}
              aria-label="Close resume preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div>
          <h3 className="underline-label" style={{ marginBottom: '0.6rem' }}>
            SELECTED ENGINEERING ARCS
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {PROJECT_ARCS.map((arc) => (
              <div
                key={arc.id}
                style={{
                  border: '1px solid var(--border-ink)',
                  backgroundColor: 'var(--surface-panel)',
                  padding: '0.85rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>{arc.title}</span>
                  <span>{arc.year}</span>
                </div>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.85rem', lineHeight: 1.45 }}>
                  {arc.build}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="underline-label" style={{ marginBottom: '0.6rem' }}>
            TECHNICAL ARSENAL
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {ARSENAL_ITEMS.map((item) => (
              <span key={item.name} className="tech-badge">
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
