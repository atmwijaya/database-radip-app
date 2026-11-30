import React from "react";

export const SkeletonBlock = ({ className = "", style }) => (
  <div
    aria-hidden="true"
    style={style}
    className={`skeleton-shimmer rounded ${className}`}
  />
);

// Indikator spinner aksesibel berbasis elemen native <progress>
export const NativeSpinner = ({ label = "Memuat...", size = 24 }) => (
  <progress
    aria-label={label}
    className="loading-spinner"
    style={{ "--size": `${size}px` }}
  />
);

// 1. Skeleton untuk StatistikSection di Halaman Beranda Publik
export const StatistikChartSkeleton = () => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="h-64 sm:h-72 md:h-80 lg:h-96 flex flex-col justify-end p-4 sm:p-6 bg-white/70 rounded-lg border border-gray-100"
  >
    <span className="sr-only">Memuat grafik statistik anggota...</span>
    <div className="flex items-end justify-between gap-2 sm:gap-4 h-48 sm:h-60 px-2 sm:px-6">
      {[55, 80, 45, 90, 65, 75, 50, 85].map((height, idx) => (
        <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
          <SkeletonBlock
            className="w-full max-w-[48px] rounded-t-md"
            style={{ height: `${height}%` }}
          />
          <SkeletonBlock className="h-3 w-8 sm:w-12" />
        </div>
      ))}
    </div>
  </div>
);

// 2. Skeleton Hasil Pencarian Anggota Publik (Desktop Table + Mobile Cards)
export const PublicSearchSkeleton = ({ rows = 5 }) => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="mx-auto px-4 sm:px-6 py-6 w-full max-w-7xl animate-fadeIn"
  >
    <span className="sr-only">Mencari data anggota...</span>
    {/* Header Info Bar */}
    <div className="mb-4 p-4 bg-blue-50/70 rounded-lg border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-2">
        <SkeletonBlock className="h-5 w-40" />
        <SkeletonBlock className="h-4 w-64" />
      </div>
      <SkeletonBlock className="h-8 w-32 rounded-lg" />
    </div>

    <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
      {/* Desktop Table */}
      <div className="hidden lg:block">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 grid grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-4 w-24" />
          ))}
        </div>
        <div className="divide-y divide-gray-200">
          {Array.from({ length: rows }).map((_, idx) => (
            <div key={idx} className="px-6 py-4 grid grid-cols-6 gap-4 items-center">
              <div className="space-y-2">
                <SkeletonBlock className="h-4 w-36" />
                <SkeletonBlock className="h-3 w-24" />
              </div>
              <div className="space-y-2">
                <SkeletonBlock className="h-3.5 w-24" />
                <SkeletonBlock className="h-5 w-32 rounded" />
              </div>
              <div className="space-y-2">
                <SkeletonBlock className="h-4 w-32" />
                <SkeletonBlock className="h-3.5 w-24" />
              </div>
              <SkeletonBlock className="h-4 w-12" />
              <SkeletonBlock className="h-6 w-16 rounded-full" />
              <SkeletonBlock className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden divide-y divide-gray-200">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="p-4 space-y-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-48" />
              <div className="flex items-center gap-2">
                <SkeletonBlock className="h-5 w-16 rounded" />
                <SkeletonBlock className="h-4 w-24" />
              </div>
            </div>
            <SkeletonBlock className="h-8 w-full rounded-lg" />
            <div className="grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-10 w-full" />
              <SkeletonBlock className="h-10 w-full" />
              <SkeletonBlock className="h-10 w-full col-span-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// 3. Skeleton Dashboard Admin (BerandaAdmin)
export const AdminDashboardSkeleton = () => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="space-y-8"
  >
    <span className="sr-only">Memuat statistik dashboard admin...</span>
    {/* Ringkasan Total & Jenjang */}
    <div className="bg-white p-6 rounded-lg shadow-md">
      <SkeletonBlock className="h-6 w-64 mb-4" />
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-10 w-24" />
        </div>
        <SkeletonBlock className="h-16 w-16 rounded-full" />
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <SkeletonBlock className="h-5 w-44 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bg-gray-50 p-4 rounded-lg space-y-3 border border-gray-100">
              <div className="flex justify-between items-center">
                <SkeletonBlock className="h-4 w-16" />
                <SkeletonBlock className="h-6 w-10" />
              </div>
              <SkeletonBlock className="h-2 w-full rounded-full" />
              <div className="flex justify-end">
                <SkeletonBlock className="h-3 w-8" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Anggota per Angkatan */}
    <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <div className="flex justify-between items-center mb-2">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-36" />
      </div>
      {Array.from({ length: 5 }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4">
          <SkeletonBlock className="h-4 w-24" />
          <SkeletonBlock className="h-4 flex-1 rounded-full" />
          <SkeletonBlock className="h-4 w-16" />
        </div>
      ))}
    </div>

    {/* Jenjang per Angkatan */}
    <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
      <div className="flex justify-between items-center">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-28" />
      </div>
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="space-y-3">
          <div className="flex justify-between">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-4 w-24" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <SkeletonBlock className="h-8 w-full" />
            <SkeletonBlock className="h-8 w-full" />
            <SkeletonBlock className="h-8 w-full" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// 4. Skeleton Tabel Database Admin (Desktop + Mobile)
export const AdminTableSkeleton = ({ rows = 8 }) => (
  <div role="status" aria-live="polite" aria-busy="true">
    <span className="sr-only">Memuat tabel database anggota...</span>
    {/* Desktop */}
    <div className="hidden md:block bg-white shadow-md rounded-lg overflow-hidden">
      <div className="bg-gray-50 px-6 py-3.5 grid grid-cols-9 gap-4 border-b border-gray-200">
        {Array.from({ length: 9 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-3.5 w-full max-w-[90px]" />
        ))}
      </div>
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="px-6 py-4 grid grid-cols-9 gap-4 items-center">
            <SkeletonBlock className="h-4 w-6" />
            <div className="col-span-2 space-y-2">
              <SkeletonBlock className="h-4 w-40" />
              <div className="flex gap-2">
                <SkeletonBlock className="h-4 w-14 rounded" />
                <SkeletonBlock className="h-3.5 w-24" />
              </div>
            </div>
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-4 w-32" />
            <SkeletonBlock className="h-4 w-12" />
            <SkeletonBlock className="h-4 w-32" />
            <div className="flex gap-2">
              <SkeletonBlock className="h-4 w-10" />
              <SkeletonBlock className="h-4 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Mobile */}
    <div className="md:hidden space-y-4">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white p-4 rounded-lg shadow border border-gray-200 space-y-2.5"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-2 flex-1 pr-3">
              <SkeletonBlock className="h-5 w-44" />
              <SkeletonBlock className="h-3.5 w-32" />
              <SkeletonBlock className="h-4 w-48" />
              <SkeletonBlock className="h-4 w-40" />
            </div>
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-10" />
              <SkeletonBlock className="h-4 w-12" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// 5. Skeleton Form Edit Anggota Admin
export const AdminFormSkeleton = () => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="bg-white shadow rounded-lg p-6 space-y-6"
  >
    <span className="sr-only">Memuat formulir data anggota...</span>
    {Array.from({ length: 4 }).map((_, rowIdx) => (
      <div key={rowIdx} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-12 w-full rounded-lg" />
        </div>
        <div className="space-y-2">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-12 w-full rounded-lg" />
        </div>
      </div>
    ))}
    <div className="flex justify-between pt-6 border-t border-gray-200">
      <SkeletonBlock className="h-11 w-28 rounded-lg" />
      <SkeletonBlock className="h-11 w-36 rounded-lg" />
    </div>
  </div>
);

// 6. Skeleton Daftar Anggota di Modal QuickEdit
export const QuickEditListSkeleton = ({ rows = 6 }) => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="divide-y divide-gray-100 p-2"
  >
    <span className="sr-only">Memuat daftar anggota...</span>
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <SkeletonBlock className="w-6 h-6 rounded-full" />
          <div className="space-y-2">
            <SkeletonBlock className="h-4 w-40" />
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-4 w-14 rounded" />
            </div>
          </div>
        </div>
        <SkeletonBlock className="h-4 w-28" />
      </div>
    ))}
  </div>
);

// 7. Fallback Ringan saat Transisi Code-Splitting Route
export const PageShellSkeleton = () => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="min-h-screen bg-gray-50 flex flex-col"
  >
    <div className="h-20 bg-blue-900/95 px-6 flex items-center justify-between">
      <SkeletonBlock className="h-10 w-28 opacity-30" />
      <div className="flex gap-4">
        <SkeletonBlock className="h-5 w-16 opacity-30" />
        <SkeletonBlock className="h-5 w-20 opacity-30" />
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
      <SkeletonBlock className="h-8 w-56" />
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
        <SkeletonBlock className="h-6 w-1/3" />
        <SkeletonBlock className="h-32 w-full rounded-lg" />
      </div>
    </div>
  </div>
);
