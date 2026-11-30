import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import Swal from 'sweetalert2';
import SchoolLogo from '../components/SchoolLogo';
import ReceiptCard from '../components/ReceiptCard';
import { generateReferenceCode } from '../utils/storage';

export default function StudentPortal({
  majors,
  programs,
  lpks,
  students,
  submissions,
  settings,
  onSaveSubmission,
  initialProgramId = '',
  initialLpkId = '',
}) {
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const paramProg = searchParams.get('jalur') || location.state?.programId || initialProgramId || '';
  const paramLpk = searchParams.get('lpk') || location.state?.lpkId || initialLpkId || '';

  const [nisInput, setNisInput] = useState('');
  const [verifiedStudent, setVerifiedStudent] = useState(null);
  const [selectedProgramId, setSelectedProgramId] = useState(paramProg);
  const [selectedLpkId, setSelectedLpkId] = useState(paramLpk);
  const [agreed, setAgreed] = useState(false);

  const majorMap = React.useMemo(() => {
    const map = {};
    majors.forEach((m) => {
      map[m.code] = m.name;
    });
    return map;
  }, [majors]);

  const lpkUsageCount = React.useMemo(() => {
    const counts = {};
    submissions.forEach((sub) => {
      counts[sub.lpkId] = (counts[sub.lpkId] || 0) + 1;
    });
    return counts;
  }, [submissions]);

  const existingSubmission = React.useMemo(() => {
    if (!verifiedStudent) return null;
    return (
      submissions.find(
        (s) => s.studentId === verifiedStudent.id || s.nis === verifiedStudent.nis
      ) || null
    );
  }, [verifiedStudent, submissions]);

  const availableLpks = React.useMemo(() => {
    if (!selectedProgramId) return [];
    return lpks
      .filter((lpk) => lpk.programId === selectedProgramId && lpk.isActive)
      .map((lpk) => {
        const used = lpkUsageCount[lpk.id] || 0;
        const occupiedBySelf = existingSubmission?.lpkId === lpk.id ? 1 : 0;
        const effectiveUsed = Math.max(0, used - occupiedBySelf);
        const remaining = lpk.quota > 0 ? Math.max(0, lpk.quota - effectiveUsed) : null;
        return {
          ...lpk,
          used,
          remaining,
          isFull: lpk.quota > 0 && remaining <= 0,
        };
      })
      .filter((lpk) => !lpk.isFull);
  }, [lpks, selectedProgramId, lpkUsageCount, existingSubmission]);

  const handleVerifyNis = (e, overrideNis) => {
    if (e) e.preventDefault();
    const cleanNis = (overrideNis ?? nisInput).trim();
    if (!cleanNis) {
      Swal.fire({
        icon: 'warning',
        title: 'NIS Kosong',
        text: 'Silakan masukkan Nomor Induk Siswa (NIS) Anda terlebih dahulu.',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }

    const found = students.find((s) => s.nis.trim().toLowerCase() === cleanNis.toLowerCase());
    if (!found) {
      Swal.fire({
        icon: 'error',
        title: 'NIS Tidak Ditemukan',
        text: 'NIS belum terdaftar di database siswa SMK Negeri 1 Cirebon. Silakan hubungi koordinator sekolah untuk verifikasi data.',
        confirmButtonColor: '#0284c7',
      });
      return;
    }

    setVerifiedStudent(found);

    const prevSub = submissions.find((s) => s.studentId === found.id || s.nis === found.nis);
    if (prevSub) {
      setSelectedProgramId(prevSub.programId);
      setSelectedLpkId(prevSub.lpkId);
      setAgreed(true);
    } else {
      if (!paramProg && !selectedProgramId) setSelectedProgramId('');
      if (!paramLpk && !selectedLpkId) setSelectedLpkId('');
      setAgreed(false);
    }
  };

  const handleSelectProgram = (programId) => {
    setSelectedProgramId(programId);
    setSelectedLpkId('');
  };

  const handleResetSearch = () => {
    setVerifiedStudent(null);
    setSelectedProgramId(paramProg || '');
    setSelectedLpkId(paramLpk || '');
    setAgreed(false);
    setNisInput('');
  };

  const handleSubmitChoice = async (e) => {
    e.preventDefault();
    if (!settings.isRegistrationOpen) {
      Swal.fire({
        icon: 'info',
        title: 'Pendaftaran Ditutup',
        text: 'Saat ini periode pendataan peminatan sedang ditutup.',
        confirmButtonColor: '#0284c7',
      });
      return;
    }

    if (existingSubmission) {
      Swal.fire({
        icon: 'warning',
        title: 'Pilihan Telah Terkunci',
        text: 'Data peminatan Anda sudah tersimpan dan telah dikunci secara permanen. Siswa tidak dapat mengedit pilihan sendiri. Silakan hubungi Koordinator BKK/Hubin jika memerlukan bantuan verifikasi.',
        confirmButtonColor: '#0284c7',
      });
      return;
    }

    if (!selectedProgramId || !selectedLpkId) {
      Swal.fire({
        icon: 'warning',
        title: 'Pilihan Belum Lengkap',
        text: 'Pastikan Anda telah memilih Jalur Program (SO, TG, atau IM Japan) dan LPK Mitra Tujuan.',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }

    if (!agreed) {
      Swal.fire({
        icon: 'warning',
        title: 'Pernyataan Belum Dicentang',
        text: 'Silakan centang pernyataan kesadaran & konsultasi orang tua/wali.',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }

    const chosenProgram = programs.find((p) => p.id === selectedProgramId);
    const chosenLpk = lpks.find((l) => l.id === selectedLpkId);

    const result = await Swal.fire({
      icon: 'question',
      title: 'Konfirmasi Pilihan Peminatan (Permanen)',
      html: `
        <div style="text-align:left;font-size:14px;line-height:1.7;">
          <p><strong>Siswa:</strong> ${verifiedStudent.name} (${verifiedStudent.className})</p>
          <p><strong>Jurusan:</strong> ${verifiedStudent.majorCode} — ${majorMap[verifiedStudent.majorCode] || ''}</p>
          <p><strong>Jalur Pilihan:</strong> ${chosenProgram?.name || selectedProgramId}</p>
          <p><strong>LPK Tujuan:</strong> ${chosenLpk?.name || '-'}</p>
          <p><strong>Lokasi LPK:</strong> ${chosenLpk?.city || '-'}</p>
          <hr style="margin:10px 0;border:0;border-top:1px solid #e2e8f0;" />
          <p style="color:#b45309;font-weight:600;font-size:12px;">⚠️ Perhatian: Pilihan ini tidak dapat diubah kembali setelah disimpan.</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Ya, Simpan & Kunci Pilihan',
      cancelButtonText: 'Periksa Kembali',
      confirmButtonColor: '#f59e0b',
      cancelButtonColor: '#64748b',
    });

    if (!result.isConfirmed) return;

    const now = new Date().toISOString();
    const payload = {
      id: `sub-${Date.now()}`,
      referenceCode: generateReferenceCode(verifiedStudent.nis),
      studentId: verifiedStudent.id,
      nis: verifiedStudent.nis,
      programId: selectedProgramId,
      lpkId: selectedLpkId,
      agreedAt: now,
      submittedAt: now,
      updatedAt: now,
    };

    const success = await onSaveSubmission(payload);
    if (success !== false) {
      Swal.fire({
        icon: 'success',
        title: 'Pilihan Berhasil Disimpan & Dikunci!',
        text: 'Bukti peminatan resmi Anda telah diterbitkan dan tersimpan di database MySQL. Data Anda telah terkunci secara permanen.',
        confirmButtonColor: '#0284c7',
      });
    }
  };

  const showReceiptView = Boolean(verifiedStudent && existingSubmission);
  const currentStep = showReceiptView
    ? 4
    : selectedLpkId
      ? 4
      : selectedProgramId
        ? 3
        : verifiedStudent
          ? 2
          : 1;

  return (
    <div className="min-h-screen bg-[#f8fafc] py-8 sm:py-12 animate-fade-in-up">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* ========================================================= */}
        {/* TOP BAR IDENTITY */}
        {/* ========================================================= */}
        <div className="no-print mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center gap-2.5">
            <SchoolLogo size="sm" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-800">
                Bursa Kerja Khusus (BKK) SMK Negeri 1 Cirebon
              </p>
              <p className="text-[11px] text-slate-500">
                Jl. Perjuangan By Pass, Sunyaragi, Kec. Kesambi, Kota Cirebon, Jawa Barat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#0284c7]">
              Khusus Siswa Kelas XII (7 Jurusan)
            </span>
          </div>
        </div>

        {/* ========================================================= */}
        {/* HERO BANNER OF THE FORM */}
        {/* ========================================================= */}
        <div
          className="no-print mb-8 overflow-hidden rounded-3xl text-white shadow-xl"
          style={{
            background: 'linear-gradient(135deg, #0f3d75 0%, #0284c7 60%, #1e40af 100%)',
          }}
        >
          <div className="p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="rounded-2xl bg-white/10 p-2 sm:p-2.5 backdrop-blur-md border border-white/20 shrink-0">
                <SchoolLogo size="lg" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-slate-900 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider mb-1.5 sm:mb-2">
                  <Sparkles className="h-3 w-3" />
                  <span>Pendataan Resmi Kelas XII</span>
                </div>
                <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Formulir Peminatan Karier & Magang Jepang
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-sky-100 max-w-xl leading-relaxed">
                  Pemetaan peminatan bagi <strong>seluruh siswa Kelas XII SMK Negeri 1 Cirebon</strong> untuk penempatan jalur <strong>SO</strong>, <strong>Tokutei Ginou (TG)</strong>, atau <strong>IM Japan</strong> bersama mitra resmi sekolah.
                </p>
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-2 shrink-0 pt-2 md:pt-0 border-t border-white/15 md:border-t-0">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  settings.isRegistrationOpen
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                    : 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    settings.isRegistrationOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`}
                />
                <span>{settings.isRegistrationOpen ? 'Pendataan Dibuka' : 'Pendataan Ditutup'}</span>
              </span>
              <span className="text-[11px] text-sky-200 font-medium">
                Tahun Ajaran {settings.academicYear}
              </span>
            </div>
          </div>
        </div>

        {/* Closed Banner if registration is closed */}
        {!settings.isRegistrationOpen && !showReceiptView && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 shadow-xs">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div className="text-sm">
              <p className="font-bold">Periode Pendataan Sedang Ditutup</p>
              <p className="mt-0.5 text-rose-700">
                Anda tetap dapat mengecek data dan mencetak bukti jika telah mengirimkan peminatan sebelumnya. Hubungi koordinator sekolah untuk info pembukaan jadwal berikutnya.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP PROGRESS INDICATOR (4 LANGKAH MUDAH) */}
        {/* ========================================================= */}
        {!showReceiptView && (
          <div className="no-print mb-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 text-center sm:text-left sm:flex sm:items-center sm:justify-between px-1">
              <div>
                <span className="text-[11px] font-bold text-[#0284c7] uppercase tracking-wider">
                  TAHAPAN PENGISIAN
                </span>
                <h3 className="text-base font-extrabold text-[#0f172a]">
                  Alur Pengisian Formulir Peminatan Siswa
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-500 mt-1 sm:mt-0">
                Langkah {currentStep} dari 4
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              {[
                { num: 1, label: 'Validasi NIS', sub: 'Data Siswa' },
                { num: 2, label: 'Pilih Jalur', sub: 'SO / TG / IM' },
                { num: 3, label: 'Pilih LPK Mitra', sub: 'Mitra Resmi' },
                { num: 4, label: 'Kirim & Bukti', sub: 'Arsip Cetak' },
              ].map((step) => {
                const active = currentStep >= step.num;
                const isCurrent = currentStep === step.num;
                return (
                  <div
                    key={step.num}
                    className={`flex items-center gap-2.5 rounded-2xl p-2.5 sm:p-3 transition ${
                      isCurrent
                        ? 'bg-sky-50 border-2 border-sky-400 shadow-xs'
                        : active
                          ? 'bg-slate-50 border border-slate-200'
                          : 'bg-slate-50/50 border border-slate-100 opacity-60'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl text-xs sm:text-sm font-black transition ${
                        active
                          ? 'btn-portal-primary text-white shadow-xs'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {step.num}
                    </span>
                    <div>
                      <p className={`text-xs font-bold leading-tight ${active ? 'text-[#0f172a]' : 'text-slate-400'}`}>
                        {step.label}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {step.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 1: VALIDASI NIS SISWA */}
        {/* ========================================================= */}
        {!verifiedStudent && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md sm:p-8 animate-fade-in-scale">
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl btn-portal-primary text-white font-bold text-lg">
                1
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0f172a] sm:text-xl">
                  Validasi Nomor Induk Siswa (NIS)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Masukkan NIS Anda untuk memverifikasi data kelas dan kompetensi keahlian resmi SMK Negeri 1 Cirebon.
                </p>
              </div>
            </div>

            <form onSubmit={(e) => handleVerifyNis(e)} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={nisInput}
                  onChange={(e) => setNisInput(e.target.value)}
                  placeholder="Masukkan Nomor Induk Siswa (contoh: 23241002)..."
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50/70 py-3.5 pr-4 pl-12 text-sm sm:text-base font-semibold text-[#0f172a] outline-none transition focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/20"
                />
              </div>
              <button
                type="submit"
                className="btn-portal-warning inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold shadow-md hover:scale-[1.02] transition cursor-pointer"
              >
                <span>Verifikasi NIS</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Demo Helper */}
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">Simulasi Cepat NIS Siswa:</span>
              <button
                type="button"
                onClick={() => {
                  setNisInput('23241002');
                  handleVerifyNis(null, '23241002');
                }}
                className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 font-mono font-bold text-[#0284c7] transition hover:bg-sky-100 cursor-pointer"
              >
                23241002 (Bagus Setiawan — Belum Memilih)
              </button>
              <button
                type="button"
                onClick={() => {
                  setNisInput('23241001');
                  handleVerifyNis(null, '23241001');
                }}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono font-bold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
              >
                23241001 (Aditya Pratama — Sudah Memilih)
              </button>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* RECEIPT VIEW (BUKTI PEMINATAN RESMI) */}
        {/* ========================================================= */}
        {showReceiptView && (
          <div className="animate-fade-in-scale">
            <ReceiptCard
              submission={existingSubmission}
              student={verifiedStudent}
              majorName={majorMap[verifiedStudent.majorCode] || verifiedStudent.majorCode}
              program={programs.find((p) => p.id === existingSubmission.programId)}
              lpk={lpks.find((l) => l.id === existingSubmission.lpkId)}
              onResetSearch={handleResetSearch}
            />
          </div>
        )}

        {/* ========================================================= */}
        {/* STEPS 2, 3, 4 FOR VERIFIED STUDENT */}
        {/* ========================================================= */}
        {verifiedStudent && !existingSubmission && (
          <div className="space-y-6 animate-fade-in-scale">
            {/* Student Profile Confirmation Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sky-200 bg-gradient-to-r from-white via-sky-50/50 to-blue-50/30 p-5 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl btn-portal-primary text-white shadow-sm">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-[#0f172a]">{verifiedStudent.name}</h3>
                    <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                      NIS Terverifikasi: {verifiedStudent.nis}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Kelas <strong>{verifiedStudent.className}</strong> •{' '}
                    <span className="font-semibold text-[#0284c7]">
                      {verifiedStudent.majorCode} ({majorMap[verifiedStudent.majorCode] || verifiedStudent.majorCode})
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetSearch}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 shadow-xs cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Ganti NIS</span>
              </button>
            </div>

            {!settings.isRegistrationOpen ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                Pendaftaran sedang ditutup sehingga Anda belum dapat mengirimkan formulir peminatan.
              </div>
            ) : (
              <form onSubmit={handleSubmitChoice} className="space-y-6">
                {/* STEP 2: PILIH JALUR PROGRAM (SO, TG, IM JAPAN) */}
                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="mb-6 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl btn-portal-primary text-sm font-bold text-white">
                      2
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-[#0f172a]">Pilih Jalur Peminatan</h2>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Tentukan satu jalur resmi yang ingin Anda ikuti: SO (Swasta), TG (Pekerja SSW), atau IM Japan (Pemerintah).
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {programs.map((program) => {
                      const isSelected = selectedProgramId === program.id;
                      const isSo = program.id === 'SO';
                      const isTg = program.id === 'TG';

                      const borderActive = isSo
                        ? 'border-[#0284c7] bg-sky-50/60 ring-2 ring-[#0284c7]/20 shadow-md'
                        : isTg
                          ? 'border-[#f59e0b] bg-amber-50/60 ring-2 ring-[#f59e0b]/20 shadow-md'
                          : 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20 shadow-md';

                      const badgeStyle = isSo
                        ? 'bg-sky-100 text-[#0284c7]'
                        : isTg
                          ? 'bg-amber-100 text-[#d97706]'
                          : 'bg-emerald-100 text-emerald-800';

                      return (
                        <button
                          key={program.id}
                          type="button"
                          onClick={() => handleSelectProgram(program.id)}
                          className={`relative flex flex-col justify-between rounded-2xl border-2 p-5 text-left transition cursor-pointer ${
                            isSelected
                              ? borderActive
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                          }`}
                        >
                          <div>
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <span className={`rounded-lg px-2.5 py-1 text-xs font-black uppercase ${badgeStyle}`}>
                                {program.code}
                              </span>
                              {isSelected && (
                                <CheckCircle2
                                  className={`h-5 w-5 ${
                                    isSo ? 'text-[#0284c7]' : isTg ? 'text-[#f59e0b]' : 'text-emerald-600'
                                  }`}
                                />
                              )}
                            </div>
                            <h3 className="text-base font-bold text-[#0f172a]">{program.name}</h3>
                            <p className="mt-0.5 text-xs font-semibold text-slate-500">
                              {program.japaneseTerm}
                            </p>
                            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                              {program.description}
                            </p>
                          </div>

                          {program.highlights?.length > 0 && (
                            <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                              {program.highlights.map((item) => (
                                <li key={item} className="flex items-center gap-1.5 text-xs text-slate-600">
                                  <Compass className="h-3.5 w-3.5 shrink-0 text-[#f59e0b]" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* STEP 3: PILIH LPK MITRA AKTIF SESUAI JALUR */}
                {selectedProgramId && (
                  <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs animate-fade-in-scale">
                    <div className="mb-6 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl btn-portal-primary text-sm font-bold text-white">
                        3
                      </span>
                      <div>
                        <h2 className="text-lg font-bold text-[#0f172a]">Pilih LPK Mitra Tujuan</h2>
                        <p className="text-xs sm:text-sm text-slate-500">
                          Menampilkan LPK mitra resmi SMK Negeri 1 Cirebon pada jalur{' '}
                          <strong className="text-[#0284c7]">
                            {programs.find((p) => p.id === selectedProgramId)?.name}
                          </strong>{' '}
                          yang terverifikasi aktif.
                        </p>
                      </div>
                    </div>

                    {availableLpks.length === 0 ? (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
                        Belum ada LPK aktif atau kuota pada jalur ini telah terisi penuh. Silakan pilih jalur lain atau hubungi koordinator sekolah.
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {availableLpks.map((lpk) => {
                          const isSelected = selectedLpkId === lpk.id;
                          return (
                            <button
                              key={lpk.id}
                              type="button"
                              onClick={() => setSelectedLpkId(lpk.id)}
                              className={`flex flex-col justify-between rounded-2xl border-2 p-5 text-left transition cursor-pointer ${
                                isSelected
                                  ? 'border-[#0284c7] bg-sky-50/60 shadow-md ring-2 ring-[#0284c7]/20'
                                  : 'border-slate-200 bg-white hover:border-[#0284c7]/40 hover:shadow-xs'
                              }`}
                            >
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                        isSelected
                                          ? 'bg-[#0284c7] text-white shadow-sm'
                                          : 'bg-slate-100 text-[#0284c7]'
                                      }`}
                                    >
                                      <Building2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <h3 className="font-bold text-[#0f172a]">{lpk.name}</h3>
                                      <p className="flex items-center gap-1 text-xs text-slate-500">
                                        <MapPin className="h-3 w-3 text-[#0284c7]" />
                                        {lpk.city}
                                      </p>
                                    </div>
                                  </div>
                                  {isSelected && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0284c7]" />}
                                </div>

                                <div className="mt-3 inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                  Bidang: {lpk.industry}
                                </div>

                                {lpk.notes && (
                                  <p className="mt-2.5 text-xs text-slate-600 line-clamp-2">{lpk.notes}</p>
                                )}
                              </div>

                              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                                <span className="flex items-center gap-1 text-slate-500">
                                  <Users className="h-3.5 w-3.5" />
                                  Peminat saat ini: {lpk.used} siswa
                                </span>
                                {lpk.quota > 0 ? (
                                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                                    Sisa Kuota: {lpk.remaining}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-bold text-[#0284c7]">
                                    Kuota Terbuka
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </section>
                )}

                {/* STEP 4: PERNYATAAN & TOMBOL SIMPAN */}
                {selectedLpkId && (
                  <section className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-white via-emerald-50/30 to-teal-50/20 p-6 shadow-xs animate-fade-in-scale">
                    <label className="flex cursor-pointer items-start gap-3.5">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        className="mt-1 h-5 w-5 rounded border-slate-300 accent-[#f59e0b]"
                      />
                      <span className="text-xs sm:text-sm leading-relaxed text-slate-700">
                        Saya menyatakan bahwa saya memilih jalur program dan LPK mitra ini dengan kesadaran sendiri, siap mengikuti pembinaan karier di SMK Negeri 1 Cirebon, serta telah berkonsultasi dengan orang tua/wali.
                      </span>
                    </label>

                    <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                      <button
                        type="submit"
                        className="btn-portal-warning inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold shadow-lg hover:scale-[1.02] transition cursor-pointer"
                      >
                        <FileCheck2 className="h-4 w-4" />
                        <span>Simpan & Kunci Pilihan Peminatan</span>
                      </button>
                    </div>
                  </section>
                )}
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
