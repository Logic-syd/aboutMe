export const siteUrl = 'https://yidan-builds.vercel.app';
export const profileDescription = 'Senior Frontend Engineer in Munich, Germany. React, TypeScript, Vue and Three.js across finance, insurance payments, energy and education; full-stack personal projects and AI applications.';

// Short introduction in the town.
export const coreTechnologies = ['React', 'TypeScript', 'Vue', 'Next.js', 'Three.js'];

// Language levels supplied by Yidan; these do not imply exam certificates.
export const languages = [
  { name: 'Mandarin Chinese', code: 'zh', level: 'Native' },
  { name: 'English', code: 'en', level: 'C1' },
  { name: 'German', code: 'de', level: 'A2' },
  { name: 'Cantonese', code: 'yue', level: 'B2' },
];

type TechnologyGroup = {
  label: string;
  skills: string[];
  example?: { label: string; href: string };
};

// The disclosure adds complementary groups without repeating the overview.
export const featuredTechnologyGroups: TechnologyGroup[] = [
  {
    label: 'Frontend',
    skills: ['React', 'TypeScript', 'Next.js', 'Vue'],
  },
  {
    label: 'Architecture',
    skills: ['Micro-frontends', 'Component libraries', 'Performance'],
  },
  {
    label: 'AI & automation',
    skills: ['OpenAI', 'LLM evaluation', 'n8n'],
  },
  {
    label: 'Backend',
    skills: ['Node.js', 'Kotlin', 'PostgreSQL'],
  },
  {
    label: '3D & real-time',
    skills: ['Three.js', 'WebGL', 'WebSocket'],
  },
  {
    label: 'Quality',
    skills: ['Playwright', 'Vitest', 'Accessibility', 'WCAG'],
    example: {
      label: 'Merged PR #3681 · 5 shortcut regression tests',
      href: 'https://github.com/dreamshiftdev/dreamshift/pull/3681',
    },
  },
];

export const additionalTechnologyGroups: TechnologyGroup[] = [
  {
    label: 'UI & design',
    skills: ['JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'Figma', 'UI/UX'],
  },
  {
    label: 'APIs & data',
    skills: ['Express', 'Java', 'REST APIs', 'OAuth 2.0', 'LLM API integration', 'Prisma', 'Supabase', 'Zod'],
  },
  {
    label: 'Mobile & extensions',
    skills: ['React Native', 'uni-app', 'Chrome Extensions', 'Manifest V3', 'Service Workers', 'IndexedDB'],
  },
  {
    label: 'Graphics & maps',
    skills: ['React Three Fiber', 'Canvas', 'ECharts', 'Leaflet'],
  },
  {
    label: 'Delivery & monitoring',
    skills: ['Git', 'GitHub Actions', 'CI/CD', 'Docker', 'Self-hosting', 'Vercel', 'Core Web Vitals'],
  },
];

export const technologyGroups = [...featuredTechnologyGroups, ...additionalTechnologyGroups];
