import React, { useMemo, useState } from 'react';
import {
  Building2,
  Compass,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Printer,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { exportSubmissionsToExcel, exportSubmissionsToCsvClean } from '../../utils/excelExport';
import { formatDateTimeID } from '../../utils/storage';
import SchoolLogo from '../SchoolLogo';

export default function ReportsTab({
  students,
  submissions,
  programs,
  lpks,
  majors,
  onResetSubmission,
}) {
  const [search, setSearch] = useState('');
  const [filterMajor, setFilterMajor] = useState('ALL');
  const [filterClass, setFilterClass] = useState('ALL');
  const [filterProgram, setFilterProgram] = useState('ALL');
  const [filterLpk, setFilterLpk] = useState('ALL');
  const [recapCategory, setRecapCategory] = useState('program'); // 'program' | 'lpk' | 'major'
  const [printedAt, setPrintedAt] = useState(() => new Date());
  const [showExportModal, setShowExportModal] = useState(false);

  const joinedRows = useMemo(() => {
    const studentMap = new Map(students.map((s) => [s.id, s]));
    const programMap = new Map(programs.map((p) => [p.id, p]));
    const lpkMap = new Map(lpks.map((l) => [l.id, l]));

    return submissions
      .map((sub) => {
        const stu = studentMap.get(sub.studentId) || {
          nis: sub.nis,
          name: '(Siswa Dihapus)',
          className: '-',
          majorCode: '-',
          status: 'aktif',
        };
        const prog = programMap.get(sub.programId);
        const lpk = lpkMap.get(sub.lpkId);
        return {
          ...sub,
          studentName: stu.name,
          className: stu.className,
          majorCode: stu.majorCode,
          studentStatus: stu.status,
          programCode: prog?.code || sub.programId,
          programName: prog?.name || sub.programId,
          lpkName: lpk?.name || '-',
          lpkCity: lpk?.city || '-',
        };
      })
      .sort((a, b) => new Date(b.updatedAt || b.submittedAt) - new Date(a.updatedAt || a.submittedAt));
  }, [students, submissions, programs, lpks]);

  const uniqueClasses = useMemo(() => {
    const set = new Set(joinedRows.map((r) => r.className).filter((c) => c && c !== '-'));
    return Array.from(set).sort();
  }, [joinedRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return joinedRows.filter((row) => {
      if (filterMajor !== 'ALL' && row.majorCode !== filterMajor) return false;
      if (filterClass !== 'ALL' && row.className !== filterClass) return false;
      if (filterProgram !== 'ALL' && row.programId !== filterProgram) return false;
      if (filterLpk !== 'ALL' && row.lpkId !== filterLpk) return false;
      if (!q) return true;
      return (
        row.nis.toLowerCase().includes(q) ||
        row.studentName.toLowerCase().includes(q) ||
        (row.referenceCode && row.referenceCode.toLowerCase().includes(q))
      );
    });
  }, [joinedRows, filterMajor, filterClass, filterProgram, filterLpk, search]);

  // Category Recaps based on filteredRows
  const categoryRecaps = useMemo(() => {
    const total = filteredRows.length;

    const byProgram = programs.map((p) => {
      const count = filteredRows.filter((r) => r.programId === p.id).length;
      return {
        id: p.id,
        label: p.name,
        sublabel: p.japaneseTerm,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });

    const byLpk = lpks.map((l) => {
      const count = filteredRows.filter((r) => r.lpkId === l.id).length;
      return {
        id: l.id,
        label: l.name,
        sublabel: `${l.programId === 'IM_JAPAN' ? 'IM Japan' : l.programId} • ${l.city}`,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });

    const byMajor = majors.map((m) => {
      const count = filteredRows.filter((r) => r.majorCode === m.code).length;
      return {
        id: m.code,
        label: `${m.code} — ${m.name}`,
        sublabel: 'Kompetensi Keahlian',
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });

    return { program: byProgram, lpk: byLpk, major: byMajor };
  }, [filteredRows, programs, lpks, majors]);

  const handleReset = async (row) => {
    const res = await Swal.fire({
      icon: 'warning',
      title: 'Reset Pilihan Siswa?',
      text: `Pilihan ${row.studentName} (${row.nis}) ke ${row.lpkName} akan dihapus agar siswa bisa memilih ulang.`,
      showCancelButton: true,
      confirmButtonText: 'Ya, Reset Pilihan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
    });
    if (!res.isConfirmed) return;
    onResetSubmission(row.id);
    Swal.fire({
      icon: 'success',
      title: 'Pilihan Direset',
      timer: 1200,
      showConfirmButton: false,
    });
  };

  const handleExportExcel = () => {
    if (filteredRows.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'Tidak Ada Data',
        text: 'Tidak ada data peminatan untuk diekspor sesuai filter saat ini.',
        confirmButtonColor: '#0284c7',
      });
      return;
    }
    exportSubmissionsToExcel(filteredRows);
    setShowExportModal(false);
    Swal.fire({
      icon: 'success',
      title: 'Berkas Excel Berhasil Diunduh!',
      text: `${filteredRows.length} data peminatan siswa Kelas XII telah diekspor ke file .xlsx`,
      timer: 1800,
      showConfirmButton: false,
    });
  };

  const handleExportCsv = () => {
    if (filteredRows.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'Tidak Ada Data',
        text: 'Tidak ada data peminatan untuk diekspor sesuai filter saat ini.',
        confirmButtonColor: '#0284c7',
      });
      return;
    }
    exportSubmissionsToCsvClean(filteredRows);
    setShowExportModal(false);
  };

  const handlePrintPdf = () => {
    if (filteredRows.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'Tidak Ada Data',
        text: 'Tidak ada data peminatan untuk dicetak ke PDF.',
        confirmButtonColor: '#0284c7',
      });
      return;
    }
    setShowExportModal(false);
    setPrintedAt(new Date());
    setTimeout(() => window.print(), 80);
  };

  const activeRecapList = categoryRecaps[recapCategory] || [];

  return (
    <div className="space-y-6">
      {/* ========================================================= */}
      {/* KOP SURAT RESMI DINAS & SEKOLAH UNTUK CETAK PDF */}
      {/* ========================================================= */}
      <div className="print-only-header mb-6 pb-2">
        <div className="flex items-center gap-4 border-b-4 border-double border-slate-900 pb-3">
          <div className="shrink-0">
            <SchoolLogo size="lg" />
          </div>
          <div className="flex-1 text-center">
            <p className="text-[11px] font-bold tracking-wider text-slate-800 uppercase">
              PEMERINTAH DAERAH PROVINSI JAWA BARAT
            </p>
            <p className="text-xs font-bold tracking-wider text-slate-800 uppercase">
              DINAS PENDIDIKAN • CABANG DINAS PENDIDIKAN WILAYAH X
            </p>
            <h1 className="text-base font-black tracking-tight text-slate-950 uppercase sm:text-lg">
              SEKOLAH MENENGAH KEJURUAN NEGERI 1 CIREBON
            </h1>
            <p className="text-[10px] text-slate-600 leading-snug">
              Jl. Perjuangan By Pass, Sunyaragi, Kec. Kesambi, Kota Cirebon, Jawa Barat 45132
              <br />
              Telp: (0231) 480202 • Laman: https://smkn1-cirebon.sch.id • Pos-el: info@smkn1-cirebon.sch.id
            </p>
          </div>
        </div>

        {/* Judul Laporan Cetak */}
        <div className="mt-4 text-center">
          <h2 className="text-sm font-black uppercase text-slate-900 underline underline-offset-4">
            REKAPITULASI HASIL PEMINATAN JALUR KERJA & MAGANG KE JEPANG (SO, TG, IM JAPAN)
          </h2>
          <p className="mt-1 text-xs text-slate-600 font-semibold">
            SISWA KELAS XII • TAHUN AJARAN 2026/2027
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 border-b border-slate-300 pb-1.5">
            <span>
              <strong>Total Data:</strong> {filteredRows.length} Siswa
            </span>
            <span>
              <strong>Filter:</strong> Jurusan ({filterMajor}) • Kelas ({filterClass}) • Jalur ({filterProgram})
            </span>
            <span>
              <strong>Tanggal Cetak:</strong>{' '}
              {new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(printedAt)}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* PAGE HEADER & DEDICATED EXPORT ACTIONS (SCREEN VIEW) */}
      {/* ========================================================= */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#0f172a]">Laporan & Rekapitulasi Peminatan</h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              {filteredRows.length} Data Terpilih
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Rekapitulasi resmi peminatan kerja & magang Jepang siswa Kelas XII SMKN 1 Cirebon.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Main Modal Trigger Button */}
          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className="btn-portal-warning inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold shadow-md hover:scale-105 transition cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export & Cetak Laporan</span>
          </button>

          {/* Quick Direct Excel Button */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer"
            title="Download langsung ke format Excel .xlsx"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span className="hidden sm:inline">Excel (.xlsx)</span>
          </button>

          {/* Quick Direct Print PDF Button */}
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition cursor-pointer"
            title="Cetak langsung ke PDF dengan kop surat resmi"
          >
            <Printer className="h-4 w-4 text-[#0284c7]" />
            <span className="hidden sm:inline">Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* FILTER CONTROLS */}
      {/* ========================================================= */}
      <div className="no-print grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari Nama / NIS / No. Registrasi..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-xs sm:text-sm text-[#0f172a] outline-none transition focus:border-[#0284c7] focus:bg-white"
          />
        </div>

        <select
          value={filterMajor}
          onChange={(e) => setFilterMajor(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#0284c7]"
        >
          <option value="ALL">Semua Jurusan ({majors.length})</option>
          {majors.map((m) => (
            <option key={m.id} value={m.code}>
              {m.code} — {m.name}
            </option>
          ))}
        </select>

        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#0284c7]"
        >
          <option value="ALL">Semua Kelas</option>
          {uniqueClasses.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>

        <select
          value={filterProgram}
          onChange={(e) => setFilterProgram(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#0284c7]"
        >
          <option value="ALL">Semua Jalur (SO, TG, IM)</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code} — {p.name}
            </option>
          ))}
        </select>

        <select
          value={filterLpk}
          onChange={(e) => setFilterLpk(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#0284c7]"
        >
          <option value="ALL">Semua LPK Mitra ({lpks.length})</option>
          {lpks.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      {/* ========================================================= */}
      {/* REKAPITULASI KATEGORI (COLORFUL & INTERAKTIF) */}
      {/* ========================================================= */}
      <div className="print-only-card rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#0f172a]">
              Statistik Rekapitulasi Peminatan Siswa
            </h3>
            <p className="text-xs text-slate-500">
              Data terhitung real-time berdasarkan filter aktif ({filteredRows.length} siswa)
            </p>
          </div>

          <div className="no-print inline-flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setRecapCategory('program')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                recapCategory === 'program'
                  ? 'bg-[#0284c7] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Per Jalur Pilihan</span>
            </button>
            <button
              type="button"
              onClick={() => setRecapCategory('lpk')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                recapCategory === 'lpk'
                  ? 'bg-[#f59e0b] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Per LPK Mitra</span>
            </button>
            <button
              type="button"
              onClick={() => setRecapCategory('major')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                recapCategory === 'major'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Per Jurusan</span>
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activeRecapList.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-4 transition hover:shadow-xs hover:border-slate-300"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-bold text-[#0f172a]">{item.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{item.sublabel}</p>
                </div>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-black text-[#0284c7] shrink-0">
                  {item.count} siswa
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0284c7] to-[#f59e0b]"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-700">{item.pct}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================= */}
      {/* TABEL LAPORAN DATA PEMINATAN */}
      {/* ========================================================= */}
      <div className="print-only-card overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3.5">No</th>
                <th className="px-4 py-3.5">NIS & Registrasi</th>
                <th className="px-4 py-3.5">Nama Siswa</th>
                <th className="px-4 py-3.5">Kelas</th>
                <th className="px-4 py-3.5">Jurusan</th>
                <th className="px-4 py-3.5">Jalur Pilihan</th>
                <th className="px-4 py-3.5">LPK Mitra Tujuan</th>
                <th className="px-4 py-3.5">Waktu Submit</th>
                <th className="no-print px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                    Belum ada data peminatan yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => {
                  const isSo = row.programId === 'SO';
                  const isTg = row.programId === 'TG';

                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3.5 text-xs text-slate-500 font-mono">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-xs font-bold text-[#0f172a]">{row.nis}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {row.referenceCode}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#0f172a] text-xs sm:text-sm">
                        {row.studentName}
                      </td>
                      <td className="px-4 py-3.5 text-xs sm:text-sm text-slate-600 font-medium">
                        {row.className}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-bold text-[#0284c7]">
                          {row.majorCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-black uppercase ${
                            isSo
                              ? 'bg-sky-100 text-[#0284c7]'
                              : isTg
                                ? 'bg-amber-100 text-[#d97706]'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {row.programCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800 text-xs sm:text-sm">{row.lpkName}</div>
                        <div className="text-[11px] text-slate-500">{row.lpkCity}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDateTimeID(row.updatedAt || row.submittedAt)}
                      </td>
                      <td className="no-print px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleReset(row)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                          title="Reset pilihan siswa agar bisa memilih ulang"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reset</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* LEMBAR TANDA TANGAN FORMAL KEPALA SEKOLAH & TIM JEPANG (CETAK PDF) */}
      {/* ========================================================= */}
      <div className="print-only-header mt-10 pt-4 text-xs text-slate-900 border-t border-slate-300">
        <div className="grid grid-cols-2 gap-8 text-center">
          <div>
            <p>Mengetahui,</p>
            <p className="font-bold">Kepala SMK Negeri 1 Cirebon</p>
            <div className="h-20" />
            <p className="font-bold underline">H. ARIEF ADITYA, S.Pd., M.M.</p>
            <p className="text-[11px] text-slate-600">NIP. 19740512 199903 1 004</p>
          </div>

          <div>
            <p>
              Cirebon,{' '}
              {new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(printedAt)}
            </p>
            <p className="font-bold">Koordinator Hubin & Program Jepang</p>
            <div className="h-20" />
            <p className="font-bold underline">TIM PROGRAM JEPANG SMKN 1 CIREBON</p>
            <p className="text-[11px] text-slate-600">NPSN. 20222166</p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL EXPORT & CETAK LAPORAN TERPADU */}
      {/* ========================================================= */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-3xl bg-white shadow-2xl overflow-hidden animate-fade-in-scale">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Download className="h-5 w-5 text-[#0284c7]" />
                <div>
                  <h3 className="font-bold text-[#0f172a] text-base">
                    Export & Cetak Laporan Peminatan
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pilih format dokumen resmi untuk pengarsipan sekolah
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Summary Chip */}
              <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-950">Data Siap Diekspor:</span>
                  <span className="rounded-full bg-[#0284c7] px-3 py-0.5 text-xs font-black text-white">
                    {filteredRows.length} Siswa Terpilih
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                  <span className="rounded-md bg-white px-2 py-0.5 font-medium border border-sky-200">
                    Jurusan: {filterMajor}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-medium border border-sky-200">
                    Kelas: {filterClass}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-medium border border-sky-200">
                    Jalur: {filterProgram}
                  </span>
                </div>
              </div>

              {/* Format Cards */}
              <div className="space-y-3">
                {/* 1. Excel (.xlsx) Card */}
                <div
                  onClick={handleExportExcel}
                  className="flex items-start gap-3.5 rounded-2xl border-2 border-slate-200 p-4 transition hover:border-emerald-500 hover:bg-emerald-50/30 cursor-pointer group"
                >
                  <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700 group-hover:scale-105 transition">
                    <FileSpreadsheet className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-sm">
                        Microsoft Excel (.xlsx)
                      </h4>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                        Rekomendasi
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Format spreadsheet lengkap dengan 2 sheet: Data Peminatan Siswa & Ringkasan Statistik Rekapitulasi Jalur.
                    </p>
                  </div>
                </div>

                {/* 2. PDF / Print Card */}
                <div
                  onClick={handlePrintPdf}
                  className="flex items-start gap-3.5 rounded-2xl border-2 border-slate-200 p-4 transition hover:border-[#0284c7] hover:bg-sky-50/30 cursor-pointer group"
                >
                  <div className="rounded-2xl bg-sky-100 p-3 text-[#0284c7] group-hover:scale-105 transition">
                    <Printer className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-sm">
                        Dokumen PDF / Cetak Resmi
                      </h4>
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-black text-[#0284c7]">
                        Kop Resmi
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Format dokumen A4 formal lengkap dengan Kop Surat Dinas Pendidikan SMKN 1 Cirebon & lembar tanda tangan pimpinan.
                    </p>
                  </div>
                </div>

                {/* 3. CSV Card */}
                <div
                  onClick={handleExportCsv}
                  className="flex items-start gap-3.5 rounded-2xl border-2 border-slate-200 p-4 transition hover:border-slate-400 hover:bg-slate-50 cursor-pointer group"
                >
                  <div className="rounded-2xl bg-slate-100 p-3 text-slate-600 group-hover:scale-105 transition">
                    <Download className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-900 text-sm">
                      File Teks CSV (.csv)
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Data mentah terpisah tanda koma berstandar UTF-8 untuk impor atau integrasi basis data lain.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
