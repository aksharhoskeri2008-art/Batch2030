import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { toDateOnly } from '../utils/formatters';

function normalizeSubject(row) {
  return {
    id: row.id,
    code: row.code || 'SUB',
    name: row.name || 'Untitled Subject',
    shortName: row.short_name || row.shortName || row.code || 'Subject',
    faculty: row.faculty_name || row.faculty || row.instructor || 'Faculty TBA',
    credits: typeof row.credits === 'number' ? row.credits : null,
    room: row.room || row.classroom || null,
    accentColor: row.accent_color || row.accentColor || '#6366F1',
    syllabusProgress:
      typeof row.syllabus_progress === 'number' ? row.syllabus_progress : null,
  };
}

function normalizeAnnouncement(row) {
  return {
    id: row.id,
    title: row.title || 'Announcement',
    description: row.details || row.description || row.body || '',
    tag: row.tag || 'Notice',
    dueDate: row.due_date || row.dueDate || null,
    subjectCode: row.subject_code || row.subjectCode || 'ALL',
    priority: row.priority || (row.tag === 'Exam' || row.tag === 'Pinned' ? 'high' : 'normal'),
    link: row.link || row.url || row.resource_url || null,
    createdAt: row.created_at,
  };
}

function normalizeResources(row) {
  if (Array.isArray(row.resources) && row.resources.length > 0) {
    return row.resources.map((res, idx) =>
      typeof res === 'string'
        ? { label: `Resource ${idx + 1}`, type: 'drive', url: res }
        : {
            label: res.label || res.name || 'Open Link',
            type: res.type || 'drive',
            url: res.url || res.link || '#',
          }
    );
  }

  const list = [];
  if (row.resource_url) {
    list.push({
      label: row.resource_label || 'Class Resource',
      type: 'drive',
      url: row.resource_url,
    });
  }
  if (row.board_photo_url) {
    list.push({
      label: 'Board Photo',
      type: 'board',
      url: row.board_photo_url,
    });
  }
  if (row.slides_url) {
    list.push({
      label: 'Lecture Slides',
      type: 'slides',
      url: row.slides_url,
    });
  }
  if (row.drive_url) {
    list.push({
      label: 'Drive Link',
      type: 'drive',
      url: row.drive_url,
    });
  }
  return list;
}

function normalizeClassLog(row) {
  const joinedSubject = row.subjects || null;
  const dateStr = toDateOnly(row.class_date || row.date || row.created_at);
  const rawTopic =
    row.topic_covered || row.topic || row.title || 'Class Session';

  let parsedTopic = rawTopic;
  let parsedHomework = row.homework || row.assignment || null;

  if (!parsedHomework && typeof rawTopic === 'string') {
    const marker = '\n\nHomework: ';
    const idx = rawTopic.indexOf(marker);
    if (idx !== -1) {
      parsedTopic = rawTopic.slice(0, idx).trim();
      parsedHomework = rawTopic.slice(idx + marker.length).trim();
    }
  }

  return {
    id: row.id,
    date: dateStr,
    timeSlot: row.time_slot || row.timeSlot || row.period || null,
    subjectId: row.subject_id || null,
    subjectCode: joinedSubject?.code || row.subject_code || 'GEN',
    subjectName: joinedSubject?.name || null,
    subjectShortName:
      joinedSubject?.short_name || joinedSubject?.code || row.subject_code || 'Class',
    accentColor: joinedSubject?.accent_color || '#6366F1',
    module: row.module || (row.module_number ? `Mod ${row.module_number}` : null),
    topic: parsedTopic,
    summary: row.summary || row.details || row.description || '',
    homework: parsedHomework,
    homeworkDue: row.homework_due || row.due_date || null,
    loggedBy: row.logged_by || row.created_by_name || 'Class Rep',
    resources: normalizeResources(row),
  };
}

function normalizeNote(row) {
  const joinedSubject = row.subjects || null;
  const rawMod = row.module_no ?? row.module_number ?? row.module;
  const formattedModule =
    rawMod !== null &&
    rawMod !== undefined &&
    (typeof rawMod === 'number' || /^\d+$/.test(String(rawMod)))
      ? `Mod ${rawMod}`
      : rawMod || 'General';

  return {
    id: row.id,
    title: row.title || 'Untitled Resource',
    subjectId: row.subject_id || null,
    subjectCode: joinedSubject?.code || row.subject_code || 'GEN',
    subjectName: joinedSubject?.name || null,
    subjectShortName: joinedSubject?.short_name || joinedSubject?.code || null,
    accentColor: joinedSubject?.accent_color || '#6366F1',
    module: formattedModule,
    moduleNo: rawMod ?? null,
    type: row.material_type || row.type || 'Notes',
    uploader: row.uploader_name || row.uploader || row.author || 'Contributor',
    uploadedAt: toDateOnly(row.created_at),
    verified:
      row.status === 'approved' ||
      Boolean(row.is_verified) ||
      Boolean(row.verified),
    sizeLabel: row.file_size || row.size_label || row.pages_label || null,
    description: row.description || row.details || row.summary || '',
    url: row.resource_url || row.file_url || row.url || row.drive_url || '#',
  };
}

export function useClassHubData() {
  const [announcements, setAnnouncements] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classLogs, setClassLogs] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async ({ refresh = false } = {}) => {
    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are missing.'
      );
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    if (refresh) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [annRes, subRes, logRes, noteRes] = await Promise.all([
        supabase
          .from('announcements')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false }),
        supabase.from('subjects').select('*').order('code', { ascending: true }),
        supabase
          .from('class_logs')
          .select('*, subjects(code, name, short_name, accent_color)')
          .order('class_date', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('notes')
          .select('*, subjects(code, name, short_name, accent_color)')
          .eq('status', 'approved')
          .order('created_at', { ascending: false }),
      ]);

      const firstError =
        annRes.error || subRes.error || logRes.error || noteRes.error;
      if (firstError) {
        throw new Error(firstError.message || 'Failed to load data from Supabase.');
      }

      setAnnouncements((annRes.data || []).map(normalizeAnnouncement));
      setSubjects((subRes.data || []).map(normalizeSubject));
      setClassLogs((logRes.data || []).map(normalizeClassLog));
      setNotes((noteRes.data || []).map(normalizeNote));
    } catch (err) {
      setError(err?.message || 'Unable to connect to Supabase.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    announcements,
    subjects,
    classLogs,
    notes,
    loading,
    isRefreshing,
    error,
    refetch: () => fetchAll({ refresh: true }),
  };
}
