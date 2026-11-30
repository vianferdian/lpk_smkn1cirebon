import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CheckSquare,
  Compass,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  MapPin,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';

export default function LandingSection({
  lpks,
  majors,
  studentsCount,
  submissionsCount,
  settings,
  onNavigateToForm,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [modalLpk, setModalLpk] = useState(null);

  const activeLpks = lpks.filter((l) => l.isActive);
  const participationRate =
    studentsCount > 0 ? Math.round((submissionsCount / studentsCount) * 100) : 0;

  const filteredLpks = activeLpks.filter((lpk) => {
    if (selectedFilter !== 'ALL' && lpk.programId !== selectedFilter) return false;
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      lpk.name.toLowerCase().includes(q) ||
      lpk.city.toLowerCase().includes(q) ||
      lpk.industry.toLowerCase().includes(q) ||
      lpk.programId.toLowerCase().includes(q)
    );
  });

  return (
    <div id="beranda" className="w-full animate-fade-in-up">
      {/* ========================================================= */}
      {/* 1. HERO SECTION (FULL WIDTH SPLIT HERO ALA IMJAPAN.ID) */}
      {/* ========================================================= */}
      <section
        className="hero-section relative w-full overflow-hidden text-white"
        style={{
          background: 'linear-gradient(135deg, #0f3d75 0%, #0284c7 45%, #1e40af 85%, #0369a1 100%)',
          minHeight: '75vh',
          display: 'flex',
          alignItems: 'center',
          paddingTop: '2.5rem',
          paddingBottom: '4.5rem',
        }}
      >
        {/* Glow ambient background shapes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: 0.28 }}>
          <div
            className="animate-glow-pulse"
            style={{
              position: 'absolute',
              top: '-10%',
              left: '-5%',
              width: '420px',
              height: '420px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #0284c7 0%, transparent 70%)',
              filter: 'blur(50px)',
            }}
          />
          <div
            className="animate-glow-pulse"
            style={{
              position: 'absolute',
              bottom: '-10%',
              right: '-5%',
              width: '460px',
              height: '460px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #f59e0b 0%, transparent 70%)',
              filter: 'blur(60px)',
            }}
          />
        </div>

        {/* Inner Container */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left Column: Copywriting & CTA */}
            <div className="space-y-4 sm:space-y-6 lg:col-span-7 text-left">
              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 transition hover:scale-105"
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <span
                  className="rounded-full bg-amber-400 text-slate-900 font-extrabold text-[10px] sm:text-xs px-2 py-0.5"
                >
                  PORTAL KHUSUS KELAS XII
                </span>
                <span className="text-white text-[11px] sm:text-xs font-bold tracking-wide">
                  SMK Negeri 1 Cirebon • TA {settings?.academicYear || '2026/2027'}
                </span>
              </div>

              <h1
                className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold text-white tracking-tight leading-tight sm:leading-snug"
                style={{ letterSpacing: '-0.5px' }}
              >
                Pendataan Peminatan Jalur Kerja & Magang ke{' '}
                <span style={{ color: '#38bdf8', position: 'relative', display: 'inline-block' }}>
                  Jepang
                  <svg
                    className="absolute left-0 bottom-0 w-full"
                    style={{ height: '7px', overflow: 'visible' }}
                    viewBox="0 0 100 20"
                    preserveAspectRatio="none"
                  >
                    <path d="M0,15 Q50,0 100,15" stroke="#f59e0b" strokeWidth="4" fill="none" />
                  </svg>
                </span>
              </h1>

              <p
                className="text-white/95 text-xs sm:text-sm md:text-base leading-relaxed"
                style={{ lineHeight: 1.7 }}
              >
                Portal resmi pemetaan dan pendataan minat karier ke Jepang bagi <strong>seluruh siswa Kelas XII SMK Negeri 1 Cirebon</strong>. Tentukan pilihan jalur masa depanmu: <strong>SO (Sending Organization)</strong>, <strong>Tokutei Ginou (TG)</strong>, atau <strong>IM Japan</strong> bersama mitra resmi terpercaya sekolah.
              </p>

              {/* Dedicated Navigation Button to Form Page */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateToForm()}
                  className="btn-portal-warning inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs sm:text-sm font-bold shadow-xl transition hover:scale-105 cursor-pointer"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>Isi Formulir Peminatan Sekarang</span>
                </button>
                <a
                  href="#jalur-peminatan"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-3.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/20"
                  style={{ backdropFilter: 'blur(4px)' }}
                >
                  <Compass className="h-4 w-4 text-sky-300" />
                  <span>Pelajari 3 Jalur (SO, TG, IM)</span>
                </a>
              </div>

              {/* Key Badges Strip */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-white/90">
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Jalur SO (Pemagangan Swasta)</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Jalur TG (Pekerja SSW)</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Jalur IM Japan (G-to-G Pemerintah)</span>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Showcase & Floating Badges */}
            <div className="lg:col-span-5 mt-4 lg:mt-0">
              <div className="relative">
                {/* Main Showcase Visual Card */}
                <div
                  className="overflow-hidden rounded-3xl border-0 shadow-2xl transition hover:shadow-sky-500/20"
                  style={{
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div className="relative">
                    <img
                      src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
                      className="block w-full object-cover rounded-3xl transition duration-700 hover:scale-105 h-64 sm:h-80 md:h-96"
                      alt="Pendataan Kerja Jepang Siswa Kelas XII SMK Negeri 1 Cirebon"
                    />
                    <div
                      className="absolute bottom-0 start-0 w-full p-4 sm:p-5"
                      style={{
                        background: 'linear-gradient(to top, rgba(15, 23, 42, 0.95) 0%, transparent 100%)',
                      }}
                    >
                      <span className="inline-block rounded-md bg-sky-500/80 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-white mb-1.5">
                        Khusus Siswa Kelas XII SMKN 1 Cirebon
                      </span>
                      <h6 className="text-white text-sm sm:text-base font-bold mb-1">
                        Pemetaan Karier & Peluang Nyata di Jepang
                      </h6>
                      <span className="text-[11px] sm:text-xs text-white/80 leading-relaxed block">
                        Mendata siswa Kelas XII untuk diarahkan ke LPK mitra resmi sesuai minat dan kompetensi keahlian.
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Badge 1: Top Right (Desktop & Tablet) */}
                <div
                  className="absolute -top-3 -right-2 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl shadow-xl"
                  style={{ background: '#ffffff', border: '1px solid #e2e8f0', zIndex: 3 }}
                >
                  <div
                    className="rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold"
                    style={{ width: '34px', height: '34px' }}
                  >
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-xs">Pendataan Resmi Sekolah</div>
                    <div className="text-slate-500 text-[10px]">Terbuka Khusus Siswa Kelas XII</div>
                  </div>
                </div>

                {/* Floating Badge 2: Bottom Left (Desktop & Tablet) */}
                <div
                  className="absolute -bottom-3 -left-2 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl shadow-xl"
                  style={{ background: '#ffffff', border: '1px solid #e2e8f0', zIndex: 3 }}
                >
                  <div
                    className="rounded-full bg-[#0284c7] text-white flex items-center justify-center font-bold"
                    style={{ width: '34px', height: '34px' }}
                  >
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-xs">
                      {majors?.length || 7} Kompetensi Keahlian
                    </div>
                    <div className="text-slate-500 text-[10px]">SMK Negeri 1 Cirebon</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Wave Divider */}
        <div
          className="absolute bottom-0 start-0 w-full overflow-hidden pointer-events-none"
          style={{ lineHeight: 0, transform: 'translateY(1px)' }}
        >
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            style={{ position: 'relative', display: 'block', width: 'calc(100% + 1.3px)', height: '42px' }}
          >
            <path
              d="M0,0 C150,90 350,-40 500,60 C650,160 900,10 1200,40 L1200,120 L0,120 Z"
              fill="#f8fafc"
            />
          </svg>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. METRICS & IMPACT COUNTER SECTION (FLOATING FULL WIDTH) */}
      {/* ========================================================= */}
      <section className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 sm:-mt-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {/* Card 1: LPK Mitra Aktif */}
          <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-5 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div
              className="mx-auto mb-2 flex items-center justify-center rounded-full"
              style={{ width: '42px', height: '42px', background: 'rgba(2, 132, 199, 0.1)', color: '#0284c7' }}
            >
              <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <h3 className="text-xl sm:text-3xl font-extrabold text-[#0f172a] mb-0">
              {activeLpks.length}
            </h3>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mt-0.5">
              LPK Mitra Resmi
            </span>
          </div>

          {/* Card 2: Calon Peserta Terdata */}
          <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-5 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div
              className="mx-auto mb-2 flex items-center justify-center rounded-full"
              style={{ width: '42px', height: '42px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}
            >
              <Users className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <h3 className="text-xl sm:text-3xl font-extrabold text-[#0f172a] mb-0">
              {studentsCount}
            </h3>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mt-0.5">
              Siswa Kelas XII Terdata
            </span>
          </div>

          {/* Card 3: Peserta Sudah Mengisi */}
          <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-5 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div
              className="mx-auto mb-2 flex items-center justify-center rounded-full"
              style={{ width: '42px', height: '42px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}
            >
              <CheckSquare className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <h3 className="text-xl sm:text-3xl font-extrabold text-[#0f172a] mb-0">
              {submissionsCount}
            </h3>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mt-0.5">
              Sudah Memilih Jalur
            </span>
          </div>

          {/* Card 4: Tingkat Partisipasi */}
          <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-5 text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md">
            <div
              className="mx-auto mb-2 flex items-center justify-center rounded-full"
              style={{ width: '42px', height: '42px', background: 'rgba(147, 51, 234, 0.1)', color: '#9333ea' }}
            >
              <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <h3 className="text-xl sm:text-3xl font-extrabold text-[#0f172a] mb-0">
              {participationRate}%
            </h3>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mt-0.5">
              Partisipasi Kelas XII
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. PENJELASAN 3 JALUR PEMINATAN (SO, TG, IM JAPAN) */}
      {/* ========================================================= */}
      <section id="jalur-peminatan" className="w-full py-12 sm:py-16 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="inline-block rounded-full bg-[#0284c7] text-white text-[11px] sm:text-xs px-3 py-1 font-bold mb-2">
              PANDUAN JALUR KARIER JEPANG
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0f172a] mb-2 tracking-tight">
              Pahami 3 Pilihan Jalur Sebelum Mengisi Formulir
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              Siswa Kelas XII dapat memilih satu dari 3 jalur resmi yang sesuai dengan kesiapan diri dan kompetensi keahlian.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Jalur 1: SO */}
            <div className="rounded-3xl border-2 border-sky-100 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between transition hover:-translate-y-1 hover:shadow-md hover:border-[#0284c7]">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-lg bg-sky-100 text-[#0284c7] px-3 py-1 text-xs font-black">
                    JALUR SO
                  </span>
                  <span className="text-xs font-semibold text-slate-500">Ginou Jisshusei</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0f172a] mb-2">Sending Organization (SO)</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Jalur pemagangan kerja swasta resmi melalui LPK mitra terverifikasi sekolah dengan kontrak 3 hingga 5 tahun. Cocok bagi siswa yang ingin memulai dari pembinaan dasar bahasa dan budaya kerja industri.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#0284c7] shrink-0" />
                    <span>Kontrak magang kerja 3 s.d. 5 tahun</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#0284c7] shrink-0" />
                    <span>Pembinaan bahasa Jepang intensif N5/N4</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#0284c7] shrink-0" />
                    <span>Pilihan LPK mitra resmi sekolah</span>
                  </li>
                </ul>
              </div>
              <div className="pt-5">
                <button
                  type="button"
                  onClick={() => onNavigateToForm('SO')}
                  className="w-full rounded-2xl bg-sky-50 text-[#0284c7] hover:bg-[#0284c7] hover:text-white font-bold py-2.5 text-xs transition cursor-pointer"
                >
                  Pilih Jalur SO di Formulir →
                </button>
              </div>
            </div>

            {/* Jalur 2: TG */}
            <div className="rounded-3xl border-2 border-amber-100 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between transition hover:-translate-y-1 hover:shadow-md hover:border-[#f59e0b]">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-lg bg-amber-100 text-[#d97706] px-3 py-1 text-xs font-black">
                    JALUR TG
                  </span>
                  <span className="text-xs font-semibold text-slate-500">SSW (Specified Skilled)</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0f172a] mb-2">Tokutei Ginou (TG)</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Jalur pekerja berketerampilan spesifik (*Specified Skilled Worker*). Berstatus sebagai pekerja penuh dengan standar gaji setara pekerja lokal Jepang. Membutuhkan sertifikat keahlian bidang dan JLPT N4 / JFT-Basic.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#f59e0b] shrink-0" />
                    <span>Status pekerja berketerampilan khusus</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#f59e0b] shrink-0" />
                    <span>Penghasilan setara pekerja lokal Jepang</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#f59e0b] shrink-0" />
                    <span>Peluang perpanjangan izin tinggal kerja</span>
                  </li>
                </ul>
              </div>
              <div className="pt-5">
                <button
                  type="button"
                  onClick={() => onNavigateToForm('TG')}
                  className="w-full rounded-2xl bg-amber-50 text-[#d97706] hover:bg-[#f59e0b] hover:text-white font-bold py-2.5 text-xs transition cursor-pointer"
                >
                  Pilih Jalur TG di Formulir →
                </button>
              </div>
            </div>

            {/* Jalur 3: IM JAPAN */}
            <div className="rounded-3xl border-2 border-emerald-100 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between transition hover:-translate-y-1 hover:shadow-md hover:border-[#10b981]">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-lg bg-emerald-100 text-emerald-800 px-3 py-1 text-xs font-black">
                    JALUR IM JAPAN
                  </span>
                  <span className="text-xs font-semibold text-slate-500">G-to-G Pemerintah</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0f172a] mb-2">IM Japan (Kemnaker RI)</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Program pemagangan resmi kerjasama bilateral pemerintah Republik Indonesia (Kementerian Ketenagakerjaan RI) dan IM Japan. Disertai tunjangan modal usaha mandiri setelah menuntaskan program di Jepang.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Program resmi pemerintah Kemnaker RI</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Bebas biaya penempatan kerja pemerintah</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Dana modal usaha mandiri pasca-program</span>
                  </li>
                </ul>
              </div>
              <div className="pt-5">
                <button
                  type="button"
                  onClick={() => onNavigateToForm('IM_JAPAN')}
                  className="w-full rounded-2xl bg-emerald-50 text-emerald-800 hover:bg-[#10b981] hover:text-white font-bold py-2.5 text-xs transition cursor-pointer"
                >
                  Pilih Jalur IM Japan di Formulir →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. DAFTAR LPK MITRA RESMI SMKN 1 CIREBON */}
      {/* ========================================================= */}
      <section id="daftar-lpk" className="w-full py-12 sm:py-16 bg-white border-y border-slate-200 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-6">
            <div className="md:w-7/12">
              <span className="inline-block rounded-full bg-[#0284c7] text-white text-[11px] sm:text-xs px-3 py-1 font-bold mb-2">
                MITRA RESMI TERDAFTAR
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a] mb-1 tracking-tight">
                Daftar LPK Mitra SMK Negeri 1 Cirebon
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm mb-0">
                Pilih LPK mitra yang sesuai dengan bidang kejuruan dan minat lokasi Anda.
              </p>
            </div>

            {/* Filter buttons for mobile & desktop */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap">
              {[
                { id: 'ALL', label: 'Semua Mitra' },
                { id: 'SO', label: 'Jalur SO' },
                { id: 'TG', label: 'Jalur TG' },
                { id: 'IM_JAPAN', label: 'IM Japan' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    selectedFilter === f.id
                      ? 'bg-[#0284c7] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Box */}
          <div className="relative mb-6">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari LPK mitra berdasarkan nama, kota, bidang kerja..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pr-4 pl-11 text-xs sm:text-sm text-slate-800 outline-none transition focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/20"
            />
          </div>

          {/* LPK Cards Grid */}
          {filteredLpks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-xs sm:text-sm text-slate-500">
              Tidak ada LPK mitra yang sesuai dengan pencarian Anda.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLpks.map((lpk) => {
                const isSo = lpk.programId === 'SO';
                const isTg = lpk.programId === 'TG';

                return (
                  <div
                    key={lpk.id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase ${
                            isSo
                              ? 'bg-sky-100 text-[#0284c7]'
                              : isTg
                                ? 'bg-amber-100 text-[#d97706]'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {lpk.programId === 'IM_JAPAN' ? 'IM JAPAN' : lpk.programId}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {lpk.quota > 0 ? `Kuota: ${lpk.quota}` : 'Kuota Terbuka'}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-[#0f172a] mb-1">{lpk.name}</h4>
                      <p className="flex items-center gap-1 text-xs text-slate-500 mb-2">
                        <MapPin className="h-3.5 w-3.5 text-[#0284c7] shrink-0" />
                        <span>{lpk.city}</span>
                      </p>

                      <div className="inline-block rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 mb-2">
                        Bidang: {lpk.industry}
                      </div>

                      {lpk.notes && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-0">
                          {lpk.notes}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setModalLpk(lpk)}
                        className="text-xs font-semibold text-[#0284c7] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>Detail LPK</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigateToForm(lpk.programId, lpk.id)}
                        className="btn-portal-warning rounded-full px-4 py-1.5 text-xs font-bold transition hover:scale-105 cursor-pointer"
                      >
                        Pilih di Formulir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. ALUR PENDATAAN SISWA (4 TAHAPAN MUDAH) */}
      {/* ========================================================= */}
      <section id="tahapan-pendataan" className="w-full py-12 sm:py-16 bg-slate-100/70 border-b border-slate-200 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="inline-block rounded-full bg-amber-400 text-slate-900 text-[11px] sm:text-xs px-3 py-1 font-bold mb-2">
              ALUR PENDATAAN
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0f172a] mb-2 tracking-tight">
              4 Langkah Mudah Pendataan Peminatan
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              Sistem pendataan terintegrasi untuk seluruh siswa Kelas XII SMK Negeri 1 Cirebon.
            </p>
          </div>

          <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Step 1 */}
            <div className="rounded-3xl border-0 shadow-xs p-5 sm:p-6 h-full bg-white relative transition hover:-translate-y-1">
              <div
                className="inline-flex items-center justify-center rounded-full font-extrabold text-white mb-3"
                style={{ width: '42px', height: '42px', background: '#0284c7', fontSize: '1rem' }}
              >
                1
              </div>
              <h5 className="font-bold text-[#0f172a] mb-1.5 text-sm sm:text-base">Masukkan NIS Siswa</h5>
              <p className="text-xs text-slate-500 mb-0 leading-relaxed" style={{ lineHeight: 1.7 }}>
                Buka formulir peminatan dan masukkan Nomor Induk Siswa (NIS). Sistem memvalidasi nama, kelas, dan jurusan resmi Anda.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-3xl border-0 shadow-xs p-5 sm:p-6 h-full bg-white relative transition hover:-translate-y-1">
              <div
                className="inline-flex items-center justify-center rounded-full font-extrabold text-white mb-3"
                style={{ width: '42px', height: '42px', background: '#0ea5e9', fontSize: '1rem' }}
              >
                2
              </div>
              <h5 className="font-bold text-[#0f172a] mb-1.5 text-sm sm:text-base">Pilih Jalur Program</h5>
              <p className="text-xs text-slate-500 mb-0 leading-relaxed" style={{ lineHeight: 1.7 }}>
                Tentukan jalur karier yang diminati: Sending Organization (SO), Tokutei Ginou (TG), atau IM Japan.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-3xl border-0 shadow-xs p-5 sm:p-6 h-full bg-white relative transition hover:-translate-y-1">
              <div
                className="inline-flex items-center justify-center rounded-full font-extrabold text-white mb-3"
                style={{ width: '42px', height: '42px', background: '#f59e0b', fontSize: '1rem' }}
              >
                3
              </div>
              <h5 className="font-bold text-[#0f172a] mb-1.5 text-sm sm:text-base">Pilih LPK Mitra Tujuan</h5>
              <p className="text-xs text-slate-500 mb-0 leading-relaxed" style={{ lineHeight: 1.7 }}>
                Pilih LPK mitra resmi SMKN 1 Cirebon yang terdaftar aktif sesuai bidang industri dan kuota yang tersedia.
              </p>
            </div>

            {/* Step 4 */}
            <div className="rounded-3xl border-0 shadow-xs p-5 sm:p-6 h-full bg-white relative transition hover:-translate-y-1">
              <div
                className="inline-flex items-center justify-center rounded-full font-extrabold text-white mb-3"
                style={{ width: '42px', height: '42px', background: '#10b981', fontSize: '1rem' }}
              >
                4
              </div>
              <h5 className="font-bold text-[#0f172a] mb-1.5 text-sm sm:text-base">Cetak Bukti Peminatan</h5>
              <p className="text-xs text-slate-500 mb-0 leading-relaxed" style={{ lineHeight: 1.7 }}>
                Sistem menerbitkan kartu bukti peminatan ber-kode referensi. Cetak atau simpan PDF untuk arsip bimbingan sekolah.
              </p>
            </div>
          </div>

          <div className="text-center mt-8">
            <button
              type="button"
              onClick={() => onNavigateToForm()}
              className="btn-portal-primary rounded-full px-6 py-3 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition hover:scale-105 cursor-pointer"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>Buka Halaman Formulir Peminatan</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. CALL TO ACTION (CTA) BANNER (FULL WIDTH ALA IMJAPAN.ID) */}
      {/* ========================================================= */}
      <section
        className="w-full py-12 sm:py-16 px-4 sm:px-6 lg:px-8 text-center text-white"
        style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)' }}
      >
        <div className="max-w-4xl mx-auto space-y-4">
          <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
            Siap Menentukan Jalur Masa Depanmu di Jepang?
          </h2>
          <p className="text-white/95 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed" style={{ lineHeight: 1.7 }}>
            Pendataan terbuka khusus bagi seluruh siswa Kelas XII SMK Negeri 1 Cirebon. Klik tombol di bawah ini untuk menuju halaman formulir peminatan.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateToForm()}
              className="btn-portal-warning w-full sm:w-auto rounded-full px-8 py-3.5 text-xs sm:text-sm font-bold shadow-xl inline-flex items-center justify-center gap-2 transition hover:scale-105 cursor-pointer"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>Buka Formulir Peminatan Sekarang</span>
            </button>
            <a
              href="#daftar-lpk"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/50 bg-white/10 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <span>Lihat Daftar LPK Mitra</span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. MODAL DETAIL LPK MITRA */}
      {/* ========================================================= */}
      {modalLpk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-3xl bg-white shadow-2xl overflow-hidden animate-fade-in-scale max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 sm:px-6 py-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#0284c7]" />
                <h5 className="font-bold text-[#0f172a] text-sm sm:text-base">
                  Informasi Mitra LPK Resmi
                </h5>
              </div>
              <button
                type="button"
                onClick={() => setModalLpk(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4">
                <h4 className="font-bold text-[#0f172a] text-sm sm:text-base">{modalLpk.name}</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lokasi: <strong>{modalLpk.city}</strong> • Bidang Kerja: <strong>{modalLpk.industry}</strong>
                </p>
                <p className="text-xs text-[#0284c7] font-bold mt-1">
                  Kategori Jalur:{' '}
                  {modalLpk.programId === 'IM_JAPAN' ? 'IM Japan (Pemerintah)' : modalLpk.programId}
                </p>
              </div>

              {modalLpk.notes && (
                <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <p className="font-semibold text-slate-700 mb-1">Catatan Sekolah / Profil LPK:</p>
                  <p>{modalLpk.notes}</p>
                </div>
              )}

              <div className="rounded-xl border border-slate-100 p-3.5 text-xs text-slate-500 space-y-1.5">
                <p className="font-bold text-slate-700">Ketentuan Peminatan:</p>
                <p>• Pilihan ini dicatat sebagai data minat resmi siswa Kelas XII di SMK Negeri 1 Cirebon.</p>
                <p>• Data Anda akan direkap oleh Hubin untuk pembimbingan dan arahan selanjutnya.</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 sm:px-6 py-3">
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                SMK Negeri 1 Cirebon
              </span>
              <div className="flex gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setModalLpk(null)}
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const lpk = modalLpk;
                    setModalLpk(null);
                    onNavigateToForm(lpk.programId, lpk.id);
                  }}
                  className="btn-portal-warning rounded-full px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  Pilih LPK Ini di Formulir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
