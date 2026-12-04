import * as XLSX from 'xlsx';
import { formatDateTimeID } from './storage';

/**
 * Exports submissions to a beautifully formatted Excel (.xlsx) file
 * with summary statistics and clean column layout.
 */
export function exportSubmissionsToExcel(rows, filters = {}, filenamePrefix = 'Laporan_Peminatan_NeperNihon') {
  const wb = XLSX.utils.book_new();

  // 1. Prepare main data table
  const dataRows = [
    // Header Row
    [
      'No',
      'No. Registrasi',
      'NIS',
      'Nama Lengkap Siswa',
      'Kelas',
      'Kompetensi Keahlian',
      'Jalur Pilihan',
      'LPK Mitra Tujuan',
      'Lokasi LPK',
      'Waktu Submit',
    ],
    // Data Rows
    ...rows.map((row, idx) => [
      idx + 1,
      row.referenceCode || '-',
      row.nis,
      row.studentName,
      row.className,
      row.majorCode,
      row.programCode || row.programId,
      row.lpkName || '-',
      row.lpkCity || '-',
      formatDateTimeID(row.updatedAt || row.submittedAt),
    ]),
  ];

  const wsData = XLSX.utils.aoa_to_sheet(dataRows);

  // Auto column widths
  wsData['!cols'] = [
    { wch: 6 },  // No
    { wch: 18 }, // No. Registrasi
    { wch: 14 }, // NIS
    { wch: 30 }, // Nama Lengkap Siswa
    { wch: 14 }, // Kelas
    { wch: 20 }, // Kompetensi Keahlian
    { wch: 16 }, // Jalur Pilihan
    { wch: 28 }, // LPK Mitra Tujuan
    { wch: 16 }, // Lokasi LPK
    { wch: 22 }, // Waktu Submit
  ];

  XLSX.utils.book_append_sheet(wb, wsData, 'Data_Peminatan');

  // 2. Summary / Rekap Sheet
  const countSO = rows.filter((r) => r.programId === 'SO').length;
  const countTG = rows.filter((r) => r.programId === 'TG').length;
  const countIM = rows.filter((r) => r.programId === 'IM_JAPAN').length;
  const total = rows.length;

  const summaryData = [
    ['REKAPITULASI PEMINATAN JALUR KERJA & MAGANG JEPANG'],
    ['SMK NEGERI 1 CIREBON — TAHUN AJARAN 2026/2027'],
    [],
    ['Tanggal Export', new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })],
    ['Total Siswa Terdata', total],
    [],
    ['Kategori Jalur', 'Jumlah Siswa', 'Persentase'],
    ['Sending Organization (SO)', countSO, total > 0 ? `${Math.round((countSO / total) * 100)}%` : '0%'],
    ['Tokutei Ginou (TG / SSW)', countTG, total > 0 ? `${Math.round((countTG / total) * 100)}%` : '0%'],
    ['IM Japan (Kemnaker RI)', countIM, total > 0 ? `${Math.round((countIM / total) * 100)}%` : '0%'],
    ['TOTAL', total, '100%'],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 32 }, { wch: 16 }, { wch: 14 }];

  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan_Statistik');

  // Generate file name
  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${filenamePrefix}_${dateStamp}.xlsx`);
}

/**
 * Exports students who have NOT submitted their interest form yet to Excel (.xlsx)
 * with a clean student list sheet and a summary breakdown sheet.
 */
export function exportUnsubmittedStudentsToExcel(
  unsubmittedRows,
  { totalStudents = 0, totalSubmitted = 0, majors = [] } = {},
  filenamePrefix = 'Rekap_Belum_Mengisi_NeperNihon'
) {
  const wb = XLSX.utils.book_new();
  const majorMap = new Map(majors.map((m) => [m.code, m.name]));

  // Sort cleanly by Class then Name
  const sortedRows = [...unsubmittedRows].sort((a, b) => {
    const classCmp = String(a.className || '').localeCompare(String(b.className || ''), 'id');
    if (classCmp !== 0) return classCmp;
    return String(a.name || '').localeCompare(String(b.name || ''), 'id');
  });

  // 1. Main Data Sheet: Belum_Mengisi
  const dataRows = [
    [
      'No',
      'NIS',
      'Nama Lengkap Siswa',
      'Kelas',
      'Kode Jurusan',
      'Kompetensi Keahlian',
      'Status Peminatan',
    ],
    ...sortedRows.map((stu, idx) => [
      idx + 1,
      stu.nis || '-',
      stu.name || '-',
      stu.className || '-',
      stu.majorCode || '-',
      majorMap.get(stu.majorCode) || stu.majorCode || '-',
      'Belum Mengisi Peminatan',
    ]),
  ];

  const wsData = XLSX.utils.aoa_to_sheet(dataRows);
  wsData['!cols'] = [
    { wch: 6 },  // No
    { wch: 15 }, // NIS
    { wch: 30 }, // Nama Lengkap Siswa
    { wch: 15 }, // Kelas
    { wch: 14 }, // Kode Jurusan
    { wch: 38 }, // Kompetensi Keahlian
    { wch: 24 }, // Status Peminatan
  ];

  XLSX.utils.book_append_sheet(wb, wsData, 'Belum_Mengisi');

  // 2. Summary Sheet: Ringkasan_Belum_Mengisi
  const totalUnsubmitted = sortedRows.length;
  const baseTotal = totalStudents > 0 ? totalStudents : totalSubmitted + totalUnsubmitted;

  // Group counts per class
  const classCounts = new Map();
  sortedRows.forEach((stu) => {
    const cls = stu.className || '-';
    classCounts.set(cls, (classCounts.get(cls) || 0) + 1);
  });

  // Group counts per major
  const majorCounts = new Map();
  sortedRows.forEach((stu) => {
    const maj = stu.majorCode || '-';
    majorCounts.set(maj, (majorCounts.get(maj) || 0) + 1);
  });

  const summaryData = [
    ['REKAPITULASI SISWA KELAS XII BELUM MENGISI PEMINATAN JEPANG'],
    ['SMK NEGERI 1 CIREBON — TAHUN AJARAN 2026/2027'],
    [],
    ['Tanggal Export', new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })],
    ['Total Siswa Kelas XII', baseTotal],
    ['Sudah Mengisi Peminatan', totalSubmitted],
    ['Belum Mengisi (Sesuai Filter)', totalUnsubmitted],
    [
      'Persentase Belum Mengisi',
      baseTotal > 0 ? `${Math.round((totalUnsubmitted / baseTotal) * 100)}%` : '0%',
    ],
    [],
    ['REKAP BELUM MENGISI PER JURUSAN', 'Jumlah Siswa'],
    ...Array.from(majorCounts.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'id'))
      .map(([code, cnt]) => [
        majorMap.has(code) ? `${code} — ${majorMap.get(code)}` : code,
        cnt,
      ]),
    [],
    ['REKAP BELUM MENGISI PER KELAS', 'Jumlah Siswa'],
    ...Array.from(classCounts.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'id'))
      .map(([cls, cnt]) => [cls, cnt]),
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 44 }, { wch: 18 }];

  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan_Belum_Mengisi');

  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${filenamePrefix}_${dateStamp}.xlsx`);
}

/**
 * Exports submissions to CSV with UTF-8 BOM
 */
export function exportSubmissionsToCsvClean(rows, filenamePrefix = 'Laporan_Peminatan_NeperNihon') {
  const headers = [
    'No',
    'No Registrasi',
    'NIS',
    'Nama Lengkap',
    'Kelas',
    'Jurusan',
    'Jalur Pilihan',
    'LPK Tujuan',
    'Kota LPK',
    'Waktu Submit',
  ];

  const escapeCell = (v) => {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row, idx) =>
      [
        idx + 1,
        row.referenceCode || '-',
        row.nis,
        row.studentName,
        row.className,
        row.majorCode,
        row.programCode || row.programId,
        row.lpkName || '-',
        row.lpkCity || '-',
        formatDateTimeID(row.updatedAt || row.submittedAt),
      ]
        .map(escapeCell)
        .join(',')
    ),
  ];

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.download = `${filenamePrefix}_${dateStamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
