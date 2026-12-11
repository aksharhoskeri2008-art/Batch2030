import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  Calendar,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Shield,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { BATCH_OPTIONS } from '../data/defaultTimetable';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timetable', label: 'Weekly Timetable', icon: Calendar },
  { id: 'tracker', label: 'Class Tracker', icon: CalendarClock },
  { id: 'vault', label: 'Notes Vault', icon: FolderKanban },
  { id: 'syllabus', label: 'Syllabus', icon: BookOpen },
];

function getInitials(name, email) {
  const source = (name || email || 'S').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function Sidebar({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  selectedBatch,
  onBatchChange,
  isDark,
  onToggleTheme,
  user,
  profile,
  onOpenAuth,
  onSignOut,
  onOpenAdminStudio,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchInputRef = useRef(null);
  const mobileSearchRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const targetTag = document.activeElement?.tagName?.toLowerCase();
      const isTyping =
        targetTag === 'input' ||
        targetTag === 'textarea' ||
        targetTag === 'select';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (collapsed) setCollapsed(false);
        setTimeout(() => {
          searchInputRef.current?.focus() || mobileSearchRef.current?.focus();
        }, 40);
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        if (collapsed) setCollapsed(false);
        setTimeout(() => {
          searchInputRef.current?.focus() || mobileSearchRef.current?.focus();
        }, 40);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [collapsed]);

  const isAdmin = profile?.role === 'admin';
  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email || 'Student';
  const initials = getInitials(
    profile?.full_name || user?.user_metadata?.full_name,
    user?.email
  );

  const handleSelectNav = (tabId) => {
    setMobileOpen(false);
    if (tabId === 'admin-studio') {
      onOpenAdminStudio();
      return;
    }
    onTabChange(tabId);
  };

  const cycleBatch = () => {
    const idx = BATCH_OPTIONS.indexOf(selectedBatch);
    const next = BATCH_OPTIONS[(idx + 1) % BATCH_OPTIONS.length];
    onBatchChange(next);
  };

  const renderNavContent = (isMobileDrawer = false) => {
    const isCollapsedDesktop = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col">
        {/* Top Brand Header */}
        <div
          className={`flex items-center ${
            isCollapsedDesktop ? 'justify-center px-2' : 'gap-3 px-4'
          } pt-5 pb-4`}
        >
          <button
            type="button"
            onClick={() => handleSelectNav('overview')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFCD71] to-[#F5A623] text-[#734A00] shadow-sm">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            {!isCollapsedDesktop && (
              <div className="min-w-0">
                <div className="text-base font-bold tracking-tight text-[#131313] dark:text-[#F5F4F0]">
                  ClassHub
                </div>
                <p className="truncate text-[11px] font-medium text-[#737373] dark:text-[#A19E95]">
                  UVCE AI &amp; DS • Batch 2030
                </p>
              </div>
            )}
          </button>

          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="ml-auto rounded-xl p-1.5 text-[#737373] hover:bg-[#F6F6F3] hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Pill Search */}
        <div className={isCollapsedDesktop ? 'px-3 pb-3' : 'px-4 pb-4'}>
          {isCollapsedDesktop ? (
            <button
              type="button"
              onClick={() => {
                setCollapsed(false);
                setTimeout(() => searchInputRef.current?.focus(), 60);
              }}
              title="Search (⌘K or /)"
              aria-label="Expand sidebar to search"
              className="flex h-10 w-full items-center justify-center rounded-full border border-[#E8E5DF] bg-[#FBFBF9] text-[#737373] transition-colors hover:border-[#FFCD71] hover:text-[#131313] dark:border-[#322F28] dark:bg-[#161512] dark:text-[#A19E95] dark:hover:border-[#F5A623] dark:hover:text-[#F5F4F0]"
            >
              <Search className="h-4 w-4" />
            </button>
          ) : (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373] dark:text-[#8A877F]" />
              <input
                ref={isMobileDrawer ? mobileSearchRef : searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-full border border-[#E8E5DF] bg-[#FBFBF9] py-2 pl-9 pr-12 text-sm text-[#131313] placeholder-[#737373] transition-colors focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFF7E8] dark:border-[#322F28] dark:bg-[#161512] dark:text-[#F5F4F0] dark:placeholder-[#8A877F] dark:focus:bg-[#161512] dark:focus:ring-[#2B2316]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#737373] hover:text-[#131313] dark:text-[#A19E95] dark:hover:text-[#F5F4F0]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-[#E8E5DF] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#737373] dark:border-[#322F28] dark:bg-[#1C1B18] dark:text-[#A19E95]">
                  /
                </kbd>
              )}
            </div>
          )}
        </div>

        {/* Vertical Nav Items */}
        <nav
          aria-label="Primary Navigation"
          className={`flex-1 space-y-1 overflow-y-auto ${
            isCollapsedDesktop ? 'px-2.5' : 'px-3'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                title={isCollapsedDesktop ? item.label : undefined}
                className={`flex w-full items-center ${
                  isCollapsedDesktop ? 'justify-center px-2' : 'gap-3 px-3.5'
                } rounded-xl py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-[#FFF7E8] font-medium text-[#131313] dark:bg-[#2B2316] dark:text-[#F5F4F0]'
                    : 'font-normal text-[#737373] hover:bg-[#F6F6F3] hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive
                      ? 'text-[#F5A623] dark:text-[#FFCD71]'
                      : 'text-[#737373] dark:text-[#A19E95]'
                  }`}
                />
                {!isCollapsedDesktop && (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            );
          })}

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleSelectNav('admin-studio')}
              title={isCollapsedDesktop ? 'Admin Studio' : undefined}
              className={`mt-2 flex w-full items-center ${
                isCollapsedDesktop ? 'justify-center px-2' : 'gap-3 px-3.5'
              } rounded-xl border border-[#FDE6BD] bg-[#FFF7E8]/60 py-2.5 text-sm font-medium text-[#734A00] transition-colors hover:bg-[#FEEBC8] dark:border-[#4A3B22] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:hover:bg-[#382D1C]`}
            >
              <Shield className="h-[18px] w-[18px] shrink-0 text-[#F5A623] dark:text-[#FFCD71]" />
              {!isCollapsedDesktop && (
                <span className="truncate">Admin Studio</span>
              )}
            </button>
          )}
        </nav>

        {/* Pinned Sidebar Footer */}
        <div
          className={`mt-auto border-t border-[#EFECE6] dark:border-[#2C2A24] ${
            isCollapsedDesktop ? 'p-2.5' : 'p-4'
          } space-y-2.5`}
        >
          {/* Batch quick toggle */}
          {isCollapsedDesktop ? (
            <button
              type="button"
              onClick={cycleBatch}
              title={`Batch: ${selectedBatch} (click to switch)`}
              className="flex h-9 w-full items-center justify-center rounded-xl border border-[#EFECE6] bg-[#FBFBF9] font-mono text-[11px] font-semibold text-[#734A00] hover:bg-[#FFF7E8] dark:border-[#2C2A24] dark:bg-[#161512] dark:text-[#FFCD71] dark:hover:bg-[#2B2316]"
            >
              {selectedBatch}
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EFECE6] bg-[#FBFBF9] px-3 py-2 dark:border-[#2C2A24] dark:bg-[#161512]">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#737373] dark:text-[#A19E95]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#F5A623]" />
                <span>Lab Batch</span>
              </span>
              <button
                type="button"
                onClick={cycleBatch}
                className="rounded-lg bg-[#FFF7E8] px-2 py-0.5 font-mono text-xs font-semibold text-[#734A00] transition-colors hover:bg-[#FEEBC8] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:hover:bg-[#382D1C]"
              >
                {selectedBatch === 'ALL' ? 'All' : selectedBatch}
              </button>
            </div>
          )}

          {/* Theme Toggle Row */}
          {isCollapsedDesktop ? (
            <button
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex h-9 w-full items-center justify-center rounded-xl border border-[#EFECE6] bg-[#FBFBF9] text-[#734A00] transition-colors hover:bg-[#FFF7E8] dark:border-[#2C2A24] dark:bg-[#161512] dark:text-[#FFCD71] dark:hover:bg-[#2B2316]"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[#FFCD71]" />
              ) : (
                <Moon className="h-4 w-4 text-[#734A00]" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleTheme}
              role="switch"
              aria-checked={isDark}
              aria-label="Toggle warm dark mode"
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#EFECE6] bg-[#FBFBF9] px-3 py-2 text-xs font-medium text-[#737373] transition-colors hover:bg-[#FFF7E8] dark:border-[#2C2A24] dark:bg-[#161512] dark:text-[#A19E95] dark:hover:bg-[#2B2316]"
            >
              <span className="inline-flex items-center gap-1.5">
                {isDark ? (
                  <Moon className="h-3.5 w-3.5 text-[#FFCD71]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-[#F5A623]" />
                )}
                <span className="text-[#131313] dark:text-[#F5F4F0]">
                  {isDark ? 'Warm Dark' : 'Light Mode'}
                </span>
              </span>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                  isDark ? 'bg-[#F5A623]' : 'bg-[#DFDCD4]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                    isDark ? 'translate-x-[18px]' : 'translate-x-[3px]'
                  }`}
                />
              </span>
            </button>
          )}

          {user ? (
            isCollapsedDesktop ? (
              <div className="flex flex-col items-center gap-2 pt-0.5">
                <div
                  title={`${displayName} (${isAdmin ? 'Admin' : 'Student'})`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF7E8] text-xs font-bold text-[#734A00] ring-2 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71]"
                >
                  {initials}
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Log out"
                  aria-label="Log out"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#B01212] hover:bg-rose-50 dark:text-[#F87171] dark:hover:bg-red-950/50"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 pt-0.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF7E8] text-xs font-bold text-[#734A00] ring-2 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71]">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#131313] dark:text-[#F5F4F0]">
                      {displayName}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isAdmin
                          ? 'bg-[#FFCD71]/60 text-[#734A00] dark:bg-[#2B2316] dark:text-[#FFCD71]'
                          : 'bg-[#F6F6F3] text-[#737373] dark:bg-[#25231F] dark:text-[#A19E95]'
                      }`}
                    >
                      {isAdmin ? 'Admin' : 'Student'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#B01212] transition-colors hover:bg-rose-50 dark:text-[#F87171] dark:hover:bg-red-950/50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log out</span>
                </button>
              </div>
            )
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth();
              }}
              title={isCollapsedDesktop ? 'Sign in' : undefined}
              className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#131313] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2A2A2A] dark:bg-[#FFCD71] dark:text-[#131313] dark:hover:bg-[#F5A623] ${
                isCollapsedDesktop ? 'px-2' : 'px-4'
              }`}
            >
              <LogIn className="h-4 w-4 text-[#FFCD71] dark:text-[#131313]" />
              {!isCollapsedDesktop && <span>Sign in</span>}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Floating Collapsible Sidebar */}
      <aside
        className={`relative hidden shrink-0 md:block ${
          collapsed ? 'w-[78px]' : 'w-[258px]'
        } transition-[width] duration-200 ease-out`}
      >
        <div className="sticky top-4 h-[calc(100vh-2rem)] rounded-2xl border border-[#EFECE6] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-200 dark:border-[#2C2A24] dark:bg-[#1C1B18] lg:top-5 lg:h-[calc(100vh-2.5rem)]">
          {renderNavContent(false)}

          {/* Circular collapse toggle on right edge */}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="absolute -right-3 top-7 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-[#EFECE6] bg-white text-[#737373] shadow-sm transition-colors hover:border-[#FFCD71] hover:text-[#131313] dark:border-[#2C2A24] dark:bg-[#1C1B18] dark:text-[#A19E95] dark:hover:border-[#F5A623] dark:hover:text-[#F5F4F0]"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-3 z-30 mb-4 flex items-center justify-between gap-2 rounded-2xl border border-[#EFECE6] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-200 dark:border-[#2C2A24] dark:bg-[#1C1B18] md:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation drawer"
            className="rounded-xl p-1.5 text-[#131313] hover:bg-[#F6F6F3] dark:text-[#F5F4F0] dark:hover:bg-[#25231F]"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="rounded-xl border border-[#EFECE6] bg-[#FBFBF9] p-1.5 text-[#734A00] transition-colors hover:bg-[#FFF7E8] dark:border-[#2C2A24] dark:bg-[#161512] dark:text-[#FFCD71] dark:hover:bg-[#2B2316]"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#FFCD71]" />
            ) : (
              <Moon className="h-4 w-4 text-[#734A00]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav('overview')}
            className="flex items-center gap-2 pl-0.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFCD71] to-[#F5A623] text-[#734A00]">
              <BookOpenCheck className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-[#131313] dark:text-[#F5F4F0]">
                ClassHub
              </span>
              <p className="text-[10px] font-medium text-[#737373] dark:text-[#A19E95]">
                UVCE AI &amp; DS
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminStudio}
              className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7E8] px-2.5 py-1.5 text-xs font-semibold text-[#734A00] ring-1 ring-[#FFCD71]/60 dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]"
            >
              <Shield className="h-3.5 w-3.5 text-[#F5A623] dark:text-[#FFCD71]" />
              <span>Studio</span>
            </button>
          )}
          {user ? (
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Account menu"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF7E8] text-xs font-bold text-[#734A00] ring-2 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71]"
            >
              {initials}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-[#131313] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#FFCD71] dark:text-[#131313]"
            >
              Sign in
            </button>
          )}
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
        >
          <div
            className="fixed inset-0 bg-[#131313]/35 backdrop-blur-[2px] dark:bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-[280px] max-w-[85vw] p-3">
            <div className="h-full rounded-2xl border border-[#EFECE6] bg-white shadow-xl dark:border-[#2C2A24] dark:bg-[#1C1B18]">
              {renderNavContent(true)}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
