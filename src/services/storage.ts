import {
  ToolboxState,
  ScheduleEvent,
  Note,
  ResearchProject,
  Habit,
  Transaction,
  BudgetLimit,
  Book,
  ResourceBookmark,
  AgentRun,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'nexus_toolbox_data_v1';

export const INITIAL_PROFILE: UserProfile = {
  name: 'Chin Chomraeun',
  title: 'Procurement & Fixed Asset Management Specialist',
  location: 'Phnom Penh, Cambodia',
  phone: '',
  email: '',
  summary:
    'Procurement and asset management specialist with 6+ years of experience managing fixed asset portfolios and supply chains for large-scale industrial operations. Skilled in SAP, ERP, EEP and BPM, international vendor negotiation and lifecycle management of specialised machinery.',
  experience: [
    {
      id: 'exp-1',
      role: 'Asset Management & Control',
      company: 'Can Sports Shoes Co., Ltd. (FCM)',
      period: '2018 – Present',
      highlights: [
        'Managed a register of 20,000+ fixed assets',
        'Handled asset transactions, scrapping and disposal with audit-ready records',
        'Used SAP, ERP, EEP and BPM to automate asset tracking',
      ],
    },
    {
      id: 'exp-2',
      role: 'General Purchasing & Procurement',
      company: 'Can Sports Shoes Co., Ltd. (FCM)',
      period: '2018 – Present',
      highlights: [
        'Overseas procurement of machinery, QC lab materials and technical equipment',
        'Vendor negotiation with global maintenance suppliers',
        'Local purchasing of IT hardware, software and components',
        'Import / export and customs coordination',
      ],
    },
    {
      id: 'exp-3',
      role: 'IT Assistant',
      company: 'ICS International School',
      period: '2015 – 2017',
      highlights: [
        'Maintained computer lab hardware',
        'Managed network configuration',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Associate Degree in Computer Science',
      institution: 'Asia Euro University (AEU)',
      period: '2014 – 2017',
    },
  ],
  skills: [
    {
      category: 'Systems',
      items: ['SAP, ERP, BPM, EEP', 'Microsoft Office (Advanced Excel)'],
    },
    {
      category: 'Procurement',
      items: [
        'Strategic sourcing',
        'Vendor negotiation',
        'International logistics',
        'Import / export management',
      ],
    },
  ],
  languages: [
    { name: 'Khmer', proficiency: 'Native' },
    { name: 'English', proficiency: 'Professional working proficiency' },
  ],
  interests: 'Reading, music, learning online, research, making friends and walking',
};

export const INITIAL_EVENTS: ScheduleEvent[] = [
  {
    id: 'evt-1',
    title: 'Deep Work: System Architecture & Engine',
    description: 'Design decoupled modules, state persistence & agent pipelines',
    date: '2026-10-11',
    startTime: '09:00',
    endTime: '11:30',
    category: 'work',
    priority: 'high',
    isCompleted: false,
    status: 'in_progress',
  },
  {
    id: 'evt-2',
    title: 'Research Review: LLM Reasoning Trajectories',
    description: 'Synthesize findings on chain-of-thought and verification loops',
    date: '2026-10-11',
    startTime: '13:00',
    endTime: '14:30',
    category: 'learning',
    priority: 'medium',
    isCompleted: false,
    status: 'todo',
  },
  {
    id: 'evt-3',
    title: 'Fitness: Zone 2 Cardio & Mobility',
    description: '45 mins cycling + 15 mins mobility stretches',
    date: '2026-10-11',
    startTime: '17:30',
    endTime: '18:30',
    category: 'health',
    priority: 'medium',
    isCompleted: true,
    status: 'done',
  },
  {
    id: 'evt-4',
    title: 'Weekly Wealth & Budget Audit',
    description: 'Review expenses, reconcile receipts, update portfolio stats',
    date: '2026-10-12',
    startTime: '10:00',
    endTime: '11:00',
    category: 'personal',
    priority: 'low',
    isCompleted: false,
    status: 'todo',
  },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Mental Models for High-Leverage Engineering',
    category: 'Engineering',
    folder: 'Engineering',
    tags: ['architecture', 'productivity', 'systems'],
    pinned: true,
    createdAt: '2026-10-01',
    updatedAt: '2026-10-09',
    content: `# Mental Models for High-Leverage Engineering

High performance stems not from raw keystrokes, but from **reducing entropy** across workflows.

### 1. Inversion Principle
Instead of asking *"How do I make this app perfect?"*, ask:
- What would make this app unusable or slow?
- How could state get out of sync?
- What happens when network calls drop?
Fix those failure points upfront.

### 2. The Rule of Local Reasoning
A system is comprehensible if a developer can inspect a single file or component and understand its invariants without keeping the whole universe in working memory.

\`\`\`typescript
// Pure transformations over mutation
const computeSavingsRate = (income: number, expenses: number): number => {
  if (income <= 0) return 0;
  return Math.max(0, Math.round(((income - expenses) / income) * 100));
};
\`\`\`

### 3. Action Loops
Always build telemetry and feedback into daily habits. What gets recorded gets managed.`,
  },
  {
    id: 'note-2',
    title: 'Personal Knowledge Management (PKM) Manifesto',
    category: 'Productivity',
    folder: 'Knowledge Systems',
    tags: ['pkm', 'zettelkasten', 'notes'],
    pinned: false,
    createdAt: '2026-09-25',
    updatedAt: '2026-10-08',
    content: `# PKM Manifesto

Notes are not a graveyard of ideas; they are **conversations with your future self**.

1. **Atomic Notes**: One core concept per note.
2. **Searchability**: Rely on clean semantic tags rather than deep 10-level folder nesting.
3. **Synthesis**: A book or paper is only useful once distilled into 3-5 action items.`,
  },
  {
    id: 'note-3',
    title: 'REST API & Microservices Clean Architecture',
    category: 'Engineering',
    folder: 'Engineering',
    tags: ['backend', 'api', 'patterns'],
    pinned: false,
    createdAt: '2026-09-18',
    updatedAt: '2026-10-05',
    content: `# Clean Architecture Guidelines

- **Domain Entities**: Core business objects free of framework dependencies.
- **Use Cases**: Orchestrate flow of data to and from entities.
- **Interface Adapters**: Convert data from format convenient for use cases to external format (JSON, SQL).`,
  },
];

export const INITIAL_RESEARCH: ResearchProject[] = [
  {
    id: 'res-1',
    title: 'Multi-Agent Autonomous Problem Solving Systems',
    hypothesis: 'Decomposing complex queries into distinct specialized roles (planner, researcher, critic) reduces hallucination by >40% compared to monolithic single-prompt chains.',
    status: 'in-progress',
    tags: ['ai-agents', 'cognitive-architectures', 'evals'],
    updatedAt: '2026-10-10',
    sources: [
      {
        id: 'src-1',
        title: 'Reflexion: Language Agents with Verbal Reinforcement Learning',
        author: 'Shinn et al.',
        year: '2023',
        citationType: 'paper',
        url: 'https://arxiv.org/abs/2303.11366',
        keyNotes: 'Demonstrates self-reflective feedback loops that maintain episodic memory across task trials.',
      },
      {
        id: 'src-2',
        title: 'Constitutional AI & Alignment Verifiers',
        author: 'Anthropic Research',
        year: '2024',
        citationType: 'paper',
        keyNotes: 'Automated critique passes against a set of explicit rules outperform human-in-the-loop manual tuning for latency.',
      },
    ],
    findings: [
      'Self-correction requires explicit test or rubric evaluation; blind re-prompting tends to cycle.',
      'Small targeted sub-prompts yield higher structured JSON fidelity than massive monolithic prompts.',
      'Providing verifiable scratchpad execution states dramatically reduces compounding logic errors.',
    ],
    summaryReport: 'Initial tests demonstrate that breaking problems into Plan -> Execute -> Critique loops provides stable convergence. The critical failure mode is unbounded loop iteration, which must be constrained with max step limits.',
  },
  {
    id: 'res-2',
    title: 'Sleep Architecture & Cognitive Output Optimization',
    hypothesis: 'Consistent sleep onset timing with <30 min variance predicts peak focus duration better than total sleep hours alone.',
    status: 'synthesizing',
    tags: ['neuroscience', 'biohacking', 'performance'],
    updatedAt: '2026-10-07',
    sources: [
      {
        id: 'src-3',
        title: 'Why We Sleep: Unlocking the Power of Sleep and Dreams',
        author: 'Matthew Walker, PhD',
        year: '2017',
        citationType: 'book',
        keyNotes: 'REM sleep consolidates associative learning and emotional resilience; Slow Wave Sleep clears adenosine.',
      },
    ],
    findings: [
      'Consistent circadian rhythm timing anchors cortisol peak 45 mins post awakening.',
      'Limiting caffeine 9 hours before bed prevents adenosine receptor blockage during delta wave cycles.',
    ],
  },
];

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'hab-1',
    name: 'Morning Deep Work (90m Uninterrupted)',
    category: 'code',
    frequency: 'weekdays',
    targetDaysPerWeek: 5,
    completedDates: ['2026-10-06', '2026-10-07', '2026-10-08', '2026-10-09', '2026-10-10'],
    currentStreak: 12,
    bestStreak: 28,
    createdAt: '2026-09-01',
  },
  {
    id: 'hab-2',
    name: 'Daily 30m Reading & Annotation',
    category: 'mind',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    completedDates: ['2026-10-07', '2026-10-08', '2026-10-09', '2026-10-10'],
    currentStreak: 9,
    bestStreak: 21,
    createdAt: '2026-09-01',
  },
  {
    id: 'hab-3',
    name: 'Zone 2 Cardio / Strength Workout',
    category: 'health',
    frequency: 'weekdays',
    targetDaysPerWeek: 4,
    completedDates: ['2026-10-06', '2026-10-08', '2026-10-09'],
    currentStreak: 4,
    bestStreak: 14,
    createdAt: '2026-09-01',
  },
  {
    id: 'hab-4',
    name: 'Daily Financial Log & Expense Review',
    category: 'finance',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    completedDates: ['2026-10-08', '2026-10-09', '2026-10-10'],
    currentStreak: 6,
    bestStreak: 30,
    createdAt: '2026-09-01',
  },
  {
    id: 'hab-5',
    name: 'Zero Screens 45m Before Bed',
    category: 'lifestyle',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    completedDates: ['2026-10-09', '2026-10-10'],
    currentStreak: 2,
    bestStreak: 11,
    createdAt: '2026-09-01',
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    type: 'income',
    category: 'Consulting & Engineering',
    amount: 5400,
    currency: 'USD',
    date: '2026-10-01',
    description: 'Q4 Core Platform Architecture Retainer',
    account: 'Checking',
  },
  {
    id: 'tx-2',
    type: 'income',
    category: 'Royalties & Digital Products',
    amount: 1250,
    currency: 'USD',
    date: '2026-10-05',
    description: 'Developer Toolkit Subscriptions',
    account: 'Stripe',
  },
  {
    id: 'tx-3',
    type: 'expense',
    category: 'Housing & Utilities',
    amount: 1850,
    currency: 'USD',
    date: '2026-10-01',
    description: 'Monthly Studio Space Lease & High-speed Fiber',
    account: 'Checking',
  },
  {
    id: 'tx-4',
    type: 'expense',
    category: 'Cloud & Tech Infrastructure',
    amount: 180,
    currency: 'USD',
    date: '2026-10-03',
    description: 'GPU Compute & Cloud Run Hosting',
    account: 'Credit Card',
  },
  {
    id: 'tx-5',
    type: 'expense',
    category: 'Health & Nutrition',
    amount: 320,
    currency: 'USD',
    date: '2026-10-06',
    description: 'Whole foods, athletic supplements, hydration',
    account: 'Credit Card',
  },
  {
    id: 'tx-6',
    type: 'expense',
    category: 'Learning & Books',
    amount: 75,
    currency: 'USD',
    date: '2026-10-08',
    description: 'Scientific journal access & hardcover books',
    account: 'Credit Card',
  },
  {
    id: 'tx-7',
    type: 'expense',
    category: 'Transport & Travel',
    amount: 95,
    currency: 'USD',
    date: '2026-10-09',
    description: 'Train transit & electric scooter passes',
    account: 'Credit Card',
  },
];

export const INITIAL_BUDGETS: BudgetLimit[] = [
  { category: 'Housing & Utilities', monthlyLimit: 2000 },
  { category: 'Cloud & Tech Infrastructure', monthlyLimit: 300 },
  { category: 'Health & Nutrition', monthlyLimit: 600 },
  { category: 'Learning & Books', monthlyLimit: 150 },
  { category: 'Transport & Travel', monthlyLimit: 200 },
];

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'bk-1',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    status: 'reading',
    rating: 5,
    currentPage: 380,
    totalPages: 560,
    genre: 'Computer Science',
    coverColor: '#0ea5e9',
    keyTakeaways: [
      'Reliability, scalability, and maintainability are the primary pillars of modern data systems.',
      'Single-leader vs multi-leader replication trade-offs directly govern latency vs split-brain risks.',
      'SSTables and LSM-Trees deliver superior write throughput compared to B-Trees for streaming append workloads.',
    ],
    quotes: [
      '"A system is fault-tolerant if it can anticipate faults and handle them gracefully."',
    ],
  },
  {
    id: 'bk-2',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    status: 'completed',
    rating: 5,
    currentPage: 499,
    totalPages: 499,
    genre: 'Psychology',
    coverColor: '#f59e0b',
    finishedDate: '2026-09-15',
    keyTakeaways: [
      'System 1 operates automatically and quickly, with little or no effort and no sense of voluntary control.',
      'System 2 allocates attention to effortful mental operations, including complex computations.',
      'WYSIATI (What You See Is All There Is) bias leads to extreme overconfidence in small sample sizes.',
    ],
    quotes: [
      '"Nothing in life is as important as you think it is, while you are thinking about it."',
    ],
  },
  {
    id: 'bk-3',
    title: 'Structure and Interpretation of Computer Programs',
    author: 'Harold Abelson & Gerald Jay Sussman',
    status: 'want-to-read',
    rating: 5,
    currentPage: 0,
    totalPages: 657,
    genre: 'Computer Science',
    coverColor: '#8b5cf6',
    keyTakeaways: [],
    quotes: [],
  },
  {
    id: 'bk-4',
    title: 'Deep Work: Rules for Focused Success',
    author: 'Cal Newport',
    status: 'completed',
    rating: 5,
    currentPage: 296,
    totalPages: 296,
    genre: 'Productivity',
    coverColor: '#10b981',
    finishedDate: '2026-08-20',
    keyTakeaways: [
      'The ability to perform deep work is becoming increasingly rare at the exact same time it is becoming increasingly valuable.',
      'Attention residue lingers when switching rapidly between tasks; batch shallow work ruthlessly.',
    ],
    quotes: [
      '"If you don\'t produce, you won\'t thrive—no matter how skilled or talented you are."',
    ],
  },
];

export const INITIAL_RESOURCES: ResourceBookmark[] = [
  {
    id: 'res-b1',
    title: 'Google AI Studio Docs & Model Reference',
    url: 'https://ai.google.dev/gemini-api/docs',
    category: 'ai',
    tags: ['gemini', 'api', 'documentation'],
    notes: 'Official reference for @google/genai SDK, multimodal endpoints, and prompt guides.',
    isFavorite: true,
    addedAt: '2026-10-02',
  },
  {
    id: 'res-b2',
    title: 'Tailwind CSS Modern Documentation',
    url: 'https://tailwindcss.com/docs',
    category: 'dev',
    tags: ['styling', 'css', 'frontend'],
    notes: 'Reference for atomic styling, utility engine, and responsive layouts.',
    isFavorite: true,
    addedAt: '2026-10-03',
  },
  {
    id: 'res-b3',
    title: 'Lucide Icons Directory',
    url: 'https://lucide.dev/icons',
    category: 'design',
    tags: ['icons', 'ui', 'vector'],
    notes: 'Clean, consistent vector icon set for clean minimal interfaces.',
    isFavorite: false,
    addedAt: '2026-10-04',
  },
  {
    id: 'res-b4',
    title: 'Distill.pub - Machine Learning Research Journal',
    url: 'https://distill.pub',
    category: 'articles',
    tags: ['ml', 'visualization', 'research'],
    notes: 'Interactive, clear explanations of neural network internal dynamics.',
    isFavorite: true,
    addedAt: '2026-10-05',
  },
  {
    id: 'res-b5',
    title: 'Bundlephobia - Package Cost Inspector',
    url: 'https://bundlephobia.com',
    category: 'tools',
    tags: ['npm', 'performance', 'bundle-size'],
    notes: 'Inspect minified + gzipped weight before adding dependencies to projects.',
    isFavorite: false,
    addedAt: '2026-10-06',
  },
];

export const INITIAL_STATE: ToolboxState = {
  version: '1.0.0',
  exportedAt: new Date().toISOString(),
  profile: INITIAL_PROFILE,
  events: INITIAL_EVENTS,
  notes: INITIAL_NOTES,
  researchProjects: INITIAL_RESEARCH,
  habits: INITIAL_HABITS,
  transactions: INITIAL_TRANSACTIONS,
  budgets: INITIAL_BUDGETS,
  books: INITIAL_BOOKS,
  resources: INITIAL_RESOURCES,
  agentHistory: [],
  focusSessions: [],
};

// Storage manager
export const storageService = {
  load(): ToolboxState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_STATE;
      const parsed = JSON.parse(raw);
      // Merge with defaults to guarantee all arrays exist
      return {
        ...INITIAL_STATE,
        ...parsed,
        profile: parsed.profile
          ? {
              ...INITIAL_PROFILE,
              ...parsed.profile,
              experience: Array.isArray(parsed.profile.experience)
                ? parsed.profile.experience
                : INITIAL_PROFILE.experience,
              education: Array.isArray(parsed.profile.education)
                ? parsed.profile.education
                : INITIAL_PROFILE.education,
              skills: Array.isArray(parsed.profile.skills)
                ? parsed.profile.skills
                : INITIAL_PROFILE.skills,
              languages: Array.isArray(parsed.profile.languages)
                ? parsed.profile.languages
                : INITIAL_PROFILE.languages,
            }
          : INITIAL_PROFILE,
        events: parsed.events || INITIAL_EVENTS,
        notes: Array.isArray(parsed.notes)
          ? parsed.notes.map((n: Note) => ({
              ...n,
              folder: n.folder || 'Inbox',
              tags: Array.isArray(n.tags) ? n.tags : [],
            }))
          : INITIAL_NOTES,
        researchProjects: parsed.researchProjects || INITIAL_RESEARCH,
        habits: parsed.habits || INITIAL_HABITS,
        transactions: parsed.transactions || INITIAL_TRANSACTIONS,
        budgets: parsed.budgets || INITIAL_BUDGETS,
        books: parsed.books || INITIAL_BOOKS,
        resources: parsed.resources || INITIAL_RESOURCES,
        agentHistory: parsed.agentHistory || [],
        focusSessions: parsed.focusSessions || [],
      };
    } catch (e) {
      console.error('Error loading storage, resetting to default', e);
      return INITIAL_STATE;
    }
  },

  save(state: ToolboxState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
  },

  reset(): ToolboxState {
    localStorage.removeItem(STORAGE_KEY);
    return INITIAL_STATE;
  },

  // Export functions
  downloadJSON(data: any, filename: string): void {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  downloadCSV(headers: string[], rows: (string | number)[][], filename: string): void {
    const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const csvContent = [
      headers.map(escape).join(','),
      ...rows.map((row) => row.map(escape).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  downloadText(text: string, filename: string, mimeType = 'text/plain'): void {
    const blob = new Blob([text], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  downloadICS(events: ScheduleEvent[], filename = 'nexus_schedule.ics'): void {
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Nexus Personal Toolbox//EN',
      'CALSCALE:GREGORIAN',
      ...events.map((evt) => {
        const dateClean = evt.date.replace(/-/g, '');
        const startClean = evt.startTime.replace(/:/g, '') + '00';
        const endClean = evt.endTime.replace(/:/g, '') + '00';
        return [
          'BEGIN:VEVENT',
          `UID:${evt.id}@nexustoolbox.local`,
          `DTSTAMP:${dateClean}T000000Z`,
          `DTSTART:${dateClean}T${startClean}`,
          `DTEND:${dateClean}T${endClean}`,
          `SUMMARY:${evt.title}`,
          `DESCRIPTION:${evt.description || ''}`,
          `CATEGORIES:${evt.category.toUpperCase()}`,
          'END:VEVENT',
        ].join('\r\n');
      }),
      'END:VCALENDAR',
    ].join('\r\n');

    this.downloadText(icsLines, filename, 'text/calendar');
  },
};
