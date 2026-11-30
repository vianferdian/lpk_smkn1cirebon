import React, { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import Swal from 'sweetalert2';

export default function AdminLoginModal({ isOpen, onClose, expectedPassword, onSuccess }) {
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === expectedPassword) {
      setPassword('');
      onSuccess();
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Password Salah',
        text: 'Silakan periksa kembali password Admin BKK SMKN 1 Cirebon.',
        confirmButtonColor: '#cd6100',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 bg-[#0f172a] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#cd6100]" />
            <h3 className="font-bold">Login Admin SMK Negeri 1 Cirebon</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <p className="text-sm text-slate-600">
            Masukkan kata sandi pengelola untuk mengakses dashboard manajemen siswa, LPK mitra, dan rekapitulasi laporan SMK Negeri 1 Cirebon.
          </p>

          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-600 uppercase">
              Password Admin
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password..."
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-4 pl-10 text-sm text-[#0f172a] outline-none transition focus:border-[#1e3a8a] focus:ring-2 focus:ring-[#1e3a8a]/15"
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Default password simulasi: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">neperbkk2026</code>
            </p>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#cd6100] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#b45309]"
            >
              Masuk Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
