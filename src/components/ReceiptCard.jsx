import React from 'react';
import { Award, Building2, CalendarClock, CheckCircle2, Lock, Printer, UserCheck } from 'lucide-react';
import SchoolLogo from './SchoolLogo';
import { formatDateTimeID } from '../utils/storage';

export default function ReceiptCard({
  submission,
  student,
  majorName,
  program,
  lpk,
  onResetSearch,
}) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="print-only-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] px-6 py-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <SchoolLogo size="md" />
              <div>
                <p className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                  SMK Negeri 1 Cirebon
                </p>
                <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                  Bukti Peminatan Jalur Kerja & Magang Jepang
                </h2>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 px-3.5 py-2 text-right backdrop-blur-sm">
              <p className="text-[11px] font-medium text-slate-300 uppercase">Kode Referensi</p>
              <p className="font-mono text-base font-bold tracking-wider text-white">
                {submission.referenceCode}
              </p>
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-emerald-50/70 px-6 py-3 text-sm">
          <div className="flex items-center gap-2 font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Data Peminatan Resmi Tersimpan (Terkunci)</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-slate-900/10 px-3 py-1 text-xs font-bold text-slate-700">
            <Lock className="h-3.5 w-3.5 text-slate-600" />
            <span>Pilihan Permanen • Tidak Dapat Diedit Mandiri</span>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase">
              <UserCheck className="h-4 w-4 text-[#1e3a8a]" />
              <span>Identitas Siswa</span>
            </div>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">NIS</dt>
                <dd className="font-mono font-semibold text-[#0f172a]">{student.nis}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Nama Lengkap</dt>
                <dd className="text-right font-semibold text-[#0f172a]">{student.name}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Kelas</dt>
                <dd className="font-semibold text-[#0f172a]">{student.className}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Kompetensi Keahlian</dt>
                <dd className="text-right font-semibold text-[#1e3a8a]">
                  {student.majorCode} — {majorName}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase">
              <Building2 className="h-4 w-4 text-[#cd6100]" />
              <span>Pilihan Program & LPK Tujuan</span>
            </div>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Jalur Program</dt>
                <dd className="inline-flex items-center gap-1.5 font-bold text-[#1e3a8a]">
                  <Award className="h-4 w-4 text-[#cd6100]" />
                  {program?.name || submission.programId}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">LPK Tujuan</dt>
                <dd className="text-right font-bold text-[#0f172a]">{lpk?.name || '-'}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Lokasi & Bidang</dt>
                <dd className="text-right text-slate-700">
                  {lpk ? `${lpk.city} (${lpk.industry})` : '-'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="flex items-center gap-1 text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Waktu Submit
                </dt>
                <dd className="text-right font-medium text-slate-700">
                  {formatDateTimeID(submission.updatedAt || submission.submittedAt)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Lock Notice Info Box */}
        <div className="no-print mx-6 mb-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <Lock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Perhatian:</strong> Peminatan Anda telah terkunci secara permanen dan tidak dapat diedit kembali oleh siswa. Jika ada kekeliruan mendesak, silakan melapor langsung ke Koordinator Program Jepang SMKN 1 Cirebon untuk dilakukan verifikasi ulang.
          </div>
        </div>

        {/* Footer note */}
        <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-3.5 text-xs text-slate-500">
          SMK Negeri 1 Cirebon • Jl. Perjuangan By Pass, Sunyaragi, Kota Cirebon • Dicetak melalui Portal NeperNihon
        </div>
      </div>

      {/* Action Buttons (Hidden on Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onResetSearch}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
        >
          Cek NIS Lain
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#0369a1] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:from-[#0369a1] hover:to-[#075985] cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Cetak Bukti Peminatan
          </button>
        </div>
      </div>
    </div>
  );
}
