import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateTimeID } from './storage';

export function exportSubmissionsToPdf(rows, filterInfo = {}, filenamePrefix = 'Rekap_Peminatan_Jepang_SMKN1') {
  // A4 Landscape: 297mm x 210mm
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;

  // -------------------------------------------------------------
  // 1. KOP SURAT RESMI
  // -------------------------------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text('PEMERINTAH DAERAH PROVINSI JAWA BARAT', pageWidth / 2, 13, { align: 'center' });

  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text('DINAS PENDIDIKAN • CABANG DINAS PENDIDIKAN WILAYAH X', pageWidth / 2, 17.5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 35, 75); // Deep Royal Navy
  doc.text('SEKOLAH MENENGAH KEJURUAN NEGERI 1 CIREBON', pageWidth / 2, 23.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(
    'Jl. Perjuangan By Pass, Sunyaragi, Kec. Kesambi, Kota Cirebon, Jawa Barat 45132 • Telp: (0231) 480202 • Laman: https://smkn1-cirebon.sch.id',
    pageWidth / 2,
    28,
    { align: 'center' }
  );

  // Garis Ganda Pemisah Kop Surat
  doc.setDrawColor(15, 23, 42); // slate-900
  doc.setLineWidth(0.8);
  doc.line(marginX, 30.5, pageWidth - marginX, 30.5);

  doc.setLineWidth(0.3);
  doc.line(marginX, 31.5, pageWidth - marginX, 31.5);

  // -------------------------------------------------------------
  // 2. JUDUL DOKUMEN & INFO FILTER
  // -------------------------------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('LAPORAN REKAPITULASI PEMINATAN JALUR KERJA & MAGANG KE JEPANG', pageWidth / 2, 38, { align: 'center' });

  doc.setFontSize(8.5);
  doc.setTextColor(180, 83, 9); // Amber-700
  doc.text('SISWA KELAS XII • TAHUN AJARAN 2026/2027', pageWidth / 2, 42.5, { align: 'center' });

  // Metadata Bar
  const majorText = filterInfo.major || 'Semua Jurusan';
  const classText = filterInfo.className || 'Semua Kelas';
  const programText = filterInfo.program || 'Semua Jalur';
  const printDateText = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date());

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Filter Aktif: Jurusan (${majorText}) | Kelas (${classText}) | Jalur (${programText})`, marginX, 48);
  doc.text(`Total Terdata: ${rows.length} Siswa   •   Dicetak: ${printDateText}`, pageWidth - marginX, 48, { align: 'right' });

  // -------------------------------------------------------------
  // 3. TABEL DATA MENGGUNAKAN AUTOTABLE
  // -------------------------------------------------------------
  const tableData = rows.map((row, idx) => {
    const studentName = row.studentName || row.name || row.student?.name || '-';
    const lpkDisplay = row.lpkCity ? `${row.lpkName} (${row.lpkCity})` : row.lpkName || '-';
    return [
      idx + 1,
      row.nis || '-',
      studentName,
      row.className || '-',
      row.majorCode || '-',
      row.programCode || row.programId || '-',
      lpkDisplay,
      formatDateTimeID(row.updatedAt || row.submittedAt),
    ];
  });

  autoTable(doc, {
    startY: 51,
    margin: { left: marginX, right: marginX, bottom: 16 },
    head: [
      [
        'NO',
        'NIS',
        'NAMA LENGKAP SISWA',
        'KELAS',
        'JURUSAN',
        'JALUR',
        'LPK MITRA TUJUAN & KOTA',
        'WAKTU SUBMIT',
      ],
    ],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 45, 89], // Deep Navy SMKN 1
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'center',
      valign: 'middle',
      cellPadding: 2.5,
    },
    styles: {
      font: 'helvetica',
      fontSize: 8,
      textColor: [30, 41, 59],
      cellPadding: 2.2,
      lineColor: [226, 232, 240], // slate-200
      lineWidth: 0.2,
      valign: 'middle',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // slate-50
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { halign: 'center', cellWidth: 26, fontStyle: 'bold' },
      2: { halign: 'left', cellWidth: 54 },
      3: { halign: 'center', cellWidth: 24 },
      4: { halign: 'center', cellWidth: 22 },
      5: { halign: 'center', cellWidth: 28, fontStyle: 'bold' },
      6: { halign: 'left', cellWidth: 63 },
      7: { halign: 'center', cellWidth: 40 },
    },
    didDrawPage: (data) => {
      // -------------------------------------------------------------
      // FOOTER DI SETIAP HALAMAN
      // -------------------------------------------------------------
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184); // slate-400

      // Garis footer tipis
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.2);
      doc.line(marginX, pageHeight - 9, pageWidth - marginX, pageHeight - 9);

      // Teks kiri & kanan
      doc.text('Dokumen Resmi Hasil Pendataan Peminatan Jepang • SMK Negeri 1 Cirebon', marginX, pageHeight - 5.5);
      doc.text(`Halaman ${data.pageNumber}`, pageWidth - marginX, pageHeight - 5.5, { align: 'right' });
    },
  });

  // -------------------------------------------------------------
  // SIMPAN & DOWNLOAD FILE .PDF SECARA LANGSUNG
  // -------------------------------------------------------------
  const dateStr = new Date().toISOString().slice(0, 10);
  const finalFilename = `${filenamePrefix}_${dateStr}.pdf`;
  doc.save(finalFilename);

  return finalFilename;
}
