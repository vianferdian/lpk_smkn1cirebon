import React, { useMemo, useState } from 'react';
import { Building2, Edit2, Plus, Power, Sliders, Trash2, X } from 'lucide-react';
import Swal from 'sweetalert2';

export default function ProgramsLpksTab({
  programs,
  lpks,
  submissions,
  settings,
  onSavePrograms,
  onSaveLpks,
  onSaveSettings,
}) {
  const [showLpkModal, setShowLpkModal] = useState(false);
  const [editingLpk, setEditingLpk] = useState(null);
  const [lpkForm, setLpkForm] = useState({
    name: '',
    programId: 'SO',
    city: '',
    industry: '',
    quota: 0,
    isActive: true,
    notes: '',
  });

  const lpkCounts = useMemo(() => {
    const map = {};
    submissions.forEach((s) => {
      map[s.lpkId] = (map[s.lpkId] || 0) + 1;
    });
    return map;
  }, [submissions]);

  const openAddLpk = () => {
    setEditingLpk(null);
    setLpkForm({
      name: '',
      programId: 'SO',
      city: '',
      industry: '',
      quota: 0,
      isActive: true,
      notes: '',
    });
    setShowLpkModal(true);
  };

  const openEditLpk = (lpk) => {
    setEditingLpk(lpk);
    setLpkForm({
      name: lpk.name,
      programId: lpk.programId,
      city: lpk.city,
      industry: lpk.industry,
      quota: lpk.quota,
      isActive: lpk.isActive,
      notes: lpk.notes || '',
    });
    setShowLpkModal(true);
  };

  const handleSaveLpk = (e) => {
    e.preventDefault();
    if (!lpkForm.name.trim() || !lpkForm.city.trim() || !lpkForm.industry.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Form LPK Belum Lengkap',
        text: 'Nama LPK, Kota/Lokasi, dan Bidang Industri wajib diisi.',
        confirmButtonColor: '#cd6100',
      });
      return;
    }

    const quotaVal = Math.max(0, Number(lpkForm.quota) || 0);
    if (editingLpk) {
      onSaveLpks(
        lpks.map((l) =>
          l.id === editingLpk.id
            ? { ...l, ...lpkForm, quota: quotaVal }
            : l
        )
      );
    } else {
      onSaveLpks([
        {
          id: `lpk-${Date.now()}`,
          ...lpkForm,
          quota: quotaVal,
        },
        ...lpks,
      ]);
    }
    setShowLpkModal(false);
    Swal.fire({
      icon: 'success',
      title: editingLpk ? 'LPK Diperbarui' : 'LPK Ditambahkan',
      timer: 1300,
      showConfirmButton: false,
    });
  };

  const handleDeleteLpk = async (lpk) => {
    const res = await Swal.fire({
      icon: 'warning',
      title: 'Hapus LPK Mitra?',
      text: `Hapus ${lpk.name} dari daftar LPK mitra?`,
      showCancelButton: true,
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
    });
    if (!res.isConfirmed) return;
    onSaveLpks(lpks.filter((l) => l.id !== lpk.id));
  };

  const toggleLpkActive = (lpkId) => {
    onSaveLpks(lpks.map((l) => (l.id === lpkId ? { ...l, isActive: !l.isActive } : l)));
  };

  const handleProgramDescChange = (programId, description) => {
    onSavePrograms(programs.map((p) => (p.id === programId ? { ...p, description } : p)));
  };

  return (
    <div className="space-y-6">
      {/* Global Registration Switches */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <Sliders className="h-5 w-5 text-[#cd6100]" />
          <h3 className="text-lg font-bold text-[#0f172a]">Pengaturan Portal & Periode Pendaftaran</h3>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
            <div>
              <p className="text-sm font-bold text-[#0f172a]">Status Pendaftaran</p>
              <p className="text-xs text-slate-500">
                {settings.isRegistrationOpen ? 'Portal dibuka untuk siswa' : 'Portal sedang ditutup'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.isRegistrationOpen}
              onChange={(e) => onSaveSettings({ ...settings, isRegistrationOpen: e.target.checked })}
              className="h-5 w-5 accent-[#cd6100]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
            <div>
              <p className="text-sm font-bold text-[#0f172a]">Izinkan Siswa Edit Pilihan</p>
              <p className="text-xs text-slate-500">
                {settings.allowStudentEdit ? 'Siswa dapat mengubah LPK/jalur' : 'Pilihan dikunci setelah submit'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.allowStudentEdit}
              onChange={(e) => onSaveSettings({ ...settings, allowStudentEdit: e.target.checked })}
              className="h-5 w-5 accent-[#1e3a8a]"
            />
          </label>

          <div className="rounded-xl border border-slate-200 p-4">
            <label className="block text-xs font-bold text-slate-500 uppercase">Tahun Ajaran</label>
            <input
              type="text"
              value={settings.academicYear}
              onChange={(e) => onSaveSettings({ ...settings, academicYear: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-[#0f172a] outline-none focus:border-[#1e3a8a]"
            />
          </div>
        </div>
      </div>

      {/* Program Descriptions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-4 text-lg font-bold text-[#0f172a]">Deskripsi Jalur Program (SO, TG, IM Japan)</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {programs.map((prog) => (
            <div key={prog.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <p className="text-sm font-bold text-[#1e3a8a]">{prog.name}</p>
              <p className="mb-2 text-xs text-slate-500">{prog.japaneseTerm}</p>
              <textarea
                rows={3}
                value={prog.description}
                onChange={(e) => handleProgramDescChange(prog.id, e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-700 outline-none focus:border-[#1e3a8a]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* LPK Mitra Management */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#0f172a]">Daftar LPK Mitra SMKN 1 Cirebon</h3>
            <p className="text-xs text-slate-500">
              Atur LPK aktif, kategori jalur, bidang kerja, dan kuota maksimal (isi 0 untuk tanpa batas).
            </p>
          </div>
          <button
            type="button"
            onClick={openAddLpk}
            className="inline-flex items-center gap-2 rounded-xl bg-[#cd6100] px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-[#b45309]"
          >
            <Plus className="h-4 w-4" />
            Tambah LPK Mitra
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {lpks.map((lpk) => {
            const used = lpkCounts[lpk.id] || 0;
            return (
              <div
                key={lpk.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  lpk.isActive ? 'border-slate-200 bg-white' : 'border-slate-200 bg-slate-100/70 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e3a8a]/10 text-[#1e3a8a]">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-[#0f172a]">{lpk.name}</h4>
                        <p className="text-xs text-slate-500">{lpk.city}</p>
                      </div>
                    </div>
                    <span className="rounded-lg bg-[#1e3a8a] px-2.5 py-1 text-xs font-bold text-white">
                      {lpk.programId === 'IM_JAPAN' ? 'IM Japan' : lpk.programId}
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-slate-700">Bidang: {lpk.industry}</p>
                  {lpk.notes && <p className="mt-1 text-xs text-slate-500">{lpk.notes}</p>}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="text-xs font-semibold text-slate-600">
                    Terisi: {used} {lpk.quota > 0 ? `/ ${lpk.quota}` : '(Tanpa Batas)'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleLpkActive(lpk.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        lpk.isActive
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" />
                      {lpk.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditLpk(lpk)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1e3a8a]"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLpk(lpk)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add/Edit LPK Modal */}
      {showLpkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0f172a]">
                {editingLpk ? 'Edit LPK Mitra' : 'Tambah LPK Mitra'}
              </h3>
              <button
                type="button"
                onClick={() => setShowLpkModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveLpk} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">Nama LPK</label>
                <input
                  type="text"
                  value={lpkForm.name}
                  onChange={(e) => setLpkForm({ ...lpkForm, name: e.target.value })}
                  placeholder="Contoh: LPK Sakura Mandiri"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#1e3a8a]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">Jalur Program</label>
                  <select
                    value={lpkForm.programId}
                    onChange={(e) => setLpkForm({ ...lpkForm, programId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#1e3a8a]"
                  >
                    <option value="SO">SO (Sending Organization)</option>
                    <option value="TG">TG (Tokutei Ginou)</option>
                    <option value="IM_JAPAN">IM Japan</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">
                    Kuota Maks (0 = Bebas)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={lpkForm.quota}
                    onChange={(e) => setLpkForm({ ...lpkForm, quota: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#1e3a8a]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">Kota / Lokasi</label>
                  <input
                    type="text"
                    value={lpkForm.city}
                    onChange={(e) => setLpkForm({ ...lpkForm, city: e.target.value })}
                    placeholder="Kota Cirebon"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#1e3a8a]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">Bidang Industri</label>
                  <input
                    type="text"
                    value={lpkForm.industry}
                    onChange={(e) => setLpkForm({ ...lpkForm, industry: e.target.value })}
                    placeholder="Manufaktur / Otomotif"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#1e3a8a]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 uppercase">Catatan / Deskripsi</label>
                <textarea
                  rows={2}
                  value={lpkForm.notes}
                  onChange={(e) => setLpkForm({ ...lpkForm, notes: e.target.value })}
                  placeholder="Informasi singkat tentang LPK..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#1e3a8a]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLpkModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#cd6100] px-5 py-2 text-sm font-bold text-white hover:bg-[#b45309]"
                >
                  Simpan LPK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
