import React, { useState } from 'react';
import {
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import SchoolLogo from '../components/SchoolLogo';
import OverviewTab from '../components/admin/OverviewTab';
import StudentsTab from '../components/admin/StudentsTab';
import ProgramsLpksTab from '../components/admin/ProgramsLpksTab';
import ReportsTab from '../components/admin/ReportsTab';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Data Siswa & Jurusan', icon: Users },
  { id: 'lpks', label: 'Jalur & LPK Mitra', icon: Building2 },
  { id: 'reports', label: 'Laporan & Rekapitulasi', icon: FileText },
];

function SidebarContent({ activeTab, setActiveTab, setMobileMenuOpen, onResetDemo, onLogout }) {
  return (
    <div className="flex h-full flex-col justify-between bg-[#0f172a] text-white">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <SchoolLogo size="sm" />
            <div>
              <p className="text-sm font-extrabold tracking-tight">NeperNihon</p>
              <p className="text-[11px] text-amber-300">Admin SMK Negeri 1 Cirebon</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5 p-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#cd6100] text-white shadow-md shadow-[#cd6100]/25'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 p-4">
        <button
          type="button"
          onClick={onResetDemo}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Reset Data Simulasi</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar ke Portal Siswa</span>
        </button>
      </div>
    </div>
  );
}

export default function AdminDashboard({
  majors,
  programs,
  lpks,
  students,
  submissions,
  settings,
  onSaveMajors,
  onSavePrograms,
  onSaveLpks,
  onSaveStudents,
  onSaveSingleStudent,
  onDeleteStudents,
  onImportStudents,
  onSaveSettings,
  onResetSubmission,
  onResetDatabase,
  onLogout,
}) {
  const [activeTab, setActiveTabState] = useState(() => {
    try {
      return sessionStorage.getItem('nepernihon_admin_tab_v1') || 'overview';
    } catch {
      return 'overview';
    }
  });
  const setActiveTab = (tab) => {
    try {
      sessionStorage.setItem('nepernihon_admin_tab_v1', tab);
    } catch {
      // ignore
    }
    setActiveTabState(tab);
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleResetDemo = async () => {
    const res = await Swal.fire({
      icon: 'warning',
      title: 'Reset Data Simulasi?',
      text: 'Seluruh data siswa, LPK, dan pilihan akan dikembalikan ke data awal (default).',
      showCancelButton: true,
      confirmButtonText: 'Ya, Reset Semua',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
    });
    if (!res.isConfirmed) return;
    onResetDatabase();
    Swal.fire({
      icon: 'success',
      title: 'Database Direset',
      timer: 1300,
      showConfirmButton: false,
    });
  };

  return (
    <div className="flex min-h-screen bg-[#fdfbf7]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            setMobileMenuOpen={setMobileMenuOpen}
            onResetDemo={handleResetDemo}
            onLogout={onLogout}
          />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">
            <SidebarContent
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              setMobileMenuOpen={setMobileMenuOpen}
              onResetDemo={handleResetDemo}
              onLogout={onLogout}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm font-bold text-[#0f172a] sm:text-base">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="text-xs text-slate-500">
                Tahun Ajaran {settings.academicYear} • Status:{' '}
                <span className={settings.isRegistrationOpen ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-600'}>
                  {settings.isRegistrationOpen ? 'Dibuka' : 'Ditutup'}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Lihat Portal Siswa
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' && (
            <OverviewTab
              students={students}
              submissions={submissions}
              programs={programs}
              lpks={lpks}
              majors={majors}
            />
          )}
          {activeTab === 'students' && (
            <StudentsTab
              students={students}
              submissions={submissions}
              majors={majors}
              onSaveStudents={onSaveStudents}
              onSaveSingleStudent={onSaveSingleStudent}
              onDeleteStudents={onDeleteStudents}
              onImportStudents={onImportStudents}
              onSaveMajors={onSaveMajors}
            />
          )}
          {activeTab === 'lpks' && (
            <ProgramsLpksTab
              programs={programs}
              lpks={lpks}
              submissions={submissions}
              settings={settings}
              onSavePrograms={onSavePrograms}
              onSaveLpks={onSaveLpks}
              onSaveSettings={onSaveSettings}
            />
          )}
          {activeTab === 'reports' && (
            <ReportsTab
              students={students}
              submissions={submissions}
              programs={programs}
              lpks={lpks}
              majors={majors}
              onResetSubmission={onResetSubmission}
            />
          )}
        </main>
      </div>
    </div>
  );
}
