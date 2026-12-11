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
import { getHighlightedSlotId } from '../utils/formatters';

const OVERRIDE_COLUMNS =
  'id, override_date, slot_time, action_type, subject_name, batch, note, updated_by, created_at';

function getBatchBadgeClass(batch) {
  switch (batch) {
    case 'A1':
      return 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/50 dark:bg-indigo-950/50 dark:text-indigo-300';
    case 'A2':
      return 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/50 dark:bg-sky-950/50 dark:text-sky-300';
    case 'A3':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300';
    default:
      return 'border-[#EFECE6] bg-[#F6F6F3] text-[#737373] dark:border-[#2C2A24] dark:bg-[#25231F] dark:text-[#A19E95]';
  }
}

function TimetableSlotCard({ slot, isHighlighted, onSelectSlot }) {
  const isCancelled = slot.overrideStatus === 'cancelled';
  const isModified = slot.overrideStatus === 'modified';
  const isExtra = slot.overrideStatus === 'extra_class';
  const isClickable = Boolean(slot.subjectCode && onSelectSlot);

  const cardBorder = isCancelled
    ? 'border-rose-200 bg-[#FEE2E2]/45 dark:border-red-900/50 dark:bg-red-950/30'
    : isModified
      ? 'border-[#FFCD71] bg-[#FFF7E8]/70 dark:border-amber-800/50 dark:bg-amber-950/30'
      : isExtra
        ? 'border-emerald-200 bg-[#DCFCE7]/45 dark:border-emerald-800/50 dark:bg-emerald-950/30'
        : isHighlighted
          ? 'border-[#FFCD71] bg-[#FFF7E8] dark:border-[#4A3B22] dark:bg-[#2B2316]'
          : 'border-[#EFECE6] bg-white dark:border-[#2C2A24] dark:bg-[#161512]';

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
          ? 'cursor-pointer hover:border-[#F5A623] hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-[#FFCD71] dark:hover:border-[#FFCD71]'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#737373] dark:text-[#A19E95]">
          <Clock className="h-3 w-3 text-[#F5A623]" />
          {slot.timeSlot}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {slot.subjectCode && (
            <span className="rounded-md bg-[#FFF7E8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#734A00] ring-1 ring-[#FDE6BD] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]">
              {slot.subjectCode}
            </span>
          )}
          {isCancelled && (
            <span className="rounded-md border border-rose-200 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#B01212] dark:border-red-900/50 dark:bg-red-950/60 dark:text-red-300">
              CANCELLED THIS WEEK
            </span>
          )}
          {isModified && (
            <span className="rounded-md border border-[#FFCD71] bg-[#FFF7E8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#734A00] dark:border-amber-800/50 dark:bg-amber-950/60 dark:text-amber-300">
              UPDATED THIS WEEK
            </span>
          )}
          {isExtra && (
            <span className="rounded-md border border-emerald-200 bg-[#DCFCE7] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#15803D] dark:border-emerald-800/50 dark:bg-emerald-950/60 dark:text-emerald-300">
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
          isCancelled
            ? 'text-[#737373] line-through dark:text-[#8A877F]'
            : 'text-[#131313] dark:text-[#F5F4F0]'
        }`}
      >
        {slot.subject}
      </p>

      {slot.originalSubject && (
        <p className="mt-0.5 text-[11px] text-[#737373] line-through dark:text-[#A19E95]">
          Was: {slot.originalSubject}
        </p>
      )}

      {slot.note && (
        <p
          className={`mt-2 rounded-lg px-2.5 py-1 text-xs ${
            isCancelled
              ? 'bg-[#FEE2E2] text-[#B01212] dark:bg-red-950/50 dark:text-red-300'
              : isModified
                ? 'bg-[#FFF7E8] text-[#734A00] dark:bg-amber-950/50 dark:text-amber-300'
                : 'bg-[#DCFCE7] text-[#15803D] dark:bg-emerald-950/50 dark:text-emerald-300'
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
  selectedBatch = 'ALL',
  onBatchChange,
  onSelectSlot,
}) {
  const [viewMode, setViewMode] = useState('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [overrides, setOverrides] = useState([]);
  const [loadingOverrides, setLoadingOverrides] = useState(false);

  const weekDays = useMemo(() => getWeekDays(weekOffset), [weekOffset]);
  const weekStart = weekDays[0]?.dateIso;
  const weekEnd = weekDays[weekDays.length - 1]?.dateIso;
  const todayName = getTodayDayName();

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
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#131313] dark:text-[#F5F4F0] sm:text-[26px]">
          Weekly Timetable
        </h1>
        <p className="text-sm text-[#737373] dark:text-[#A19E95]">
          Click any subject slot to jump directly to its official syllabus &amp; notes.
        </p>
      </div>

      <section
        aria-label="Weekly Timetable"
        className="bento-card rounded-2xl p-5 sm:p-6"
      >
        {/* Top Header & Meta */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFECE6] pb-4 dark:border-[#2C2A24] lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#FDE6BD] bg-[#FFF7E8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#734A00] dark:border-[#4A3B22] dark:bg-[#2B2316] dark:text-[#FFCD71]">
                <MapPin className="h-3 w-3 text-[#F5A623]" />
                {TIMETABLE_META.room}
              </span>
              <span className="rounded-lg border border-[#EFECE6] bg-[#F6F6F3] px-2 py-0.5 font-mono text-[11px] text-[#737373] dark:border-[#2C2A24] dark:bg-[#161512] dark:text-[#A19E95]">
                {TIMETABLE_META.effectiveFrom}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#737373] dark:text-[#A19E95]">
              <span className="font-medium text-[#131313] dark:text-[#F5F4F0]">
                {TIMETABLE_META.program}
              </span>
              <span className="inline-flex items-center gap-1">
                <Coffee className="h-3.5 w-3.5 text-[#F5A623]" />
                Tea:{' '}
                <span className="font-mono text-[#131313] dark:text-[#F5F4F0]">
                  {TIMETABLE_META.teaBreak}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Utensils className="h-3.5 w-3.5 text-[#734A00] dark:text-[#FFCD71]" />
                Lunch:{' '}
                <span className="font-mono text-[#131313] dark:text-[#F5F4F0]">
                  {TIMETABLE_META.lunchBreak}
                </span>
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-[#EFECE6] bg-[#F6F6F3] p-1 dark:border-[#2C2A24] dark:bg-[#161512]">
              <button
                type="button"
                onClick={() => setViewMode('today')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === 'today'
                    ? 'bg-white text-[#131313] shadow-xs dark:bg-[#2B2316] dark:text-[#FFCD71]'
                    : 'text-[#737373] hover:text-[#131313] dark:text-[#A19E95] dark:hover:text-[#F5F4F0]'
                }`}
              >
                {weekOffset === 0 ? 'Today' : 'Day View'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === 'week'
                    ? 'bg-white text-[#131313] shadow-xs dark:bg-[#2B2316] dark:text-[#FFCD71]'
                    : 'text-[#737373] hover:text-[#131313] dark:text-[#A19E95] dark:hover:text-[#F5F4F0]'
                }`}
              >
                Full Week
              </button>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-[#EFECE6] bg-[#F6F6F3] p-1 dark:border-[#2C2A24] dark:bg-[#161512]">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                aria-label="Previous week"
                className="rounded-lg p-1.5 text-[#737373] transition-colors hover:bg-white hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                title="Jump to Current Week"
                className="inline-flex items-center gap-1.5 px-2 py-1 font-mono text-xs font-semibold text-[#131313] hover:text-[#734A00] dark:text-[#F5F4F0] dark:hover:text-[#FFCD71]"
              >
                <Calendar className="h-3 w-3 text-[#F5A623]" />
                <span>{weekLabel}</span>
                <span className="hidden text-[#737373] dark:text-[#A19E95] sm:inline">
                  ({weekDays[0]?.shortDate}–{weekDays[5]?.shortDate})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                aria-label="Next week"
                className="rounded-lg p-1.5 text-[#737373] transition-colors hover:bg-white hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              role="group"
              aria-label="Select lab batch"
              className="inline-flex items-center gap-1 rounded-xl border border-[#EFECE6] bg-[#F6F6F3] p-1 dark:border-[#2C2A24] dark:bg-[#161512]"
            >
              {BATCH_OPTIONS.map((batch) => {
                const active = selectedBatch === batch;
                return (
                  <button
                    key={batch}
                    type="button"
                    onClick={() => onBatchChange?.(batch)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#FFF7E8] text-[#734A00] ring-1 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]'
                        : 'text-[#737373] hover:text-[#131313] dark:text-[#A19E95] dark:hover:text-[#F5F4F0]'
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
              <span className="inline-flex items-center gap-1.5 text-[#737373] dark:text-[#A19E95]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#F5A623]" />
                <span>Checking weekly schedule updates...</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#734A00] dark:text-[#FFCD71]">
                <Sparkles className="h-3.5 w-3.5 text-[#F5A623]" />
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
              <div className="rounded-2xl border border-dashed border-[#E8E5DF] bg-[#FBFBF9] px-5 py-8 text-center dark:border-[#322F28] dark:bg-[#161512]">
                <p className="text-sm font-bold text-[#131313] dark:text-[#F5F4F0]">
                  {todayName} — No regular classes
                </p>
                <p className="mt-1 text-xs text-[#737373] dark:text-[#A19E95]">
                  Enjoy the weekend! Switch to Full Week or Next Week to preview upcoming classes.
                </p>
                <button
                  type="button"
                  onClick={() => setViewMode('week')}
                  className="mt-3 inline-flex items-center rounded-xl bg-[#FFF7E8] px-3.5 py-1.5 text-xs font-semibold text-[#734A00] ring-1 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]"
                >
                  View Full Week
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#131313] dark:text-[#F5F4F0]">
                      {todayEntry.dayName}
                    </span>
                    <span className="font-mono text-xs text-[#737373] dark:text-[#A19E95]">
                      {todayEntry.shortDate}
                    </span>
                    {todayEntry.isToday && (
                      <span className="rounded-md bg-[#FFF7E8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#734A00] ring-1 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]">
                        TODAY
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[#737373] dark:text-[#A19E95]">
                    {todayEntry.slots.length}{' '}
                    {todayEntry.slots.length === 1 ? 'session' : 'sessions'}
                  </span>
                </div>

                {todayEntry.slots.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#E8E5DF] bg-[#FBFBF9] p-6 text-center text-xs text-[#737373] dark:border-[#322F28] dark:bg-[#161512] dark:text-[#A19E95]">
                    No regular classes scheduled for {todayEntry.dayName}.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {todayEntry.slots.map((slot) => (
                      <TimetableSlotCard
                        key={slot.id}
                        slot={slot}
                        isHighlighted={
                          slot.id ===
                          getHighlightedSlotId(
                            todayEntry.slots,
                            todayEntry.isToday
                          )
                        }
                        onSelectSlot={onSelectSlot}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {mergedWeek.map((day) => {
                const activeSlotId = getHighlightedSlotId(day.slots, day.isToday);
                return (
                  <div
                    key={day.dateIso}
                    className={`flex flex-col rounded-2xl border p-4 ${
                      day.isToday
                        ? 'border-[#FFCD71] bg-[#FFF7E8]/40 dark:border-[#4A3B22] dark:bg-[#2B2316]/35'
                        : 'border-[#EFECE6] bg-[#FBFBF9] dark:border-[#2C2A24] dark:bg-[#161512]'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between border-b border-[#EFECE6] pb-2.5 dark:border-[#2C2A24]">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#131313] dark:text-[#F5F4F0]">
                          {day.dayName}
                        </span>
                        {day.isToday && (
                          <span className="rounded bg-[#FFF7E8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#734A00] ring-1 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]">
                            TODAY
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs text-[#737373] dark:text-[#A19E95]">
                        {day.shortDate}
                      </span>
                    </div>

                    {day.slots.length === 0 ? (
                      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#E8E5DF] bg-white/60 p-5 text-center text-xs text-[#737373] dark:border-[#322F28] dark:bg-[#1C1B18]/60 dark:text-[#A19E95]">
                        No regular classes.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {day.slots.map((slot) => (
                          <TimetableSlotCard
                            key={slot.id}
                            slot={slot}
                            isHighlighted={slot.id === activeSlotId}
                            onSelectSlot={onSelectSlot}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
