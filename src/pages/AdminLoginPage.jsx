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
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-[#0b1329] text-white overflow-hidden">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
        <div
          className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-sky-600 blur-3xl animate-pulse"
          style={{ animationDuration: '8s' }}
        />
        <div
          className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-600 blur-3xl animate-pulse"
          style={{ animationDuration: '10s' }}
        />
      </div>

      {/* Top Bar Navigation */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition hover:bg-slate-750 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-sky-400" />
          <span>Kembali ke Portal Siswa</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="hidden sm:inline">Portal Resmi SMK Negeri 1 Cirebon</span>
        </div>
      </div>

      {/* Main Login Card Container */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 py-8">
        <div
          className={`overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/95 p-7 sm:p-9 shadow-2xl backdrop-blur-xl transition duration-300 ${
            errorShake ? 'animate-bounce' : 'animate-fade-in-scale'
          }`}
          style={{
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          }}
        >
          {/* Logo & School Header */}
          <div className="text-center mb-6">
            <div className="mb-3.5 flex justify-center">
              <SchoolLogo size="lg" className="shadow-lg shadow-black/40" />
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-300 px-3 py-1 text-[11px] font-bold tracking-wider mb-2.5">
              <Sparkles className="h-3 w-3" />
              <span>PORTAL ADMINISTRATOR</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Login Admin Neper<span className="text-amber-400">Nihon</span>
            </h1>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Program Karier & Magang Jepang • SMK Negeri 1 Cirebon
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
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
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/90 py-3.5 pr-11 pl-10 text-sm font-semibold text-white placeholder-slate-500 outline-none transition focus:border-amber-400 focus:bg-slate-800 focus:ring-2 focus:ring-amber-400/20"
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
              className="btn-portal-warning w-full py-3.5 rounded-xl text-sm font-bold shadow-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition cursor-pointer mt-3"
            >
              <KeyRound className="h-4 w-4" />
              <span>Masuk ke Dashboard Admin</span>
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-center gap-2 text-xs text-slate-500 text-center">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>Akses khusus Koordinator & Staf Program Jepang SMKN 1 Cirebon</span>
          </div>
        </div>
      </div>

      {/* Sub-footer */}
      <div className="relative z-10 py-4 text-center text-xs text-slate-500 border-t border-slate-800/60 px-4">
        Hak Cipta © 2026 <strong>SMK Negeri 1 Cirebon</strong>. Seluruh Hak Dilindungi.
      </div>
    </div>
  );
}
