import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  ChevronDown,
  ExternalLink,
  FolderKanban,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  User,
} from 'lucide-react';
import {
  formatDateShort,
  getSubjectMap,
  MATERIAL_TYPE_STYLES,
} from '../utils/formatters';
import { OFFICIAL_SUBJECTS_LIST } from '../data/syllabusData';

const DEFAULT_MODULES = ['Mod 1', 'Mod 2', 'Mod 3', 'Mod 4', 'Mod 5', 'Mod 6'];
const DEFAULT_MATERIAL_TYPES = [
  'Notes',
  'Slides',
  'PYQ',
  'Lab',
  'Important Qs',
];

export default function NotesVaultView({
  subjects,
  notesVault,
  totalNotesCount,
  hasMoreNotes,
  loadingMoreNotes,
  onLoadMoreNotes,
  selectedSubject,
  onSubjectChange,
  searchQuery,
  debouncedSearchQuery,
  onSearchChange,
  onOpenSubmitNote,
}) {
  const [selectedModule, setSelectedModule] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');

  const displaySubjects = useMemo(
    () => (subjects.length > 0 ? subjects : OFFICIAL_SUBJECTS_LIST),
    [subjects]
  );
  const subjectMap = useMemo(
    () => getSubjectMap(displaySubjects),
    [displaySubjects]
  );

  const effectiveQuery =
    debouncedSearchQuery !== undefined ? debouncedSearchQuery : searchQuery;

  const filteredNotes = useMemo(() => {
    const q = effectiveQuery.trim().toLowerCase();
    return notesVault.filter((item) => {
      if (selectedSubject !== 'ALL' && item.subjectCode !== selectedSubject) {
        return false;
      }
      if (selectedModule !== 'ALL' && item.module !== selectedModule) {
        return false;
      }
      if (selectedType !== 'ALL' && item.type !== selectedType) {
        return false;
      }
      if (!q) return true;
      const sub = subjectMap[item.subjectCode];
      const subName = item.subjectName || sub?.name || '';
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.uploader.toLowerCase().includes(q) ||
        item.subjectCode.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        subName.toLowerCase().includes(q)
      );
    });
  }, [
    notesVault,
    selectedSubject,
    selectedModule,
    selectedType,
    effectiveQuery,
    subjectMap,
  ]);

  const hasActiveFilters =
    selectedSubject !== 'ALL' ||
    selectedModule !== 'ALL' ||
    selectedType !== 'ALL' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    onSubjectChange('ALL');
    setSelectedModule('ALL');
    setSelectedType('ALL');
    onSearchChange('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <FolderKanban className="h-3.5 w-3.5" />
            <span>Curated Study Material</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Notes &amp; PYQ Vault
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Approved module-wise notes, faculty slides, lab manuals, and previous-year papers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="font-mono text-xs text-slate-400">
            <strong className="text-white">{filteredNotes.length}</strong> of{' '}
            {totalNotesCount ?? notesVault.length} approved resources
          </div>
          <button
            type="button"
            onClick={onOpenSubmitNote}
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>Submit a Note</span>
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="glass-card space-y-4 rounded-2xl p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search notes, PYQs, uploaders, or topics..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#090D16]/80 py-2.5 pl-9 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.08]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Subject Pills */}
        {displaySubjects.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Subject
            </span>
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
                        ? 'text-white'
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
          </div>
        )}

        {/* Module & Material Type Pills */}
        <div className="grid gap-4 pt-1 lg:grid-cols-2">
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Module
            </span>
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedModule('ALL')}
                className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  selectedModule === 'ALL'
                    ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                }`}
              >
                All
              </button>
              {DEFAULT_MODULES.map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setSelectedModule(mod)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                    selectedModule === mod
                      ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Material Type
            </span>
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedType('ALL')}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                  selectedType === 'ALL'
                    ? 'border-indigo-500/50 bg-indigo-500/20 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                }`}
              >
                All Types
              </button>
              {DEFAULT_MATERIAL_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                    selectedType === type
                      ? MATERIAL_TYPE_STYLES[type]
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Empty States or Resource Cards Grid */}
      {notesVault.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl border-dashed border-white/[0.12] px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h2 className="mt-3.5 text-base font-bold text-white">
            No approved notes yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Approved module notes, lecture slides, lab manuals, and PYQs from Supabase will appear here once uploaded and verified.
          </p>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-white">
            No matching study resources found
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Try another module, material type, or reset filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.1]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((item) => {
            const sub = subjectMap[item.subjectCode];
            const accent = item.accentColor || sub?.accentColor || '#6366F1';
            const typeBadgeStyle =
              MATERIAL_TYPE_STYLES[item.type] || MATERIAL_TYPE_STYLES.Notes;

            return (
              <article
                key={item.id}
                className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${typeBadgeStyle}`}
                      >
                        {item.type}
                      </span>
                      <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] font-medium text-slate-300">
                        {item.module}
                      </span>
                    </div>

                    <span
                      className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold"
                      style={{
                        backgroundColor: `${accent}1F`,
                        color: accent,
                      }}
                    >
                      {item.subjectCode}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-white">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-3 border-t border-white/[0.06] pt-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <User className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      <span className="truncate">{item.uploader}</span>
                      {item.verified && (
                        <BadgeCheck
                          title="Approved resource"
                          className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                        />
                      )}
                    </span>
                    {item.uploadedAt && (
                      <span className="shrink-0 font-mono text-[11px] text-slate-500">
                        {formatDateShort(item.uploadedAt)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">
                      {item.sizeLabel || 'Study Resource'}
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30 transition-all hover:bg-indigo-500 hover:text-white"
                    >
                      <span>Open Resource</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {hasMoreNotes && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onLoadMoreNotes}
            disabled={loadingMoreNotes}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#111827] px-5 py-2.5 text-xs font-semibold text-slate-200 transition-all hover:border-cyan-500/50 hover:bg-cyan-500/15 hover:text-white disabled:opacity-60"
          >
            {loadingMoreNotes ? (
              <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-cyan-400" />
            )}
            <span>{loadingMoreNotes ? 'Loading...' : 'Load More Notes'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
