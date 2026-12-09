import React, { Suspense, lazy, useCallback, useState } from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { useClassHubData } from './hooks/useClassHubData';
import { useAuth } from './hooks/useAuth';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import Navbar from './components/Navbar';
import OverviewView from './components/OverviewView';
import ClassTrackerView from './components/ClassTrackerView';
import NotesVaultView from './components/NotesVaultView';
import SyllabusView from './components/SyllabusView';
import ToastContainer from './components/ToastContainer';
import {
  ClassTrackerSkeleton,
  NotesVaultSkeleton,
  OverviewSkeleton,
} from './components/Skeletons';

const AuthModal = lazy(() => import('./components/AuthModal'));
const SubmitNoteModal = lazy(() => import('./components/SubmitNoteModal'));
const AdminStudioModal = lazy(() => import('./components/AdminStudioModal'));

const BATCH_INFO = {
  institution: 'UVCE',
  batch: 'Batch 2030',
  semester: 'Semester 1 · Cycle A',
};

function ModalLoadingFallback() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-card flex items-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-200">
        <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
        <span>Loading...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 200);
  const [trackerSubject, setTrackerSubject] = useState('ALL');
  const [vaultSubject, setVaultSubject] = useState('ALL');
  const [syllabusSubject, setSyllabusSubject] = useState('MA11CT01');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminStudioOpen, setIsAdminStudioOpen] = useState(false);
  const [isSubmitNoteOpen, setIsSubmitNoteOpen] = useState(false);
  const [openSubmitAfterAuth, setOpenSubmitAfterAuth] = useState(false);
  const [timetableVersion, setTimetableVersion] = useState(0);
  const [toasts, setToasts] = useState([]);

  const {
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
    refetch,
    refreshTable,
    loadMoreClassLogs,
    loadMoreNotes,
  } = useClassHubData();

  const { user, profile, signIn, signUp, signOut } = useAuth();

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = 'success', title, message }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsAdminStudioOpen(false);
      setIsSubmitNoteOpen(false);
      addToast({
        type: 'success',
        title: 'Signed out',
        message: 'You have been signed out cleanly.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Sign out failed',
        message: err?.message,
      });
    }
  };

  const handleOpenSubmitNote = () => {
    if (!user) {
      setOpenSubmitAfterAuth(true);
      setIsAuthModalOpen(true);
      return;
    }
    setIsSubmitNoteOpen(true);
  };

  const handleSignInAndResume = async (credentials) => {
    const res = await signIn(credentials);
    if (openSubmitAfterAuth) {
      setOpenSubmitAfterAuth(false);
      setIsSubmitNoteOpen(true);
    }
    return res;
  };

  const handleSignUpAndResume = async (details) => {
    const res = await signUp(details);
    if (res?.session && openSubmitAfterAuth) {
      setOpenSubmitAfterAuth(false);
      setIsSubmitNoteOpen(true);
    }
    return res;
  };

  const handleNavigateToSubject = (targetTab, subjectCode) => {
    if (targetTab === 'tracker') {
      setTrackerSubject(subjectCode);
    } else if (targetTab === 'vault') {
      setVaultSubject(subjectCode);
    } else if (targetTab === 'syllabus') {
      setSyllabusSubject(subjectCode);
    }
    setActiveTab(targetTab);
    window.scrollTo(0, 0);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo(0, 0);
  };

  const handleStudioDataChanged = useCallback(
    async (tableName) => {
      if (tableName === 'timetable_overrides') {
        setTimetableVersion((v) => v + 1);
        return;
      }
      await refreshTable(tableName);
    },
    [refreshTable]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#090D16] text-slate-100">
      <Navbar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        profile={profile}
        onOpenAuth={() => {
          setOpenSubmitAfterAuth(false);
          setIsAuthModalOpen(true);
        }}
        onSignOut={handleSignOut}
        onOpenAdminStudio={() => setIsAdminStudioOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {error && !loading && (
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <p className="text-sm font-semibold text-rose-200">
                  Failed to fetch live Supabase data
                </p>
                <p className="mt-0.5 text-xs text-rose-300/80">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={refetch}
              disabled={isRefreshing}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500/30 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading ? (
          <>
            {activeTab === 'overview' && <OverviewSkeleton />}
            {activeTab === 'tracker' && <ClassTrackerSkeleton />}
            {activeTab === 'vault' && <NotesVaultSkeleton />}
          </>
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewView
                batchInfo={BATCH_INFO}
                announcements={announcements}
                subjects={subjects}
                classLogs={classLogs}
                notesVault={notes}
                totalLogsCount={totalLogsCount}
                totalNotesCount={totalNotesCount}
                timetableVersion={timetableVersion}
                searchQuery={debouncedSearchQuery}
                onNavigateToSubject={handleNavigateToSubject}
                onSwitchTab={handleTabChange}
              />
            )}

            {activeTab === 'tracker' && (
              <ClassTrackerView
                subjects={subjects}
                classLogs={classLogs}
                totalLogsCount={totalLogsCount}
                hasMoreLogs={hasMoreLogs}
                loadingMoreLogs={loadingMoreLogs}
                onLoadMoreLogs={loadMoreClassLogs}
                selectedSubject={trackerSubject}
                onSubjectChange={setTrackerSubject}
                searchQuery={searchQuery}
                debouncedSearchQuery={debouncedSearchQuery}
                onSearchChange={setSearchQuery}
                onToast={addToast}
              />
            )}

            {activeTab === 'vault' && (
              <NotesVaultView
                subjects={subjects}
                notesVault={notes}
                totalNotesCount={totalNotesCount}
                hasMoreNotes={hasMoreNotes}
                loadingMoreNotes={loadingMoreNotes}
                onLoadMoreNotes={loadMoreNotes}
                selectedSubject={vaultSubject}
                onSubjectChange={setVaultSubject}
                searchQuery={searchQuery}
                debouncedSearchQuery={debouncedSearchQuery}
                onSearchChange={setSearchQuery}
                onOpenSubmitNote={handleOpenSubmitNote}
              />
            )}

            {activeTab === 'syllabus' && (
              <SyllabusView
                selectedCode={syllabusSubject}
                onSelectCode={setSyllabusSubject}
                notesVault={notes}
                onNavigateToSubject={handleNavigateToSubject}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-white/[0.06] bg-[#090D16]/90 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <span className="font-semibold text-slate-300">ClassHub</span> · UVCE Batch 2030 Student Academic Hub
          </p>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {isRefreshing ? 'Syncing...' : 'Supabase Connected'}
            </span>
            <button
              type="button"
              onClick={refetch}
              disabled={loading || isRefreshing}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:bg-white/[0.08] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </footer>

      {isAuthModalOpen && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => {
              setOpenSubmitAfterAuth(false);
              setIsAuthModalOpen(false);
            }}
            onSignIn={handleSignInAndResume}
            onSignUp={handleSignUpAndResume}
            onToast={addToast}
          />
        </Suspense>
      )}

      {user && isSubmitNoteOpen && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <SubmitNoteModal
            isOpen={isSubmitNoteOpen}
            onClose={() => setIsSubmitNoteOpen(false)}
            subjects={subjects}
            user={user}
            profile={profile}
            onSubmitted={() => refreshTable('notes')}
            onToast={addToast}
          />
        </Suspense>
      )}

      {profile?.role === 'admin' && isAdminStudioOpen && (
        <Suspense fallback={<ModalLoadingFallback />}>
          <AdminStudioModal
            isOpen={isAdminStudioOpen}
            onClose={() => setIsAdminStudioOpen(false)}
            profile={profile}
            subjects={subjects}
            classLogs={classLogs}
            onDataChanged={handleStudioDataChanged}
            onToast={addToast}
          />
        </Suspense>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
