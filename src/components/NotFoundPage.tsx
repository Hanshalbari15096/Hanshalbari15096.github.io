import { ArrowLeft } from 'lucide-react';
import { BloodOverlay } from './BloodOverlay';

interface NotFoundPageProps {
  onReturnHome: () => void;
}

export function NotFoundPage({ onReturnHome }: NotFoundPageProps) {
  return (
    <main className="page-404" aria-labelledby="heading-404">
      <div className="panel-404-frame">
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <img
            src="/images/panel-404.webp"
            alt="Guts screaming in pure black ink — 404 Error"
            className="panel-404-img"
          />
          <BloodOverlay
            imageKey="404"
            active={true}
            fit="contain"
            objectPosition={[0.5, 0.5]}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', alignItems: 'flex-start' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            letterSpacing: '0.16em',
            color: 'var(--accent-crimson-bright)',
          }}
        >
          ERROR 404 // PATH SEVERED
        </span>

        <h1
          id="heading-404"
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 4.4vw, 3.3rem)',
            lineHeight: 1.08,
            letterSpacing: '0.04em',
          }}
        >
          STRUGGLER, THIS PATH DOES NOT EXIST.
        </h1>

        <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: '46ch', fontSize: '0.98rem' }}>
          You wandered beyond the Eclipse boundary. Return to the main spread to inspect shipped
          arcs, technical systems, or initiate a transmission.
        </p>

        <button
          type="button"
          className="btn-ink-solid hover-enlarge"
          onClick={onReturnHome}
        >
          <ArrowLeft size={15} />
          <span>RETURN TO THE BONFIRE</span>
        </button>
      </div>
    </main>
  );
}
