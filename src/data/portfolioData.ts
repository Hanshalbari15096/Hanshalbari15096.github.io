import {
  ArsenalItem,
  ChapterPanelConfig,
  HackathonMilestone,
  ProjectArc,
} from '../types';

export const PROFILE = {
  name: 'HANSHAL BARI',
  role: 'AI & FULL-STACK ENGINEER',
  tagline: 'MULTILINGUAL RAG · OFFLINE-FIRST SYSTEMS · APPLIED AI',
  location: 'GANDHINAGAR, IN',
  email: 'hanshalbari@gmail.com',
  githubUrl: 'https://github.com/Hanshalbari15096',
  linkedinUrl: 'https://linkedin.com/in/hanshalbari',
  resumeUrl: '#resume',
};

export const CHAPTER_PANELS: Record<string, ChapterPanelConfig> = {
  projects: {
    id: 'projects',
    chapterLabel: 'CHAPTER 01 / 04 — FEATURED ARCS',
    title: 'THE ARCS',
    image: '/images/panel-projects.webp',
    mobileImageAlt: 'Guts resting by a moonlit windowsill — Featured Projects',
    quote: '"He died doing what he wanted, no matter what, right?"',
    statusLine: 'PERSISTENCE IN CRAFT // GANDHINAGAR, IN',
  },
  arsenal: {
    id: 'arsenal',
    chapterLabel: 'CHAPTER 02 / 04 — THE ARSENAL',
    title: 'THE ARSENAL',
    image: '/images/panel-arsenal.webp',
    mobileImageAlt: 'Guts in full Berserker Armor wielding Dragonslayer — Technical Arsenal',
    quote: '"In this world, is the destiny of mankind controlled by some transcendental entity or law?"',
    statusLine: 'SYSTEMS & STACK // PRODUCTION READY',
  },
  about: {
    id: 'about',
    chapterLabel: 'CHAPTER 03 / 04 — THE STRUGGLER',
    title: 'THE STRUGGLER',
    image: '/images/panel-about.webp',
    mobileImageAlt: 'Battle-scarred Guts in Berserker collar — Engineering Philosophy',
    quote: '"Even if we painstakingly piece together something lost, it doesn\'t mean things will ever go back to how they were."',
    statusLine: 'ENGINEERING ETHOS // GANDHINAGAR, IN',
  },
  contact: {
    id: 'contact',
    chapterLabel: 'CHAPTER 04 / 04 — THE BONFIRE',
    title: 'THE BONFIRE',
    image: '/images/panel-contact.webp',
    mobileImageAlt: 'Guts smiling calmly against grey clouds — Direct Contact',
    quote: '"A bonfire of dreams, burning in the dark."',
    statusLine: 'STATUS: ACTIVE // OPEN TO COLLABORATION',
  },
};

export const BERSERK_EASTER_EGG = {
  image: '/images/panel-berserk.webp',
  chapterLabel: 'BERSERK MODE // UNLEASHED',
  quote: '"If you\'re always worried about crushing the ants beneath you... you won\'t be able to walk."',
  statusLine: 'BERSERK MODE // ZERO-SLEEP SPRINT PROTOCOL',
};

export const PRESSURE_EASTER_EGG = {
  image: '/images/panel-pressure.webp',
  chapterLabel: 'EXTRA // SHIPPING UNDER PRESSURE',
  quote: '"Struggle, endure, contend. For that alone is the sword of one who defies death."',
  statusLine: 'HACKATHON PROTOCOL // SHIP UNDER FIRE',
};

export const ENDURANCE_EASTER_EGG = {
  image: '/images/panel-endurance.webp',
  chapterLabel: 'ETHOS // QUIET ENDURANCE',
  quote: '"Every scar is a system that held when it should have broken."',
  statusLine: 'THE STRUGGLER // BATTLE-TESTED CRAFT',
};

export const PROJECT_ARCS: ProjectArc[] = [
  {
    id: 'soberly',
    arcNumber: 'ARC 01 // MOBILE & RECOVERY',
    categoryTag: 'OFFLINE-FIRST MOBILE',
    category: 'SYSTEMS & MOBILE',
    year: '2025',
    title: 'SOBERLY — OFFLINE-FIRST RECOVERY ENGINE',
    subtitle: 'Private habit & sobriety architecture engineered to function without network dependency.',
    obstacle:
      'Recovery tools leak sensitive behavioral data to cloud trackers and stall completely in low-connectivity environments.',
    build:
      'Engineered an offline-first Flutter client backed by reactive Drift/SQLite storage, deterministic Riverpod state graphs, and encrypted local journaling.',
    stack: ['Flutter', 'Drift', 'Riverpod', 'SQLite', 'Dart'],
    githubUrl: 'https://github.com/Hanshalbari15096/soberly',
    architectureNotes: [
      'Zero-telemetry local persistence using Drift (type-safe SQLite) with schema migrations and reactive stream watchers.',
      'Deterministic Riverpod provider graph isolating trigger logs, streak calculations, and emergency grounding protocols.',
      'Instant cold-start rendering under 400ms with pre-computed daily milestone indexes and local encrypted export.',
    ],
    systemFlow: [
      'UI Gesture -> Riverpod Notifier',
      'Encrypted Drift DAO -> Local SQLite WAL',
      'Reactive Stream -> Milestone & Craving Telemetry',
    ],
    metrics: [
      { label: 'NETWORK DEPENDENCY', value: '0%' },
      { label: 'COLD START', value: '<400ms' },
      { label: 'STORAGE ENGINE', value: 'Drift SQLite' },
    ],
  },
  {
    id: 'ip-sakti',
    arcNumber: 'ARC 02 // LEGAL & BIO-IP AI',
    categoryTag: 'MULTILINGUAL RAG',
    category: 'AI / RAG',
    year: '2025',
    title: 'IP-SAKTI — MULTILINGUAL AYURVEDA IPR RAG',
    subtitle: 'Hybrid retrieval and classification engine protecting traditional Ayurvedic knowledge from biopiracy.',
    obstacle:
      'Classical formulations span Sanskrit, Hindi, and regional scripts where dense embeddings alone miss exact botanical terminology.',
    build:
      'Built a dual-stage hybrid RAG combining BM25 lexical scoring with ChromaDB vector search, Bhashini voice translation, and grounded citation synthesis.',
    stack: ['Python', 'ChromaDB', 'BM25', 'Bhashini', 'FastAPI'],
    githubUrl: 'https://github.com/Hanshalbari15096/ip-sakti',
    liveUrl: 'https://ip-sakti.demo',
    architectureNotes: [
      'Reciprocal Rank Fusion (RRF) merges BM25 exact Sanskrit/botanical matches with multilingual dense semantic retrieval in ChromaDB.',
      'Bhashini ASR & NMT pipeline accepts spoken queries in regional Indian languages and maps them to normalized patent-search vectors.',
      'Citation-locked FastAPI orchestration rejects ungrounded generations when formulation similarity falls below threshold.',
    ],
    systemFlow: [
      'Voice/Text Query -> Bhashini ASR + Normalization',
      'Parallel BM25 + ChromaDB Retrieval -> RRF Reranker',
      'Grounded Prompt -> Cited IPR Similarity Report',
    ],
    metrics: [
      { label: 'RETRIEVAL MODE', value: 'BM25 + Vector' },
      { label: 'VOICE PIPELINE', value: 'Bhashini AI' },
      { label: 'CITATION LOCK', value: 'Strict Grounding' },
    ],
  },
  {
    id: 'indicgov',
    arcNumber: 'ARC 03 // PUBLIC INFRASTRUCTURE',
    categoryTag: 'CIVIC VOICE COPILOT',
    category: 'AI / RAG',
    year: '2025',
    title: 'INDICGOV — CIVIC COPILOT & TELEMETRY ENGINE',
    subtitle: 'Multilingual public-service eligibility gateway powered by AWS Bedrock and low-latency voice pipelines.',
    obstacle:
      'Public welfare portals bury eligibility criteria inside dense English PDFs, locking out regional-language citizens.',
    build:
      'Architected a FastAPI gateway orchestrating AWS Bedrock agents, real-time Indic speech translation, and structured scheme eligibility trees.',
    stack: ['AWS Bedrock', 'FastAPI', 'Voice AI', 'Python', 'React'],
    githubUrl: 'https://github.com/Hanshalbari15096/indicgov',
    architectureNotes: [
      'Deterministic pre-check rules paired with AWS Bedrock tool-calling to verify citizen eligibility before generating guidance.',
      'Asynchronous FastAPI SSE streaming slashes perceived voice-to-answer latency over throttled 3G mobile links.',
      'Telemetry ledger tracks drop-off stages and regional dialect accuracy without storing PII.',
    ],
    systemFlow: [
      'Regional Audio -> Speech-to-Intent Parser',
      'FastAPI Router -> Bedrock Agent + Eligibility Graph',
      'Localized Guidance -> Voice Synthesis + Action Checklist',
    ],
    metrics: [
      { label: 'ORCHESTRATION', value: 'AWS Bedrock' },
      { label: 'TRANSPORT', value: 'FastAPI SSE' },
      { label: 'ACCESSIBILITY', value: 'Voice-First' },
    ],
  },
  {
    id: 'neural-triage',
    arcNumber: 'ARC 04 // EDGE INFERENCE',
    categoryTag: 'LOCAL NLP & SYSTEMS',
    category: 'SYSTEMS & MOBILE',
    year: '2024',
    title: 'KAVACH-TRIAGE — COMPACT NEURAL ROUTER',
    subtitle: 'Lightweight local classification and semantic triage pipeline built with Sentence-Transformers & PyTorch.',
    obstacle:
      'Routing high-volume support and incident logs through flagship LLMs incurs unacceptable latency and token spend.',
    build:
      'Trained quantized Sentence-Transformer embeddings with a PyTorch classification head to triage tickets locally at sub-25ms inference.',
    stack: ['PyTorch', 'Sentence-Transformers', 'Python', 'TypeScript', 'Docker'],
    githubUrl: 'https://github.com/Hanshalbari15096/kavach-triage',
    architectureNotes: [
      'Distilled bi-encoder embeddings paired with a calibrated threshold fallback: only ambiguous low-confidence cases escalate to an LLM.',
      'Containerized FastAPI inference worker with ONNX/PyTorch batching and zero external API keys required on the hot path.',
      'TypeScript observability dashboard displaying confusion matrices, latency percentiles, and escalation ratios.',
    ],
    systemFlow: [
      'Incoming Ticket -> MiniLM Embedding Encoder',
      'Calibrated PyTorch Classifier -> Confidence Gate',
      'High Confidence: Instant Route | Low: LLM Fallback',
    ],
    metrics: [
      { label: 'HOT-PATH LATENCY', value: '<25ms' },
      { label: 'API SAVINGS', value: '~78% Offloaded' },
      { label: 'RUNTIME', value: 'Local PyTorch' },
    ],
  },
];

export const ARSENAL_ITEMS: ArsenalItem[] = [
  // Core Languages
  {
    name: 'PYTHON',
    role: 'AI & CORE',
    category: 'Core Languages',
    detail: 'Agentic workflows, hybrid RAG pipelines, async inference services',
  },
  {
    name: 'TYPESCRIPT',
    role: 'ARCHITECTURE',
    category: 'Core Languages',
    detail: 'Type-safe full-stack interfaces, schema validation, state machines',
  },
  {
    name: 'DART',
    role: 'CROSS-PLATFORM',
    category: 'Core Languages',
    detail: 'Offline-first mobile architectures, reactive local persistence',
  },
  // AI & Data Systems
  {
    name: 'PYTORCH',
    role: 'DEEP LEARNING',
    category: 'AI & Data Systems',
    detail: 'Neural encoders, custom triage heads, quantized local inference',
  },
  {
    name: 'CHROMADB',
    role: 'VECTOR DB',
    category: 'AI & Data Systems',
    detail: 'Hybrid BM25 + semantic retrieval, reciprocal rank fusion',
  },
  {
    name: 'AWS BEDROCK',
    role: 'AGENTIC AI',
    category: 'AI & Data Systems',
    detail: 'Structured tool-calling, guardrailed civic & enterprise pipelines',
  },
  // Frameworks & Tooling
  {
    name: 'FASTAPI',
    role: 'BACKEND',
    category: 'Frameworks & Tooling',
    detail: 'High-throughput async APIs, SSE streaming, microservice gateways',
  },
  {
    name: 'REACT',
    role: 'FRONTEND',
    category: 'Frameworks & Tooling',
    detail: 'High-contrast editorial interfaces, responsive systems telemetry',
  },
  {
    name: 'FLUTTER + DRIFT',
    role: 'MOBILE & SQLITE',
    category: 'Frameworks & Tooling',
    detail: 'Local-first SQLite WAL storage, Riverpod reactive state graphs',
  },
];

export const HACKATHON_MILESTONES: HackathonMilestone[] = [
  {
    id: 'hack-bhashini',
    year: '2025',
    event: 'NATIONAL AI & INDIGENOUS IP SPRINT',
    build: 'IP-SAKTI Multilingual Hybrid RAG',
    outcome: 'Shipped end-to-end Sanskrit/Indic voice-to-patent retrieval in 36 hours',
    stack: ['Bhashini', 'ChromaDB', 'BM25', 'FastAPI'],
    pressureNote: 'Re-indexed 14,000+ formulation entries at 03:00 AM after dense-only search failed botanical terms.',
  },
  {
    id: 'hack-civic',
    year: '2025',
    event: 'PUBLIC DIGITAL INFRASTRUCTURE BUILDATHON',
    build: 'IndicGov Voice Eligibility Copilot',
    outcome: 'Built deterministic Bedrock scheme router with sub-2s voice turn-around',
    stack: ['AWS Bedrock', 'FastAPI', 'Voice AI'],
    pressureNote: 'Swapped blocking REST calls for chunked SSE audio streaming under live judge throttling.',
  },
  {
    id: 'hack-mobile',
    year: '2024',
    event: 'LOCAL-FIRST SYSTEMS CHALLENGE',
    build: 'Soberly Offline Recovery Architecture',
    outcome: 'Zero-network encrypted SQLite recovery toolkit shipped to production beta',
    stack: ['Flutter', 'Drift', 'Riverpod'],
    pressureNote: 'Eliminated every cloud dependency so the app stays responsive during airplane-mode panic triggers.',
  },
];

export const ENGINEERING_PRINCIPLES = [
  {
    code: '01',
    title: 'OFFLINE-FIRST RESILIENCE',
    body: 'Software should never collapse when connectivity drops. Local state and deterministic fallbacks come before cloud convenience.',
  },
  {
    code: '02',
    title: 'GROUNDED RETRIEVAL',
    body: 'AI systems without lexical verification and strict citation boundaries are liability engines. Hybrid search keeps answers honest.',
  },
  {
    code: '03',
    title: 'ZERO-BLOAT CRAFT',
    body: 'Every dependency, animation frame, and database query earns its weight. Simplicity under pressure is the real benchmark.',
  },
];
