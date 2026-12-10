import { ArrowRight, ExternalLink, Github } from 'lucide-react';
import { ProjectArc } from '../types';

interface ProjectArcCardProps {
  project: ProjectArc;
  onSelect: (project: ProjectArc) => void;
}

export function ProjectArcCard({ project, onSelect }: ProjectArcCardProps) {
  return (
    <article
      className="arc-card hover-enlarge-card"
      tabIndex={0}
      role="button"
      aria-label={`Inspect architecture for ${project.title}`}
      onClick={() => onSelect(project)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(project);
        }
      }}
    >
      <div className="arc-card-top">
        <span className="arc-tag">{project.arcNumber}</span>
        <div className="arc-top-right">
          <span className="arc-year">{project.year}</span>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="arc-icon-link hover-enlarge"
            aria-label={`${project.title} GitHub repository`}
            onClick={(e) => e.stopPropagation()}
          >
            <Github size={14} />
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="arc-icon-link hover-enlarge"
              aria-label={`${project.title} live demo`}
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>

      <h3 className="arc-title">{project.title}</h3>

      <div className="arc-breakdown">
        <p className="arc-breakdown-row">
          <span className="arc-breakdown-label">[OBSTACLE]</span>
          {project.obstacle}
        </p>
        <p className="arc-breakdown-row">
          <span className="arc-breakdown-label">[THE BUILD]</span>
          {project.build}
        </p>
      </div>

      <div className="arc-stack">
        {project.stack.map((tech) => (
          <span key={tech} className="tech-badge">
            {tech}
          </span>
        ))}
      </div>

      <span className="arc-cta-line">
        <span>VIEW ARC ARCHITECTURE</span>
        <ArrowRight size={14} />
      </span>
    </article>
  );
}
