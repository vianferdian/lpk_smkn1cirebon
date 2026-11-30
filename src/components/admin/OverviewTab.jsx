import React, { useMemo } from 'react';
import { BarChart3, CheckCircle2, Clock, Percent, Users } from 'lucide-react';

const PROGRAM_COLORS = {
  SO: 'from-indigo-600 to-blue-500',
  TG: 'from-[#cd6100] to-amber-500',
  IM_JAPAN: 'from-emerald-600 to-teal-500',
};

const MAJOR_COLORS = [
  'bg-indigo-500',
  'bg-sky-500',
  'bg-amber-500',
  'bg-[#cd6100]',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-rose-500',
];

export default function OverviewTab({ students, submissions, programs, lpks, majors }) {
  const stats = useMemo(() => {
    const total = students.length;
    const submitted = submissions.length;
    const pending = Math.max(0, total - submitted);
    const rate = total > 0 ? Math.round((submitted / total) * 100) : 0;
    return { total, submitted, pending, rate };
  }, [students, submissions]);

  const byProgram = useMemo(() => {
    return programs.map((p) => {
      const count = submissions.filter((s) => s.programId === p.id).length;
      const pct = stats.submitted > 0 ? Math.round((count / stats.submitted) * 100) : 0;
      return { ...p, count, pct };
    });
  }, [programs, submissions, stats.submitted]);

  const byLpk = useMemo(() => {
    return lpks
      .map((l) => {
        const count = submissions.filter((s) => s.lpkId === l.id).length;
        return { ...l, count };
      })
      .sort((a, b) => b.count - a.count);
  }, [lpks, submissions]);

  const byMajor = useMemo(() => {
    const studentMap = new Map(students.map((s) => [s.id, s]));
    return majors.map((m) => {
      const totalInMajor = students.filter((s) => s.majorCode === m.code).length;
      const submittedInMajor = submissions.filter(
        (sub) => studentMap.get(sub.studentId)?.majorCode === m.code
      ).length;
      const pct = totalInMajor > 0 ? Math.round((submittedInMajor / totalInMajor) * 100) : 0;
      return { ...m, totalInMajor, submittedInMajor, pct };
    });
  }, [majors, students, submissions]);

  const kpis = [
    {
      label: 'Total Siswa Terdata',
      value: stats.total,
      icon: Users,
      cardClass: 'border-indigo-200 bg-gradient-to-br from-white to-indigo-50/70',
      iconClass: 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25',
    },
    {
      label: 'Sudah Memilih',
      value: stats.submitted,
      icon: CheckCircle2,
      cardClass: 'border-emerald-200 bg-gradient-to-br from-white to-emerald-50/70',
      iconClass: 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/25',
    },
    {
      label: 'Belum Memilih',
      value: stats.pending,
      icon: Clock,
      cardClass: 'border-amber-200 bg-gradient-to-br from-white to-amber-50/70',
      iconClass: 'bg-amber-500 text-white shadow-sm shadow-amber-500/25',
    },
    {
      label: 'Partisipasi',
      value: `${stats.rate}%`,
      icon: Percent,
      cardClass: 'border-orange-200 bg-gradient-to-br from-white to-orange-50/70',
      iconClass: 'bg-[#cd6100] text-white shadow-sm shadow-[#cd6100]/25',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0f172a]">Ringkasan Peminatan Siswa</h2>
        <p className="text-sm text-slate-500">
          Pantau partisipasi siswa kelas XII dan distribusi pilihan jalur kerja/magang Jepang secara real-time.
        </p>
      </div>

      {/* Colorful KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`flex items-center justify-between rounded-2xl border p-5 shadow-xs ${item.cardClass}`}
            >
              <div>
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  {item.label}
                </p>
                <p className="mt-1.5 text-3xl font-extrabold text-[#0f172a]">{item.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.iconClass}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts / Breakdowns */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* By Program */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#cd6100]" />
            <h3 className="font-bold text-[#0f172a]">Distribusi Berdasarkan Jalur Program</h3>
          </div>
          <div className="space-y-4">
            {byProgram.map((prog) => (
              <div key={prog.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#0f172a]">{prog.name}</span>
                  <span className="font-bold text-[#1e3a8a]">
                    {prog.count} siswa ({prog.pct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
                      PROGRAM_COLORS[prog.id] || 'from-[#1e3a8a] to-[#cd6100]'
                    }`}
                    style={{ width: `${prog.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Major */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#1e3a8a]" />
            <h3 className="font-bold text-[#0f172a]">Partisipasi per Kompetensi Keahlian</h3>
          </div>
          <div className="space-y-3">
            {byMajor.map((maj, idx) => (
              <div key={maj.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-slate-700">
                    <span className="inline-block w-12 font-bold text-[#1e3a8a]">{maj.code}</span>
                    <span className="hidden text-slate-500 sm:inline"> — {maj.name}</span>
                  </span>
                  <span className="font-semibold text-slate-700">
                    {maj.submittedInMajor}/{maj.totalInMajor} ({maj.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      MAJOR_COLORS[idx % MAJOR_COLORS.length]
                    }`}
                    style={{ width: `${maj.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* By LPK */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-4 font-bold text-[#0f172a]">Rekapitulasi Peminat per LPK Mitra</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {byLpk.map((lpk) => (
            <div
              key={lpk.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
                    {lpk.programId === 'IM_JAPAN' ? 'IM Japan' : lpk.programId}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      lpk.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {lpk.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <p className="mt-2 font-bold text-[#0f172a]">{lpk.name}</p>
                <p className="text-xs text-slate-500">{lpk.city}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs">
                <span className="text-slate-500">Peminat</span>
                <span className="font-bold text-[#cd6100]">
                  {lpk.count} {lpk.quota > 0 ? `/ ${lpk.quota} kuota` : 'siswa (tanpa batas)'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
