import PDFDocument from 'pdfkit';

export interface PdfAssessmentData {
  id: string;
  createdAt: string;
  profile: {
    namaLengkap: string;
    email: string;
    namaInstansi: string;
    produkTambak: string;
    kondisiTambak: string;
    lokasiTambak?: string;
  };
  scores: Record<string, number>;
  result: {
    compositeScore: number;
    categoryInfo: {
      category: string;
      meaning?: string;
      indonesianMeaning?: string;
      color?: string;
    };
    criteriaResults: {
      criterionId: string;
      name: string;
      shortName: string;
      weightPercent: number;
      accentColor?: string;
      average: number;
      contribution: number;
      subIndexScores?: Record<string, number>;
    }[];
    strengths?: { id: string; title: string; score: number }[];
    priorities?: { id: string; title: string; score: number }[];
  };
}

const INDICATOR_TITLES: Record<string, string> = {
  E1: 'Pemilihan Lokasi & Perlindungan Habitat',
  E2: 'Penggunaan Air & Salinisasi',
  E3: 'Pengelolaan Limbah Cair & Lumpur',
  E4: 'Sumber Pakan & Efisiensi Sumber Daya',
  E5: 'Biosekuriti, Bahan Kimia & Keaslian Spesies',
  E6: 'Kesehatan & Kesejahteraan Hewan',
  E7: 'Penggunaan Energi & Jejak Karbon',
  E8: 'Integrasi Kegiatan Pendamping (Rumput Laut / Kepiting)',
  S1: 'Hak Dasar Tenaga Kerja',
  S2: 'Upah & Jam Kerja',
  S3: 'Kesehatan, Keselamatan Kerja & Hunian',
  S4: 'Hubungan Masyarakat & Tenaga Kerja Lokal',
  EF1: 'Efisiensi Produksi',
  EF2: 'Risiko Penyakit & Ketahanan Tambak',
  EF3: 'Risiko Biaya Input & Pasokan Pakan',
  EF4: 'Pembagian Nilai Adil & Kontrak Jual Beli',
  EF5: 'Kematangan Model Bisnis',
  EF6: 'Kelayakan Pasar Komoditas Pendamping',
  PR1: 'Kepatuhan Hukum & Transparansi Izin',
  PR2: 'Keselarasan Perencanaan & Kajian Dampak',
  PR3: 'Ketertelusuran & Keterkaitan Sertifikasi',
  PR4: 'Keselarasan Standar Internasional & Pelaporan',
  PR5: 'Dukungan Kelembagaan & Pemerintah',
};

const INDICATOR_GROUPS: { id: string; title: string; ids: string[]; color: string }[] = [
  { id: 'environmental', title: 'Aspek Lingkungan (Bobot 40%)', ids: ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8'], color: '#0D9488' },
  { id: 'social', title: 'Aspek Sosial (Bobot 20%)', ids: ['S1', 'S2', 'S3', 'S4'], color: '#E11D48' },
  { id: 'economic', title: 'Aspek Ekonomi & Finansial (Bobot 20%)', ids: ['EF1', 'EF2', 'EF3', 'EF4', 'EF5', 'EF6'], color: '#D97706' },
  { id: 'policy', title: 'Aspek Kebijakan & Tata Kelola (Bobot 20%)', ids: ['PR1', 'PR2', 'PR3', 'PR4', 'PR5'], color: '#4F46E5' },
];

function formatCondition(cond: string): string {
  if (cond === 'tradisional') return 'Tradisional';
  if (cond === 'semi_intensif') return 'Semi Intensif';
  if (cond === 'intensif') return 'Intensif';
  return cond || '-';
}

function getScoreHex(score: number): string {
  if (score < 1.5) return '#E11D48';
  if (score < 2.5) return '#EA580C';
  if (score < 3.5) return '#D97706';
  if (score < 4.5) return '#0284C7';
  return '#059669';
}

export async function generateAssessmentPdf(data: PdfAssessmentData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 42,
      info: {
        Title: `Laporan Keberlanjutan Tambak - ${data.profile.namaInstansi}`,
        Author: 'AquaScore ASC & BAP Sustainability Scoring',
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageW = doc.page.width;
    const margin = 42;
    const contentW = pageW - margin * 2;
    const catColor = data.result.categoryInfo.color || getScoreHex(data.result.compositeScore);
    const formattedDate = new Date(data.createdAt).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    // 1. Header Banner
    doc.rect(0, 0, pageW, 96).fill('#0F2537');
    doc
      .fillColor('#FDBA74')
      .font('Helvetica-Bold')
      .fontSize(9)
      .text('AQUASCORE · ASC & BAP SUSTAINABILITY SCORING', margin, 24);
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(19)
      .text('Laporan Hasil Evaluasi Keberlanjutan Tambak', margin, 38);
    doc
      .fillColor('#CBD5E1')
      .font('Helvetica')
      .fontSize(9)
      .text(`Tanggal: ${formattedDate}   |   ID: ${data.id.slice(0, 8).toUpperCase()}`, margin, 67);

    // 2. Respondent Profile Box
    let y = 114;
    doc.roundedRect(margin, y, contentW, 84, 8).fillAndStroke('#FAF9F6', '#E2E0D8');

    const col1X = margin + 16;
    const col2X = margin + contentW / 2 + 8;

    const drawMeta = (label: string, value: string, x: number, rowY: number) => {
      doc.fillColor('#64748B').font('Helvetica').fontSize(8).text(label, x, rowY);
      doc
        .fillColor('#0F2537')
        .font('Helvetica-Bold')
        .fontSize(10)
        .text(value || '-', x, rowY + 11, { width: contentW / 2 - 28, ellipsis: true });
    };

    drawMeta('Nama Lengkap', data.profile.namaLengkap, col1X, y + 12);
    drawMeta('Nama Instansi', data.profile.namaInstansi, col2X, y + 12);
    drawMeta('Email Responden', data.profile.email, col1X, y + 46);
    drawMeta(
      'Produk & Kondisi Tambak',
      `${data.profile.produkTambak} (${formatCondition(data.profile.kondisiTambak)})${
        data.profile.lokasiTambak ? ` · ${data.profile.lokasiTambak}` : ''
      }`,
      col2X,
      y + 46
    );

    // 3. Executive Score Card + Vector Spider-Web Chart (Side-by-side)
    y += 100;
    const leftW = 248;
    const rightW = contentW - leftW - 14;
    const boxH = 200;

    // Left: Composite Score + 4 Aspect Bars
    doc.roundedRect(margin, y, leftW, boxH, 8).fillAndStroke('#FFFFFF', '#E2E0D8');
    doc.fillColor('#64748B').font('Helvetica-Bold').fontSize(8).text('SKOR GABUNGAN', margin + 16, y + 14);
    doc
      .fillColor('#0F2537')
      .font('Helvetica-Bold')
      .fontSize(30)
      .text(data.result.compositeScore.toFixed(2), margin + 16, y + 26);
    doc.fillColor('#94A3B8').font('Helvetica').fontSize(11).text('/ 5.00', margin + 84, y + 42);

    // Status pill
    doc.roundedRect(margin + 144, y + 28, 88, 22, 11).fill(catColor);
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text(data.result.categoryInfo.category.toUpperCase(), margin + 144, y + 34, {
        width: 88,
        align: 'center',
      });

    doc
      .fillColor('#475569')
      .font('Helvetica')
      .fontSize(8.5)
      .text(
        data.result.categoryInfo.indonesianMeaning || data.result.categoryInfo.meaning || '',
        margin + 16,
        y + 62
      );

    // Divider
    doc
      .moveTo(margin + 16, y + 78)
      .lineTo(margin + leftW - 16, y + 78)
      .strokeColor('#ECEAE3')
      .lineWidth(1)
      .stroke();

    // 4 Aspect Horizontal Bars
    let barY = y + 88;
    for (const cr of data.result.criteriaResults) {
      const accent = cr.accentColor || '#0F2537';
      doc
        .fillColor('#0F2537')
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text(`${cr.shortName} (${cr.weightPercent}%)`, margin + 16, barY);
      doc
        .fillColor('#0F2537')
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text(`${cr.average.toFixed(2)}`, margin + leftW - 56, barY, {
          width: 40,
          align: 'right',
        });

      const trackW = leftW - 32;
      const fillW = Math.max(4, (cr.average / 5) * trackW);
      doc.roundedRect(margin + 16, barY + 12, trackW, 5, 2.5).fill('#EFECE6');
      doc.roundedRect(margin + 16, barY + 12, fillW, 5, 2.5).fill(accent);
      barY += 26;
    }

    // Right: Vector 4-Axis Spider-Web / Radar Chart
    const chartX = margin + leftW + 14;
    doc.roundedRect(chartX, y, rightW, boxH, 8).fillAndStroke('#FFFFFF', '#E2E0D8');
    doc
      .fillColor('#0F2537')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('Keseimbangan 4 Aspek (Spider-Web)', chartX + 14, y + 12);

    const rcx = chartX + rightW / 2;
    const rcy = y + 114;
    const maxR = 56;
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

    // Grid diamonds 1..5
    for (let lvl = 1; lvl <= 5; lvl++) {
      const r = (lvl / 5) * maxR;
      doc.save();
      angles.forEach((a, idx) => {
        const px = rcx + Math.cos(a) * r;
        const py = rcy + Math.sin(a) * r;
        if (idx === 0) doc.moveTo(px, py);
        else doc.lineTo(px, py);
      });
      doc.closePath().strokeColor(lvl === 5 ? '#CBD5E1' : '#E5E7EB').lineWidth(lvl === 5 ? 1 : 0.6).stroke();
      doc.restore();
    }

    // Axis spokes
    for (const a of angles) {
      doc
        .moveTo(rcx, rcy)
        .lineTo(rcx + Math.cos(a) * maxR, rcy + Math.sin(a) * maxR)
        .strokeColor('#E2E8F0')
        .lineWidth(0.7)
        .stroke();
    }

    // Data polygon
    const pts = data.result.criteriaResults.slice(0, 4).map((cr, idx) => {
      const r = (cr.average / 5) * maxR;
      return {
        x: rcx + Math.cos(angles[idx]) * r,
        y: rcy + Math.sin(angles[idx]) * r,
        cr,
      };
    });

    if (pts.length === 4) {
      doc.save();
      pts.forEach((p, idx) => {
        if (idx === 0) doc.moveTo(p.x, p.y);
        else doc.lineTo(p.x, p.y);
      });
      doc.closePath().fillOpacity(0.22).fillColor('#0284C7').fill();
      doc.restore();

      doc.save();
      pts.forEach((p, idx) => {
        if (idx === 0) doc.moveTo(p.x, p.y);
        else doc.lineTo(p.x, p.y);
      });
      doc.closePath().strokeColor('#0F2537').lineWidth(1.6).stroke();
      doc.restore();

      // Vertex dots + labels
      pts.forEach((p, idx) => {
        doc.circle(p.x, p.y, 3.5).fill(p.cr.accentColor || '#0F2537');
        const label = `${p.cr.shortName} (${p.cr.average.toFixed(1)})`;
        doc.fillColor('#0F2537').font('Helvetica-Bold').fontSize(7.5);
        if (idx === 0) {
          doc.text(label, rcx - 50, rcy - maxR - 16, { width: 100, align: 'center' });
        } else if (idx === 1) {
          doc.text(label, rcx + maxR + 6, rcy - 4, { width: 64, align: 'left' });
        } else if (idx === 2) {
          doc.text(label, rcx - 50, rcy + maxR + 8, { width: 100, align: 'center' });
        } else {
          doc.text(label, rcx - maxR - 70, rcy - 4, { width: 64, align: 'right' });
        }
      });
    }

    // 4. Strengths & Improvement Priorities
    y += boxH + 16;
    const halfW = (contentW - 14) / 2;
    const summaryH = 126;

    // Strengths
    doc.roundedRect(margin, y, halfW, summaryH, 8).fillAndStroke('#F0FDF4', '#BBF7D0');
    doc.fillColor('#065F46').font('Helvetica-Bold').fontSize(9.5).text('Keunggulan Utama', margin + 14, y + 12);
    const strengths = data.result.strengths ?? [];
    if (strengths.length === 0) {
      doc.fillColor('#475569').font('Helvetica').fontSize(8.5).text('Belum ada indikator berpoin 4–5.', margin + 14, y + 32);
    } else {
      let sy = y + 32;
      for (const s of strengths.slice(0, 3)) {
        doc.fillColor('#0F2537').font('Helvetica').fontSize(8.5).text(`• ${s.title}`, margin + 14, sy, { width: halfW - 56 });
        doc.fillColor('#059669').font('Helvetica-Bold').fontSize(8.5).text(`${s.score}/5`, margin + halfW - 38, sy, { width: 26, align: 'right' });
        sy += 26;
      }
    }

    // Priorities
    const rightColX = margin + halfW + 14;
    doc.roundedRect(rightColX, y, halfW, summaryH, 8).fillAndStroke('#FFF7ED', '#FED7AA');
    doc.fillColor('#9A3412').font('Helvetica-Bold').fontSize(9.5).text('Fokus Perbaikan', rightColX + 14, y + 12);
    const priorities = data.result.priorities ?? [];
    if (priorities.length === 0) {
      doc.fillColor('#065F46').font('Helvetica').fontSize(8.5).text('Semua indikator sudah bernilai baik (4–5).', rightColX + 14, y + 32);
    } else {
      let py = y + 32;
      for (const p of priorities.slice(0, 3)) {
        doc.fillColor('#0F2537').font('Helvetica').fontSize(8.5).text(`• ${p.title}`, rightColX + 14, py, { width: halfW - 56 });
        doc.fillColor('#EA580C').font('Helvetica-Bold').fontSize(8.5).text(`${p.score}/5`, rightColX + halfW - 38, py, { width: 26, align: 'right' });
        py += 26;
      }
    }

    // 5. Weighted Scoring Table
    y += summaryH + 18;
    doc.fillColor('#0F2537').font('Helvetica-Bold').fontSize(10.5).text('Ringkasan Skor Berbobot', margin, y);
    y += 16;

    doc.rect(margin, y, contentW, 20).fill('#0F2537');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5);
    doc.text('Aspek Penilaian', margin + 10, y + 6);
    doc.text('Rata-rata', margin + 275, y + 6, { width: 65, align: 'right' });
    doc.text('Bobot', margin + 350, y + 6, { width: 60, align: 'right' });
    doc.text('Kontribusi', margin + 420, y + 6, { width: 80, align: 'right' });
    y += 20;

    data.result.criteriaResults.forEach((cr, idx) => {
      if (idx % 2 === 1) {
        doc.rect(margin, y, contentW, 20).fill('#FAF9F6');
      }
      doc.fillColor('#0F2537').font('Helvetica').fontSize(8.5).text(cr.name, margin + 10, y + 6);
      doc.text(cr.average.toFixed(2), margin + 275, y + 6, { width: 65, align: 'right' });
      doc.text(`${cr.weightPercent}%`, margin + 350, y + 6, { width: 60, align: 'right' });
      doc.font('Helvetica-Bold').text(cr.contribution.toFixed(2), margin + 420, y + 6, { width: 80, align: 'right' });
      y += 20;
    });

    doc.rect(margin, y, contentW, 22).fill('#E2E8F0');
    doc.fillColor('#0F2537').font('Helvetica-Bold').fontSize(9);
    doc.text('Total Composite Score', margin + 10, y + 6);
    doc.text('100%', margin + 350, y + 6, { width: 60, align: 'right' });
    doc.text(data.result.compositeScore.toFixed(2), margin + 420, y + 6, { width: 80, align: 'right' });

    // Page 2: Detailed 23 Indicator Scores
    doc.addPage();
    doc.fillColor('#0F2537').font('Helvetica-Bold').fontSize(14).text('Rincian Skor 23 Indikator ASC & BAP', margin, margin);
    doc.fillColor('#64748B').font('Helvetica').fontSize(8.5).text(`${data.profile.namaInstansi} · ${data.profile.namaLengkap}`, margin, margin + 20);

    let y2 = margin + 42;
    for (const group of INDICATOR_GROUPS) {
      doc.roundedRect(margin, y2, contentW, 20, 4).fill(group.color);
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9).text(group.title, margin + 10, y2 + 5);
      y2 += 24;

      for (const code of group.ids) {
        const sc = data.scores[code] ?? 1;
        doc.fillColor('#64748B').font('Helvetica-Bold').fontSize(8.5).text(code, margin + 8, y2);
        doc.fillColor('#1E293B').font('Helvetica').fontSize(8.5).text(INDICATOR_TITLES[code] || code, margin + 42, y2, { width: contentW - 105 });
        doc.roundedRect(margin + contentW - 44, y2 - 2, 36, 14, 3).fill(getScoreHex(sc));
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8).text(`${sc} / 5`, margin + contentW - 44, y2 + 1, { width: 36, align: 'center' });

        y2 += 19;
        doc
          .moveTo(margin, y2 - 4)
          .lineTo(margin + contentW, y2 - 4)
          .strokeColor('#F1F5F9')
          .lineWidth(0.6)
          .stroke();
      }
      y2 += 10;
    }

    doc
      .fillColor('#94A3B8')
      .font('Helvetica')
      .fontSize(7.5)
      .text(
        'Dokumen ini dibuat otomatis oleh sistem AquaScore (ASC & BAP Shrimp Farming Sustainability Scoring).',
        margin,
        doc.page.height - 34,
        { width: contentW, align: 'center' }
      );

    doc.end();
  });
}
