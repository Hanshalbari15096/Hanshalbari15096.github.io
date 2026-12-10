import { FormEvent, useState } from 'react';
import { ArrowRight, Check, Copy, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { CHAPTER_PANELS, PROFILE } from '../data/portfolioData';
import { BloodOverlay } from './BloodOverlay';

interface ContactSectionProps {
  onOpenResume: () => void;
}

export function ContactSection({ onOpenResume }: ContactSectionProps) {
  const panel = CHAPTER_PANELS.contact;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle');
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error');
      return;
    }

    // Open pre-filled mailto fallback while confirming transmission in UI
    const subject = encodeURIComponent(`[Portfolio Inquiry] ${name.trim()}`);
    const body = encodeURIComponent(
      `From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setStatus('sent');
    setName('');
    setEmail('');
    setMessage('');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="manga-section" aria-labelledby="heading-contact">
      <div className="mobile-panel-crop">
        <img
          src={panel.image}
          alt={panel.mobileImageAlt}
          width={1500}
          height={1500}
          loading="lazy"
        />
        <BloodOverlay
          imageKey="contact"
          active={true}
          fit="contain"
          objectPosition={[0.5, 0.2]}
        />
      </div>

      <div className="section-header-block">
        <h2 id="heading-contact" className="section-heading">
          THE BONFIRE — INITIATE A TRANSMISSION
        </h2>
        <p className="section-subline">
          SECTION 04 // DIRECT CONTACT &amp; PROJECT INQUIRIES
        </p>
      </div>

      <div className="contact-panel">
        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="contact-row-two">
            <label className="underline-field">
              <span className="underline-label">01 / NAME</span>
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="your name or organization"
                className="underline-input"
                required
              />
            </label>

            <label className="underline-field">
              <span className="underline-label">02 / EMAIL</span>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="your.email@domain.com"
                className="underline-input"
                required
              />
            </label>
          </div>

          <label className="underline-field">
            <span className="underline-label">03 / PROJECT OR INQUIRY</span>
            <textarea
              name="message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="describe your system, role, or inquiry..."
              className="underline-input"
              style={{ resize: 'vertical' }}
              required
            />
          </label>

          <div className="contact-actions-row">
            <button type="submit" className="btn-crimson-submit hover-enlarge">
              <span>SEND TRANSMISSION</span>
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              className="social-chip-btn hover-enlarge"
              onClick={handleCopyEmail}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'EMAIL COPIED' : PROFILE.email}</span>
            </button>
          </div>

          {status === 'error' && (
            <div className="contact-feedback" role="alert">
              FILL IN ALL THREE FIELDS BEFORE TRANSMITTING.
            </div>
          )}

          {status === 'sent' && (
            <div className="contact-feedback" role="status">
              TRANSMISSION PREPARED IN YOUR MAIL CLIENT — OR REACH OUT DIRECTLY AT {PROFILE.email}.
            </div>
          )}
        </form>

        <div className="contact-footer-links">
          <div className="social-link-group">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="social-chip-btn hover-enlarge"
            >
              <Github size={13} />
              <span>GITHUB</span>
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="social-chip-btn hover-enlarge"
            >
              <Linkedin size={13} />
              <span>LINKEDIN</span>
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="social-chip-btn hover-enlarge"
            >
              <Mail size={13} />
              <span>EMAIL</span>
            </a>
            <button
              type="button"
              className="social-chip-btn hover-enlarge"
              onClick={onOpenResume}
            >
              <FileText size={13} />
              <span>RESUME</span>
            </button>
          </div>

          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              letterSpacing: '0.1em',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                backgroundColor: 'var(--accent-crimson)',
                display: 'inline-block',
              }}
            />
            ONLINE // {PROFILE.location}
          </span>
        </div>
      </div>
    </section>
  );
}
