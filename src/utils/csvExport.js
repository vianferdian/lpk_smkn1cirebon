import { formatDateTimeID } from './storage';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSubmissionsToCsv(rows, filenamePrefix = 'Laporan_Peminatan_NeperNihon') {
  const headers = [
    'No',
    'Kode Referensi',
    'NIS',
    'Nama Lengkap',
    'Kelas',
    'Jurusan',
    'Status Siswa',
    'Jalur Program',
    'Nama LPK Tujuan',
    'Kota LPK',
    'Waktu Submit',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row, idx) =>
      [
        idx + 1,
        row.referenceCode,
        row.nis,
        row.studentName,
        row.className,
        row.majorCode,
        row.studentStatus === 'alumni' ? 'Siswa Kelas XII' : 'Siswa Aktif',
        row.programCode,
        row.lpkName,
        row.lpkCity,
        formatDateTimeID(row.submittedAt),
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  // BOM UTF-8 so Microsoft Excel opens Indonesian characters cleanly
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}_${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
