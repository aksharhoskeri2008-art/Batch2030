import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Filter,
  Image as ImageIcon,
  Loader2,
  Presentation,
  RotateCcw,
  Search,
  UserCheck,
} from 'lucide-react';
import {
  formatDateShort,
  formatDateTimelineHeader,
  getSubjectMap,
} from '../utils/formatters';
import { OFFICIAL_SUBJECTS_LIST } from '../data/syllabusData';

function getResourceIcon(type) {
  switch (type) {
    case 'board':
      return ImageIcon;
    case 'slides':
      return Presentation;
    case 'code':
      return Code2;
    default:
      return FileText;
  }
}

export default function ClassTrackerView({
  subjects,
  classLogs,
  totalLogsCount,
  hasMoreLogs,
  loadingMoreLogs,
  onLoadMoreLogs,
  selectedSubject,
  onSubjectChange,
  searchQuery,
  debouncedSearchQuery,
  onSearchChange,
  onToast,
}) {
  const [onlyWithHomework, setOnlyWithHomework] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const displaySubjects = useMemo(
    () => (subjects.length > 0 ? subjects : OFFICIAL_SUBJECTS_LIST),
    [subjects]
  );
  const subjectMap = useMemo(
    () => getSubjectMap(displaySubjects),
    [displaySubjects]
  );

  const handleCopyForWhatsApp = async (entry, subName) => {
    const dateLabel = entry.date ? formatDateShort(entry.date) : 'Recent';
    const subjectLine = subName
      ? `${entry.subjectCode} — ${subName}`
      : entry.subjectCode;

    const lines = [
      `📚 *${subjectLine}*`,
      `📅 Date: ${dateLabel}`,
      `📝 Topic Covered: ${entry.topic}`,
    ];

    if (entry.homework) {
      lines.push(
        `📌 Homework/Deadlines: ${entry.homework}${
          entry.homeworkDue ? ` (Due ${formatDateShort(entry.homeworkDue)})` : ''
        }`
      );
    }

    const externalUrls = (entry.resources || [])
      .map((r) => r.url)
      .filter((u) => u && !u.includes('localhost'));

    if (externalUrls.length > 0) {
      lines.push(`🔗 Resource: ${externalUrls.join(' | ')}`);
    }

    const formatted = lines.join('\n');

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(formatted);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = formatted;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setCopiedId(entry.id);
      setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 2000);
      onToast?.({
        type: 'success',
        title: 'Copied!',
        message: 'Class summary formatted for WhatsApp.',
      });
    } catch {
      onToast?.({
        type: 'error',
        title: 'Copy failed',
        message: 'Could not access clipboard.',
      });
    }
  };

  const effectiveQuery =
    debouncedSearchQuery !== undefined ? debouncedSearchQuery : searchQuery;

  const filteredLogs = useMemo(() => {
    const q = effectiveQuery.trim().toLowerCase();
    return classLogs.filter((entry) => {
      if (selectedSubject !== 'ALL' && entry.subjectCode !== selectedSubject) {
        return false;
      }
      if (onlyWithHomework && !entry.homework) {
        return false;
      }
      if (!q) return true;
      const sub = subjectMap[entry.subjectCode];
      const subName = entry.subjectName || sub?.name || '';
      return (
        entry.topic.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        (entry.homework?.toLowerCase().includes(q) ?? false) ||
        entry.subjectCode.toLowerCase().includes(q) ||
        (entry.module?.toLowerCase().includes(q) ?? false) ||
        subName.toLowerCase().includes(q)
      );
    });
  }, [classLogs, selectedSubject, onlyWithHomework, effectiveQuery, subjectMap]);

  // Group chronologically (descending date)
  const groupedByDate = useMemo(() => {
    const groups = [];
    const dateMap = new Map();
    const sorted = [...filteredLogs].sort((a, b) =>
      (b.date || '').localeCompare(a.date || '')
    );
    for (const item of sorted) {
      const key = item.date || 'undated';
      if (!dateMap.has(key)) {
        const group = { date: key, entries: [] };
        dateMap.set(key, group);
        groups.push(group);
      }
      dateMap.get(key).entries.push(item);
    }
    return groups;
  }, [filteredLogs]);

  const hasActiveFilters =
    selectedSubject !== 'ALL' || onlyWithHomework || searchQuery.trim() !== '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>What Was Done in Class</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Daily Class Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Chronological log of topics taught, board photos, and homework deadlines.
          </p>
        </div>

        <div className="font-mono text-xs text-slate-400">
          Showing <span className="font-bold text-white">{filteredLogs.length}</span>{' '}
          of {totalLogsCount ?? classLogs.length} sessions
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card space-y-4 rounded-2xl p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Keyword Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by topic, keyword, or homework..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#090D16]/80 py-2.5 pl-9 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-56">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={selectedSubject}
                onChange={(e) => onSubjectChange(e.target.value)}
                aria-label="Filter by subject"
                className="w-full appearance-none rounded-xl border border-white/[0.08] bg-[#090D16]/80 py-2.5 pl-9 pr-8 text-sm text-slate-100 focus:border-indigo-500/60 focus:outline-none"
              >
                <option value="ALL">All Subjects</option>
                {displaySubjects.map((sub) => (
                  <option key={sub.id || sub.code} value={sub.code}>
                    {sub.code} — {sub.shortName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setOnlyWithHomework((prev) => !prev)}
              className={`whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
                onlyWithHomework
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20'
              }`}
            >
              Homework Only
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  onSubjectChange('ALL');
                  onSearchChange('');
                  setOnlyWithHomework(false);
                }}
                title="Reset all filters"
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.08]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Subject Pills */}
        {displaySubjects.length > 0 && (
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => onSubjectChange('ALL')}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                selectedSubject === 'ALL'
                  ? 'border-indigo-500/50 bg-indigo-500/20 text-white'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
              }`}
            >
              All Subjects
            </button>
            {displaySubjects.map((sub) => {
              const active = selectedSubject === sub.code;
              return (
                <button
                  key={sub.id || sub.code}
                  type="button"
                  onClick={() => onSubjectChange(sub.code)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? 'text-white shadow-sm'
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                  }`}
                  style={
                    active
                      ? {
                          borderColor: `${sub.accentColor}77`,
                          backgroundColor: `${sub.accentColor}26`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: sub.accentColor }}
                  />
                  <span className="font-mono">{sub.code}</span>
                  {sub.shortName && sub.shortName !== sub.code && (
                    <span className="hidden sm:inline">· {sub.shortName}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty States or Chronological Timeline */}
      {classLogs.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl border-dashed border-white/[0.12] px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
            <CalendarClock className="h-6 w-6" />
          </div>
          <h2 className="mt-3.5 text-base font-bold text-white">
            No class logs recorded yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Daily lecture summaries, board photos, and homework assignments will show up here as soon as entries are added to Supabase.
          </p>
        </div>
      ) : groupedByDate.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-white">
            No class sessions match your filters
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search keyword or switching to All Subjects.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onSubjectChange('ALL');
                onSearchChange('');
                setOnlyWithHomework(false);
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.1]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByDate.map((group) => (
            <div key={group.date} className="relative">
              {/* Date Group Header */}
              <div className="sticky top-[116px] z-10 mb-4 flex items-center gap-3 md:top-[72px]">
                <span className="inline-flex items-center rounded-xl border border-cyan-500/30 bg-[#0D1424]/95 px-3.5 py-1.5 font-mono text-xs font-bold text-cyan-300 shadow-md backdrop-blur-md">
                  {group.date === 'undated'
                    ? 'Recent Session'
                    : formatDateTimelineHeader(group.date)}
                </span>
                <div className="h-px flex-1 bg-white/[0.08]" />
              </div>

              {/* Timeline Items */}
              <div className="relative space-y-4 pl-5 sm:pl-7">
                <div className="absolute bottom-2 left-1.5 top-2 w-px bg-gradient-to-b from-indigo-500/60 via-cyan-500/30 to-transparent sm:left-2.5" />

                {group.entries.map((entry) => {
                  const sub = subjectMap[entry.subjectCode];
                  const accent = entry.accentColor || sub?.accentColor || '#6366F1';
                  const subName = entry.subjectName || sub?.name || '';

                  return (
                    <div key={entry.id} className="relative">
                      <span
                        className="absolute -left-[19px] top-6 h-3 w-3 rounded-full ring-4 ring-[#090D16] sm:-left-[23px]"
                        style={{ backgroundColor: accent }}
                      />

                      <article className="glass-card glass-card-hover rounded-2xl p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold"
                              style={{
                                borderColor: `${accent}44`,
                                backgroundColor: `${accent}1A`,
                                color: accent,
                              }}
                            >
                              {entry.subjectCode}
                            </span>
                            {subName && (
                              <span className="text-sm font-semibold text-slate-200">
                                {subName}
                              </span>
                            )}
                            {entry.module && (
                              <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-300">
                                {entry.module}
                              </span>
                            )}
                          </div>

                          {entry.timeSlot && (
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                              <Clock className="h-3.5 w-3.5 text-slate-500" />
                              {entry.timeSlot}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 text-base font-bold text-white sm:text-lg">
                          {entry.topic}
                        </h3>
                        {entry.summary && (
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                            {entry.summary}
                          </p>
                        )}

                        {entry.homework && (
                          <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                                Homework / Submission
                              </span>
                              {entry.homeworkDue && (
                                <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                                  Due {formatDateShort(entry.homeworkDue)}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm text-slate-100">
                              {entry.homework}
                            </p>
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                            <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                            Logged by {entry.loggedBy}
                          </span>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyForWhatsApp(entry, subName)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-all hover:border-emerald-400/50 hover:bg-emerald-500/20"
                            >
                              {copiedId === entry.id ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {copiedId === entry.id ? 'Copied!' : 'Copy for WhatsApp'}
                              </span>
                            </button>

                            {entry.resources.map((res) => {
                              const ResIcon = getResourceIcon(res.type);
                              return (
                                <a
                                  key={`${entry.id}-${res.label}`}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-cyan-300 transition-all hover:border-cyan-400/50 hover:bg-cyan-500/15"
                                >
                                  <ResIcon className="h-3.5 w-3.5" />
                                  <span>{res.label}</span>
                                  <ExternalLink className="h-3 w-3 opacity-75" />
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {hasMoreLogs && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onLoadMoreLogs}
                disabled={loadingMoreLogs}
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#111827] px-5 py-2.5 text-xs font-semibold text-slate-200 transition-all hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-white disabled:opacity-60"
              >
                {loadingMoreLogs ? (
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-cyan-400" />
                )}
                <span>{loadingMoreLogs ? 'Loading...' : 'Load More Classes'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
