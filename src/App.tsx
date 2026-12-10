import { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroPrologue } from './components/HeroPrologue';
import { StickyMangaRail } from './components/StickyMangaRail';
import { ProjectArcCard } from './components/ProjectArcCard';
import { ArsenalSection } from './components/ArsenalSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ResumeModal } from './components/ResumeModal';
import { NotFoundPage } from './components/NotFoundPage';
import { BloodOverlay } from './components/BloodOverlay';
import { CHAPTER_PANELS, PROFILE, PROJECT_ARCS } from './data/portfolioData';
import { ProjectArc, ProjectCategory, SectionId } from './types';

const FILTER_OPTIONS: ProjectCategory[] = ['ALL', 'AI / RAG', 'SYSTEMS & MOBILE'];

export function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('projects');
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('ALL');
  const [selectedProject, setSelectedProject] = useState<ProjectArc | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [theme, setTheme] = useState<'eclipse' | 'paper'>('paper');
  const [berserkMode, setBerserkMode] = useState(false);
  const [hoverPressure, setHoverPressure] = useState(false);
  const [hoverEndurance, setHoverEndurance] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [is404, setIs404] = useState(() => {
    const path = window.location.pathname;
    return path !== '/' && path !== '/index.html';
  });

  const spreadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      setIs404(path !== '/' && path !== '/index.html');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Deterministic scroll-sync & IntersectionObserver for the right-hand sections
  useEffect(() => {
    if (is404) return;
    const sectionIds: SectionId[] = ['projects', 'arsenal', 'about', 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const updateActiveFromScroll = () => {
      let progress = 0;
      if (spreadRef.current) {
        const rect = spreadRef.current.getBoundingClientRect();
        const total = Math.max(1, spreadRef.current.offsetHeight - window.innerHeight);
        const passed = Math.min(Math.max(0, -rect.top + 68), total);
        progress = passed / total;
        setScrollProgress(progress);
      }

      // Only force-lock Contact at the true bottom edge of the document
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 12
      ) {
        setActiveSection('contact');
        return;
      }

      // Sweep the activation checkpoint down the viewport with scroll progress
      // so every chapter panel stays on screen proportional to website length
      const checkpoint = window.innerHeight * (0.35 + progress * 0.52);
      let nextSection: SectionId = 'projects';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= checkpoint) {
          nextSection = id;
        }
      }
      setActiveSection(nextSection);
    };

    const observer = new IntersectionObserver(
      () => {
        updateActiveFromScroll();
      },
      { threshold: [0, 0.25, 0.5, 0.75] }
    );

    elements.forEach((el) => observer.observe(el));

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateActiveFromScroll();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActiveFromScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [is404, selectedCategory]);

  const scrollToSection = (id: SectionId) => {
    if (is404) {
      window.history.pushState({}, '', '/');
      setIs404(false);
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGoHome = () => {
    if (is404) {
      window.history.pushState({}, '', '/');
      setIs404(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredArcs =
    selectedCategory === 'ALL'
      ? PROJECT_ARCS
      : PROJECT_ARCS.filter((p) => p.category === selectedCategory);

  return (
    <>
      <div className="paper-grain-overlay" aria-hidden="true" />

      <Navbar
        activeSection={activeSection}
        is404={is404}
        theme={theme}
        berserkMode={berserkMode}
        onNavigateSection={scrollToSection}
        onToggleTheme={() => setTheme((prev) => (prev === 'eclipse' ? 'paper' : 'eclipse'))}
        onToggleBerserk={() => setBerserkMode((prev) => !prev)}
        onOpenResume={() => setResumeOpen(true)}
        onGoHome={handleGoHome}
      />

      {is404 ? (
        <NotFoundPage onReturnHome={handleGoHome} />
      ) : (
        <main>
          <HeroPrologue
            berserkMode={berserkMode}
            onExploreArcs={() => scrollToSection('projects')}
            onOpenResume={() => setResumeOpen(true)}
          />

          <div ref={spreadRef} className="manga-spread">
            <StickyMangaRail
              activeSection={activeSection}
              berserkMode={berserkMode}
              hoverPressure={hoverPressure}
              hoverEndurance={hoverEndurance}
              scrollProgress={scrollProgress}
              onSelectSection={scrollToSection}
            />

            <div className="content-column">
              {/* ARC 01 — PROJECTS */}
              <section
                id="projects"
                className="manga-section"
                aria-labelledby="heading-projects"
              >
                <div className="mobile-panel-crop is-emerged">
                  <img
                    src={CHAPTER_PANELS.projects.image}
                    alt={CHAPTER_PANELS.projects.mobileImageAlt}
                    loading="lazy"
                  />
                  <BloodOverlay
                    src={CHAPTER_PANELS.projects.image}
                    active={true}
                    triggerKey="mobile-projects"
                    emergenceDelayMs={250}
                    objectPosition={[0.5, 0.2]}
                  />
                </div>

                <div className="section-header-block">
                  <h2 id="heading-projects" className="section-heading">
                    FEATURED ARCS
                  </h2>
                  <p className="section-subline">
                    ARC 01 // SHIPPED ENGINEERING SYSTEMS &amp; APPLIED AI
                  </p>
                </div>

                <div className="filter-bar" role="group" aria-label="Filter project arcs">
                  {FILTER_OPTIONS.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`filter-tab-btn hover-enlarge ${
                        selectedCategory === category ? 'is-active' : ''
                      }`}
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="arc-list">
                  {filteredArcs.map((project) => (
                    <ProjectArcCard
                      key={project.id}
                      project={project}
                      onSelect={setSelectedProject}
                    />
                  ))}
                </div>
              </section>

              <div className="halftone-divider" aria-hidden="true">
                <span className="halftone-band" />
                <span className="halftone-label">// THE ARSENAL //</span>
                <span className="halftone-band" />
              </div>

              {/* SECTION 02 — THE ARSENAL */}
              <ArsenalSection
                onHoverPressureStart={() => setHoverPressure(true)}
                onHoverPressureEnd={() => setHoverPressure(false)}
              />

              <div className="halftone-divider" aria-hidden="true">
                <span className="halftone-band" />
                <span className="halftone-label">// THE STRUGGLER //</span>
                <span className="halftone-band" />
              </div>

              {/* SECTION 03 — ABOUT */}
              <AboutSection
                onHoverEnduranceStart={() => setHoverEndurance(true)}
                onHoverEnduranceEnd={() => setHoverEndurance(false)}
              />

              <div className="halftone-divider" aria-hidden="true">
                <span className="halftone-band" />
                <span className="halftone-label">// THE BONFIRE //</span>
                <span className="halftone-band" />
              </div>

              {/* SECTION 04 — CONTACT */}
              <ContactSection onOpenResume={() => setResumeOpen(true)} />
            </div>
          </div>
        </main>
      )}

      <footer className="site-footer">
        <span>
          {PROFILE.name} // PRINTED IN INK &amp; CODE · {new Date().getFullYear()}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            className="social-chip-btn hover-enlarge"
            onClick={() => {
              if (is404) {
                handleGoHome();
              } else {
                window.history.pushState({}, '', '/eclipse-404');
                setIs404(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            {is404 ? 'EXIT 404 PREVIEW' : 'PREVIEW 404 PANEL'}
          </button>
        </div>
      </footer>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  );
}

export default App;
