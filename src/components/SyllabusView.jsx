import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  OFFICIAL_SUBJECTS_LIST,
  SYLLABUS_DATA,
} from '../data/syllabusData';
import { formatDateShort, MATERIAL_TYPE_STYLES } from '../utils/formatters';

const PROGRESS_STORAGE_KEY = 'classhub_syllabus_progress_v1';

function readStoredProgress() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function SyllabusView({
  selectedCode,
  onSelectCode,
  notesVault = [],
  onNavigateToSubject,
}) {
  const activeCode = SYLLABUS_DATA[selectedCode]
    ? selectedCode
    : OFFICIAL_SUBJECTS_LIST[0].code;
  const subject = SYLLABUS_DATA[activeCode];

  const [completedMap, setCompletedMap] = useState(readStoredProgress);
  const [expandedIds, setExpandedIds] = useState(() => {
    const initial = {};
    for (const m of subject.modules || []) {
      initial[m.id] = true;
    }
    return initial;
  });

  // Expand all modules by default whenever subject switches
  useEffect(() => {
    const next = {};
    for (const m of subject.modules || []) {
      next[m.id] = true;
    }
    setExpandedIds(next);
  }, [activeCode, subject.modules]);

  const persistProgress = (nextMap) => {
    setCompletedMap(nextMap);
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(nextMap)
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleModuleCompleted = (moduleId) => {
    const next = { ...completedMap };
    if (next[moduleId]) {
      delete next[moduleId];
    } else {
      next[moduleId] = true;
    }
    persistProgress(next);
  };

  const toggleModuleExpanded = (moduleId) => {
    setExpandedIds((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const setAllExpanded = (expanded) => {
    const next = {};
    for (const m of subject.modules || []) {
      next[m.id] = expanded;
    }
    setExpandedIds(next);
  };

  const modules = subject.modules || [];
  const completedCount = useMemo(
    () => modules.filter((m) => Boolean(completedMap[m.id])).length,
    [modules, completedMap]
  );
  const progressPct =
    modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;

  const resetSubjectProgress = () => {
    const next = { ...completedMap };
    for (const m of modules) {
      delete next[m.id];
    }
    persistProgress(next);
  };

  const relatedNotes = useMemo(
    () =>
      notesVault.filter(
        (n) => n.subjectCode?.toUpperCase() === activeCode.toUpperCase()
      ),
    [notesVault, activeCode]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>UVCE · 1st Sem B.Tech AI &amp; DS</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Official Syllabus &amp; Study Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Browse module breakdowns, lab experiments, textbooks, and track your personal study progress.
          </p>
        </div>
      </div>

      {/* Subject Code Selector Pills */}
      <div className="glass-card rounded-2xl p-3.5">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          {OFFICIAL_SUBJECTS_LIST.map((sub) => {
            const isActive = sub.code === activeCode;
            const subMods = sub.modules || [];
            const subDone = subMods.filter((m) => completedMap[m.id]).length;

            return (
              <button
                key={sub.code}
                type="button"
                onClick={() => onSelectCode(sub.code)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? 'text-white shadow-sm'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
                style={
                  isActive
                    ? {
                        borderColor: `${sub.accentColor}88`,
                        backgroundColor: `${sub.accentColor}24`,
                      }
                    : undefined
                }
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: sub.accentColor }}
                />
                <span className="font-mono font-bold">{sub.code}</span>
                <span className="hidden sm:inline">· {sub.shortName}</span>
                {subMods.length > 0 && subDone > 0 && (
                  <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    {subDone}/{subMods.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject Summary Card */}
      <section className="glass-card relative overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          className="absolute inset-y-0 left-0 w-1.5"
          style={{ backgroundColor: subject.accentColor }}
        />

        <div className="flex flex-col justify-between gap-5 pl-2 lg:flex-row lg:items-start">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-lg px-2.5 py-1 font-mono text-xs font-bold"
                style={{
                  backgroundColor: `${subject.accentColor}22`,
                  color: subject.accentColor,
                }}
              >
                {subject.code}
              </span>

              {subject.badge && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
                  <Sparkles className="h-3 w-3" />
                  {subject.badge}
                </span>
              )}

              {subject.credits !== null && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-300">
                  <Award className="h-3.5 w-3.5 text-cyan-400" />
                  {subject.credits} Credits
                </span>
              )}

              {subject.hours && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-indigo-400" />
                  {subject.hours}
                </span>
              )}

              {subject.caMarks !== null && subject.seeMarks !== null && (
                <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-200">
                  CA: {subject.caMarks} · SEE: {subject.seeMarks}
                </span>
              )}
            </div>

            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              {subject.name}
            </h2>

            {subject.faculty && (
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <GraduationCap className="h-4 w-4 text-slate-500" />
                <span>Faculty: {subject.faculty}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateToSubject('tracker', subject.code)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-indigo-400/50 hover:bg-indigo-500/15"
            >
              <CalendarDays className="h-3.5 w-3.5 text-indigo-400" />
              <span>Class Logs</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateToSubject('vault', subject.code)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/15"
            >
              <BookMarked className="h-3.5 w-3.5 text-cyan-400" />
              <span>Notes Vault ({relatedNotes.length})</span>
            </button>
          </div>
        </div>

        {/* Personal Progress Bar */}
        {modules.length > 0 && (
          <div className="mt-5 border-t border-white/[0.07] pt-4 pl-2">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-300">
                Personal Study Progress:{' '}
                <span className="font-mono text-white">
                  {completedCount} / {modules.length}
                </span>{' '}
                completed ({progressPct}%)
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllExpanded(true)}
                  className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Expand All
                </button>
                <span className="text-slate-600">·</span>
                <button
                  type="button"
                  onClick={() => setAllExpanded(false)}
                  className="text-xs font-medium text-slate-400 hover:text-slate-200"
                >
                  Collapse All
                </button>
                {completedCount > 0 && (
                  <>
                    <span className="text-slate-600">·</span>
                    <button
                      type="button"
                      onClick={resetSubjectProgress}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 hover:text-rose-200"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: subject.accentColor,
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Modules / Units / Lab Programs List OR Placeholder Notice */}
      {subject.placeholderNote ? (
        <div className="glass-card flex items-start gap-3 rounded-2xl border-amber-500/30 bg-amber-500/[0.06] p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-amber-200">
              Syllabus Pending Upload
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              {subject.placeholderNote}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {modules.map((mod) => {
            const isExpanded = Boolean(expandedIds[mod.id]);
            const isChecked = Boolean(completedMap[mod.id]);

            return (
              <div
                key={mod.id}
                className={`glass-card overflow-hidden rounded-2xl transition-colors ${
                  isChecked ? 'border-emerald-500/35 bg-emerald-500/[0.04]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3 p-4 sm:px-5">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <input
                      type="checkbox"
                      id={`chk-${mod.id}`}
                      checked={isChecked}
                      onChange={() => toggleModuleCompleted(mod.id)}
                      aria-label={`Mark ${mod.label} as studied`}
                      className="h-4 w-4 shrink-0 cursor-pointer rounded border-white/20 bg-[#090D16] accent-emerald-500"
                    />

                    <button
                      type="button"
                      onClick={() => toggleModuleExpanded(mod.id)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus:outline-none"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold"
                            style={{
                              backgroundColor: `${subject.accentColor}20`,
                              color: subject.accentColor,
                            }}
                          >
                            {mod.label}
                          </span>
                          {mod.hours && (
                            <span className="font-mono text-[11px] text-slate-400">
                              {mod.hours}
                            </span>
                          )}
                          {isChecked && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              STUDIED
                            </span>
                          )}
                        </div>
                        <h3
                          className={`mt-1.5 text-sm font-bold sm:text-base ${
                            isChecked ? 'text-slate-300' : 'text-white'
                          }`}
                        >
                          {mod.title}
                        </h3>
                      </div>

                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && mod.topics?.length > 0 && (
                  <div className="border-t border-white/[0.06] bg-[#090D16]/40 px-5 py-3.5 pl-12">
                    <ul className="space-y-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {mod.topics.map((topic, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: subject.accentColor }}
                          />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Textbooks */}
      {subject.textbooks?.length > 0 && (
        <section className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Recommended Textbooks &amp; References
            </h3>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {subject.textbooks.map((book) => (
              <span
                key={book}
                className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200"
              >
                {book}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Related Approved Notes for this Subject */}
      <section className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              Approved Notes &amp; PYQs for {subject.code}
            </h3>
            <p className="text-xs text-slate-400">
              Verified resources from Notes Vault matching this subject
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateToSubject('vault', subject.code)}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
          >
            Open in Notes Vault →
          </button>
        </div>

        {relatedNotes.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-white/[0.1] p-4 text-center text-xs text-slate-400">
            No approved notes uploaded for {subject.code} yet.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {relatedNotes.map((note) => (
              <div
                key={note.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#090D16]/60 p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                        MATERIAL_TYPE_STYLES[note.type] ||
                        MATERIAL_TYPE_STYLES.Notes
                      }`}
                    >
                      {note.type}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {note.module}
                    </span>
                    {note.uploadedAt && (
                      <span className="font-mono text-[10px] text-slate-500">
                        · {formatDateShort(note.uploadedAt)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-white sm:text-sm">
                    {note.title}
                  </p>
                </div>

                <a
                  href={note.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500 hover:text-white"
                >
                  <span>Open</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
