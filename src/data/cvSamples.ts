import { UserProfile } from '../types';

export type CVTemplateId =
  | 'executive'
  | 'modern-sidebar'
  | 'minimal-swiss'
  | 'tech-dev'
  | 'sidebar-right'
  | 'bold-banner'
  | 'academic'
  | 'creative-split';

export interface CVTemplateMeta {
  id: CVTemplateId;
  name: string;
  tag: string;
  description: string;
}

export const CV_TEMPLATES: CVTemplateMeta[] = [
  { id: 'executive', name: 'Executive Classic', tag: 'Corporate', description: 'Refined dark header & crisp single-column rules' },
  { id: 'modern-sidebar', name: 'Modern Two-Column', tag: 'Popular', description: 'Tinted left sidebar for photo, skills & contact' },
  { id: 'minimal-swiss', name: 'Minimal Swiss', tag: 'Clean', description: 'Airy left-date grid with razor-sharp hierarchy' },
  { id: 'tech-dev', name: 'Tech & Developer', tag: 'Engineering', description: 'Monospace tags & compact high-signal layout' },
  { id: 'sidebar-right', name: 'Right Rail', tag: 'Balanced', description: 'Experience focus with right-side skills column' },
  { id: 'bold-banner', name: 'Bold Banner', tag: 'Standout', description: 'Full-width accent banner with overlapping portrait' },
  { id: 'academic', name: 'Academic / Research', tag: 'Scholarly', description: 'Centered serif header & education-first ordering' },
  { id: 'creative-split', name: 'Creative Split', tag: 'Editorial', description: 'Split header with high-contrast summary strip' },
];

export const CV_ACCENT_SWATCHES = [
  '#0f766e', // Deep Teal
  '#047857', // Emerald
  '#1d4ed8', // Royal Blue
  '#4338ca', // Indigo
  '#6d28d9', // Violet
  '#be123c', // Crimson
  '#b45309', // Amber Gold
  '#1e293b', // Slate Charcoal
];

export type CVFontId = 'jakarta' | 'lora' | 'dm-sans' | 'mono' | 'khmer';

export const CV_FONTS: { id: CVFontId; label: string; css: string }[] = [
  { id: 'jakarta', label: 'Plus Jakarta Sans', css: "'Plus Jakarta Sans', 'Kantumruy Pro', ui-sans-serif, sans-serif" },
  { id: 'dm-sans', label: 'DM Sans', css: "'DM Sans', 'Kantumruy Pro', ui-sans-serif, sans-serif" },
  { id: 'lora', label: 'Lora (Serif)', css: "'Lora', 'Kantumruy Pro', Georgia, serif" },
  { id: 'mono', label: 'JetBrains Mono', css: "'JetBrains Mono', 'Kantumruy Pro', monospace" },
  { id: 'khmer', label: 'Kantumruy Pro (ខ្មែរ)', css: "'Kantumruy Pro', 'Noto Sans Khmer', ui-sans-serif, sans-serif" },
];

export interface CVSample {
  id: string;
  label: string;
  roleTag: string;
  recommendedTemplate: CVTemplateId;
  recommendedAccent: string;
  profile: UserProfile;
}

export const CV_SAMPLES: CVSample[] = [
  {
    id: 'sample-procurement-kh',
    label: 'Procurement & Asset Specialist (Khmer/EN)',
    roleTag: 'Operations',
    recommendedTemplate: 'executive',
    recommendedAccent: '#0f766e',
    profile: {
      name: 'Chin Chomraeun',
      title: 'Procurement & Fixed Asset Management Specialist',
      location: 'Phnom Penh, Cambodia',
      phone: '+855 12 345 678',
      email: 'chomraeun.example@email.com',
      summary:
        'Procurement and fixed asset specialist with 6+ years of experience overseeing 20,000+ industrial assets and global machinery sourcing. Proficient in SAP, ERP, EEP, and BPM workflows, vendor negotiation, and audit-ready compliance.',
      experience: [
        {
          id: 'sp1-e1',
          role: 'Asset Management & Control Specialist',
          company: 'Can Sports Shoes Co., Ltd. (FCM)',
          period: '2018 – Present',
          highlights: [
            'Governed a live register of 20,000+ fixed assets with 99.6% annual audit accuracy',
            'Streamlined transfers, scrapping, and disposal approvals via SAP, ERP, and BPM',
            'Cut reconciliation cycle time by 35% using automated Excel trackers and barcode audits',
          ],
        },
        {
          id: 'sp1-e2',
          role: 'General Purchasing & Overseas Procurement',
          company: 'Can Sports Shoes Co., Ltd. (FCM)',
          period: '2018 – Present',
          highlights: [
            'Sourced specialized machinery, QC laboratory supplies, and IT infrastructure internationally',
            'Negotiated annual maintenance contracts yielding 12% cost savings across key suppliers',
            'Coordinated import/export documentation, shipping schedules, and customs clearance',
          ],
        },
      ],
      education: [
        {
          id: 'sp1-ed1',
          degree: 'Associate Degree in Computer Science',
          institution: 'Asia Euro University (AEU)',
          period: '2014 – 2017',
        },
      ],
      skills: [
        { category: 'Systems & Tools', items: ['SAP, ERP, BPM, EEP', 'Advanced Excel & VBA', 'IT Hardware & Networking'] },
        { category: 'Procurement', items: ['Strategic Sourcing', 'Vendor Negotiation', 'Import / Export Logistics'] },
      ],
      languages: [
        { name: 'Khmer', proficiency: 'Native' },
        { name: 'English', proficiency: 'Professional Working' },
      ],
      interests: 'Computer Science, AI tools, technology research, reading, and walking',
    },
  },
  {
    id: 'sample-fullstack',
    label: 'Full-Stack Software Engineer',
    roleTag: 'Software Eng',
    recommendedTemplate: 'tech-dev',
    recommendedAccent: '#1d4ed8',
    profile: {
      name: 'Sokha Dara',
      title: 'Senior Full-Stack Software Engineer',
      location: 'Phnom Penh, Cambodia',
      phone: '+855 98 222 110',
      email: 'sokha.dara@example.dev',
      summary:
        'Full-stack engineer building fast, reliable web applications with React, TypeScript, Node.js, and PostgreSQL. Focused on clean architecture, automated testing, and developer experience at scale.',
      experience: [
        {
          id: 'sp2-e1',
          role: 'Senior Software Engineer',
          company: 'Mekong Cloud Labs',
          period: '2022 – Present',
          highlights: [
            'Architected a multi-tenant SaaS dashboard serving 45,000+ monthly active users',
            'Reduced API p95 latency from 620ms to 140ms via query indexing and Redis caching',
            'Mentored 4 junior developers and established CI/CD preview deployments on GitHub Actions',
          ],
        },
        {
          id: 'sp2-e2',
          role: 'Frontend Developer',
          company: 'Angkor Digital Studio',
          period: '2019 – 2022',
          highlights: [
            'Delivered 12+ responsive React & Tailwind web apps for regional fintech and logistics clients',
            'Built a reusable accessible component library cutting feature turnaround by 30%',
          ],
        },
      ],
      education: [
        { id: 'sp2-ed1', degree: 'B.Sc. in Computer Science', institution: 'Royal University of Phnom Penh', period: '2015 – 2019' },
      ],
      skills: [
        { category: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite / Next.js'] },
        { category: 'Backend & Cloud', items: ['Node.js', 'Express', 'PostgreSQL', 'Docker & GCP'] },
      ],
      languages: [
        { name: 'Khmer', proficiency: 'Native' },
        { name: 'English', proficiency: 'Fluent' },
      ],
      interests: 'Open-source tooling, vibe coding workflows, distributed systems, and coffee',
    },
  },
  {
    id: 'sample-ai-engineer',
    label: 'AI & LLM Engineer',
    roleTag: 'AI / ML',
    recommendedTemplate: 'modern-sidebar',
    recommendedAccent: '#6d28d9',
    profile: {
      name: 'Linnea Sreymom',
      title: 'Applied AI & Machine Learning Engineer',
      location: 'Singapore / Remote',
      phone: '+65 8123 4567',
      email: 'linnea.ml@example.ai',
      summary:
        'Applied AI engineer specializing in production LLM agents, retrieval-augmented generation (RAG), and evaluation pipelines. Experienced turning research prototypes into low-latency user-facing features.',
      experience: [
        {
          id: 'sp3-e1',
          role: 'Applied AI Engineer',
          company: 'Helios Neural Systems',
          period: '2023 – Present',
          highlights: [
            'Designed hybrid semantic + BM25 RAG pipeline improving citation accuracy from 71% to 94%',
            'Built automated eval suites scoring 1,200+ prompts for grounding, latency, and safety',
            'Lowered token spend 42% through prompt caching and smart model routing',
          ],
        },
        {
          id: 'sp3-e2',
          role: 'Machine Learning Engineer',
          company: 'Pacific Data Ventures',
          period: '2020 – 2023',
          highlights: [
            'Trained demand-forecasting models (XGBoost, PyTorch) saving $1.4M in annual inventory waste',
            'Deployed FastAPI inference services on Kubernetes with autoscaling GPU pools',
          ],
        },
      ],
      education: [
        { id: 'sp3-ed1', degree: 'M.Sc. in Artificial Intelligence', institution: 'National University of Singapore', period: '2018 – 2020' },
      ],
      skills: [
        { category: 'AI & Agents', items: ['LLM Agents', 'RAG & Vector DBs', 'Eval Frameworks', 'Prompt Design'] },
        { category: 'Stack', items: ['Python', 'PyTorch', 'TypeScript', 'FastAPI & Docker'] },
      ],
      languages: [
        { name: 'English', proficiency: 'Fluent' },
        { name: 'Khmer', proficiency: 'Native' },
      ],
      interests: 'AI safety, mechanistic interpretability, scientific writing, and cycling',
    },
  },
  {
    id: 'sample-data-analyst',
    label: 'Data Analyst & BI Specialist',
    roleTag: 'Analytics',
    recommendedTemplate: 'sidebar-right',
    recommendedAccent: '#047857',
    profile: {
      name: 'Vannak Piseth',
      title: 'Senior Data Analyst & BI Specialist',
      location: 'Phnom Penh, Cambodia',
      phone: '+855 17 889 440',
      email: 'vannak.data@example.com',
      summary:
        'Detail-oriented analyst translating complex operational and financial datasets into clear executive dashboards. Strong expertise in SQL, Power BI, Python, and automated Excel reporting.',
      experience: [
        {
          id: 'sp4-e1',
          role: 'Senior Data Analyst',
          company: 'Bayon Retail Group',
          period: '2021 – Present',
          highlights: [
            'Built 18 automated Power BI dashboards tracking $42M in yearly retail revenue across 35 stores',
            'Cut weekly manual Excel consolidation from 14 hours down to 10 minutes with SQL + Power Query',
            'Partnered with procurement to identify slow-moving SKUs, freeing $680K in working capital',
          ],
        },
      ],
      education: [
        { id: 'sp4-ed1', degree: 'B.Sc. in Statistics & Economics', institution: 'Norton University', period: '2016 – 2020' },
      ],
      skills: [
        { category: 'Analytics', items: ['SQL (PostgreSQL, BigQuery)', 'Power BI & Looker', 'Python (Pandas)'] },
        { category: 'Business', items: ['Advanced Excel & DAX', 'KPI Modeling', 'Financial Forecasting'] },
      ],
      languages: [
        { name: 'Khmer', proficiency: 'Native' },
        { name: 'English', proficiency: 'Professional' },
      ],
      interests: 'Data storytelling, macroeconomics, chess, and photography',
    },
  },
  {
    id: 'sample-supply-chain',
    label: 'Supply Chain & Logistics Manager',
    roleTag: 'Supply Chain',
    recommendedTemplate: 'bold-banner',
    recommendedAccent: '#b45309',
    profile: {
      name: 'Ratanak Sok',
      title: 'Supply Chain & Logistics Manager',
      location: 'Bangkok / Phnom Penh',
      phone: '+855 11 555 204',
      email: 'ratanak.scm@example.com',
      summary:
        'Cross-border supply chain leader managing end-to-end manufacturing procurement, freight forwarding, customs compliance, and warehouse KPIs across Southeast Asia.',
      experience: [
        {
          id: 'sp5-e1',
          role: 'Supply Chain Manager',
          company: 'Indochina Manufacturing Corp.',
          period: '2020 – Present',
          highlights: [
            'Oversaw $28M annual direct & indirect spend across China, Vietnam, and Thailand suppliers',
            'Improved on-time-in-full (OTIF) delivery rate from 84% to 97.2% within 18 months',
            'Led SAP S/4HANA warehouse migration with zero production line downtime',
          ],
        },
      ],
      education: [
        { id: 'sp5-ed1', degree: 'MBA in Supply Chain Management', institution: 'Paññāsāstra University', period: '2017 – 2019' },
      ],
      skills: [
        { category: 'Operations', items: ['Incoterms & Customs', 'S&OP Planning', 'Lean Six Sigma'] },
        { category: 'ERP Tools', items: ['SAP S/4HANA', 'Oracle NetSuite', 'Excel Modeling'] },
      ],
      languages: [
        { name: 'Khmer', proficiency: 'Native' },
        { name: 'English', proficiency: 'Fluent' },
        { name: 'Chinese', proficiency: 'Conversational' },
      ],
      interests: 'Global trade routes, robotics in warehousing, and travel',
    },
  },
  {
    id: 'sample-ux-designer',
    label: 'UI/UX Product Designer',
    roleTag: 'Design',
    recommendedTemplate: 'creative-split',
    recommendedAccent: '#be123c',
    profile: {
      name: 'Maly Chanthou',
      title: 'Senior Product Designer (UI/UX)',
      location: 'Phnom Penh, Cambodia',
      phone: '+855 92 770 315',
      email: 'maly.design@example.studio',
      summary:
        'Product designer crafting clear, accessible web and mobile experiences grounded in user research. Skilled bridging Figma design systems directly with modern React/Tailwind engineering teams.',
      experience: [
        {
          id: 'sp6-e1',
          role: 'Lead Product Designer',
          company: 'Kroma Fintech App',
          period: '2022 – Present',
          highlights: [
            'Redesigned onboarding and QR payment flows, boosting completion rate by 28%',
            'Maintained a multi-brand Figma token system supporting English and Khmer typography',
            'Ran bi-weekly usability testing with 60+ merchants to validate new wallet tools',
          ],
        },
      ],
      education: [
        { id: 'sp6-ed1', degree: 'B.A. in Graphic & Digital Design', institution: 'Royal University of Fine Arts', period: '2016 – 2020' },
      ],
      skills: [
        { category: 'Design', items: ['Figma & Auto Layout', 'Design Systems', 'Interactive Prototyping'] },
        { category: 'Research', items: ['Usability Testing', 'Information Architecture', 'HTML / CSS Basics'] },
      ],
      languages: [
        { name: 'Khmer', proficiency: 'Native' },
        { name: 'English', proficiency: 'Fluent' },
      ],
      interests: 'Khmer typography, editorial books, sketching, and minimalist architecture',
    },
  },
  {
    id: 'sample-academic',
    label: 'University Researcher & Lecturer',
    roleTag: 'Academic',
    recommendedTemplate: 'academic',
    recommendedAccent: '#1e293b',
    profile: {
      name: 'Dr. Sophea Keo',
      title: 'Computer Science Lecturer & Systems Researcher',
      location: 'Phnom Penh, Cambodia',
      phone: '+855 12 904 112',
      email: 'sophea.keo@example.edu',
      summary:
        'Computer science researcher focused on low-resource Khmer NLP, distributed databases, and undergraduate pedagogy. Published 14 peer-reviewed papers and supervised 20+ capstone theses.',
      experience: [
        {
          id: 'sp7-e1',
          role: 'Senior Lecturer & Lab Director',
          company: 'Institute of Technology',
          period: '2020 – Present',
          highlights: [
            'Lead the Khmer Language Processing Lab with 8 graduate and undergraduate researchers',
            'Secured $180K in regional research grants for open-source speech recognition benchmarks',
            'Teach Algorithms, Operating Systems, and Database Internals to 240 students yearly',
          ],
        },
      ],
      education: [
        { id: 'sp7-ed1', degree: 'Ph.D. in Computer Science', institution: 'Tokyo Institute of Technology', period: '2015 – 2019' },
        { id: 'sp7-ed2', degree: 'B.Sc. in Software Engineering', institution: 'Royal University of Phnom Penh', period: '2010 – 2014' },
      ],
      skills: [
        { category: 'Research', items: ['Khmer NLP', 'Distributed Systems', 'Academic Publishing'] },
        { category: 'Languages', items: ['Python', 'Rust', 'C++', 'LaTeX'] },
      ],
      languages: [
        { name: 'Khmer', proficiency: 'Native' },
        { name: 'English', proficiency: 'Fluent' },
        { name: 'Japanese', proficiency: 'Intermediate' },
      ],
      interests: 'Open datasets, computing history, mentoring students, and classical music',
    },
  },
  {
    id: 'sample-it-admin',
    label: 'IT Support & Network Administrator',
    roleTag: 'IT / Infra',
    recommendedTemplate: 'minimal-swiss',
    recommendedAccent: '#4338ca',
    profile: {
      name: 'Bora Chea',
      title: 'IT Systems & Network Administrator',
      location: 'Phnom Penh, Cambodia',
      phone: '+855 89 441 208',
      email: 'bora.it@example.net',
      summary:
        'Hands-on systems administrator keeping enterprise networks, Linux/Windows servers, and 400+ endpoints secure, backed up, and highly available.',
      experience: [
        {
          id: 'sp8-e1',
          role: 'Network & Systems Administrator',
          company: 'Horizon International School',
          period: '2021 – Present',
          highlights: [
            'Maintained 99.95% campus Wi-Fi and fiber uptime across 6 buildings and 450 endpoints',
            'Implemented automated 3-2-1 backups and VLAN firewall segmentation cutting risk exposure',
            'Reduced helpdesk ticket resolution time by 45% through asset tracking and imaging scripts',
          ],
        },
        {
          id: 'sp8-e2',
          role: 'IT Support Specialist',
          company: 'Capital Tech Services',
          period: '2018 – 2021',
          highlights: [
            'Deployed Active Directory, Microsoft 365, and VoIP systems for 15+ SMB clients',
            'Managed hardware inventory, warranties, and vendor repairs',
          ],
        },
      ],
      education: [
        { id: 'sp8-ed1', degree: 'B.Sc. in Network Engineering', institution: 'SETEC Institute', period: '2014 – 2018' },
      ],
      skills: [
        { category: 'Networking', items: ['Cisco / MikroTik', 'VLANs & VPN', 'Firewalls & DNS'] },
        { category: 'Systems', items: ['Windows Server / AD', 'Linux (Ubuntu)', 'VMware & Backups'] },
      ],
      languages: [
        { name: 'Khmer', proficiency: 'Native' },
        { name: 'English', proficiency: 'Professional' },
      ],
      interests: 'Home labs, self-hosting, network security, and hardware tinkering',
    },
  },
];

export const BLANK_CV_PROFILE: UserProfile = {
  name: 'Your Full Name',
  title: 'Your Professional Title',
  location: 'City, Country',
  phone: '',
  email: '',
  summary: 'Write a concise 2–3 sentence summary highlighting your core expertise, impact, and goals.',
  avatarDataUrl: null,
  experience: [
    {
      id: 'blk-e1',
      role: 'Job Title',
      company: 'Company Name',
      period: '2024 – Present',
      highlights: ['Describe a measurable achievement or responsibility'],
    },
  ],
  education: [
    {
      id: 'blk-ed1',
      degree: 'Degree / Certification',
      institution: 'University / School',
      period: '2020 – 2024',
    },
  ],
  skills: [
    { category: 'Core Skills', items: ['Skill 1', 'Skill 2', 'Skill 3'] },
  ],
  languages: [
    { name: 'English', proficiency: 'Fluent' },
  ],
  interests: 'Add your interests here',
};
