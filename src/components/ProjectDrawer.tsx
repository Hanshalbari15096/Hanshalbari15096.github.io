import { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import { ProjectArc } from '../types';

interface ProjectDrawerProps {
  project: ProjectArc | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="arc-tag">{project.arcNumber} · {project.year}</span>
            <h2
              id="drawer-project-title"
              style={{
                margin: '0.35rem 0 0',
                fontFamily: 'var(--font-display)',
                fontSize: '1.5rem',
                letterSpacing: '0.04em',
              }}
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            className="drawer-close-btn hover-enlarge"
            onClick={onClose}
            aria-label="Close architecture drawer"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.96rem' }}>
          {project.subtitle}
        </p>

        <div className="drawer-metrics">
          {project.metrics.map((m) => (
            <div key={m.label} className="drawer-metric-box">
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.64rem',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.08em',
                }}
              >
                {m.label}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  marginTop: '0.25rem',
                  color: 'var(--text-paper)',
                }}
              >
                {m.value}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h3
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              letterSpacing: '0.12em',
              color: 'var(--text-muted)',
              marginBottom: '0.6rem',
            }}
          >
            SYSTEM DATA FLOW
          </h3>
          <div className="drawer-flow-list">
            {project.systemFlow.map((step, i) => (
              <div key={step} className="drawer-flow-step">
                0{i + 1} // {step}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              letterSpacing: '0.12em',
              color: 'var(--text-muted)',
              marginBottom: '0.6rem',
            }}
          >
            ARCHITECTURE NOTES
          </h3>
          <ul
            style={{
              margin: 0,
              paddingLeft: '1.15rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
              fontSize: '0.92rem',
              lineHeight: 1.55,
            }}
          >
            {project.architectureNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>

        <div className="arc-stack" style={{ marginBottom: 0 }}>
          {project.stack.map((tech) => (
            <span key={tech} className="tech-badge">
              {tech}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '1rem' }}>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-ink-solid hover-enlarge"
          >
            <Github size={15} />
            <span>SOURCE CODE</span>
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ink-outline hover-enlarge"
            >
              <ExternalLink size={15} />
              <span>LIVE DEPLOYMENT</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
