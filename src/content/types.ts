import type { Lang } from '@/config/site';

export interface ProgramFact { label: string; value: string }
export interface Faq { q: string; a: string }
export interface Program {
  slug: string;
  kind: 'academic';
  badge: string;            // "מסלול אקספרס"
  title: string;            // card / h1
  short: string;            // one-line card text (the current site's wording)
  duration: string;         // "שנתיים"
  summary: string;          // page lede
  facts: ProgramFact[];     // verified quick facts
  forWhom: string[];
  objectives: string[];
  admission: string[];
  curriculum: { title: string; items: string[] }[];
  format: string[];
  partnerNote: string;
  afterwards: string[];
  faq: Faq[];
  crmTrack: string;         // the CRM track label sent with the lead
  color: 'teal' | 'orange' | 'amber';
}
export interface CertCategory {
  slug: string;
  title: string;
  short: string;
  courses: string[];
  audience: 'people' | 'office';
}
export interface Copy {
  lang: Lang;
  dirName: string;
  seo: Record<string, { title: string; description: string }>;
  nav: {
    home: string; about: string; programs: string; certificates: string; faq: string; students: string;
    contact: string; booking: string; eligibility: string; menu: string; close: string; switchTo: string; skip: string; newBadge: string;
    legal: string; tools: string;
  };
  cta: {
    consult: string; consultNow: string; whatsapp: string; call: string; eligibility: string; talkAdvisor: string;
    details: string; book: string; send: string; sending: string; back: string; next: string; readMore: string; allPrograms: string;
    allCertificates: string; toSite: string; email: string; directions: string; backHome: string; chat: string;
  };
  home: {
    hero: { eyebrow: string; title: string; titleAccent: string; lede: string; bullets: string[]; imageAlt: string };
    paths: { eyebrow: string; title: string; items: { badge: string; title: string; text: string; href: string; external?: boolean; cta: string }[] };
    partners: { title: string };
    time: { eyebrow: string; title: string; compare: { label: string; value: string; highlight?: boolean }[];
      scheduleTitle: string; scheduleText: string; week: { day: string; what: string; sub?: string; kind: 'free' | 'frontal' | 'zoom' | 'rest' }[];
      roadmapTitle: string; roadmap: { step: string; title: string; sub: string }[] };
    experience: { eyebrow: string; title: string; p1: string; p2: string; subjectsEyebrow: string; subjectsTitle: string; subjectsText: string;
      subjects: string[]; specTitle: string; specs: string[] };
    money: { eyebrow: string; title: string; savedTitle: string; saved: { title: string; text: string; tag: string }[];
      tuitionTitle: string; tuitionSub: string; tuitionText: string; timeTitle: string; timeText: string; earnTitle: string; earnText: string;
      toolsTitle: string; calcTitle: string; calcText: string; calcResult: string; calcNote: string;
      chanceTitle: string; chanceText: string; math: string; english: string; check: string; chanceResultGood: string; chanceResultTalk: string;
      summaryTitle: string; summary: string[]; summaryTag: string };
    programs: { eyebrow: string; title: string; text: string };
    process: { eyebrow: string; title: string; steps: { title: string; text: string }[] };
    faq: { eyebrow: string; title: string; text: string };
    consult: { eyebrow: string; title: string; text: string; secure: string; hours: string };
    usa: { title: string; text: string; points: { title: string; text: string }[]; leaving: string; go: string };
  };
  about: { eyebrow: string; title: string; p1: string; p2: string; values: { title: string; text: string }[]; branchesTitle: string; partnersTitle: string; partnersText: string; disclaimer: string };
  programsPage: { eyebrow: string; title: string; lede: string; compareTitle: string; compareCols: string[]; certTeaserTitle: string; certTeaserText: string };
  programLabels: { duration: string; facts: string; forWhom: string; objectives: string; admission: string; curriculum: string; format: string; partner: string; afterwards: string; faq: string; apply: string; applyText: string; related: string; whichTrack: string };
  programs: Program[];
  certificatesPage: { eyebrow: string; title: string; lede: string; quizTitle: string; quizText: string; q1: string; q1a: string; q1b: string; q2: string; q2a: string; q2b: string; result: string; resultPeople: string; resultOffice: string; resultCta: string; filterAll: string; search: string; count: (n: number) => string; note: string };
  certificates: CertCategory[];
  faqPage: { eyebrow: string; title: string; lede: string; search: string; none: string; stillTitle: string; stillText: string };
  faq: Faq[];
  contact: { eyebrow: string; title: string; lede: string; formTitle: string; phoneTitle: string; whatsappTitle: string; emailTitle: string; branchesTitle: string; hoursTitle: string; hoursText: string; socialTitle: string };
  booking: { eyebrow: string; title: string; lede: string; points: string[]; openExternal: string; fallbackTitle: string; fallbackText: string; note: string };
  form: {
    name: string; phone: string; email: string; program: string; programPlaceholder: string; branch: string; branchAny: string; message: string; messagePlaceholder: string;
    consent: string; privacyLink: string; submit: string; required: string; invalidPhone: string; invalidEmail: string; invalidName: string;
    success: string; successSub: string; error: string; fallback: string; fallbackBtn: string; whatsappPrefill: string;
  };
  quiz: {
    title: string; sub: string; step: (n: number, of: number) => string;
    age: string; ages: string[]; bagrut: string; bagrutOpts: string[]; track: string; trackOpts: string[];
    good: string; goodSub: string; successTitle: string; successText: string;
  };
  chat: { title: string; sub: string; open: string; close: string; placeholder: string; send: string; disclaimer: string; offline: string; starters: string[]; thinking: string; errorMsg: string; human: string };
  legal: { termsTitle: string; termsIntro: string; terms: { h: string; p: string }[]; privacyTitle: string; privacyIntro: string; privacy: { h: string; p?: string; list?: string[] }[]; accessibilityTitle: string; accessibility: { h: string; p: string }[]; updated: string };
  footer: { about: string; contact: string; links: string; legal: string; rights: string; disclaimer: string; a11y: string; madeFor: string };
  thankYou: { title: string; text: string; next: string[] };
  notFound: { title: string; text: string };
  sticky: { whatsapp: string; call: string; consult: string };
  cookie: { text: string; accept: string; decline: string };
  bagrutTool: string;
  bagrut: {
    eyebrow: string; title: string; lede: string;
    sector: string; sectors: { jewish: string; arab: string }; sectorHint: string;
    subject: string; subjectPlaceholder: string; units: string; grade: string; remove: string; add: string; reset: string;
    degree: string; degreeHint: string;
    resultTitle: string; average: string; unitsLabel: string; unitsOf: (n: number) => string; empty: string;
    complete: string; partial: string; missing: string; missingList: (list: string) => string; failedList: (list: string) => string; invalidGrade: string;
    table: { subject: string; units: string; grade: string; bonus: string; status: string };
    status: { in: string; dropped: string; reduced: string; belowMin: string };
    recTitle: string; rec: { full: { title: string; text: string; cta: string; href: string; program: string }; partial: { title: string; text: string; cta: string; href: string; program: string }; degree: { title: string; text: string; cta: string; href: string; program: string } };
    share: string; shareIntro: string; shareLines: { average: string; units: string; sector: string; subjects: string; recommendation: string; page: string };
    copy: string; copied: string; print: string;
    rulesTitle: string; rules: string[]; disclaimer: string;
    consultTitle: string; consultText: string;
  };
  plan: {
    eyebrow: string; title: string; lede: string; open: string; openFromCalc: string;
    form: {
      title: string; sub: string; oneMore: string; name: string; nameHint: string; required: string; submit: string; privacy: string;
      goal: string; goals: { ba: string; teaching: string; certificate: string };
      degree: string; bagrut: string; bagrutOpts: { full: string; partial: string }; service: string; age: string; yes: string; no: string;
    };
    sheetTitle: string; sheetTitleFor: string; date: string; mainLabel: string; whyTitle: string;
    /** keyed by program slug and by the reason keys of src/lib/plan.js */
    why: Record<string, string>;
    average: string; averageNote: string; averageMismatch: string; noAverage: string; noAverageCta: string;
    nextTitle: string; next: { title: string; text: string }[];
    altLabel: string; compareBoth: string; disclaimer: string;
    print: string; share: string; shareIntro: string; edit: string; clear: string;
    send: { title: string; text: string; attached: string };
    lines: { program: string; duration: string; average: string; answers: string; page: string };
  };
  compare: {
    eyebrow: string; title: string; lede: string; open: string; withOther: string; pick: string; pickHint: string; limit: string;
    common: string; commonItems: string[]; gives: string; yourPlan: string; copy: string; copied: string; consultTitle: string; consultText: string;
  };
}
