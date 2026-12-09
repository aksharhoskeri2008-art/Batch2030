export function toDateOnly(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

export function formatDateShort(isoInput) {
  const datePart = toDateOnly(isoInput);
  if (!datePart) return '';
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function getLocalIsoDate(offsetDays = 0) {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTimelineHeader(isoInput) {
  const datePart = toDateOnly(isoInput);
  if (!datePart) return '';
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  const monthDay = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (datePart === getLocalIsoDate(0)) return `Today · ${weekday}, ${monthDay}`;
  if (datePart === getLocalIsoDate(-1)) return `Yesterday · ${weekday}, ${monthDay}`;
  return `${weekday}, ${monthDay}`;
}

export function getSubjectMap(subjects) {
  return subjects.reduce((acc, sub) => {
    if (sub.code) acc[sub.code] = sub;
    if (sub.id) acc[sub.id] = sub;
    return acc;
  }, {});
}

export const MATERIAL_TYPE_STYLES = {
  Notes: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  Slides: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  PYQ: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Lab: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'Important Qs': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const ANNOUNCEMENT_TAG_STYLES = {
  Exam: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Lab: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Assignment: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Pinned: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  Notice: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
};
