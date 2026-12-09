import React, { useEffect, useRef } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  CalendarClock,
  FolderKanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  Search,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tracker', label: 'Class Tracker', icon: CalendarClock },
  { id: 'vault', label: 'Notes Vault', icon: FolderKanban },
  { id: 'syllabus', label: 'Syllabus', icon: BookOpen },
];

export default function Navbar({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  user,
  profile,
  onOpenAuth,
  onSignOut,
  onOpenAdminStudio,
}) {
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isAdmin = profile?.role === 'admin';
  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email || 'Student';
  const roleLabel = isAdmin ? 'ADMIN' : 'STUDENT';

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090D16]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Primary bar */}
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('overview')}
            className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none sm:gap-3"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 p-[1px] shadow-lg shadow-indigo-500/20 transition-transform group-hover:scale-105 sm:h-10 sm:w-10">
              <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0B101D]">
                <BookOpenCheck className="h-5 w-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-white sm:text-lg">
                  ClassHub
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-300 xl:inline-flex">
                  <Sparkles className="h-2.5 w-2.5" />
                  UVCE ’30
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Daily Class Tracker &amp; Notes
              </p>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1 md:flex"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all lg:px-3.5 ${
                    isActive
                      ? 'bg-indigo-500/20 text-white shadow-sm ring-1 ring-indigo-500/40'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-cyan-400' : 'text-slate-400'
                    }`}
                  />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Search & Auth Controls */}
          <div className="flex items-center gap-2">
            <div className="relative hidden lg:block lg:w-48 xl:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search topics, notes..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#111827]/90 py-1.5 pl-9 pr-12 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  ⌘K
                </kbd>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdminStudio}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:brightness-110 sm:px-3 sm:py-2"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span className="whitespace-nowrap">Admin Studio</span>
                  </button>
                )}

                <div className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 sm:flex">
                  <span className="max-w-[110px] truncate text-xs font-semibold text-slate-100">
                    {displayName}
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      isAdmin
                        ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40'
                        : 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30'
                    }`}
                  >
                    {roleLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sign Out"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 sm:px-3 sm:py-2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-100 transition-all hover:border-indigo-400/50 hover:bg-indigo-500/15 sm:px-3.5 sm:py-2 sm:text-sm"
              >
                <LogIn className="h-4 w-4 text-cyan-400" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile/Tablet user bar + search + tab strip */}
        <div className="flex flex-col gap-2.5 pb-3 md:hidden">
          {user && (
            <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-1.5">
              <span className="truncate text-xs font-semibold text-slate-200">
                {displayName}
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  isAdmin
                    ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40'
                    : 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30'
                }`}
              >
                {roleLabel}
              </span>
            </div>
          )}

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search topics, subject codes, notes..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#111827]/90 py-2 pl-9 pr-9 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <nav
            aria-label="Mobile Navigation"
            className="grid grid-cols-4 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-500/20 text-white ring-1 ring-indigo-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-cyan-400' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
