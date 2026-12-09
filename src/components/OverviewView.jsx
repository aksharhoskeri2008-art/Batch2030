import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  FolderOpen,
  GraduationCap,
  Layers,
  Megaphone,
  Pin,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  ANNOUNCEMENT_TAG_STYLES,
  formatDateShort,
  getSubjectMap,
} from '../utils/formatters';
import {
  OFFICIAL_SUBJECTS_LIST,
  SYLLABUS_DATA,
} from '../data/syllabusData';
import WeeklyTimetableSection from './WeeklyTimetableSection';

function EmptyStateCard({ icon: Icon, title, description }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-2xl border-dashed border-white/[0.12] px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04] text-slate-400 ring-1 ring-white/[0.08]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400">
        {description}
      </p>
    </div>
  );
}

export default function OverviewView({
  batchInfo,
  announcements,
  subjects,
  classLogs,
  notesVault,
  totalLogsCount,
  totalNotesCount,
  timetableVersion,
  searchQuery,
  onNavigateToSubject,
  onSwitchTab,
}) {
  const effectiveSubjects = useMemo(() => {
    if (subjects.length > 0) {
      return subjects.map((sub) => {
        const syl = SYLLABUS_DATA[sub.code];
        return {
          ...sub,
          credits: sub.credits ?? syl?.credits ?? null,
          hours: syl?.hours || null,
          badge: syl?.badge || null,
          faculty:
            sub.faculty && sub.faculty !== 'Faculty TBA'
              ? sub.faculty
              : syl?.faculty || 'Faculty TBA',
        };
      });
    }
    return OFFICIAL_SUBJECTS_LIST;
  }, [subjects]);

  const subjectMap = useMemo(
    () => getSubjectMap(effectiveSubjects),
    [effectiveSubjects]
  );
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredLogs = useMemo(() => {
    if (!normalizedQuery) return classLogs;
    return classLogs.filter((log) => {
      const sub = subjectMap[log.subjectCode];
      const subName = log.subjectName || sub?.name || '';
      return (
        log.topic.toLowerCase().includes(normalizedQuery) ||
        log.summary.toLowerCase().includes(normalizedQuery) ||
        log.subjectCode.toLowerCase().includes(normalizedQuery) ||
        subName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [classLogs, normalizedQuery, subjectMap]);

  const latestClasses = useMemo(() => filteredLogs.slice(0, 4), [filteredLogs]);
  const verifiedNotesCount = useMemo(
    () => notesVault.filter((n) => n.verified).length,
    [notesVault]
  );
  const totalCredits = useMemo(
    () => effectiveSubjects.reduce((sum, s) => sum + (s.credits || 0), 0),
    [effectiveSubjects]
  );
  const displayLogsTotal = totalLogsCount ?? classLogs.length;
  const displayNotesTotal = totalNotesCount ?? notesVault.length;

  return (
    <div className="space-y-8">
      {/* Hero / Semester Context Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {batchInfo.institution} · {batchInfo.batch} · {batchInfo.semester}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Academic Hub Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Catch up on today’s lectures, upcoming deadlines, and curated module notes in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchTab('tracker')}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:bg-indigo-500"
          >
            <CalendarDays className="h-4 w-4" />
            <span>Class Tracker</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('vault')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#111827] px-4 py-2.5 text-sm font-semibold text-slate-200 transition-all hover:border-cyan-500/40 hover:text-white"
          >
            <FolderOpen className="h-4 w-4 text-cyan-400" />
            <span>Browse Vault</span>
          </button>
        </div>
      </section>

      {/* Pinned Announcements & Deadlines Banner */}
      <section aria-label="Pinned Announcements">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Pin className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Pinned Announcements &amp; Deadlines
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">
            {announcements.length} active
          </span>
        </div>

        {announcements.length === 0 ? (
          <EmptyStateCard
            icon={Megaphone}
            title="No active announcements"
            description="Pinned notices, exam schedules, and assignment deadlines from Supabase will appear here once posted."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {announcements.map((item) => {
              const tagStyle =
                ANNOUNCEMENT_TAG_STYLES[item.tag] || ANNOUNCEMENT_TAG_STYLES.Notice;
              const dateLabel = item.dueDate
                ? `Due ${formatDateShort(item.dueDate)}`
                : item.createdAt
                  ? `Posted ${formatDateShort(item.createdAt)}`
                  : 'Active';

              return (
                <div
                  key={item.id}
                  className="glass-card glass-card-hover relative flex flex-col justify-between overflow-hidden rounded-2xl p-4"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-[2px] ${
                      item.priority === 'high'
                        ? 'bg-gradient-to-r from-rose-500 via-indigo-500 to-cyan-500'
                        : 'bg-gradient-to-r from-indigo-500/70 to-cyan-500/70'
                    }`}
                  />
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${tagStyle}`}
                      >
                        {item.tag}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {dateLabel}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold leading-snug text-white">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                    <span className="font-mono text-[11px] text-slate-400">
                      {item.subjectCode === 'ALL' ? 'All Subjects' : item.subjectCode}
                    </span>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 transition-colors hover:text-cyan-300"
                      >
                        <span>Details</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Stats Row */}
      <section aria-label="Quick Stats" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Classes Logged
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
              <ClipboardList className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">
              {displayLogsTotal}
            </span>
            <span className="text-xs font-medium text-slate-400">
              {displayLogsTotal === 1 ? 'session' : 'sessions'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Includes board photos &amp; homework tasks
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Verified Notes
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
              <FileCheck2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">
              {displayNotesTotal}
            </span>
            <span className="text-xs font-medium text-slate-400">
              {verifiedNotesCount} loaded &amp; approved
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Reviewed by CRs &amp; faculty contributors
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Subjects
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">
              {effectiveSubjects.length}
            </span>
            {totalCredits > 0 && (
              <span className="text-xs font-medium text-cyan-400">
                {totalCredits} credits
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            1st Sem AI &amp; DS · Official curriculum
          </p>
        </div>
      </section>

      {/* Weekly Timetable Section */}
      <WeeklyTimetableSection
        timetableVersion={timetableVersion}
        onSelectSlot={(code) => onNavigateToSubject('syllabus', code)}
      />

      {/* Latest In Class Feed */}
      <section aria-label="Latest In Class">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              Latest In Class
            </h2>
            <p className="text-xs text-slate-400">
              Recent lecture summaries, assigned homework, and board captures
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTab('tracker')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 transition-colors hover:text-indigo-300 sm:text-sm"
          >
            <span>Full Timeline</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {classLogs.length === 0 ? (
          <EmptyStateCard
            icon={CalendarDays}
            title="No class logs recorded yet"
            description="Once daily class logs are added to the class_logs table, the most recent lectures and homework tasks will appear here."
          />
        ) : latestClasses.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <p className="text-sm text-slate-400">
              No recent class entries match “{searchQuery}”.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {latestClasses.map((entry) => {
              const subject = subjectMap[entry.subjectCode];
              const accent = entry.accentColor || subject?.accentColor || '#6366F1';
              const shortName =
                entry.subjectShortName || subject?.shortName || entry.subjectCode;

              return (
                <article
                  key={entry.id}
                  className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {entry.date && (
                          <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-xs font-semibold text-slate-200">
                            {formatDateShort(entry.date)}
                          </span>
                        )}
                        <span
                          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold"
                          style={{
                            borderColor: `${accent}44`,
                            backgroundColor: `${accent}18`,
                            color: accent,
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                          {entry.subjectCode}
                          {shortName && shortName !== entry.subjectCode
                            ? ` · ${shortName}`
                            : ''}
                        </span>
                      </div>
                      {entry.module && (
                        <span className="font-mono text-[11px] text-slate-400">
                          {entry.module}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-base font-bold leading-snug text-white">
                      {entry.topic}
                    </h3>
                    {entry.summary && (
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {entry.summary}
                      </p>
                    )}

                    {entry.homework && (
                      <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-3 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                            Homework / Action
                          </span>
                          {entry.homeworkDue && (
                            <span className="font-mono text-[11px] text-amber-200/80">
                              Due {formatDateShort(entry.homeworkDue)}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-200">
                          {entry.homework}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                      <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                      Logged by {entry.loggedBy}
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {entry.resources.map((res) => (
                        <a
                          key={`${entry.id}-${res.label}`}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/10"
                        >
                          <span>{res.label}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Subject Cards Grid */}
      <section aria-label="Subjects Grid">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              Subjects Directory
            </h2>
            <p className="text-xs text-slate-400">
              Jump directly to class logs, module notes, or official syllabus for any course
            </p>
          </div>
          <span className="font-mono text-xs text-slate-400">
            {effectiveSubjects.length} courses
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {effectiveSubjects.map((sub) => {
            const subClassCount = classLogs.filter(
              (c) => c.subjectCode === sub.code || (sub.id && c.subjectId === sub.id)
            ).length;
            const subNoteCount = notesVault.filter(
              (n) => n.subjectCode === sub.code || (sub.id && n.subjectId === sub.id)
            ).length;

            return (
              <div
                key={sub.id || sub.code}
                className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-5"
              >
                {/* Accent Color Bar */}
                <div
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: sub.accentColor }}
                />

                <div className="pl-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-xs font-bold"
                        style={{
                          backgroundColor: `${sub.accentColor}20`,
                          color: sub.accentColor,
                        }}
                      >
                        {sub.code}
                      </span>
                      {sub.badge && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                          REVISED
                        </span>
                      )}
                    </div>
                    {(sub.credits !== null || sub.hours || sub.room) && (
                      <span className="font-mono text-[11px] text-slate-400">
                        {[
                          sub.credits !== null ? `${sub.credits} Cr` : null,
                          sub.hours,
                          sub.room,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-white">
                    {sub.name}
                  </h3>

                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <GraduationCap className="h-3.5 w-3.5 text-slate-500" />
                    <span className="truncate">{sub.faculty}</span>
                  </div>

                  {sub.syllabusProgress !== null && (
                    <div className="mt-4">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Syllabus Covered</span>
                        <span className="font-mono text-slate-300">
                          {sub.syllabusProgress}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${sub.syllabusProgress}%`,
                            backgroundColor: sub.accentColor,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Quick Pre-filtered Navigation Actions */}
                  <div className="mt-4 grid grid-cols-3 gap-1.5 border-t border-white/[0.06] pt-3.5">
                    <button
                      type="button"
                      onClick={() => onNavigateToSubject('tracker', sub.code)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-[11px] font-semibold text-slate-200 transition-colors hover:border-indigo-400/50 hover:bg-indigo-500/15 hover:text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                      <span>Classes ({subClassCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigateToSubject('vault', sub.code)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-[11px] font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-white"
                    >
                      <BookMarked className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                      <span>Notes ({subNoteCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigateToSubject('syllabus', sub.code)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-[11px] font-semibold text-slate-200 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>Syllabus</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
