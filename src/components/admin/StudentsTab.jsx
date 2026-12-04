import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Download,
  Edit2,
  FileSpreadsheet,
  FileText,
  Search,
  Square,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import {
  downloadStudentTemplateCsv,
  downloadStudentTemplateExcel,
  parsePastedStudentText,
  parseStudentFile,
} from '../../utils/excelImport';

export default function StudentsTab({
  students,
  submissions,
  majors,
  onSaveStudents,
  onSaveSingleStudent,
  onDeleteStudents,
  onImportStudents,
  onSaveMajors,
}) {
  const [search, setSearch] = useState('');
  const [filterMajor, setFilterMajor] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [isSaving, setIsSaving] = useState(false);

  // Single Student Add/Edit Modal
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState({
    nis: '',
    name: '',
    className: '',
    majorCode: majors[0]?.code || 'TM',
    status: 'aktif',
  });

  // Import Excel Modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [importTab, setImportTab] = useState('file'); // 'file' | 'paste'
  const [importText, setImportText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const fileInputRef = useRef(null);

  // Manage Majors Modal
  const [showMajorModal, setShowMajorModal] = useState(false);
  const [majorForm, setMajorForm] = useState({ code: '', name: '' });
  const [editingMajorId, setEditingMajorId] = useState(null);

  const submittedStudentIds = useMemo(
    () => new Set(submissions.map((s) => s.studentId)),
    [submissions]
  );

  const submittedNisSet = useMemo(
    () => new Set(submissions.map((s) => String(s.nis || '').trim().toLowerCase())),
    [submissions]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (filterMajor !== 'ALL' && s.majorCode !== filterMajor) return false;
      if (!q) return true;
      return (
        s.nis.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q)
      );
    });
  }, [students, search, filterMajor]);

  // Keep selectedIds synced with existing students
  const validSelectedIds = useMemo(() => {
    const existingIdSet = new Set(students.map((s) => s.id));
    const next = new Set();
    selectedIds.forEach((id) => {
      if (existingIdSet.has(id)) next.add(id);
    });
    return next;
  }, [selectedIds, students]);

  const allFilteredSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((s) => validSelectedIds.has(s.id));

  const someFilteredSelected =
    filteredStudents.some((s) => validSelectedIds.has(s.id)) && !allFilteredSelected;

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        filteredStudents.forEach((s) => next.delete(s.id));
      } else {
        filteredStudents.forEach((s) => next.add(s.id));
      }
      return next;
    });
  };

  const handleSelectAllStudents = () => {
    setSelectedIds(new Set(filteredStudents.map((s) => s.id)));
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  // Single Student Handlers ("bisa juga satu satu")
  const openAddStudent = () => {
    setEditingStudent(null);
    setForm({
      nis: '',
      name: '',
      className: '',
      majorCode: majors[0]?.code || 'TM',
      status: 'aktif',
    });
    setShowStudentModal(true);
  };

  const openEditStudent = (student) => {
    setEditingStudent(student);
    setForm({
      nis: student.nis,
      name: student.name,
      className: student.className,
      majorCode: student.majorCode,
      status: student.status || 'aktif',
    });
    setShowStudentModal(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const cleanNis = form.nis.trim();
    const cleanName = form.name.trim();
    const cleanClass = form.className.trim();

    if (!cleanNis || !cleanName || !cleanClass) {
      Swal.fire({
        icon: 'warning',
        title: 'Data Belum Lengkap',
        text: 'NIS, Nama Lengkap, dan Kelas wajib diisi.',
        confirmButtonColor: '#cd6100',
      });
      return;
    }

    const duplicate = students.find(
      (s) => s.nis.toLowerCase() === cleanNis.toLowerCase() && s.id !== editingStudent?.id
    );
    if (duplicate) {
      Swal.fire({
        icon: 'error',
        title: 'NIS Sudah Terdaftar',
        text: `NIS ${cleanNis} sudah digunakan oleh siswa ${duplicate.name}.`,
        confirmButtonColor: '#cd6100',
      });
      return;
    }

    const payload = editingStudent
      ? {
        ...editingStudent,
        nis: cleanNis,
        name: cleanName,
        className: cleanClass,
        majorCode: form.majorCode,
        status: 'aktif',
      }
      : {
        id: `stu-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        nis: cleanNis,
        name: cleanName,
        className: cleanClass,
        majorCode: form.majorCode,
        status: 'aktif',
      };

    setIsSaving(true);
    try {
      let res;
      if (onSaveSingleStudent) {
        res = await onSaveSingleStudent(payload);
      } else {
        const nextList = editingStudent
          ? students.map((s) => (s.id === editingStudent.id ? payload : s))
          : [payload, ...students];
        res = await onSaveStudents(nextList);
      }

      if (res && res.success === false) return;

      setShowStudentModal(false);
      Swal.fire({
        icon: 'success',
        title: editingStudent ? 'Data Siswa Diperbarui' : 'Siswa Berhasil Ditambahkan',
        text: `${cleanName} (${cleanNis}) tersimpan permanen di database MySQL.`,
        timer: 1600,
        showConfirmButton: false,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStudent = async (student) => {
    const hasSub =
      submittedStudentIds.has(student.id) ||
      submittedNisSet.has(String(student.nis || '').trim().toLowerCase());

    const res = await Swal.fire({
      icon: 'warning',
      title: 'Hapus Data Siswa?',
      html: `
        <div style="font-size:14px;line-height:1.6;">
          <p>Hapus <strong>${student.name}</strong> (${student.nis}) secara permanen dari database MySQL?</p>
          ${hasSub ? '<p style="color:#dc2626;margin-top:6px;font-size:12px;">⚠️ Data peminatan yang sudah dipilih oleh siswa ini juga akan ikut terhapus.</p>' : ''}
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus Permanen',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
    });
    if (!res.isConfirmed) return;

    setIsSaving(true);
    try {
      const apiRes = onDeleteStudents
        ? await onDeleteStudents([student.id])
        : await onSaveStudents(students.filter((s) => s.id !== student.id));

      if (apiRes && apiRes.success === false) return;

      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(student.id);
        return next;
      });

      Swal.fire({
        icon: 'success',
        title: 'Siswa Dihapus',
        text: `${student.name} berhasil dihapus dari database MySQL.`,
        timer: 1400,
        showConfirmButton: false,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleBulkDeleteSelected = async () => {
    const idsToDelete = Array.from(validSelectedIds);
    if (idsToDelete.length === 0) return;

    const selectedStudents = students.filter((s) => validSelectedIds.has(s.id));
    const submittedCount = selectedStudents.filter(
      (s) =>
        submittedStudentIds.has(s.id) ||
        submittedNisSet.has(String(s.nis || '').trim().toLowerCase())
    ).length;

    const keptCount = students.length - idsToDelete.length;

    const res = await Swal.fire({
      icon: 'warning',
      title: `Hapus ${idsToDelete.length} Data Siswa?`,
      html: `
        <div style="text-align:left;font-size:14px;line-height:1.7;">
          <p>Sebanyak <strong>${idsToDelete.length} siswa</strong> yang dicentang akan dihapus secara permanen dari database MySQL.</p>
          <p style="color:#0284c7;margin-top:4px;"><strong>${keptCount} siswa</strong> yang tidak dicentang akan tetap aman tersimpan.</p>
          ${
            submittedCount > 0
              ? `<p style="color:#dc2626;margin-top:6px;font-size:12px;">⚠️ ${submittedCount} siswa di antaranya sudah mengisi peminatan; data peminatan mereka juga akan ikut dihapus.</p>`
              : ''
          }
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: `Ya, Hapus ${idsToDelete.length} Siswa`,
      cancelButtonText: 'Batal',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
    });

    if (!res.isConfirmed) return;

    setIsSaving(true);
    try {
      const apiRes = onDeleteStudents
        ? await onDeleteStudents(idsToDelete)
        : await onSaveStudents(students.filter((s) => !validSelectedIds.has(s.id)));

      if (apiRes && apiRes.success === false) return;

      setSelectedIds(new Set());
      Swal.fire({
        icon: 'success',
        title: `${idsToDelete.length} Siswa Berhasil Dihapus`,
        text: 'Perubahan telah tersimpan secara permanen di database MySQL.',
        timer: 1800,
        showConfirmButton: false,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Excel / CSV File Import Handlers
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    setIsParsing(true);
    try {
      const result = await parseStudentFile(file, students, majors);
      setParsedResult(result);
    } catch {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Membaca File',
        text: 'Pastikan file yang diunggah berformat Excel (.xlsx, .xls) atau CSV (.csv) yang valid.',
        confirmButtonColor: '#0284c7',
      });
      setParsedResult(null);
    } finally {
      setIsParsing(false);
      // Reset input value so same file can be chosen again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleParsePastedText = () => {
    if (!importText.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Teks Masih Kosong',
        text: 'Silakan tempelkan data siswa dari Excel atau CSV terlebih dahulu.',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }
    const result = parsePastedStudentText(importText, students, majors);
    setParsedResult(result);
  };

  const handleConfirmImport = async () => {
    if (isSaving) return;
    if (!parsedResult || parsedResult.validRows.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Tidak Ada Data Valid',
        text: 'Tidak ada baris data siswa baru yang dapat diimpor.',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }

    const count = parsedResult.validRows.length;
    setIsSaving(true);
    try {
      const apiRes = onImportStudents
        ? await onImportStudents(parsedResult.validRows)
        : await onSaveStudents([...parsedResult.validRows, ...students]);

      if (apiRes && apiRes.success === false) return;

      const invalidCount = parsedResult.invalidRows.length;
      setShowImportModal(false);
      setParsedResult(null);
      setSelectedFileName('');
      setImportText('');

      Swal.fire({
        icon: 'success',
        title: 'Import Siswa Berhasil!',
        html: `
          <div style="text-align:left;font-size:14px;line-height:1.7;">
            <p><strong>${count} siswa Kelas XII</strong> berhasil disimpan permanen ke database MySQL.</p>
            ${invalidCount > 0
            ? `<p style="color:#d97706;margin-top:6px;">${invalidCount} baris dilewati (karena duplikat atau kolom tidak lengkap).</p>`
            : ''}
          </div>
        `,
        confirmButtonColor: '#0284c7',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const resetImportModal = () => {
    setShowImportModal(false);
    setParsedResult(null);
    setSelectedFileName('');
    setImportText('');
  };

  // Manage Majors Handlers
  const handleSaveMajor = (e) => {
    e.preventDefault();
    const code = majorForm.code.trim().toUpperCase();
    const name = majorForm.name.trim();
    if (!code || !name) return;

    if (editingMajorId) {
      onSaveMajors(majors.map((m) => (m.id === editingMajorId ? { ...m, code, name } : m)));
    } else {
      if (majors.some((m) => m.code === code)) {
        Swal.fire({ icon: 'error', title: 'Kode Jurusan Sudah Ada', confirmButtonColor: '#cd6100' });
        return;
      }
      onSaveMajors([...majors, { id: `maj-${Date.now()}`, code, name }]);
    }
    setMajorForm({ code: '', name: '' });
    setEditingMajorId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action Buttons */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#0f172a]">Database Siswa Kelas XII</h2>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-[#0284c7]">
              {students.length} Siswa
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola daftar siswa Kelas XII SMKN 1 Cirebon. Bisa tambah satu per satu, import massal via Excel, atau hapus massal dengan checkbox.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Button: Kelola Jurusan */}
          <button
            type="button"
            onClick={() => setShowMajorModal(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 shadow-xs cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#0284c7]" />
            <span>Jurusan ({majors.length})</span>
          </button>

          {/* Button: Import Excel / CSV */}
          <button
            type="button"
            onClick={() => {
              setParsedResult(null);
              setSelectedFileName('');
              setImportText('');
              setShowImportModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 shadow-xs cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Import Excel / CSV</span>
          </button>

          {/* Button: Tambah Siswa Satu-Satu */}
          <button
            type="button"
            onClick={openAddStudent}
            className="btn-portal-warning inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition hover:scale-105 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>+ Tambah Siswa (Satu-Satu)</span>
          </button>
        </div>
      </div>

      {/* Filter, Search & Quick Select-All Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan NIS, nama siswa, atau kelas..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-xs sm:text-sm text-[#0f172a] outline-none transition focus:border-[#0284c7] focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterMajor}
            onChange={(e) => setFilterMajor(e.target.value)}
            className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#0284c7]"
          >
            <option value="ALL">Semua Jurusan ({students.length})</option>
            {majors.map((m) => {
              const count = students.filter((s) => s.majorCode === m.code).length;
              return (
                <option key={m.id} value={m.code}>
                  {m.code} — {m.name} ({count})
                </option>
              );
            })}
          </select>

          {filteredStudents.length > 0 && (
            <button
              type="button"
              onClick={allFilteredSelected ? handleClearSelection : handleSelectAllStudents}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                allFilteredSelected
                  ? 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
                  : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
              title="Centang semua siswa lalu hapus centang pada siswa yang tidak ingin dihapus"
            >
              {allFilteredSelected ? (
                <>
                  <Square className="h-3.5 w-3.5" />
                  <span>Batal Pilih Semua</span>
                </>
              ) : (
                <>
                  <CheckSquare className="h-3.5 w-3.5" />
                  <span>Pilih Semua ({filteredStudents.length})</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Bulk Delete Action Bar (Shown when 1+ students selected) */}
      {validSelectedIds.size > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border-2 border-rose-200 bg-rose-50/90 px-4 py-3.5 shadow-xs animate-fade-in-scale">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="rounded-xl bg-rose-100 p-2 text-rose-600 shrink-0">
              <Trash2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-rose-900">
                {validSelectedIds.size} dari {students.length} siswa dipilih untuk dihapus
              </p>
              <p className="text-[11px] text-rose-700">
                Hilangkan centang pada siswa yang <strong>tidak ingin dihapus</strong>, lalu klik tombol hapus di samping.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!allFilteredSelected && filteredStudents.length > 0 && (
              <button
                type="button"
                onClick={handleSelectAllStudents}
                className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
              >
                Pilih Semua ({filteredStudents.length})
              </button>
            )}
            <button
              type="button"
              onClick={handleClearSelection}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Batal Pilih
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleBulkDeleteSelected}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60 transition cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Terpilih ({validSelectedIds.size})</span>
            </button>
          </div>
        </div>
      )}

      {/* Students Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="w-12 px-4 py-3.5 text-center">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someFilteredSelected;
                    }}
                    onChange={toggleSelectAllFiltered}
                    disabled={filteredStudents.length === 0}
                    aria-label="Pilih semua siswa"
                    title="Pilih semua siswa yang tampil"
                    className="h-4 w-4 rounded border-slate-300 accent-rose-600 cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3.5">NIS</th>
                <th className="px-4 py-3.5">Nama Lengkap</th>
                <th className="px-4 py-3.5">Kelas</th>
                <th className="px-4 py-3.5">Jurusan</th>
                <th className="px-4 py-3.5">Status Peminatan</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    <Users className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600">Tidak ada data siswa yang cocok.</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Silakan sesuaikan kata kunci pencarian atau tambah siswa baru.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((stu) => {
                  const hasSubmitted =
                    submittedStudentIds.has(stu.id) ||
                    submittedNisSet.has(String(stu.nis || '').trim().toLowerCase());
                  const isSelected = validSelectedIds.has(stu.id);
                  return (
                    <tr
                      key={stu.id}
                      className={`transition ${
                        isSelected ? 'bg-rose-50/70 hover:bg-rose-50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="px-4 py-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(stu.id)}
                          aria-label={`Pilih ${stu.name}`}
                          className="h-4 w-4 rounded border-slate-300 accent-rose-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-[#0f172a] text-xs sm:text-sm">
                        {stu.nis}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#0f172a] text-xs sm:text-sm">
                        {stu.name}
                      </td>
                      <td className="px-4 py-3.5 text-xs sm:text-sm text-slate-600 font-medium">
                        {stu.className}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-[#0284c7]">
                          {stu.majorCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {hasSubmitted ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Sudah Memilih</span>
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                            Belum Memilih
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditStudent(stu)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-sky-50 hover:text-[#0284c7] cursor-pointer"
                            title="Edit Data Siswa"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(stu)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Hapus Siswa"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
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
      {/* MODAL 1: TAMBAH / EDIT SISWA SATU PER SATU */}
      {/* ========================================================= */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-2xl animate-fade-in-scale">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-[#0284c7]" />
                <h3 className="text-lg font-bold text-[#0f172a]">
                  {editingStudent ? 'Edit Data Siswa' : 'Tambah Siswa (Satu-Satu)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStudentModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">
                  Nomor Induk Siswa (NIS) *
                </label>
                <input
                  type="text"
                  required
                  value={form.nis}
                  onChange={(e) => setForm({ ...form, nis: e.target.value })}
                  placeholder="Contoh: 23241088"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">
                  Nama Lengkap Siswa *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Muhammad Fikri Maulana"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">
                    Kelas *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.className}
                    onChange={(e) => setForm({ ...form, className: e.target.value })}
                    placeholder="Contoh: XII TM 1"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">
                    Jurusan *
                  </label>
                  <select
                    value={form.majorCode}
                    onChange={(e) => setForm({ ...form, majorCode: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20"
                  >
                    {majors.map((m) => (
                      <option key={m.id} value={m.code}>
                        {m.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3 text-xs text-sky-900">
                Data siswa ini akan disimpan sebagai peserta aktif Kelas XII yang dapat melakukan validasi NIS di portal peminatan Jepang.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-portal-warning rounded-xl px-5 py-2.5 text-xs font-bold shadow-md cursor-pointer"
                >
                  {editingStudent ? 'Simpan Perubahan' : 'Tambah Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: IMPORT EXCEL / CSV DENGAN TEMPLATE DOWNLOAD */}
      {/* ========================================================= */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden animate-fade-in-scale max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-[#0f172a] text-base">
                    Import Data Siswa dari Excel / CSV
                  </h3>
                  <p className="text-xs text-slate-500">
                    Siswa Kelas XII SMK Negeri 1 Cirebon
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetImportModal}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* Template Download Banner */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 font-bold text-emerald-900 text-xs sm:text-sm">
                    <Download className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span>Download Template Resmi Siswa</span>
                  </div>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Gunakan template ini untuk mengisi NIS, Nama, Kelas, dan Jurusan secara massal.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => downloadStudentTemplateExcel(majors)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Template Excel (.xlsx)</span>
                  </button>

                  <button
                    type="button"
                    onClick={downloadStudentTemplateCsv}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
                    title="Download format CSV biasa"
                  >
                    <FileText className="h-4 w-4" />
                    <span>.CSV</span>
                  </button>
                </div>
              </div>

              {/* Tab Selector: Upload File vs Paste Clipboard */}
              <div className="flex border-b border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setImportTab('file')}
                  className={`pb-2.5 px-4 border-b-2 transition cursor-pointer ${
                    importTab === 'file'
                      ? 'border-[#0284c7] text-[#0284c7]'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Unggah File Excel (.xlsx / .xls / .csv)
                </button>
                <button
                  type="button"
                  onClick={() => setImportTab('paste')}
                  className={`pb-2.5 px-4 border-b-2 transition cursor-pointer ${
                    importTab === 'paste'
                      ? 'border-[#0284c7] text-[#0284c7]'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Salin & Tempel Teks dari Excel
                </button>
              </div>

              {/* TAB 1: File Upload */}
              {importTab === 'file' && (
                <div className="space-y-3">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 sm:p-8 text-center transition hover:border-[#0284c7] hover:bg-sky-50/40 cursor-pointer"
                  >
                    <Upload className="h-10 w-10 text-slate-400 mb-2" />
                    <p className="font-bold text-slate-700 text-sm">
                      {selectedFileName ? selectedFileName : 'Klik atau seret file Excel/CSV ke sini'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Mendukung format <strong>.xlsx</strong>, <strong>.xls</strong>, dan <strong>.csv</strong>
                    </p>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx, .xls, .csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {selectedFileName && (
                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>File terpilih: {selectedFileName}</span>
                      </span>
                    )}
                  </div>

                  {isParsing && (
                    <div className="text-center text-xs text-[#0284c7] font-semibold py-2">
                      Sedang membaca dan memvalidasi file Excel...
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Paste Clipboard */}
              {importTab === 'paste' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    Buka spreadsheet Excel Anda, pilih baris siswa (kolom: <strong>NIS, Nama, Kelas, Jurusan</strong>), tekan <strong>Ctrl+C</strong>, lalu tempelkan di kotak berikut:
                  </p>
                  <textarea
                    rows={6}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder={`23241081\tRizal Maulana\tXII TM 1\tTM\n23241082\tNabila Zahra\tXII PPLG 2\tPPLG\n23241083\tDwi Permana\tXII TO 2\tTO`}
                    className="w-full rounded-2xl border border-slate-300 p-3.5 font-mono text-xs outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleParsePastedText}
                      className="btn-portal-primary rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      Periksa & Preview Data Teks
                    </button>
                  </div>
                </div>
              )}

              {/* PREVIEW HASIL IMPORT */}
              {parsedResult && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 animate-fade-in-scale">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h4 className="font-bold text-[#0f172a] text-xs sm:text-sm">
                      Hasil Pemeriksaan Data File:
                    </h4>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        ✓ {parsedResult.validRows.length} Siap Diimpor
                      </span>
                      {parsedResult.invalidRows.length > 0 && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                          ⚠ {parsedResult.invalidRows.length} Dilewati
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Table Preview (Up to 6 rows) */}
                  {parsedResult.validRows.length > 0 ? (
                    <div>
                      <p className="text-[11px] text-slate-500 mb-1.5 font-medium">
                        Preview data yang akan ditambahkan ke sistem (menampilkan maksimal 6 data pertama):
                      </p>
                      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-100 text-slate-600 font-bold">
                            <tr>
                              <th className="px-3 py-2">NIS</th>
                              <th className="px-3 py-2">Nama</th>
                              <th className="px-3 py-2">Kelas</th>
                              <th className="px-3 py-2">Jurusan</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {parsedResult.validRows.slice(0, 6).map((r, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-3 py-2 font-mono font-bold text-[#0f172a]">{r.nis}</td>
                                <td className="px-3 py-2">{r.name}</td>
                                <td className="px-3 py-2 text-slate-600">{r.className}</td>
                                <td className="px-3 py-2 font-bold text-[#0284c7]">{r.majorCode}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {parsedResult.validRows.length > 6 && (
                        <p className="text-[11px] text-slate-400 mt-1 italic text-center">
                          ... dan {parsedResult.validRows.length - 6} siswa lainnya
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                      <div>
                        <p className="font-bold">Tidak ada baris data baru yang valid</p>
                        <p className="text-[11px] text-amber-800 mt-0.5">
                          Semua baris dalam file mungkin sudah terdaftar di database atau memiliki format kolom yang kosong.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Warning on invalid / duplicates */}
                  {parsedResult.invalidRows.length > 0 && (
                    <div className="text-[11px] text-slate-500 space-y-1 border-t border-slate-200 pt-2">
                      <p className="font-semibold text-slate-600">Catatan baris yang dilewati:</p>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-500 max-h-24 overflow-y-auto">
                        {parsedResult.invalidRows.slice(0, 4).map((inv, idx) => (
                          <li key={idx}>
                            Baris #{inv.rowNumber} (NIS {inv.nis}): {inv.reason}
                          </li>
                        ))}
                        {parsedResult.invalidRows.length > 4 && (
                          <li className="italic">
                            ... dan {parsedResult.invalidRows.length - 4} baris lainnya
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={resetImportModal}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={!parsedResult || parsedResult.validRows.length === 0}
                onClick={handleConfirmImport}
                className={`rounded-xl px-5 py-2.5 text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  parsedResult && parsedResult.validRows.length > 0
                    ? 'btn-portal-warning shadow-md'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {parsedResult && parsedResult.validRows.length > 0
                    ? `Konfirmasi Simpan (${parsedResult.validRows.length} Siswa)`
                    : 'Pilih File Terlebih Dahulu'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: KELOLA JURUSAN */}
      {/* ========================================================= */}
      {showMajorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl animate-fade-in-scale">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#0284c7]" />
                <h3 className="text-lg font-bold text-[#0f172a]">
                  Kompetensi Keahlian SMKN 1 Cirebon
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMajorModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMajor} className="mb-4 flex gap-2">
              <input
                type="text"
                required
                value={majorForm.code}
                onChange={(e) => setMajorForm({ ...majorForm, code: e.target.value })}
                placeholder="Kode (TM)"
                className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold uppercase outline-none focus:border-[#0284c7]"
              />
              <input
                type="text"
                required
                value={majorForm.name}
                onChange={(e) => setMajorForm({ ...majorForm, name: e.target.value })}
                placeholder="Nama Kompetensi Keahlian..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#0284c7]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0284c7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0369a1] transition cursor-pointer shrink-0"
              >
                {editingMajorId ? 'Update' : '+ Tambah'}
              </button>
            </form>

            <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
              {majors.map((m) => (
                <div key={m.id} className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm">
                  <div>
                    <span className="mr-2 font-bold text-[#0284c7]">{m.code}</span>
                    <span className="text-slate-700">{m.name}</span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMajorId(m.id);
                        setMajorForm({ code: m.code, name: m.name });
                      }}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0284c7] cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSaveMajors(majors.filter((x) => x.id !== m.id))}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowMajorModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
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
