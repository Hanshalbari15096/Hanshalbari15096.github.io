export type SectionId = 'projects' | 'arsenal' | 'about' | 'contact';

export type ProjectCategory = 'ALL' | 'AI / RAG' | 'SYSTEMS & MOBILE';

export interface ProjectArc {
  id: string;
  arcNumber: string;
  categoryTag: string;
  category: Exclude<ProjectCategory, 'ALL'>;
  year: string;
  title: string;
  subtitle: string;
  obstacle: string;
  build: string;
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  architectureNotes: string[];
  systemFlow: string[];
  metrics: { label: string; value: string }[];
}

export interface ArsenalItem {
  name: string;
  role: string;
  category: 'Core Languages' | 'AI & Data Systems' | 'Frameworks & Tooling';
  detail: string;
}

export interface HackathonMilestone {
  id: string;
  year: string;
  event: string;
  build: string;
  outcome: string;
  stack: string[];
  pressureNote: string;
}

export interface ChapterPanelConfig {
  id: SectionId;
  chapterLabel: string;
  title: string;
  image: string;
  mobileImageAlt: string;
  quote: string;
  statusLine: string;
}
