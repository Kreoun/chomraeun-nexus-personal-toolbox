import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { UserProfile } from '../../../types';
import { CV_FONTS, CVFontId, CVTemplateId } from '../../../data/cvSamples';

export interface CVSectionVisibility {
  photo: boolean;
  summary: boolean;
  experience: boolean;
  education: boolean;
  skills: boolean;
  languages: boolean;
  interests: boolean;
}

interface CVPreviewProps {
  profile: UserProfile;
  template: CVTemplateId;
  accent: string;
  fontId: CVFontId;
  sections: CVSectionVisibility;
}

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

function Avatar({
  profile,
  accent,
  size = 'w-20 h-20',
  rounded = 'rounded-xl',
  ring = '',
}: {
  profile: UserProfile;
  accent: string;
  size?: string;
  rounded?: string;
  ring?: string;
}) {
  if (profile.avatarDataUrl) {
    return (
      <img
        src={profile.avatarDataUrl}
        alt={profile.name}
        className={`${size} ${rounded} ${ring} object-cover shrink-0 bg-slate-100`}
      />
    );
  }
  return (
    <div
      className={`${size} ${rounded} ${ring} flex items-center justify-center font-bold text-white text-xl shrink-0`}
      style={{ backgroundColor: accent }}
    >
      {getInitials(profile.name)}
    </div>
  );
}

function ContactItems({
  profile,
  light = false,
  inline = true,
}: {
  profile: UserProfile;
  light?: boolean;
  inline?: boolean;
}) {
  const textCls = light ? 'text-white/90' : 'text-slate-600';
  const iconCls = light ? 'text-white/75' : 'text-slate-400';
  const items = [
    { icon: MapPin, text: profile.location },
    { icon: Phone, text: profile.phone },
    { icon: Mail, text: profile.email },
  ].filter((i) => i.text && i.text.trim().length > 0);

  return (
    <div className={inline ? 'flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]' : 'space-y-1.5 text-[11px]'}>
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div key={idx} className={`flex items-center gap-1.5 ${textCls}`}>
            <Icon className={`w-3 h-3 shrink-0 ${iconCls}`} />
            <span className="break-all">{item.text}</span>
          </div>
        );
      })}
    </div>
  );
}

function SectionHeading({
  title,
  accent,
  styleType = 'rule',
}: {
  title: string;
  accent: string;
  styleType?: 'rule' | 'tag' | 'bar' | 'center';
}) {
  if (styleType === 'tag') {
    return (
      <h3
        className="text-[11px] font-bold uppercase tracking-widest mb-2.5 font-mono"
        style={{ color: accent }}
      >
        // {title}
      </h3>
    );
  }
  if (styleType === 'bar') {
    return (
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-2.5 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: accent }} />
        {title}
      </h3>
    );
  }
  if (styleType === 'center') {
    return (
      <h3
        className="text-xs font-bold uppercase tracking-[0.2em] text-center pb-1 mb-3 border-b"
        style={{ color: accent, borderColor: `${accent}44` }}
      >
        {title}
      </h3>
    );
  }
  return (
    <h3
      className="text-[11px] font-bold uppercase tracking-wider pb-1 mb-2.5 border-b-2"
      style={{ color: accent, borderColor: `${accent}40` }}
    >
      {title}
    </h3>
  );
}

function ExperienceList({
  profile,
  accent,
  dateLeft = false,
}: {
  profile: UserProfile;
  accent: string;
  dateLeft?: boolean;
}) {
  return (
    <div className="space-y-3.5">
      {profile.experience.map((exp) => (
        <div key={exp.id} className={dateLeft ? 'grid grid-cols-[112px_1fr] gap-4' : ''}>
          {dateLeft && (
            <div className="text-[10.5px] font-mono text-slate-500 pt-0.5">{exp.period}</div>
          )}
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-[12.5px] font-bold text-slate-900 leading-snug">
                {exp.role}
                {exp.company && (
                  <span className="font-medium text-slate-600"> · {exp.company}</span>
                )}
              </div>
              {!dateLeft && (
                <span className="text-[10.5px] font-mono shrink-0" style={{ color: accent }}>
                  {exp.period}
                </span>
              )}
            </div>
            {exp.highlights.filter(Boolean).length > 0 && (
              <ul className="mt-1.5 space-y-1 text-[11px] text-slate-700 leading-relaxed list-disc pl-4">
                {exp.highlights.filter(Boolean).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function EducationList({ profile, dateLeft = false }: { profile: UserProfile; dateLeft?: boolean }) {
  return (
    <div className="space-y-2.5">
      {profile.education.map((edu) => (
        <div key={edu.id} className={dateLeft ? 'grid grid-cols-[112px_1fr] gap-4' : 'flex items-baseline justify-between gap-2'}>
          {dateLeft && <div className="text-[10.5px] font-mono text-slate-500 pt-0.5">{edu.period}</div>}
          <div>
            <div className="text-[12px] font-semibold text-slate-900">{edu.degree}</div>
            <div className="text-[11px] text-slate-600">{edu.institution}</div>
          </div>
          {!dateLeft && <span className="text-[10.5px] font-mono text-slate-500 shrink-0">{edu.period}</span>}
        </div>
      ))}
    </div>
  );
}

function SkillsBlock({ profile, accent, light = false }: { profile: UserProfile; accent: string; light?: boolean }) {
  return (
    <div className="space-y-2.5">
      {profile.skills.map((g) => (
        <div key={g.category}>
          <div
            className="text-[10.5px] font-bold uppercase tracking-wide mb-1"
            style={{ color: light ? '#ffffff' : accent }}
          >
            {g.category}
          </div>
          <div className={`text-[11px] leading-relaxed ${light ? 'text-white/85' : 'text-slate-700'}`}>
            {g.items.join(' · ')}
          </div>
        </div>
      ))}
    </div>
  );
}

function LanguagesBlock({ profile, light = false }: { profile: UserProfile; light?: boolean }) {
  return (
    <div className="space-y-1 text-[11px]">
      {profile.languages.map((l) => (
        <div key={l.name} className="flex items-center justify-between gap-2">
          <span className={`font-semibold ${light ? 'text-white' : 'text-slate-800'}`}>{l.name}</span>
          <span className={light ? 'text-white/75' : 'text-slate-500'}>{l.proficiency}</span>
        </div>
      ))}
    </div>
  );
}

export const CVPreview: React.FC<CVPreviewProps> = ({
  profile,
  template,
  accent,
  fontId,
  sections,
}) => {
  const fontCss = CV_FONTS.find((f) => f.id === fontId)?.css || CV_FONTS[0].css;
  const paperStyle: React.CSSProperties = {
    fontFamily: fontCss,
    width: '100%',
    maxWidth: '794px',
    minHeight: '1122px',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    WebkitPrintColorAdjust: 'exact',
    printColorAdjust: 'exact',
  };

  // 1. MODERN TWO-COLUMN (Dark Accent Left Sidebar)
  if (template === 'modern-sidebar') {
    return (
      <div className="cv-paper shadow-2xl mx-auto grid grid-cols-[245px_1fr] overflow-hidden rounded-sm" style={paperStyle}>
        <aside className="text-white p-7 space-y-6" style={{ backgroundColor: accent }}>
          <div className="space-y-3">
            {sections.photo && (
              <Avatar profile={profile} accent="rgba(255,255,255,0.2)" size="w-24 h-24" rounded="rounded-2xl" ring="ring-2 ring-white/40" />
            )}
            <div>
              <h1 className="text-xl font-bold leading-tight text-white">{profile.name}</h1>
              <p className="text-xs text-white/85 mt-1 leading-snug">{profile.title}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/25 space-y-2">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/70">Contact</h3>
            <ContactItems profile={profile} light inline={false} />
          </div>

          {sections.skills && profile.skills.length > 0 && (
            <div className="pt-4 border-t border-white/25 space-y-2">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/70">Skills</h3>
              <SkillsBlock profile={profile} accent={accent} light />
            </div>
          )}

          {sections.languages && profile.languages.length > 0 && (
            <div className="pt-4 border-t border-white/25 space-y-2">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/70">Languages</h3>
              <LanguagesBlock profile={profile} light />
            </div>
          )}

          {sections.interests && profile.interests && (
            <div className="pt-4 border-t border-white/25 space-y-1.5">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/70">Interests</h3>
              <p className="text-[11px] text-white/85 leading-relaxed">{profile.interests}</p>
            </div>
          )}
        </aside>

        <div className="p-8 space-y-6">
          {sections.summary && profile.summary && (
            <section>
              <SectionHeading title="Profile Summary" accent={accent} />
              <p className="text-[11.5px] text-slate-700 leading-relaxed">{profile.summary}</p>
            </section>
          )}
          {sections.experience && profile.experience.length > 0 && (
            <section>
              <SectionHeading title="Experience" accent={accent} />
              <ExperienceList profile={profile} accent={accent} />
            </section>
          )}
          {sections.education && profile.education.length > 0 && (
            <section>
              <SectionHeading title="Education" accent={accent} />
              <EducationList profile={profile} />
            </section>
          )}
        </div>
      </div>
    );
  }

  // 2. RIGHT RAIL
  if (template === 'sidebar-right') {
    return (
      <div className="cv-paper shadow-2xl mx-auto p-9 rounded-sm space-y-6" style={paperStyle}>
        <header className="flex items-center justify-between gap-6 pb-5 border-b-2" style={{ borderColor: accent }}>
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{profile.name}</h1>
            <p className="text-sm font-semibold" style={{ color: accent }}>{profile.title}</p>
            <ContactItems profile={profile} />
          </div>
          {sections.photo && <Avatar profile={profile} accent={accent} size="w-20 h-20" rounded="rounded-xl" />}
        </header>

        <div className="grid grid-cols-[1fr_210px] gap-7">
          <div className="space-y-6 min-w-0">
            {sections.summary && profile.summary && (
              <section>
                <SectionHeading title="Summary" accent={accent} styleType="bar" />
                <p className="text-[11.5px] text-slate-700 leading-relaxed">{profile.summary}</p>
              </section>
            )}
            {sections.experience && profile.experience.length > 0 && (
              <section>
                <SectionHeading title="Work Experience" accent={accent} styleType="bar" />
                <ExperienceList profile={profile} accent={accent} />
              </section>
            )}
          </div>

          <aside className="p-4 rounded-lg space-y-5 h-fit" style={{ backgroundColor: `${accent}10` }}>
            {sections.education && profile.education.length > 0 && (
              <section>
                <SectionHeading title="Education" accent={accent} />
                <div className="space-y-2.5 text-[11px]">
                  {profile.education.map((e) => (
                    <div key={e.id}>
                      <div className="font-bold text-slate-900">{e.degree}</div>
                      <div className="text-slate-600">{e.institution}</div>
                      <div className="font-mono text-[10px] text-slate-500">{e.period}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {sections.skills && profile.skills.length > 0 && (
              <section>
                <SectionHeading title="Skills" accent={accent} />
                <SkillsBlock profile={profile} accent={accent} />
              </section>
            )}
            {sections.languages && profile.languages.length > 0 && (
              <section>
                <SectionHeading title="Languages" accent={accent} />
                <LanguagesBlock profile={profile} />
              </section>
            )}
            {sections.interests && profile.interests && (
              <section>
                <SectionHeading title="Interests" accent={accent} />
                <p className="text-[11px] text-slate-700 leading-relaxed">{profile.interests}</p>
              </section>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // 3. BOLD BANNER
  if (template === 'bold-banner') {
    return (
      <div className="cv-paper shadow-2xl mx-auto overflow-hidden rounded-sm" style={paperStyle}>
        <header className="px-9 pt-9 pb-8 text-white flex items-center gap-6" style={{ backgroundColor: accent }}>
          {sections.photo && (
            <Avatar profile={profile} accent="rgba(0,0,0,0.22)" size="w-24 h-24" rounded="rounded-full" ring="ring-4 ring-white/80" />
          )}
          <div className="min-w-0 space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight">{profile.name}</h1>
            <p className="text-sm font-medium text-white/90">{profile.title}</p>
            <div className="pt-1">
              <ContactItems profile={profile} light />
            </div>
          </div>
        </header>

        <div className="p-9 space-y-6">
          {sections.summary && profile.summary && (
            <section>
              <SectionHeading title="About Me" accent={accent} styleType="bar" />
              <p className="text-[11.5px] text-slate-700 leading-relaxed">{profile.summary}</p>
            </section>
          )}
          {sections.experience && profile.experience.length > 0 && (
            <section>
              <SectionHeading title="Experience" accent={accent} styleType="bar" />
              <ExperienceList profile={profile} accent={accent} />
            </section>
          )}
          <div className="grid grid-cols-2 gap-7">
            {sections.education && profile.education.length > 0 && (
              <section>
                <SectionHeading title="Education" accent={accent} styleType="bar" />
                <EducationList profile={profile} />
              </section>
            )}
            {sections.skills && profile.skills.length > 0 && (
              <section>
                <SectionHeading title="Skills" accent={accent} styleType="bar" />
                <SkillsBlock profile={profile} accent={accent} />
              </section>
            )}
          </div>
          <div className="grid grid-cols-2 gap-7">
            {sections.languages && profile.languages.length > 0 && (
              <section>
                <SectionHeading title="Languages" accent={accent} styleType="bar" />
                <LanguagesBlock profile={profile} />
              </section>
            )}
            {sections.interests && profile.interests && (
              <section>
                <SectionHeading title="Interests" accent={accent} styleType="bar" />
                <p className="text-[11px] text-slate-700 leading-relaxed">{profile.interests}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. MINIMAL SWISS
  if (template === 'minimal-swiss') {
    return (
      <div className="cv-paper shadow-2xl mx-auto p-10 rounded-sm space-y-7" style={paperStyle}>
        <header className="flex items-start justify-between gap-6 pb-6 border-b border-slate-300">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">{profile.name}</h1>
            <p className="text-sm font-medium" style={{ color: accent }}>{profile.title}</p>
            <div className="pt-2"><ContactItems profile={profile} /></div>
          </div>
          {sections.photo && <Avatar profile={profile} accent={accent} size="w-20 h-20" rounded="rounded-lg" />}
        </header>

        {sections.summary && profile.summary && (
          <section className="grid grid-cols-[112px_1fr] gap-4">
            <div className="text-[10.5px] font-bold uppercase tracking-widest pt-0.5" style={{ color: accent }}>Profile</div>
            <p className="text-[11.5px] text-slate-700 leading-relaxed">{profile.summary}</p>
          </section>
        )}
        {sections.experience && profile.experience.length > 0 && (
          <section className="space-y-3">
            <div className="text-[10.5px] font-bold uppercase tracking-widest" style={{ color: accent }}>Experience</div>
            <ExperienceList profile={profile} accent={accent} dateLeft />
          </section>
        )}
        {sections.education && profile.education.length > 0 && (
          <section className="space-y-3">
            <div className="text-[10.5px] font-bold uppercase tracking-widest" style={{ color: accent }}>Education</div>
            <EducationList profile={profile} dateLeft />
          </section>
        )}
        {(sections.skills || sections.languages) && (
          <section className="grid grid-cols-[112px_1fr] gap-4 pt-3 border-t border-slate-200">
            <div className="text-[10.5px] font-bold uppercase tracking-widest pt-0.5" style={{ color: accent }}>Expertise</div>
            <div className="grid grid-cols-2 gap-6">
              {sections.skills && <SkillsBlock profile={profile} accent={accent} />}
              <div className="space-y-4">
                {sections.languages && <LanguagesBlock profile={profile} />}
                {sections.interests && profile.interests && (
                  <p className="text-[11px] text-slate-600">{profile.interests}</p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  // 5. TECH / DEVELOPER
  if (template === 'tech-dev') {
    return (
      <div className="cv-paper shadow-2xl mx-auto p-8 rounded-sm space-y-5" style={paperStyle}>
        <header className="p-5 rounded-lg bg-slate-900 text-white flex items-center justify-between gap-5">
          <div className="space-y-1 min-w-0">
            <div className="text-[10px] font-mono opacity-75" style={{ color: accent }}>
              $ whoami
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{profile.name}</h1>
            <p className="text-xs font-mono text-slate-300">{profile.title}</p>
            <div className="pt-1.5"><ContactItems profile={profile} light /></div>
          </div>
          {sections.photo && <Avatar profile={profile} accent={accent} size="w-18 h-18" rounded="rounded-lg" ring="ring-2 ring-white/20" />}
        </header>

        {sections.summary && profile.summary && (
          <section>
            <SectionHeading title="summary" accent={accent} styleType="tag" />
            <p className="text-[11.5px] text-slate-700 leading-relaxed">{profile.summary}</p>
          </section>
        )}
        {sections.skills && profile.skills.length > 0 && (
          <section>
            <SectionHeading title="stack & skills" accent={accent} styleType="tag" />
            <div className="grid grid-cols-2 gap-4">
              {profile.skills.map((g) => (
                <div key={g.category} className="p-3 rounded-md bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-mono font-bold uppercase mb-1" style={{ color: accent }}>
                    {g.category}
                  </div>
                  <div className="text-[11px] font-mono text-slate-700">{g.items.join(' · ')}</div>
                </div>
              ))}
            </div>
          </section>
        )}
        {sections.experience && profile.experience.length > 0 && (
          <section>
            <SectionHeading title="experience" accent={accent} styleType="tag" />
            <ExperienceList profile={profile} accent={accent} />
          </section>
        )}
        <div className="grid grid-cols-2 gap-6 pt-2">
          {sections.education && profile.education.length > 0 && (
            <section>
              <SectionHeading title="education" accent={accent} styleType="tag" />
              <EducationList profile={profile} />
            </section>
          )}
          <div className="space-y-4">
            {sections.languages && profile.languages.length > 0 && (
              <section>
                <SectionHeading title="languages" accent={accent} styleType="tag" />
                <LanguagesBlock profile={profile} />
              </section>
            )}
            {sections.interests && profile.interests && (
              <section>
                <SectionHeading title="interests" accent={accent} styleType="tag" />
                <p className="text-[11px] text-slate-600">{profile.interests}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 6. ACADEMIC / RESEARCH
  if (template === 'academic') {
    return (
      <div className="cv-paper shadow-2xl mx-auto p-10 rounded-sm space-y-6" style={paperStyle}>
        <header className="text-center space-y-2 pb-5 border-b border-slate-300">
          {sections.photo && (
            <div className="flex justify-center mb-2">
              <Avatar profile={profile} accent={accent} size="w-20 h-20" rounded="rounded-full" />
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-wide text-slate-950">{profile.name}</h1>
          <p className="text-sm italic text-slate-700">{profile.title}</p>
          <div className="flex justify-center pt-1">
            <ContactItems profile={profile} />
          </div>
        </header>

        {sections.summary && profile.summary && (
          <section>
            <SectionHeading title="Research Profile" accent={accent} styleType="center" />
            <p className="text-[11.5px] text-slate-700 leading-relaxed text-center max-w-2xl mx-auto">{profile.summary}</p>
          </section>
        )}
        {sections.education && profile.education.length > 0 && (
          <section>
            <SectionHeading title="Education" accent={accent} styleType="center" />
            <EducationList profile={profile} />
          </section>
        )}
        {sections.experience && profile.experience.length > 0 && (
          <section>
            <SectionHeading title="Academic & Professional Experience" accent={accent} styleType="center" />
            <ExperienceList profile={profile} accent={accent} />
          </section>
        )}
        <div className="grid grid-cols-2 gap-8">
          {sections.skills && profile.skills.length > 0 && (
            <section>
              <SectionHeading title="Competencies" accent={accent} styleType="center" />
              <SkillsBlock profile={profile} accent={accent} />
            </section>
          )}
          <div className="space-y-4">
            {sections.languages && profile.languages.length > 0 && (
              <section>
                <SectionHeading title="Languages" accent={accent} styleType="center" />
                <LanguagesBlock profile={profile} />
              </section>
            )}
            {sections.interests && profile.interests && (
              <section>
                <SectionHeading title="Research Interests" accent={accent} styleType="center" />
                <p className="text-[11px] text-slate-700">{profile.interests}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 7. CREATIVE SPLIT
  if (template === 'creative-split') {
    return (
      <div className="cv-paper shadow-2xl mx-auto p-9 rounded-sm space-y-6" style={paperStyle}>
        <header className="grid grid-cols-[1fr_220px] gap-6 items-center">
          <div className="space-y-1.5">
            <div className="h-1.5 w-14 rounded-full mb-2" style={{ backgroundColor: accent }} />
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">{profile.name}</h1>
            <p className="text-sm font-semibold" style={{ color: accent }}>{profile.title}</p>
          </div>
          <div className="p-4 rounded-xl text-white space-y-2" style={{ backgroundColor: accent }}>
            {sections.photo && (
              <Avatar profile={profile} accent="rgba(255,255,255,0.2)" size="w-12 h-12" rounded="rounded-full" ring="ring-2 ring-white/50" />
            )}
            <ContactItems profile={profile} light inline={false} />
          </div>
        </header>

        {sections.summary && profile.summary && (
          <section className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11.5px] text-slate-700 leading-relaxed">{profile.summary}</p>
          </section>
        )}

        {sections.experience && profile.experience.length > 0 && (
          <section>
            <SectionHeading title="Experience" accent={accent} />
            <ExperienceList profile={profile} accent={accent} />
          </section>
        )}

        <div className="grid grid-cols-3 gap-6 pt-2">
          {sections.education && profile.education.length > 0 && (
            <section>
              <SectionHeading title="Education" accent={accent} />
              <div className="space-y-2 text-[11px]">
                {profile.education.map((e) => (
                  <div key={e.id}>
                    <div className="font-bold text-slate-900">{e.degree}</div>
                    <div className="text-slate-600">{e.institution}</div>
                    <div className="font-mono text-[10px] text-slate-500">{e.period}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {sections.skills && profile.skills.length > 0 && (
            <section>
              <SectionHeading title="Skills" accent={accent} />
              <SkillsBlock profile={profile} accent={accent} />
            </section>
          )}
          <div className="space-y-4">
            {sections.languages && profile.languages.length > 0 && (
              <section>
                <SectionHeading title="Languages" accent={accent} />
                <LanguagesBlock profile={profile} />
              </section>
            )}
            {sections.interests && profile.interests && (
              <section>
                <SectionHeading title="Interests" accent={accent} />
                <p className="text-[11px] text-slate-700">{profile.interests}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 8. EXECUTIVE CLASSIC (default)
  return (
    <div className="cv-paper shadow-2xl mx-auto overflow-hidden rounded-sm" style={paperStyle}>
      <header className="px-9 py-7 bg-slate-900 text-white flex items-center justify-between gap-6">
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">{profile.name}</h1>
          <p className="text-sm font-medium" style={{ color: '#e2e8f0' }}>{profile.title}</p>
          <div className="pt-1"><ContactItems profile={profile} light /></div>
        </div>
        {sections.photo && (
          <Avatar profile={profile} accent={accent} size="w-20 h-20" rounded="rounded-xl" ring="ring-2 ring-white/25" />
        )}
      </header>
      <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />

      <div className="p-9 space-y-6">
        {sections.summary && profile.summary && (
          <section>
            <SectionHeading title="Executive Summary" accent={accent} />
            <p className="text-[11.5px] text-slate-700 leading-relaxed">{profile.summary}</p>
          </section>
        )}
        {sections.experience && profile.experience.length > 0 && (
          <section>
            <SectionHeading title="Professional Experience" accent={accent} />
            <ExperienceList profile={profile} accent={accent} />
          </section>
        )}
        {sections.education && profile.education.length > 0 && (
          <section>
            <SectionHeading title="Education" accent={accent} />
            <EducationList profile={profile} />
          </section>
        )}
        <div className="grid grid-cols-2 gap-8">
          {sections.skills && profile.skills.length > 0 && (
            <section>
              <SectionHeading title="Core Skills & Systems" accent={accent} />
              <SkillsBlock profile={profile} accent={accent} />
            </section>
          )}
          <div className="space-y-5">
            {sections.languages && profile.languages.length > 0 && (
              <section>
                <SectionHeading title="Languages" accent={accent} />
                <LanguagesBlock profile={profile} />
              </section>
            )}
            {sections.interests && profile.interests && (
              <section>
                <SectionHeading title="Interests" accent={accent} />
                <p className="text-[11px] text-slate-700 leading-relaxed">{profile.interests}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
