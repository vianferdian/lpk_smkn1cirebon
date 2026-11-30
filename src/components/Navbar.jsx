import React from 'react';
import {
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import SchoolLogo from './SchoolLogo';

export default function Navbar({
  isRegistrationOpen,
}) {
  return (
    <header className="sticky top-0 z-50 w-full no-print">
      <nav className="navbar-glass">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-2.5 sm:gap-3 text-left shrink-0">
            <SchoolLogo size="sm" />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-lg font-black tracking-tight text-white sm:text-xl">
                  Neper<span className="text-amber-400">Nihon</span>
                </span>
                <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-extrabold tracking-wide text-sky-200 border border-sky-300/30">
                  SMKN 1 CIREBON
                </span>
              </div>
              <span className="text-[10px] text-slate-300 hidden sm:block -mt-0.5">
                Portal Peminatan Magang & Kerja Jepang • Siswa Kelas XII
              </span>
            </div>
          </div>

          {/* Center Identity Pill Badge */}
          <div className="hidden md:flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 border border-white/15 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-bold text-white">
              Portal Pemetaan Minat Jalur SO • TG • IM Japan
            </span>
          </div>

          {/* Right Status Badge */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isRegistrationOpen
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isRegistrationOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                }`}
              />
              <span className="hidden sm:inline">
                {isRegistrationOpen ? 'Pendaftaran Aktif' : 'Pendaftaran Tutup'}
              </span>
              <span className="sm:hidden">
                {isRegistrationOpen ? 'Buka' : 'Tutup'}
              </span>
            </span>

            <div className="hidden sm:flex items-center gap-1 text-xs font-semibold text-slate-300 bg-white/5 border border-white/10 rounded-full px-3 py-1">
              <GraduationCap className="h-3.5 w-3.5 text-sky-300" />
              <span>Kelas XII</span>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
