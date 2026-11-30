import * as XLSX from 'xlsx';

/**
 * Downloads a structured Excel (.xlsx) template for importing students
 * Includes a template sheet and a reference sheet for valid SMKN 1 Cirebon majors.
 */
export function downloadStudentTemplateExcel(majors = []) {
  const wb = XLSX.utils.book_new();

  // 1. Sheet: Template_Siswa
  const templateData = [
    ['NIS', 'Nama Lengkap', 'Kelas', 'Kode Jurusan'],
    ['23241051', 'Rian Hidayat', 'XII TM 1', 'TM'],
    ['23241052', 'Siti Rahmawati', 'XII PPLG 2', 'PPLG'],
    ['23241053', 'Dedi Kurniawan', 'XII TO 1', 'TO'],
    ['23241054', 'Fajar Pratama', 'XII TJKT 1', 'TJKT'],
    ['23241055', 'Anisa Putri', 'XII TE 1', 'TE'],
    ['23241056', 'Bagus Saputra', 'XII TKL 2', 'TKL'],
    ['23241057', 'Citra Lestari', 'XII DPIB 1', 'DPIB'],
  ];

  const wsTemplate = XLSX.utils.aoa_to_sheet(templateData);

  // Set column widths for better readability
  wsTemplate['!cols'] = [
    { wch: 14 }, // NIS
    { wch: 28 }, // Nama Lengkap
    { wch: 14 }, // Kelas
    { wch: 16 }, // Kode Jurusan
  ];

  XLSX.utils.book_append_sheet(wb, wsTemplate, 'Data_Siswa');

  // 2. Sheet: Referensi_Jurusan
  const majorList = majors.length > 0
    ? majors.map((m) => [m.code, m.name])
    : [
      ['DPIB', 'Desain Pemodelan dan Informasi Bangunan'],
      ['TE', 'Teknik Elektronika'],
      ['TO', 'Teknik Otomotif / TKR'],
      ['TM', 'Teknik Mesin / TP'],
      ['TKL', 'Teknik Ketenagalistrikan / TITL'],
      ['TJKT', 'Teknik Jaringan Komputer dan Telekomunikasi / TKJ'],
      ['PPLG', 'Pengembangan Perangkat Lunak dan Gim / RPL'],
    ];

  const referenceData = [
    ['Kode Jurusan Resmi', 'Nama Kompetensi Keahlian SMKN 1 Cirebon'],
    ...majorList,
  ];

  const wsReference = XLSX.utils.aoa_to_sheet(referenceData);
  wsReference['!cols'] = [{ wch: 20 }, { wch: 45 }];
  XLSX.utils.book_append_sheet(wb, wsReference, 'Panduan_Jurusan');

  // Write and trigger download
  XLSX.writeFile(wb, 'Template_Import_Siswa_Kelas_XII_SMKN1_Cirebon.xlsx');
}

/**
 * Downloads a structured CSV template as alternative
 */
export function downloadStudentTemplateCsv() {
  const csvContent =
    '\uFEFF' +
    'NIS,Nama Lengkap,Kelas,Kode Jurusan\r\n' +
    '23241051,Rian Hidayat,XII TM 1,TM\r\n' +
    '23241052,Siti Rahmawati,XII PPLG 2,PPLG\r\n' +
    '23241053,Dedi Kurniawan,XII TO 1,TO\r\n' +
    '23241054,Fajar Pratama,XII TJKT 1,TJKT\r\n' +
    '23241055,Anisa Putri,XII TE 1,TE\r\n' +
    '23241056,Bagus Saputra,XII TKL 2,TKL\r\n' +
    '23241057,Citra Lestari,XII DPIB 1,DPIB\r\n';

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Template_Import_Siswa_Kelas_XII.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Parses an uploaded Excel or CSV file
 * Returns valid students ready to save, duplicate stats, and validation feedback
 */
export async function parseStudentFile(file, existingStudents = [], validMajors = []) {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });

  // Use the first sheet
  const firstSheetName = wb.SheetNames[0];
  const sheet = wb.Sheets[firstSheetName];

  // Convert to array of arrays
  const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  return processRawRows(rawRows, existingStudents, validMajors);
}

/**
 * Parses pasted text (tab or comma separated from clipboard)
 */
export function parsePastedStudentText(text, existingStudents = [], validMajors = []) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rawRows = lines.map((line) => line.split(/[,\t;]+/).map((p) => p.trim()));
  return processRawRows(rawRows, existingStudents, validMajors);
}

function processRawRows(rows, existingStudents, validMajors) {
  if (!rows || rows.length === 0) {
    return {
      success: false,
      error: 'File atau data kosong.',
      validRows: [],
      invalidRows: [],
      duplicateCount: 0,
      totalCount: 0,
    };
  }

  const existingNisMap = new Map();
  existingStudents.forEach((s) => {
    existingNisMap.set(String(s.nis).trim().toLowerCase(), s.name);
  });

  const validMajorSet = new Set(
    validMajors.map((m) => String(m.code).trim().toUpperCase())
  );
  // Default fallback if validMajors empty
  if (validMajorSet.size === 0) {
    ['DPIB', 'TE', 'TO', 'TM', 'TKL', 'TJKT', 'PPLG'].forEach((c) =>
      validMajorSet.add(c)
    );
  }

  const seenInFileNis = new Set();
  const validRows = [];
  const invalidRows = [];
  let duplicateCount = 0;

  // Check if first row is header
  let startIdx = 0;
  const firstRow = rows[0].map((c) => String(c).trim().toLowerCase());
  if (
    firstRow.some(
      (c) =>
        c.includes('nis') ||
        c.includes('nama') ||
        c.includes('kelas') ||
        c.includes('jurusan')
    )
  ) {
    startIdx = 1;
  }

  for (let i = startIdx; i < rows.length; i++) {
    const row = rows[i];
    // Ignore completely empty rows
    if (!row || row.every((c) => String(c).trim() === '')) {
      continue;
    }

    const nis = String(row[0] || '').trim();
    const name = String(row[1] || '').trim();
    const className = String(row[2] || '').trim();
    const majorRaw = String(row[3] || '').trim().toUpperCase();

    // Check mandatory fields
    if (!nis || !name) {
      invalidRows.push({
        rowNumber: i + 1,
        nis: nis || '(kosong)',
        name: name || '(kosong)',
        className,
        majorCode: majorRaw,
        reason: 'NIS atau Nama Siswa kosong',
      });
      continue;
    }

    const nisLower = nis.toLowerCase();

    // Check duplicate in database
    if (existingNisMap.has(nisLower)) {
      duplicateCount++;
      invalidRows.push({
        rowNumber: i + 1,
        nis,
        name,
        className,
        majorCode: majorRaw,
        reason: `Sudah terdaftar di database (${existingNisMap.get(nisLower)})`,
      });
      continue;
    }

    // Check duplicate inside this file
    if (seenInFileNis.has(nisLower)) {
      duplicateCount++;
      invalidRows.push({
        rowNumber: i + 1,
        nis,
        name,
        className,
        majorCode: majorRaw,
        reason: 'Duplikat dalam file/teks import',
      });
      continue;
    }

    seenInFileNis.add(nisLower);

    // Validate or sanitize majorCode
    let finalMajor = majorRaw;
    if (!validMajorSet.has(finalMajor)) {
      // Try to extract from majorRaw or default to TM
      const matched = Array.from(validMajorSet).find(
        (code) =>
          majorRaw.includes(code) ||
          (className && className.toUpperCase().includes(code))
      );
      finalMajor = matched || 'TM';
    }

    // Class Name default if missing
    const finalClass = className || `XII ${finalMajor} 1`;

    validRows.push({
      id: `stu-imp-${Date.now()}-${i}`,
      nis,
      name,
      className: finalClass,
      majorCode: finalMajor,
      status: 'aktif',
    });
  }

  return {
    success: true,
    validRows,
    invalidRows,
    duplicateCount,
    totalCount: validRows.length + invalidRows.length,
  };
}

