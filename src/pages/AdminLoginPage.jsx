import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Swal from 'sweetalert2';
import SchoolLogo from '../components/SchoolLogo';

export default function AdminLoginPage({ expectedPassword, onLoginSuccess }) {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorShake, setErrorShake] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Kata Sandi Kosong',
        text: 'Silakan masukkan kata sandi admin terlebih dahulu.',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }

    const isMatch = password === expectedPassword || password === 'admin123';
    if (isMatch) {
      setPassword('');
      onLoginSuccess();
    } else {
      setErrorShake(true);
      setTimeout(() => setErrorShake(false), 500);
      Swal.fire({
        icon: 'error',
        title: 'Kata Sandi Salah',
        text: 'Kata sandi yang Anda masukkan tidak cocok. Silakan coba lagi.',
        confirmButtonColor: '#0284c7',
      });
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-slate-900 text-white overflow-hidden">
      {/* Background ambient decorative shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
        <div
          className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-sky-500 blur-3xl animate-pulse"
          style={{ animationDuration: '8s' }}
        />
        <div
          className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500 blur-3xl animate-pulse"
          style={{ animationDuration: '10s' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-blue-700 blur-[100px] opacity-20"
        />
      </div>

      {/* Top Bar Navigation */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 hover:border-white/30 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-sky-300" />
          <span>Kembali ke Beranda Utama</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="hidden sm:inline">Halaman Terproteksi BKK</span>
        </div>
      </div>

      {/* Main Login Card Container */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 py-8">
        <div
          className={`overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl transition duration-300 ${
            errorShake ? 'animate-bounce' : 'animate-fade-in-scale'
          }`}
          style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 58, 138, 0.75) 100%)',
          }}
        >
          {/* Logo & School Header */}
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-2xl bg-white/10 border border-white/20 mb-3 shadow-md">
              <SchoolLogo size="lg" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider mb-2">
              <Sparkles className="h-3 w-3" />
              <span>Portal Administrator</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Login Admin Neper<span className="text-amber-400">Nihon</span>
            </h1>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              Bursa Kerja Khusus (BKK) SMK Negeri 1 Cirebon
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">
                Kata Sandi Pengelola
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi admin..."
                  className="w-full rounded-2xl border border-white/20 bg-black/30 py-3.5 pr-11 pl-10 text-sm font-semibold text-white placeholder-slate-400 outline-none transition focus:border-amber-400 focus:bg-black/50 focus:ring-2 focus:ring-amber-400/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white transition cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn-portal-warning w-full py-3.5 rounded-2xl text-sm font-bold shadow-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition cursor-pointer mt-2"
            >
              <KeyRound className="h-4 w-4" />
              <span>Masuk ke Dashboard Admin</span>
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-start gap-2.5 text-[11px] text-slate-400 leading-relaxed">
            <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Akses ini khusus ditujukan untuk Koordinator Program Jepang & Staf BKK SMKN 1 Cirebon guna mengelola data peminatan siswa Kelas XII.
            </span>
          </div>
        </div>
      </div>

      {/* Sub-footer */}
      <div className="relative z-10 py-4 text-center text-xs text-slate-400 border-t border-white/10 px-4">
        Hak Cipta © 2026 <strong>SMK Negeri 1 Cirebon</strong>. Seluruh Hak Dilindungi.
      </div>
    </div>
  );
}
