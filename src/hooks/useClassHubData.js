import { useCallback, useEffect, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { toDateOnly } from '../utils/formatters';

const CACHE_KEY = 'classhub_cache_v1';
const PAGE_SIZE = 25;

const ANNOUNCEMENT_COLUMNS =
  'id, title, details, due_date, tag, is_active, created_at';
const SUBJECT_COLUMNS =
  'id, code, name, short_name, faculty_name, accent_color, created_at';
const CLASS_LOG_COLUMNS =
  'id, subject_id, class_date, topic_covered, resource_url, created_by, created_at, subjects(code, name, short_name, accent_color)';
const NOTE_COLUMNS =
  'id, subject_id, module_no, title, material_type, resource_url, uploaded_by, uploader_name, status, created_at, subjects(code, name, short_name, accent_color)';

function normalizeSubject(row) {
  return {
    id: row.id,
    code: row.code || 'SUB',
    name: row.name || 'Untitled Subject',
    shortName: row.short_name || row.code || 'Subject',
    faculty: row.faculty_name || 'Faculty TBA',
    credits: typeof row.credits === 'number' ? row.credits : null,
    room: row.room || null,
    accentColor: row.accent_color || '#6366F1',
    syllabusProgress:
      typeof row.syllabus_progress === 'number' ? row.syllabus_progress : null,
  };
}

function normalizeAnnouncement(row) {
  return {
    id: row.id,
    title: row.title || 'Announcement',
    description: row.details || '',
    tag: row.tag || 'Notice',
    dueDate: row.due_date || null,
    subjectCode: 'ALL',
    priority: row.tag === 'Exam' || row.tag === 'Pinned' ? 'high' : 'normal',
    link: null,
    createdAt: row.created_at,
  };
}

function normalizeResources(row) {
  if (row.resource_url) {
    return [
      {
        label: 'Class Resource',
        type: 'drive',
        url: row.resource_url,
      },
    ];
  }
  return [];
}

function normalizeClassLog(row) {
  const joinedSubject = row.subjects || null;
  const dateStr = toDateOnly(row.class_date || row.created_at);
  const rawTopic = row.topic_covered || 'Class Session';

  let parsedTopic = rawTopic;
  let parsedHomework = null;

  if (typeof rawTopic === 'string') {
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
    timeSlot: null,
    subjectId: row.subject_id || null,
    subjectCode: joinedSubject?.code || 'GEN',
    subjectName: joinedSubject?.name || null,
    subjectShortName: joinedSubject?.short_name || joinedSubject?.code || 'Class',
    accentColor: joinedSubject?.accent_color || '#6366F1',
    module: null,
    topic: parsedTopic,
    summary: '',
    homework: parsedHomework,
    homeworkDue: null,
    loggedBy: 'Class Rep',
    resources: normalizeResources(row),
  };
}

function normalizeNote(row) {
  const joinedSubject = row.subjects || null;
  const rawMod = row.module_no;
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
    subjectCode: joinedSubject?.code || 'GEN',
    subjectName: joinedSubject?.name || null,
    subjectShortName: joinedSubject?.short_name || joinedSubject?.code || null,
    accentColor: joinedSubject?.accent_color || '#6366F1',
    module: formattedModule,
    moduleNo: rawMod ?? null,
    type: row.material_type || 'Notes',
    uploader: row.uploader_name || 'Contributor',
    uploadedAt: toDateOnly(row.created_at),
    verified: row.status === 'approved',
    sizeLabel: null,
    description: '',
    url: row.resource_url || '#',
  };
}

function readCache() {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload) {
  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        ...payload,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function clearClassHubCache() {
  try {
    window.sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore
  }
}

export function useClassHubData() {
  const initialCacheRef = useRef(readCache());
  const hasCache = Boolean(initialCacheRef.current);

  const [announcements, setAnnouncements] = useState(
    () => initialCacheRef.current?.announcements || []
  );
  const [subjects, setSubjects] = useState(
    () => initialCacheRef.current?.subjects || []
  );
  const [classLogs, setClassLogs] = useState(
    () => initialCacheRef.current?.classLogs || []
  );
  const [notes, setNotes] = useState(
    () => initialCacheRef.current?.notes || []
  );
  const [hasMoreLogs, setHasMoreLogs] = useState(
    () => Boolean(initialCacheRef.current?.hasMoreLogs)
  );
  const [hasMoreNotes, setHasMoreNotes] = useState(
    () => Boolean(initialCacheRef.current?.hasMoreNotes)
  );
  const [totalLogsCount, setTotalLogsCount] = useState(
    () => initialCacheRef.current?.totalLogsCount ?? null
  );
  const [totalNotesCount, setTotalNotesCount] = useState(
    () => initialCacheRef.current?.totalNotesCount ?? null
  );

  const [loading, setLoading] = useState(!hasCache);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingMoreLogs, setLoadingMoreLogs] = useState(false);
  const [loadingMoreNotes, setLoadingMoreNotes] = useState(false);
  const [error, setError] = useState(null);

  // Keep latest state snapshot in a ref so targeted refreshes write accurate cache
  const snapshotRef = useRef({
    announcements,
    subjects,
    classLogs,
    notes,
    hasMoreLogs,
    hasMoreNotes,
    totalLogsCount,
    totalNotesCount,
  });

  useEffect(() => {
    snapshotRef.current = {
      announcements,
      subjects,
      classLogs,
      notes,
      hasMoreLogs,
      hasMoreNotes,
      totalLogsCount,
      totalNotesCount,
    };
  }, [
    announcements,
    subjects,
    classLogs,
    notes,
    hasMoreLogs,
    hasMoreNotes,
    totalLogsCount,
    totalNotesCount,
  ]);

  const fetchAll = useCallback(async ({ background = false } = {}) => {
    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are missing.'
      );
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    if (background) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [annRes, subRes, logRes, noteRes] = await Promise.all([
        supabase
          .from('announcements')
          .select(ANNOUNCEMENT_COLUMNS)
          .eq('is_active', true)
          .order('created_at', { ascending: false }),
        supabase
          .from('subjects')
          .select(SUBJECT_COLUMNS)
          .order('code', { ascending: true }),
        supabase
          .from('class_logs')
          .select(CLASS_LOG_COLUMNS, { count: 'exact' })
          .order('class_date', { ascending: false })
          .order('created_at', { ascending: false })
          .range(0, PAGE_SIZE - 1),
        supabase
          .from('notes')
          .select(NOTE_COLUMNS, { count: 'exact' })
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .range(0, PAGE_SIZE - 1),
      ]);

      const firstError =
        annRes.error || subRes.error || logRes.error || noteRes.error;
      if (firstError) {
        throw new Error(firstError.message || 'Failed to load data from Supabase.');
      }

      const nextAnnouncements = (annRes.data || []).map(normalizeAnnouncement);
      const nextSubjects = (subRes.data || []).map(normalizeSubject);
      const nextLogs = (logRes.data || []).map(normalizeClassLog);
      const nextNotes = (noteRes.data || []).map(normalizeNote);

      const nextLogsTotal = logRes.count ?? nextLogs.length;
      const nextNotesTotal = noteRes.count ?? nextNotes.length;
      const nextHasMoreLogs = nextLogsTotal > nextLogs.length;
      const nextHasMoreNotes = nextNotesTotal > nextNotes.length;

      setAnnouncements(nextAnnouncements);
      setSubjects(nextSubjects);
      setClassLogs(nextLogs);
      setNotes(nextNotes);
      setTotalLogsCount(nextLogsTotal);
      setTotalNotesCount(nextNotesTotal);
      setHasMoreLogs(nextHasMoreLogs);
      setHasMoreNotes(nextHasMoreNotes);

      writeCache({
        announcements: nextAnnouncements,
        subjects: nextSubjects,
        classLogs: nextLogs,
        notes: nextNotes,
        totalLogsCount: nextLogsTotal,
        totalNotesCount: nextNotesTotal,
        hasMoreLogs: nextHasMoreLogs,
        hasMoreNotes: nextHasMoreNotes,
      });
    } catch (err) {
      setError(err?.message || 'Unable to connect to Supabase.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Targeted table refresh after Admin Studio or Note submission writes
  const refreshTable = useCallback(
    async (tableName) => {
      if (!isSupabaseConfigured || !supabase) return;
      if (!tableName) {
        clearClassHubCache();
        return fetchAll({ background: true });
      }

      clearClassHubCache();
      setIsRefreshing(true);
      setError(null);

      try {
        const snap = snapshotRef.current;

        if (tableName === 'announcements') {
          const { data, error: err } = await supabase
            .from('announcements')
            .select(ANNOUNCEMENT_COLUMNS)
            .eq('is_active', true)
            .order('created_at', { ascending: false });
          if (err) throw err;
          const nextAnnouncements = (data || []).map(normalizeAnnouncement);
          setAnnouncements(nextAnnouncements);
          writeCache({ ...snap, announcements: nextAnnouncements });
        } else if (tableName === 'subjects') {
          const { data, error: err } = await supabase
            .from('subjects')
            .select(SUBJECT_COLUMNS)
            .order('code', { ascending: true });
          if (err) throw err;
          const nextSubjects = (data || []).map(normalizeSubject);
          setSubjects(nextSubjects);
          writeCache({ ...snap, subjects: nextSubjects });
        } else if (tableName === 'class_logs') {
          const upper = Math.max(PAGE_SIZE - 1, snap.classLogs.length - 1);
          const { data, count, error: err } = await supabase
            .from('class_logs')
            .select(CLASS_LOG_COLUMNS, { count: 'exact' })
            .order('class_date', { ascending: false })
            .order('created_at', { ascending: false })
            .range(0, upper);
          if (err) throw err;
          const nextLogs = (data || []).map(normalizeClassLog);
          const nextTotal = count ?? nextLogs.length;
          const nextHasMore = nextTotal > nextLogs.length;
          setClassLogs(nextLogs);
          setTotalLogsCount(nextTotal);
          setHasMoreLogs(nextHasMore);
          writeCache({
            ...snap,
            classLogs: nextLogs,
            totalLogsCount: nextTotal,
            hasMoreLogs: nextHasMore,
          });
        } else if (tableName === 'notes') {
          const upper = Math.max(PAGE_SIZE - 1, snap.notes.length - 1);
          const { data, count, error: err } = await supabase
            .from('notes')
            .select(NOTE_COLUMNS, { count: 'exact' })
            .eq('status', 'approved')
            .order('created_at', { ascending: false })
            .range(0, upper);
          if (err) throw err;
          const nextNotes = (data || []).map(normalizeNote);
          const nextTotal = count ?? nextNotes.length;
          const nextHasMore = nextTotal > nextNotes.length;
          setNotes(nextNotes);
          setTotalNotesCount(nextTotal);
          setHasMoreNotes(nextHasMore);
          writeCache({
            ...snap,
            notes: nextNotes,
            totalNotesCount: nextTotal,
            hasMoreNotes: nextHasMore,
          });
        }
      } catch (err) {
        setError(err?.message || `Unable to refresh ${tableName}.`);
      } finally {
        setIsRefreshing(false);
      }
    },
    [fetchAll]
  );

  const loadMoreClassLogs = useCallback(async () => {
    if (!supabase || loadingMoreLogs || !hasMoreLogs) return;
    setLoadingMoreLogs(true);
    try {
      const start = snapshotRef.current.classLogs.length;
      const end = start + PAGE_SIZE - 1;
      const { data, count, error: err } = await supabase
        .from('class_logs')
        .select(CLASS_LOG_COLUMNS, { count: 'exact' })
        .order('class_date', { ascending: false })
        .order('created_at', { ascending: false })
        .range(start, end);
      if (err) throw err;

      const batch = (data || []).map(normalizeClassLog);
      const existingIds = new Set(snapshotRef.current.classLogs.map((c) => c.id));
      const merged = [
        ...snapshotRef.current.classLogs,
        ...batch.filter((c) => !existingIds.has(c.id)),
      ];
      const nextTotal = count ?? merged.length;
      const nextHasMore = nextTotal > merged.length;

      setClassLogs(merged);
      setTotalLogsCount(nextTotal);
      setHasMoreLogs(nextHasMore);
      writeCache({
        ...snapshotRef.current,
        classLogs: merged,
        totalLogsCount: nextTotal,
        hasMoreLogs: nextHasMore,
      });
    } catch (err) {
      setError(err?.message || 'Failed to load more class logs.');
    } finally {
      setLoadingMoreLogs(false);
    }
  }, [loadingMoreLogs, hasMoreLogs]);

  const loadMoreNotes = useCallback(async () => {
    if (!supabase || loadingMoreNotes || !hasMoreNotes) return;
    setLoadingMoreNotes(true);
    try {
      const start = snapshotRef.current.notes.length;
      const end = start + PAGE_SIZE - 1;
      const { data, count, error: err } = await supabase
        .from('notes')
        .select(NOTE_COLUMNS, { count: 'exact' })
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .range(start, end);
      if (err) throw err;

      const batch = (data || []).map(normalizeNote);
      const existingIds = new Set(snapshotRef.current.notes.map((n) => n.id));
      const merged = [
        ...snapshotRef.current.notes,
        ...batch.filter((n) => !existingIds.has(n.id)),
      ];
      const nextTotal = count ?? merged.length;
      const nextHasMore = nextTotal > merged.length;

      setNotes(merged);
      setTotalNotesCount(nextTotal);
      setHasMoreNotes(nextHasMore);
      writeCache({
        ...snapshotRef.current,
        notes: merged,
        totalNotesCount: nextTotal,
        hasMoreNotes: nextHasMore,
      });
    } catch (err) {
      setError(err?.message || 'Failed to load more notes.');
    } finally {
      setLoadingMoreNotes(false);
    }
  }, [loadingMoreNotes, hasMoreNotes]);

  useEffect(() => {
    fetchAll({ background: hasCache });
  }, [fetchAll, hasCache]);

  return {
    announcements,
    subjects,
    classLogs,
    notes,
    hasMoreLogs,
    hasMoreNotes,
    totalLogsCount,
    totalNotesCount,
    loading,
    isRefreshing,
    loadingMoreLogs,
    loadingMoreNotes,
    error,
    refetch: () => fetchAll({ background: true }),
    refreshTable,
    loadMoreClassLogs,
    loadMoreNotes,
  };
}
