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
