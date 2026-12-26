export type ProjectId =
  | 'orchestrator'
  | 'falacy'
  | 'liquid-glass'
  | 'jira-lite'

export type BrandIconId =
  | 'sharp-minds'
  | 'brigada'
  | 'starlabs'
  | 'genpact'
  | 'junction'
  | 'ict'
  | 'codefest'
  | 'up'

export interface ProjectMetric {
  label: string
  value: string
}

export interface Project {
  id: ProjectId
  title: string
  subtitle: string
  year: string
  role: string
  cardBg: string
  summary: string
  metrics: ProjectMetric[]
  repoUrl?: string
  repoLabel?: string
  note?: string
}

export const PROFILE = {
  name: 'Lirik Rexhepi',
  headline: 'Software Engineer',
  email: 'lirikrexhepiii@gmail.com',
  location: 'Ferizaj, Kosovo',
  github: 'https://github.com/lirikrexhepi',
  linkedin: 'https://www.linkedin.com/in/lirik-rexhepi',
  timeZone: 'Europe/Belgrade',
}

export const EXPERIENCE: Array<{
  iconId: BrandIconId
  company: string
  role: string
  period: string
}> = [
  {
    iconId: 'sharp-minds',
    company: 'Sharp Minds',
    role: 'Software Engineer, Full-time',
    period: 'Sep 2025 - Present',
  },
  {
    iconId: 'brigada',
    company: 'Brigada',
    role: 'Full Stack Developer, Contract',
    period: 'Feb - Mar 2025',
  },
  {
    iconId: 'starlabs',
    company: 'StarLabs',
    role: 'Full Stack Developer, Part-time',
    period: 'Sep 2023 - Nov 2024',
  },
]

export const AWARDS: Array<{
  iconId: BrandIconId
  title: string
  detail: string
  period: string
}> = [
  {
    iconId: 'genpact',
    title: 'Genpact x Agilyti Hackathon',
    detail: '1st Place, Agentic knowledge layer',
    period: 'Oct 2026',
  },
  {
    iconId: 'junction',
    title: 'Junction x Tirana',
    detail: 'Winner',
    period: 'Jun 2024',
  },
  {
    iconId: 'ict',
    title: 'Albanian ICT Awards',
    detail: 'Best EdTech Project (Pupill)',
    period: 'May 2023',
  },
  {
    iconId: 'codefest',
    title: 'November Code Fest',
    detail: 'Winner',
    period: 'Nov 2022',
  },
]

export const EDUCATION: {
  iconId: BrandIconId
  school: string
  degree: string
  period: string
} = {
  iconId: 'up',
  school: 'University of Prishtina',
  degree: 'Computer Engineering',
  period: '2024 - 2027',
}

export const PROJECTS: Project[] = [
  {
    id: 'orchestrator',
    title: 'Orchestrator',
    subtitle: 'Multi-Agent Desktop',
    year: '2026',
    role: 'Creator, Product & Systems',
    cardBg: '#121810',
    summary:
      'Desktop and mobile workspace uniting Claude, Gemini, and OpenCode around shared threads, scheduled bots, and a live browser.',
    metrics: [
      { label: 'Providers', value: '3 unified' },
      { label: 'Release', value: 'v1.2.54' },
      { label: 'License', value: 'Public' },
    ],
    repoUrl: 'https://github.com/lirikrexhepi/Orchestrator',
    repoLabel: 'View on GitHub',
  },
  {
    id: 'falacy',
    title: 'Falacy',
    subtitle: 'Visual Workspace',
    year: '2026',
    role: 'Creator, Design & Engineering',
    cardBg: '#4674a8',
    summary:
      'Personal visual workspace for organizing design references, extracting reusable style tokens, and feeding live taste to AI coding agents.',
    metrics: [
      { label: 'Workflow', value: 'Boards + Taste' },
      { label: 'Agent link', value: 'MCP bridge' },
      { label: 'Access', value: 'Web app' },
    ],
    repoUrl: 'https://falacy.xyz/app',
    repoLabel: 'Open Falacy',
  },
  {
    id: 'liquid-glass',
    title: 'Liquid Glass',
    subtitle: 'WebGL2 & React',
    year: '2026',
    role: 'Author, Graphics & Motion',
    cardBg: '#2e6da4',
    summary:
      'Apple-grade Liquid Glass rebuilt for the web with an instanced WebGL2 refraction renderer, spring engine, and React components.',
    metrics: [
      { label: 'Controls', value: '160 @ 240 fps' },
      { label: 'Idle frames', value: '0 drawn' },
      { label: 'Package', value: 'v0.1.4' },
    ],
    repoLabel: 'Private package',
    note: 'try the glass',
  },
  {
    id: 'jira-lite',
    title: 'Jira-Lite MCP',
    subtitle: 'Rust MCP Server',
    year: '2026',
    role: 'Creator, CLI & MCP',
    cardBg: '#0c23c8',
    summary:
      'A 2.3 MB native Rust MCP server giving AI agents fast Jira Cloud access, keychain auth, and 93% smaller context payloads.',
    metrics: [
      { label: 'Binary', value: '2.3 MB native' },
      { label: 'Idle RAM', value: '0.3 MB' },
      { label: 'Context', value: '93% smaller' },
    ],
    repoUrl: 'https://github.com/lirikrexhepi/jira-lite',
    repoLabel: 'View on GitHub',
  },
]
