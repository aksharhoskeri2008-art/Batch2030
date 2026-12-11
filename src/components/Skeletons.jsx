import React from 'react';

function Bone({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#EFECE6] dark:bg-[#2C2A24] ${className}`}
      aria-hidden="true"
    />
  );
}

export function OverviewSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading overview">
      <div className="space-y-2">
        <Bone className="h-7 w-40" />
        <Bone className="h-4 w-72 max-w-full" />
      </div>

      {/* Row 1 KPIs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bento-card rounded-2xl p-5 space-y-3">
            <Bone className="h-4 w-28" />
            <Bone className="h-9 w-20" />
            <Bone className="h-3 w-44" />
            <Bone className="h-3 w-24" />
          </div>
        ))}
      </div>

      {/* Row 2 Asymmetric */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="bento-card rounded-2xl p-5 space-y-3 lg:col-span-6">
          <Bone className="h-5 w-40" />
          {[1, 2, 3, 4].map((i) => (
            <Bone key={i} className="h-14 w-full rounded-2xl" />
          ))}
        </div>
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="bento-card rounded-2xl p-5 space-y-3">
            <Bone className="h-5 w-36" />
            <Bone className="h-36 w-full rounded-xl" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bento-card rounded-2xl p-4 space-y-2">
                <Bone className="h-3 w-16" />
                <Bone className="h-6 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3 Bottom */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bento-card rounded-2xl p-5 space-y-3">
            <Bone className="h-5 w-36" />
            <Bone className="h-10 w-full rounded-xl" />
            <Bone className="h-10 w-full rounded-xl" />
            <Bone className="h-10 w-full rounded-xl" />
          </div>
        ))}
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

      <div className="bento-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row">
          <Bone className="h-10 flex-1 rounded-full" />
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
          <div key={i} className="bento-card rounded-2xl p-5 space-y-3">
            <Bone className="h-5 w-44" />
            <Bone className="h-6 w-3/4" />
            <Bone className="h-10 w-full" />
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

      <div className="bento-card rounded-2xl p-4 space-y-4">
        <Bone className="h-10 w-full rounded-full" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Bone key={i} className="h-7 w-24 rounded-full" />
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bento-card rounded-2xl p-5 space-y-3">
            <Bone className="h-5 w-28" />
            <Bone className="h-5 w-4/5" />
            <Bone className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
