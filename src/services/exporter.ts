import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
} from 'docx';
import { ToolboxState, UserProfile } from '../types';
import { INITIAL_PROFILE } from './storage';
import { getToolsCatalog } from '../data/toolsCatalog';

export type ExportFormat = 'xlsx' | 'pdf' | 'md' | 'docx';

export type ExportDatasetKey =
  | 'all'
  | 'profile'
  | 'events'
  | 'notes'
  | 'research'
  | 'habits'
  | 'finance'
  | 'books'
  | 'resources'
  | 'agents'
  | 'tools';

interface DatasetSection {
  key: Exclude<ExportDatasetKey, 'all'>;
  sheetName: string;
  title: string;
  headers: string[];
  rows: (string | number)[][];
  richMarkdown?: string;
  rowNote?: string;
}

const PDF_DOCX_TOOLS_CAP = 400;

function todayStamp(): string {
  return new Date().toISOString().split('T')[0];
}

function safeFileSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'export';
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function mdCell(val: string | number): string {
  return String(val ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|');
}

function formatProfileMarkdown(profile: UserProfile): string {
  const contact = [
    profile.location,
    profile.phone.trim() || '(no phone)',
    profile.email.trim() || '(no email)',
  ]
    .filter(Boolean)
    .join(' | ');

  const lines: string[] = [
    `# ${profile.name}`,
    `**${profile.title}**`,
    contact,
    '',
    '## Summary',
    profile.summary,
    '',
    '## Experience',
  ];

  profile.experience.forEach((exp) => {
    lines.push(`### ${exp.role} · ${exp.company} (${exp.period})`);
    exp.highlights.forEach((h) => {
      if (h.trim()) lines.push(`- ${h}`);
    });
    lines.push('');
  });

  lines.push('## Education');
  profile.education.forEach((edu) => {
    lines.push(`- **${edu.degree}** · ${edu.institution} (${edu.period})`);
  });
  lines.push('');

  lines.push('## Skills');
  profile.skills.forEach((g) => {
    lines.push(`- **${g.category}**: ${g.items.join(', ')}`);
  });
  lines.push('');

  lines.push('## Languages');
  profile.languages.forEach((l) => {
    lines.push(`- ${l.name} · ${l.proficiency}`);
  });
  lines.push('');

  lines.push('## Interests');
  lines.push(profile.interests);
  return lines.join('\n');
}

function buildSection(
  state: ToolboxState,
  key: Exclude<ExportDatasetKey, 'all'>,
  forHeavyDoc = false
): DatasetSection {
  const profile = state.profile || INITIAL_PROFILE;

  switch (key) {
    case 'profile': {
      const rows: (string | number)[][] = [
        ['Name', profile.name, ''],
        ['Title', profile.title, ''],
        ['Location', profile.location, ''],
        ['Phone', profile.phone || '-', ''],
        ['Email', profile.email || '-', ''],
        ['Summary', profile.summary, ''],
        ...profile.experience.map((e) => [
          `Experience (${e.period})`,
          `${e.role} @ ${e.company}`,
          e.highlights.join(' | '),
        ]),
        ...profile.education.map((ed) => [
          `Education (${ed.period})`,
          ed.degree,
          ed.institution,
        ]),
        ...profile.skills.map((s) => ['Skills', s.category, s.items.join(', ')]),
        ...profile.languages.map((l) => ['Language', l.name, l.proficiency]),
        ['Interests', profile.interests, ''],
      ];
      return {
        key: 'profile',
        sheetName: 'Profile & CV',
        title: `Profile & CV — ${profile.name}`,
        headers: ['Section', 'Item', 'Details'],
        rows,
        richMarkdown: formatProfileMarkdown(profile),
      };
    }

    case 'events':
      return {
        key: 'events',
        sheetName: 'Schedule',
        title: 'Schedule & Kanban Tasks',
        headers: ['Date', 'Start', 'End', 'Title', 'Category', 'Priority', 'Status', 'Completed'],
        rows: state.events.map((e) => [
          e.date,
          e.startTime,
          e.endTime,
          e.title,
          e.category,
          e.priority,
          e.status || (e.isCompleted ? 'done' : 'todo'),
          e.isCompleted ? 'Yes' : 'No',
        ]),
      };

    case 'notes':
      return {
        key: 'notes',
        sheetName: 'Knowledge Notes',
        title: 'Knowledge Base & Notes',
        headers: ['Title', 'Category', 'Folder', 'Tags', 'Pinned', 'Updated', 'Content Preview'],
        rows: state.notes.map((n) => [
          n.title,
          n.category,
          n.folder,
          n.tags.join(', '),
          n.pinned ? 'Yes' : 'No',
          n.updatedAt,
          n.content.replace(/\r?\n/g, ' ').slice(0, forHeavyDoc ? 220 : 1000),
        ]),
        richMarkdown: state.notes
          .map(
            (n) =>
              `### ${n.title}\n> Category: ${n.category} · Folder: ${n.folder} · Tags: ${n.tags.join(', ') || 'none'} · Updated: ${n.updatedAt}\n\n${n.content}`
          )
          .join('\n\n---\n\n'),
      };

    case 'research':
      return {
        key: 'research',
        sheetName: 'Research Hub',
        title: 'Research Projects & Sources',
        headers: ['Title', 'Status', 'Tags', 'Sources', 'Findings', 'Hypothesis', 'Updated'],
        rows: state.researchProjects.map((p) => [
          p.title,
          p.status,
          p.tags.join(', '),
          p.sources.length,
          p.findings.length,
          p.hypothesis,
          p.updatedAt,
        ]),
      };

    case 'habits':
      return {
        key: 'habits',
        sheetName: 'Habits',
        title: 'Habit Tracker',
        headers: ['Habit', 'Category', 'Frequency', 'Target/Week', 'Current Streak', 'Best Streak', 'Total Check-ins'],
        rows: state.habits.map((h) => [
          h.name,
          h.category,
          h.frequency,
          h.targetDaysPerWeek,
          h.currentStreak,
          h.bestStreak,
          h.completedDates.length,
        ]),
      };

    case 'finance':
      return {
        key: 'finance',
        sheetName: 'Finance',
        title: 'Financial Ledger',
        headers: ['Date', 'Type', 'Category', 'Amount', 'Currency', 'Account', 'Description'],
        rows: state.transactions.map((tx) => [
          tx.date,
          tx.type,
          tx.category,
          tx.amount,
          tx.currency,
          tx.account || '',
          tx.description,
        ]),
      };

    case 'books':
      return {
        key: 'books',
        sheetName: 'Books',
        title: 'Books Library',
        headers: ['Title', 'Author', 'Genre', 'Status', 'Rating', 'Progress', 'Finished'],
        rows: state.books.map((b) => [
          b.title,
          b.author,
          b.genre,
          b.status,
          b.rating,
          `${b.currentPage}/${b.totalPages}`,
          b.finishedDate || '',
        ]),
      };

    case 'resources':
      return {
        key: 'resources',
        sheetName: 'Bookmarks',
        title: 'Saved Collection & Bookmarks',
        headers: ['Title', 'URL', 'Category', 'Folder', 'Status', 'Pricing', 'Rating', 'Favorite', 'Tags', 'Added'],
        rows: state.resources.map((r) => [
          r.title,
          r.url,
          r.category,
          r.folder || 'Inbox',
          r.status || 'saved',
          r.pricing || '',
          r.rating || '',
          r.isFavorite ? 'Yes' : 'No',
          r.tags.join(', '),
          r.addedAt,
        ]),
      };

    case 'agents':
      return {
        key: 'agents',
        sheetName: 'AI Agents',
        title: 'AI Agent Run History',
        headers: ['Agent Type', 'Task', 'Status', 'Steps', 'Started', 'Finished'],
        rows: state.agentHistory.map((a) => [
          a.agentType,
          a.task,
          a.status,
          a.steps.length,
          a.startedAt,
          a.finishedAt || '',
        ]),
      };

    case 'tools': {
      const catalog = getToolsCatalog();
      const slice = forHeavyDoc ? catalog.slice(0, PDF_DOCX_TOOLS_CAP) : catalog;
      return {
        key: 'tools',
        sheetName: 'Tools Catalog',
        title: 'Universal Tools Suite Catalog',
        headers: ['ID', 'Name', 'Category', 'SubCategory', 'Description'],
        rows: slice.map((tool) => [tool.id, tool.name, tool.category, tool.subCategory, tool.description]),
        rowNote:
          forHeavyDoc && catalog.length > PDF_DOCX_TOOLS_CAP
            ? `Showing first ${PDF_DOCX_TOOLS_CAP.toLocaleString()} of ${catalog.length.toLocaleString()} tools in this printable document. Export as Excel (.xlsx) or Markdown (.md) for the complete catalog.`
            : undefined,
      };
    }
  }
}

const ALL_DATASET_KEYS: Exclude<ExportDatasetKey, 'all'>[] = [
  'profile',
  'events',
  'notes',
  'research',
  'habits',
  'finance',
  'books',
  'resources',
  'agents',
  'tools',
];

function getSections(
  state: ToolboxState,
  dataset: ExportDatasetKey,
  forHeavyDoc = false
): DatasetSection[] {
  const keys = dataset === 'all' ? ALL_DATASET_KEYS : [dataset];
  return keys.map((k) => buildSection(state, k, forHeavyDoc));
}

function buildFilename(state: ToolboxState, dataset: ExportDatasetKey, ext: ExportFormat): string {
  const owner = safeFileSlug(state.profile?.name || 'chin_chomraeun');
  const part = dataset === 'all' ? 'full_vault' : dataset;
  return `${owner}_${part}_${todayStamp()}.${ext}`;
}

export function hasKhmerText(sections: DatasetSection[]): boolean {
  const re = /[\u1780-\u17FF]/;
  for (const s of sections) {
    if (re.test(s.title)) return true;
    for (const row of s.rows.slice(0, 100)) {
      if (row.some((cell) => re.test(String(cell)))) return true;
    }
  }
  return false;
}

export function exportDataToExcel(state: ToolboxState, dataset: ExportDatasetKey = 'all'): void {
  const sections = getSections(state, dataset, false);
  const wb = XLSX.utils.book_new();

  // Add Budgets sheet automatically when exporting full vault or finance
  sections.forEach((sec) => {
    const aoa: (string | number)[][] = [sec.headers, ...sec.rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const colWidths = sec.headers.map((h, i) => {
      let max = h.length;
      for (let r = 0; r < Math.min(sec.rows.length, 200); r++) {
        const len = String(sec.rows[r]?.[i] ?? '').length;
        if (len > max) max = len;
      }
      return { wch: Math.min(54, Math.max(10, max + 2)) };
    });
    ws['!cols'] = colWidths;
    XLSX.utils.book_append_sheet(wb, ws, sec.sheetName.slice(0, 31));
  });

  if ((dataset === 'all' || dataset === 'finance') && state.budgets.length > 0) {
    const budgetWs = XLSX.utils.aoa_to_sheet([
      ['Category', 'Monthly Limit'],
      ...state.budgets.map((b) => [b.category, b.monthlyLimit]),
    ]);
    budgetWs['!cols'] = [{ wch: 32 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, budgetWs, 'Budgets');
  }

  XLSX.writeFile(wb, buildFilename(state, dataset, 'xlsx'));
}

export function exportDataToPDF(
  state: ToolboxState,
  dataset: ExportDatasetKey = 'all'
): { khmerNotice: boolean } {
  const sections = getSections(state, dataset, true);
  const khmerNotice = hasKhmerText(sections);
  const doc = new jsPDF({ orientation: dataset === 'profile' ? 'portrait' : 'landscape', unit: 'pt', format: 'a4' });
  const ownerName = state.profile?.name || 'Chin Chomraeun';
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 62, 'F');
  doc.setTextColor(248, 250, 252);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`${ownerName} · Tech Vault`, 36, 30);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  const subtitle =
    dataset === 'all'
      ? `Complete Vault Export (${sections.length} Datasets) · ${todayStamp()}`
      : `${sections[0].title} · ${todayStamp()}`;
  doc.text(subtitle, 36, 46);

  let cursorY = 82;

  sections.forEach((sec, idx) => {
    if (idx > 0) {
      doc.addPage();
      cursorY = 44;
    }

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(sec.title, 36, cursorY);
    cursorY += 8;

    if (sec.rowNote) {
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      doc.text(sec.rowNote, 36, cursorY + 8);
      cursorY += 16;
    }

    if (sec.rows.length === 0) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('No records in this dataset yet.', 36, cursorY + 14);
      cursorY += 28;
      return;
    }

    autoTable(doc, {
      startY: cursorY + 6,
      head: [sec.headers],
      body: sec.rows.map((r) => r.map((c) => String(c ?? ''))),
      theme: 'striped',
      margin: { left: 36, right: 36, bottom: 40 },
      headStyles: {
        fillColor: [16, 185, 129],
        textColor: [5, 46, 22],
        fontStyle: 'bold',
        fontSize: 8,
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 4,
        overflow: 'linebreak',
      },
      alternateRowStyles: {
        fillColor: [241, 245, 249],
      },
    });

    const lastY = (doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY;
    cursorY = (lastY ?? cursorY) + 20;
  });

  // Page numbers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - 36,
      doc.internal.pageSize.getHeight() - 18,
      { align: 'right' }
    );
  }

  doc.save(buildFilename(state, dataset, 'pdf'));
  return { khmerNotice };
}

export function exportDataToMarkdown(state: ToolboxState, dataset: ExportDatasetKey = 'all'): void {
  const sections = getSections(state, dataset, false);
  const ownerName = state.profile?.name || 'Chin Chomraeun';
  const parts: string[] = [
    `# ${ownerName} · Tech Vault`,
    `_Exported on ${todayStamp()}_`,
    '',
  ];

  sections.forEach((sec) => {
    parts.push(`## ${sec.title}`);
    parts.push('');
    if (sec.richMarkdown) {
      parts.push(sec.richMarkdown);
      parts.push('');
    } else if (sec.rows.length === 0) {
      parts.push('_No records yet._');
      parts.push('');
    } else {
      parts.push(`| ${sec.headers.map(mdCell).join(' | ')} |`);
      parts.push(`| ${sec.headers.map(() => '---').join(' | ')} |`);
      sec.rows.forEach((row) => {
        parts.push(`| ${row.map(mdCell).join(' | ')} |`);
      });
      parts.push('');
    }
  });

  const blob = new Blob([parts.join('\n')], { type: 'text/markdown;charset=utf-8' });
  triggerDownload(blob, buildFilename(state, dataset, 'md'));
}

export async function exportDataToWord(
  state: ToolboxState,
  dataset: ExportDatasetKey = 'all'
): Promise<void> {
  const sections = getSections(state, dataset, true);
  const ownerName = state.profile?.name || 'Chin Chomraeun';

  const borderSpec = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: 'CBD5E1',
  };

  const children: (Paragraph | Table)[] = [
    new Paragraph({
      text: `${ownerName} · Tech Vault`,
      heading: HeadingLevel.TITLE,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text:
            dataset === 'all'
              ? `Complete Vault Export (${sections.length} Datasets) · ${todayStamp()}`
              : `${sections[0].title} · ${todayStamp()}`,
          italics: true,
          color: '64748B',
          size: 20,
        }),
      ],
      spacing: { after: 280 },
    }),
  ];

  sections.forEach((sec) => {
    children.push(
      new Paragraph({
        text: sec.title,
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 240, after: 120 },
      })
    );

    if (sec.rowNote) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: sec.rowNote, italics: true, color: '64748B', size: 18 })],
          spacing: { after: 100 },
        })
      );
    }

    if (sec.rows.length === 0) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: 'No records in this dataset yet.', italics: true, color: '64748B' })],
          spacing: { after: 160 },
        })
      );
      return;
    }

    const headerRow = new TableRow({
      tableHeader: true,
      children: sec.headers.map(
        (h) =>
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: '10B981' },
            borders: { top: borderSpec, bottom: borderSpec, left: borderSpec, right: borderSpec },
            children: [
              new Paragraph({
                children: [new TextRun({ text: h, bold: true, color: '052E16', size: 18 })],
              }),
            ],
          })
      ),
    });

    const dataRows = sec.rows.map(
      (row, rIdx) =>
        new TableRow({
          children: row.map(
            (cell) =>
              new TableCell({
                shading:
                  rIdx % 2 === 1
                    ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F1F5F9' }
                    : undefined,
                borders: { top: borderSpec, bottom: borderSpec, left: borderSpec, right: borderSpec },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: String(cell ?? ''), size: 17 })],
                  }),
                ],
              })
          ),
        })
    );

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, ...dataRows],
      })
    );
  });

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Kantumruy Pro', size: 20 },
        },
      },
    },
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, buildFilename(state, dataset, 'docx'));
}

export async function runExport(
  state: ToolboxState,
  dataset: ExportDatasetKey,
  format: ExportFormat
): Promise<{ khmerNotice?: boolean }> {
  if (format === 'xlsx') {
    exportDataToExcel(state, dataset);
    return {};
  }
  if (format === 'pdf') {
    return exportDataToPDF(state, dataset);
  }
  if (format === 'md') {
    exportDataToMarkdown(state, dataset);
    return {};
  }
  await exportDataToWord(state, dataset);
  return {};
}
