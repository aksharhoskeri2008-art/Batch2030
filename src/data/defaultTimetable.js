import { SYLLABUS_DATA } from './syllabusData';

export const TIMETABLE_META = {
  program: '1st Semester B.Tech AI & DS',
  room: 'Room No. 101',
  effectiveFrom: 'W.E.F. 22-09-2026',
  teaBreak: '10:30 – 10:50 AM',
  lunchBreak: '1:20 – 2:30 PM',
};

export const BATCH_OPTIONS = ['ALL', 'A1', 'A2', 'A3'];

export const WEEK_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const STANDARD_TIME_SLOTS = [
  '8:00 AM – 10:30 AM',
  '8:50 AM – 10:30 AM',
  '10:50 AM – 11:40 AM',
  '10:50 AM – 12:30 PM',
  '10:50 AM – 1:20 PM',
  '11:40 AM – 1:20 PM',
  '12:30 PM – 1:20 PM',
  '2:30 PM – 4:10 PM',
  '2:30 PM – 5:00 PM',
];

export const DEFAULT_TIMETABLE = {
  Monday: [
    {
      id: 'mon-1',
      timeSlot: '8:50 AM – 10:30 AM',
      subjectCode: 'EE11CT01',
      subject: 'Electrical Technology (RSR)',
      batch: 'ALL',
    },
    {
      id: 'mon-2',
      timeSlot: '10:50 AM – 12:30 PM',
      subjectCode: 'PH11CT01',
      subject: 'Classical and Quantum Physics',
      batch: 'ALL',
    },
    {
      id: 'mon-3',
      timeSlot: '12:30 PM – 1:20 PM',
      subjectCode: 'DIY11CL01',
      subject: 'Design, Inno. and Do It Yourself',
      batch: 'ALL',
    },
    {
      id: 'mon-4',
      timeSlot: '2:30 PM – 4:10 PM',
      subjectCode: 'MA11CT01',
      subject: 'Adv. Calculus and Diff equation',
      batch: 'ALL',
    },
  ],
  Tuesday: [
    {
      id: 'tue-1',
      timeSlot: '8:50 AM – 10:30 AM',
      subjectCode: 'BT11CT01',
      subject: 'Biology for Engineers',
      batch: 'ALL',
    },
    {
      id: 'tue-2',
      timeSlot: '10:50 AM – 1:20 PM',
      subjectCode: 'PH11CL01',
      subject: 'Engg., Physics lab A1',
      batch: 'A1',
    },
    {
      id: 'tue-3',
      timeSlot: '10:50 AM – 1:20 PM',
      subjectCode: 'DIY11CL01',
      subject: 'Design, Inno. and Do It Yourself A2',
      batch: 'A2',
    },
    {
      id: 'tue-4',
      timeSlot: '10:50 AM – 1:20 PM',
      subjectCode: 'CS11CL01',
      subject: 'Prog. for Problem Solving lab A3 (Sankeerthana, Preshitha)',
      batch: 'A3',
    },
  ],
  Wednesday: [
    {
      id: 'wed-1',
      timeSlot: '8:00 AM – 10:30 AM',
      subjectCode: 'CS11CL01',
      subject: 'Prog. for Problem Solving lab A1 (Nagina, Jebisha)',
      batch: 'A1',
    },
    {
      id: 'wed-2',
      timeSlot: '10:50 AM – 11:40 AM',
      subjectCode: 'CS11CT01',
      subject: 'Prog. for Problem Solving',
      batch: 'ALL',
    },
    {
      id: 'wed-3',
      timeSlot: '11:40 AM – 1:20 PM',
      subjectCode: 'MA11CT01',
      subject: 'Adv. Calculus and Diff equation',
      batch: 'ALL',
    },
    {
      id: 'wed-4',
      timeSlot: '2:30 PM – 5:00 PM',
      subjectCode: 'PH11CL01',
      subject: 'Engg., Physics lab A2',
      batch: 'A2',
    },
    {
      id: 'wed-5',
      timeSlot: '2:30 PM – 5:00 PM',
      subjectCode: 'DIY11CL01',
      subject: 'Design, Inno. and Do It Yourself A3',
      batch: 'A3',
    },
  ],
  Thursday: [
    {
      id: 'thu-1',
      timeSlot: '10:50 AM – 11:40 AM',
      subjectCode: 'CS11CT01',
      subject: 'Prog. for Problem Solving',
      batch: 'ALL',
    },
    {
      id: 'thu-2',
      timeSlot: '11:40 AM – 1:20 PM',
      subjectCode: 'PH11CT01',
      subject: 'Classical and Quantum Physics',
      batch: 'ALL',
    },
  ],
  Friday: [
    {
      id: 'fri-1',
      timeSlot: '8:50 AM – 10:30 AM',
      subjectCode: 'HS11CT03',
      subject: 'Professional English',
      batch: 'ALL',
    },
    {
      id: 'fri-2',
      timeSlot: '10:50 AM – 1:20 PM',
      subjectCode: 'DIY11CL01',
      subject: 'Design, Inno. and Do It Yourself A1',
      batch: 'A1',
    },
    {
      id: 'fri-3',
      timeSlot: '10:50 AM – 1:20 PM',
      subjectCode: 'CS11CL01',
      subject: 'Prog. for Problem Solving lab A2 (Asmith, Karthik)',
      batch: 'A2',
    },
    {
      id: 'fri-4',
      timeSlot: '10:50 AM – 1:20 PM',
      subjectCode: 'PH11CL01',
      subject: 'Engg., Physics lab A3',
      batch: 'A3',
    },
  ],
  Saturday: [],
};

export function toLocalIso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekDays(weekOffset = 0) {
  const now = new Date();
  const todayIso = toLocalIso(now);
  const dayIndex = now.getDay();
  const diffToMonday = dayIndex === 0 ? -6 : 1 - dayIndex;

  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMonday + weekOffset * 7);

  return WEEK_DAYS.map((dayName, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const dateIso = toLocalIso(d);
    const shortDate = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    return {
      dayName,
      dateIso,
      shortDate,
      isToday: dateIso === todayIso,
    };
  });
}

export function getTodayDayName() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long' });
}

export function parseStartMinutes(slotTime) {
  if (!slotTime) return 9999;
  const match = String(slotTime).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 9999;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function normalizeSlotCompare(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[–—-]/g, '-');
}

function inferSubjectCode(subjectText) {
  if (!subjectText) return null;
  const upper = subjectText.toUpperCase();
  for (const code of Object.keys(SYLLABUS_DATA)) {
    if (upper.includes(code)) return code;
  }
  const lower = subjectText.toLowerCase();
  if (lower.includes('calculus')) return 'MA11CT01';
  if (lower.includes('problem solving lab')) return 'CS11CL01';
  if (lower.includes('problem solving')) return 'CS11CT01';
  if (lower.includes('physics lab')) return 'PH11CL01';
  if (lower.includes('physics')) return 'PH11CT01';
  if (lower.includes('biology')) return 'BT11CT01';
  if (lower.includes('english')) return 'HS11CT03';
  if (lower.includes('diy') || lower.includes('do it yourself') || lower.includes('design')) {
    return 'DIY11CL01';
  }
  if (lower.includes('electrical')) return 'EE11CT01';
  return null;
}

export function mergeDaySchedule(dayName, dateIso, selectedBatch, overrides) {
  const baseSlots = (DEFAULT_TIMETABLE[dayName] || []).filter(
    (slot) =>
      selectedBatch === 'ALL' ||
      slot.batch === 'ALL' ||
      slot.batch === selectedBatch
  );

  const dayOverrides = (overrides || []).filter(
    (ov) =>
      ov.override_date === dateIso &&
      (selectedBatch === 'ALL' ||
        ov.batch === 'ALL' ||
        ov.batch === selectedBatch)
  );

  const consumedOverrideIds = new Set();

  const mergedBase = baseSlots.map((slot) => {
    const slotKey = normalizeSlotCompare(slot.timeSlot);
    const matchingOv = dayOverrides.find((ov) => {
      if (consumedOverrideIds.has(ov.id)) return false;
      if (ov.action_type === 'extra_class') return false;
      const sameSlot = normalizeSlotCompare(ov.slot_time) === slotKey;
      const compatibleBatch =
        ov.batch === slot.batch || ov.batch === 'ALL' || slot.batch === 'ALL';
      return sameSlot && compatibleBatch;
    });

    if (!matchingOv) {
      return {
        id: slot.id,
        timeSlot: slot.timeSlot,
        subjectCode: slot.subjectCode,
        subject: slot.subject,
        batch: slot.batch,
        accentColor: SYLLABUS_DATA[slot.subjectCode]?.accentColor || '#6366F1',
        overrideStatus: null,
        note: null,
        originalSubject: null,
      };
    }

    consumedOverrideIds.add(matchingOv.id);

    if (matchingOv.action_type === 'cancelled') {
      return {
        id: `${slot.id}-ov-${matchingOv.id}`,
        timeSlot: slot.timeSlot,
        subjectCode: slot.subjectCode,
        subject: slot.subject,
        batch: matchingOv.batch || slot.batch,
        accentColor: SYLLABUS_DATA[slot.subjectCode]?.accentColor || '#6366F1',
        overrideStatus: 'cancelled',
        note: matchingOv.note || null,
        originalSubject: null,
      };
    }

    const updatedCode =
      inferSubjectCode(matchingOv.subject_name) || slot.subjectCode;
    return {
      id: `${slot.id}-ov-${matchingOv.id}`,
      timeSlot: matchingOv.slot_time || slot.timeSlot,
      subjectCode: updatedCode,
      subject: matchingOv.subject_name || slot.subject,
      batch: matchingOv.batch || slot.batch,
      accentColor: SYLLABUS_DATA[updatedCode]?.accentColor || '#6366F1',
      overrideStatus: 'modified',
      note: matchingOv.note || null,
      originalSubject:
        matchingOv.subject_name && matchingOv.subject_name !== slot.subject
          ? slot.subject
          : null,
    };
  });

  const extraCards = dayOverrides
    .filter((ov) => !consumedOverrideIds.has(ov.id))
    .map((ov) => {
      const inferredCode = inferSubjectCode(ov.subject_name);
      return {
        id: `ov-${ov.id}`,
        timeSlot: ov.slot_time,
        subjectCode: inferredCode,
        subject: ov.subject_name || 'Scheduled Session',
        batch: ov.batch || 'ALL',
        accentColor:
          (inferredCode && SYLLABUS_DATA[inferredCode]?.accentColor) || '#06B6D4',
        overrideStatus:
          ov.action_type === 'cancelled'
            ? 'cancelled'
            : ov.action_type === 'modified'
              ? 'modified'
              : 'extra_class',
        note: ov.note || null,
        originalSubject: null,
      };
    });

  return [...mergedBase, ...extraCards].sort(
    (a, b) => parseStartMinutes(a.timeSlot) - parseStartMinutes(b.timeSlot)
  );
}
