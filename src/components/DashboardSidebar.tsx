import React from 'react';
import {
  BookOpen,
  ClipboardPlus,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Moon,
  Sun,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/edusparcCatalog';
import { DashboardTab, UserRoleView } from '../types/edusparc';
import { ResilientImage } from './ResilientImage';

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  roleView: UserRoleView;
  onChangeRoleView: (role: UserRoleView) => void;
  onBackToPortal: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Ringkasan Karakter', icon: LayoutDashboard },
  { id: 'record', label: 'Catat Perilaku', icon: ClipboardPlus },
  { id: 'students', label: 'Data & Rapor Siswa', icon: Users },
  { id: 'counseling', label: 'Pembinaan & BK', icon: HeartHandshake },
  { id: 'catalog', label: 'Katalog Poin', icon: BookOpen },
  { id: 'student_portal', label: 'Portal Mawas Diri', icon: UserCheck }
];

const ROLE_OPTIONS: { value: UserRoleView; label: string }[] = [
  { value: 'guru', label: 'Guru Mata Pelajaran' },
  { value: 'wali_kelas', label: 'Wali Kelas' },
  { value: 'bk', label: 'Guru Bimbingan Konseling' },
  { value: 'siswa', label: 'Peserta Didik' },
  { value: 'admin', label: 'Admin Sekolah' }
];

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeTab,
  onSelectTab,
  roleView,
  onChangeRoleView,
  onBackToPortal,
  darkMode,
  onToggleDarkMode,
  mobileOpen,
  onCloseMobile
}) => {
  const sidebarContent = (
    <aside className="w-64 h-full flex flex-col justify-between bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800">
      <div>
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <ResilientImage
              src={SCHOOL_INFO.crestUrl}
              alt="Logo SMPN 4 Jember"
              className="w-8 h-8 object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                EDUSPARC
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {SCHOOL_INFO.shortSchoolName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Tutup navigasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-3 space-y-1" aria-label="Menu Utama EDUSPARC">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-sky-700 text-white dark:bg-sky-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div>
          <label
            htmlFor="role-view-select"
            className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
          >
            Sudut Pandang Peran
          </label>
          <select
            id="role-view-select"
            value={roleView}
            onChange={(e) => {
              const nextRole = e.target.value as UserRoleView;
              onChangeRoleView(nextRole);
              if (nextRole === 'siswa') onSelectTab('student_portal');
              if (nextRole === 'bk') onSelectTab('counseling');
            }}
            className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onBackToPortal}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda Portal</span>
          </button>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Ubah tema tampilan"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{darkMode ? 'Terang' : 'Gelap'}</span>
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block shrink-0">{sidebarContent}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
