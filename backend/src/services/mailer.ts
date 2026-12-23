import nodemailer from 'nodemailer';
import { generateAssessmentPdf, type PdfAssessmentData } from './pdfGenerator.js';

export interface EmailDeliveryResult {
  sent: boolean;
  to: string;
  message: string;
  reason?: 'not_configured' | 'invalid_email' | 'smtp_error';
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'tambak';
}

export async function sendAssessmentPdfEmail(
  assessment: PdfAssessmentData
): Promise<EmailDeliveryResult> {
  const to = assessment.profile.email?.trim() || '';
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return {
      sent: false,
      to,
      reason: 'invalid_email',
      message: 'Alamat email responden tidak valid.',
    };
  }

  if (!isSmtpConfigured()) {
    return {
      sent: false,
      to,
      reason: 'not_configured',
      message:
        'Pengiriman email otomatis belum aktif karena kredensial SMTP belum diisi di file .env.',
    };
  }

  try {
    const pdfBuffer = await generateAssessmentPdf(assessment);

    const port = Number(process.env.SMTP_PORT || 587);
    const secure =
      process.env.SMTP_SECURE === 'true' || port === 465;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim(),
      },
    });

    const fromAddress =
      process.env.SMTP_FROM?.trim() || `AquaScore <${process.env.SMTP_USER!.trim()}>`;
    const filename = `Laporan-Keberlanjutan-${slugify(assessment.profile.namaInstansi)}.pdf`;

    const scoreStr = assessment.result.compositeScore.toFixed(2);
    const category = assessment.result.categoryInfo.category;
    const meaning =
      assessment.result.categoryInfo.indonesianMeaning ||
      assessment.result.categoryInfo.meaning ||
      '';

    const rowsHtml = assessment.result.criteriaResults
      .map(
        (cr) => `
          <tr>
            <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#0f2537;">${cr.name} (${cr.weightPercent}%)</td>
            <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;color:#0f2537;">${cr.average.toFixed(2)} / 5.00</td>
          </tr>
        `
      )
      .join('');

    const htmlBody = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
        <div style="background:#0f2537;padding:24px;color:#ffffff;">
          <div style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#fdba74;font-weight:700;">AquaScore · ASC &amp; BAP</div>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;">Laporan Keberlanjutan Tambak Anda</h1>
        </div>
        <div style="padding:24px;color:#1e293b;font-size:14px;line-height:1.6;">
          <p style="margin-top:0;">Halo <strong>${assessment.profile.namaLengkap}</strong>,</p>
          <p>Terima kasih telah mengisi evaluasi keberlanjutan tambak untuk <strong>${assessment.profile.namaInstansi}</strong>. Dokumen laporan lengkap dalam format <strong>PDF</strong> sudah terlampir pada email ini.</p>

          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin:18px 0;text-align:center;">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#64748b;font-weight:700;">Skor Gabungan Akhir</div>
            <div style="font-size:32px;font-weight:800;color:#0f2537;margin:4px 0;">${scoreStr} <span style="font-size:14px;color:#94a3b8;font-weight:500;">/ 5.00</span></div>
            <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:#0f2537;color:#ffffff;font-size:12px;font-weight:700;">${category} — ${meaning}</div>
          </div>

          <table style="width:100%;border-collapse:collapse;font-size:13px;margin:14px 0;">
            <tbody>${rowsHtml}</tbody>
          </table>

          <p style="font-size:12px;color:#64748b;margin-bottom:0;">Silakan buka file PDF terlampir untuk melihat rincian lengkap 23 indikator dan rekomendasi prioritas perbaikan.</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: fromAddress,
      to,
      subject: `Laporan Keberlanjutan Tambak — ${assessment.profile.namaInstansi} (Skor ${scoreStr})`,
      text: `Halo ${assessment.profile.namaLengkap},\n\nHasil evaluasi keberlanjutan tambak ${assessment.profile.namaInstansi} Anda adalah ${scoreStr}/5.00 (${category}). Laporan lengkap dalam bentuk PDF terlampir pada email ini.`,
      html: htmlBody,
      attachments: [
        {
          filename,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });

    return {
      sent: true,
      to,
      message: `Laporan PDF berhasil dikirim otomatis ke ${to}.`,
    };
  } catch (err) {
    console.error('[mailer] Failed to send assessment PDF:', err);
    return {
      sent: false,
      to,
      reason: 'smtp_error',
      message:
        'Gagal mengirim email PDF (periksa konfigurasi SMTP di .env). Data penilaian tetap tersimpan aman.',
    };
  }
}
