import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Loader2,
  MapPin,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  BATCH_OPTIONS,
  TIMETABLE_META,
  getTodayDayName,
  getWeekDays,
  mergeDaySchedule,
} from '../data/defaultTimetable';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const BATCH_STORAGE_KEY = 'classhub_selected_batch';
const OVERRIDE_COLUMNS =
  'id, override_date, slot_time, action_type, subject_name, batch, note, updated_by, created_at';

function readStoredBatch() {
  try {
    const val = window.localStorage.getItem(BATCH_STORAGE_KEY);
    return BATCH_OPTIONS.includes(val) ? val : 'ALL';
  } catch {
    return 'ALL';
  }
}

function getBatchBadgeClass(batch) {
  switch (batch) {
    case 'A1':
      return 'border-indigo-500/35 bg-indigo-500/15 text-indigo-300';
    case 'A2':
      return 'border-cyan-500/35 bg-cyan-500/15 text-cyan-300';
    case 'A3':
      return 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300';
    default:
      return 'border-white/[0.1] bg-white/[0.05] text-slate-300';
  }
}

function TimetableSlotCard({ slot, onSelectSlot }) {
  const isCancelled = slot.overrideStatus === 'cancelled';
  const isModified = slot.overrideStatus === 'modified';
  const isExtra = slot.overrideStatus === 'extra_class';
  const isClickable = Boolean(slot.subjectCode && onSelectSlot);

  const cardBorder = isCancelled
    ? 'border-rose-500/35 bg-rose-500/[0.06]'
    : isModified
      ? 'border-amber-500/40 bg-amber-500/[0.07]'
      : isExtra
        ? 'border-cyan-500/40 bg-cyan-500/[0.08]'
        : 'border-white/[0.08] bg-[#0B101D]/80';

  const Tag = isClickable ? 'button' : 'div';

  return (
    <Tag
      {...(isClickable
        ? {
            type: 'button',
            onClick: () => onSelectSlot(slot.subjectCode),
            title: `Open ${slot.subjectCode} Syllabus & Notes`,
          }
        : {})}
      className={`w-full rounded-xl border p-3.5 text-left transition-all ${cardBorder} ${
        isClickable
          ? 'cursor-pointer hover:border-indigo-400/50 hover:bg-white/[0.04] focus:outline-none focus:ring-2 focus:ring-indigo-500/30'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-300">
          <Clock className="h-3 w-3 text-slate-400" />
          {slot.timeSlot}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {slot.subjectCode && (
            <span
              className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold"
              style={{
                backgroundColor: `${slot.accentColor || '#6366F1'}22`,
                color: slot.accentColor || '#A5B4FC',
              }}
            >
              {slot.subjectCode}
            </span>
          )}
          {isCancelled && (
            <span className="rounded-md border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-200">
              CANCELLED THIS WEEK
            </span>
          )}
          {isModified && (
            <span className="rounded-md border border-amber-500/40 bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
              UPDATED THIS WEEK
            </span>
          )}
          {isExtra && (
            <span className="rounded-md border border-cyan-500/40 bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
              EXTRA CLASS
            </span>
          )}
          <span
            className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold ${getBatchBadgeClass(
              slot.batch
            )}`}
          >
            {slot.batch === 'ALL' ? 'ALL' : `Batch ${slot.batch}`}
          </span>
        </div>
      </div>

      <p
        className={`mt-2 text-sm font-semibold leading-snug ${
          isCancelled ? 'text-slate-400 line-through' : 'text-white'
        }`}
      >
        {slot.subject}
      </p>

      {slot.originalSubject && (
        <p className="mt-0.5 text-[11px] text-slate-400 line-through">
          Was: {slot.originalSubject}
        </p>
      )}

      {slot.note && (
        <p
          className={`mt-2 rounded-lg px-2.5 py-1 text-xs ${
            isCancelled
              ? 'bg-rose-500/10 text-rose-200'
              : isModified
                ? 'bg-amber-500/10 text-amber-200'
                : 'bg-cyan-500/10 text-cyan-200'
          }`}
        >
          Note: {slot.note}
        </p>
      )}
    </Tag>
  );
}

export default function WeeklyTimetableSection({
  timetableVersion = 0,
  onSelectSlot,
}) {
  const [viewMode, setViewMode] = useState('today'); // 'today' | 'week'
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedBatch, setSelectedBatch] = useState(readStoredBatch);
  const [overrides, setOverrides] = useState([]);
  const [loadingOverrides, setLoadingOverrides] = useState(false);

  const weekDays = useMemo(() => getWeekDays(weekOffset), [weekOffset]);
  const weekStart = weekDays[0]?.dateIso;
  const weekEnd = weekDays[weekDays.length - 1]?.dateIso;
  const todayName = getTodayDayName();

  const handleBatchSelect = (batch) => {
    setSelectedBatch(batch);
    try {
      window.localStorage.setItem(BATCH_STORAGE_KEY, batch);
    } catch {
      // Ignore storage failures
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !weekStart || !weekEnd) return;

    let active = true;
    setLoadingOverrides(true);

    supabase
      .from('timetable_overrides')
      .select(OVERRIDE_COLUMNS)
      .gte('override_date', weekStart)
      .lte('override_date', weekEnd)
      .order('override_date', { ascending: true })
      .order('slot_time', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error) {
          setOverrides(data || []);
        }
        setLoadingOverrides(false);
      });

    return () => {
      active = false;
    };
  }, [weekStart, weekEnd, timetableVersion]);

  const mergedWeek = useMemo(
    () =>
      weekDays.map((day) => ({
        ...day,
        slots: mergeDaySchedule(
          day.dayName,
          day.dateIso,
          selectedBatch,
          overrides
        ),
      })),
    [weekDays, selectedBatch, overrides]
  );

  const todayEntry = useMemo(() => {
    if (weekOffset === 0) {
      return mergedWeek.find((d) => d.isToday) || null;
    }
    return mergedWeek[0] || null;
  }, [mergedWeek, weekOffset]);

  const weekLabel =
    weekOffset === 0
      ? 'Current Week'
      : weekOffset === 1
        ? 'Next Week'
        : weekOffset === -1
          ? 'Last Week'
          : `${weekDays[0]?.shortDate} – ${weekDays[5]?.shortDate}`;

  return (
    <section aria-label="Weekly Timetable" className="glass-card rounded-2xl p-5 sm:p-6">
      {/* Top Header & Meta */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-white sm:text-xl">
              Weekly Timetable
            </h2>
            <span className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-indigo-300">
              <MapPin className="h-3 w-3" />
              {TIMETABLE_META.room}
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-400">
              {TIMETABLE_META.effectiveFrom}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span>{TIMETABLE_META.program}</span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Coffee className="h-3 w-3 text-amber-400" />
              Tea: <span className="font-mono text-slate-300">{TIMETABLE_META.teaBreak}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Utensils className="h-3 w-3 text-cyan-400" />
              Lunch: <span className="font-mono text-slate-300">{TIMETABLE_META.lunchBreak}</span>
            </span>
          </div>
        </div>

        {/* Controls: Today/Full Week + Week Switcher + Batch Selector */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Today vs Full Week toggle */}
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#090D16]/80 p-1">
            <button
              type="button"
              onClick={() => setViewMode('today')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'today'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {weekOffset === 0 ? 'Today' : 'Day View'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'week'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Full Week
            </button>
          </div>

          {/* Week Switcher */}
          <div className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#090D16]/80 p-1">
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w - 1)}
              aria-label="Previous week"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              title="Jump to Current Week"
              className="inline-flex items-center gap-1.5 px-2 py-1 font-mono text-xs font-semibold text-slate-200 hover:text-cyan-300"
            >
              <Calendar className="h-3 w-3 text-cyan-400" />
              <span>{weekLabel}</span>
              <span className="hidden text-slate-500 sm:inline">
                ({weekDays[0]?.shortDate}–{weekDays[5]?.shortDate})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w + 1)}
              aria-label="Next week"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Batch Selector */}
          <div
            role="group"
            aria-label="Select lab batch"
            className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#090D16]/80 p-1"
          >
            {BATCH_OPTIONS.map((batch) => {
              const active = selectedBatch === batch;
              return (
                <button
                  key={batch}
                  type="button"
                  onClick={() => handleBatchSelect(batch)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-all ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {batch === 'ALL' ? 'All' : batch}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Overrides Status Bar */}
      {(loadingOverrides || overrides.length > 0) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          {loadingOverrides ? (
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
              <span>Checking weekly schedule updates...</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {overrides.length} authorized schedule{' '}
                {overrides.length === 1 ? 'change' : 'changes'} for this week
              </span>
            </span>
          )}
        </div>
      )}

      {/* Content */}
      <div className="mt-4">
        {viewMode === 'today' ? (
          !todayEntry ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#090D16]/50 px-5 py-8 text-center">
              <p className="text-sm font-bold text-white">
                {todayName} — No regular classes
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Enjoy the weekend! Switch to Full Week or Next Week to preview upcoming classes.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className="mt-3 inline-flex items-center rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-white/[0.08]"
              >
                View Full Week
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">
                    {todayEntry.dayName}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {todayEntry.shortDate}
                  </span>
                  {todayEntry.isToday && (
                    <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      TODAY
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {todayEntry.slots.length}{' '}
                  {todayEntry.slots.length === 1 ? 'session' : 'sessions'}
                </span>
              </div>

              {todayEntry.slots.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#090D16]/50 p-6 text-center text-xs text-slate-400">
                  No regular classes scheduled for {todayEntry.dayName}.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {todayEntry.slots.map((slot) => (
                    <TimetableSlotCard
                      key={slot.id}
                      slot={slot}
                      onSelectSlot={onSelectSlot}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {mergedWeek.map((day) => (
              <div
                key={day.dateIso}
                className={`flex flex-col rounded-2xl border p-4 ${
                  day.isToday
                    ? 'border-indigo-500/45 bg-indigo-500/[0.04]'
                    : 'border-white/[0.07] bg-[#090D16]/55'
                }`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {day.dayName}
                    </span>
                    {day.isToday && (
                      <span className="rounded bg-indigo-500/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-200">
                        TODAY
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    {day.shortDate}
                  </span>
                </div>

                {day.slots.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/[0.08] p-5 text-center text-xs text-slate-500">
                    No regular classes.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {day.slots.map((slot) => (
                      <TimetableSlotCard
                        key={slot.id}
                        slot={slot}
                        onSelectSlot={onSelectSlot}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
