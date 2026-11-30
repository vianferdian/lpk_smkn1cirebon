import React from 'react';
import logoImg from '../assets/logo-smk.png';

export default function SchoolLogo({ size = 'md', className = '' }) {
  const dims = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : size === 'xl' ? 'h-20 w-20' : 'h-11 w-11';
  return (
    <div
      className={`${dims} relative flex shrink-0 items-center justify-center rounded-xl bg-white/95 p-1 shadow-xs ring-1 ring-slate-200/60 overflow-hidden ${className}`}
      aria-label="Logo Resmi SMK Negeri 1 Cirebon"
    >
      <img
        src={logoImg}
        alt="Logo SMKN 1 Cirebon"
        className="h-full w-full object-contain filter drop-shadow-xs"
        loading="eager"
      />
    </div>
  );
}
