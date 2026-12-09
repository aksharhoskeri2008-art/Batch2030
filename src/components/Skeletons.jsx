import React from 'react';

function Bone({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-white/[0.06] ${className}`}
      aria-hidden="true"
    />
  );
}

export function OverviewSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading overview">
      {/* Header skeleton */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2.5">
          <Bone className="h-6 w-52 rounded-full" />
          <Bone className="h-8 w-64" />
          <Bone className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Bone className="h-10 w-36 rounded-xl" />
          <Bone className="h-10 w-32 rounded-xl" />
        </div>
      </div>

      {/* Announcements skeleton */}
      <div className="space-y-3">
        <Bone className="h-4 w-56" />
        <div className="grid gap-3 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-4 space-y-3">
              <div className="flex justify-between">
                <Bone className="h-5 w-16" />
                <Bone className="h-4 w-20" />
              </div>
              <Bone className="h-5 w-4/5" />
              <Bone className="h-10 w-full" />
              <Bone className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </div>

      {/* Quick stats skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Bone className="h-4 w-32" />
              <Bone className="h-9 w-9 rounded-xl" />
            </div>
            <Bone className="h-8 w-16" />
            <Bone className="h-3 w-44" />
          </div>
        ))}
      </div>

      {/* Latest In Class skeleton */}
      <div className="space-y-4">
        <Bone className="h-6 w-40" />
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex gap-2">
                <Bone className="h-6 w-16" />
                <Bone className="h-6 w-28" />
              </div>
              <Bone className="h-5 w-3/4" />
              <Bone className="h-12 w-full" />
              <div className="flex justify-between pt-2">
                <Bone className="h-4 w-28" />
                <Bone className="h-7 w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Subjects Directory skeleton */}
      <div className="space-y-4">
        <Bone className="h-6 w-44" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex justify-between">
                <Bone className="h-5 w-20" />
                <Bone className="h-4 w-24" />
              </div>
              <Bone className="h-5 w-4/5" />
              <Bone className="h-4 w-1/2" />
              <Bone className="h-2 w-full rounded-full" />
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Bone className="h-9 w-full rounded-xl" />
                <Bone className="h-9 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ClassTrackerSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading class tracker">
      <div className="space-y-2">
        <Bone className="h-6 w-40 rounded-full" />
        <Bone className="h-8 w-56" />
        <Bone className="h-4 w-80 max-w-full" />
      </div>

      <div className="glass-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row">
          <Bone className="h-10 flex-1 rounded-xl" />
          <Bone className="h-10 w-48 rounded-xl" />
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <Bone key={i} className="h-7 w-24 rounded-full" />
          ))}
        </div>
      </div>

      <div className="space-y-4 pl-6">
        <Bone className="h-7 w-44 rounded-xl" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex justify-between">
              <div className="flex gap-2">
                <Bone className="h-6 w-20" />
                <Bone className="h-6 w-40" />
              </div>
              <Bone className="h-5 w-24" />
            </div>
            <Bone className="h-6 w-3/4" />
            <Bone className="h-12 w-full" />
            <div className="flex justify-between pt-2">
              <Bone className="h-4 w-28" />
              <Bone className="h-8 w-32 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotesVaultSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading notes vault">
      <div className="space-y-2">
        <Bone className="h-6 w-40 rounded-full" />
        <Bone className="h-8 w-52" />
        <Bone className="h-4 w-80 max-w-full" />
      </div>

      <div className="glass-card rounded-2xl p-4 space-y-4">
        <Bone className="h-10 w-full rounded-xl" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Bone key={i} className="h-7 w-24 rounded-full" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Bone className="h-8 w-full" />
          <Bone className="h-8 w-full" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex justify-between">
              <div className="flex gap-1.5">
                <Bone className="h-5 w-14" />
                <Bone className="h-5 w-14" />
              </div>
              <Bone className="h-5 w-16" />
            </div>
            <Bone className="h-5 w-4/5" />
            <Bone className="h-12 w-full" />
            <div className="flex justify-between pt-3">
              <Bone className="h-4 w-24" />
              <Bone className="h-8 w-28 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
