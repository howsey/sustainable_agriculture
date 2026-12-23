import { Router, type Request, type Response } from 'express';
import { pool } from '../db.js';
import { isSmtpConfigured, sendAssessmentPdfEmail } from '../services/mailer.js';
import { generateAssessmentPdf, type PdfAssessmentData } from '../services/pdfGenerator.js';

export const assessmentsRouter = Router();

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AssessmentPayload {
  profile?: {
    namaLengkap?: string;
    email?: string;
    namaInstansi?: string;
    produkTambak?: string;
    kondisiTambak?: string;
    lokasiTambak?: string;
  };
  scores?: Record<string, number>;
  result?: PdfAssessmentData['result'];
}

function getParamId(req: Request): string {
  return Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
}

assessmentsRouter.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      database: 'connected',
      smtpConfigured: isSmtpConfigured(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[health] DB check failed:', err);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

assessmentsRouter.get('/assessments', async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(`
      SELECT id, profile, scores, result, created_at
      FROM sustainability_assessments
      ORDER BY created_at DESC
    `);

    const formatted = rows.map((row) => ({
      id: row.id as string,
      createdAt: new Date(row.created_at as string).toISOString(),
      profile: row.profile,
      scores: row.scores,
      result: row.result,
    }));

    res.json(formatted);
  } catch (err) {
    console.error('[GET /api/assessments] Error:', err);
    res.status(500).json({ error: 'Gagal mengambil data penilaian dari database.' });
  }
});

assessmentsRouter.post('/assessments', async (req: Request, res: Response) => {
  const body = req.body as AssessmentPayload;
  const profile = body?.profile;
  const scores = body?.scores;
  const result = body?.result;

  if (
    !profile?.namaLengkap?.trim() ||
    !profile?.email?.trim() ||
    !EMAIL_REGEX.test(profile.email.trim()) ||
    !profile?.namaInstansi?.trim() ||
    !profile?.produkTambak?.trim() ||
    !profile?.kondisiTambak?.trim() ||
    !scores ||
    typeof result?.compositeScore !== 'number' ||
    !result?.categoryInfo?.category
  ) {
    res.status(400).json({ error: 'Payload penilaian atau email tidak valid.' });
    return;
  }

  try {
    const { rows } = await pool.query(
      `
      INSERT INTO sustainability_assessments (
        nama_lengkap,
        email,
        nama_instansi,
        produk_tambak,
        kondisi_tambak,
        lokasi_tambak,
        composite_score,
        category,
        profile,
        scores,
        result
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb)
      RETURNING id, profile, scores, result, created_at
      `,
      [
        profile.namaLengkap.trim(),
        profile.email.trim(),
        profile.namaInstansi.trim(),
        profile.produkTambak.trim(),
        profile.kondisiTambak.trim(),
        profile.lokasiTambak?.trim() || null,
        Number(result.compositeScore.toFixed(2)),
        result.categoryInfo.category,
        JSON.stringify({ ...profile, email: profile.email.trim() }),
        JSON.stringify(scores),
        JSON.stringify(result),
      ]
    );

    const saved = rows[0];
    const assessmentRecord: PdfAssessmentData = {
      id: saved.id as string,
      createdAt: new Date(saved.created_at as string).toISOString(),
      profile: saved.profile,
      scores: saved.scores,
      result: saved.result,
    };

    // Automatically generate PDF report and send to respondent's email
    const emailDelivery = await sendAssessmentPdfEmail(assessmentRecord);

    res.status(201).json({
      ...assessmentRecord,
      emailDelivery,
    });
  } catch (err) {
    console.error('[POST /api/assessments] Error:', err);
    res.status(500).json({ error: 'Gagal menyimpan data penilaian ke database.' });
  }
});

assessmentsRouter.post('/assessments/:id/resend-email', async (req: Request, res: Response) => {
  const id = getParamId(req);
  if (!id || !UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Format ID tidak valid.' });
    return;
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, profile, scores, result, created_at FROM sustainability_assessments WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      res.status(404).json({ error: 'Data penilaian tidak ditemukan.' });
      return;
    }

    const row = rows[0];
    const delivery = await sendAssessmentPdfEmail({
      id: row.id as string,
      createdAt: new Date(row.created_at as string).toISOString(),
      profile: row.profile,
      scores: row.scores,
      result: row.result,
    });

    res.json(delivery);
  } catch (err) {
    console.error('[POST /api/assessments/:id/resend-email] Error:', err);
    res.status(500).json({ error: 'Gagal mengirim ulang email PDF.' });
  }
});

assessmentsRouter.get('/assessments/:id/pdf', async (req: Request, res: Response) => {
  const id = getParamId(req);
  if (!id || !UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Format ID tidak valid.' });
    return;
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, profile, scores, result, created_at FROM sustainability_assessments WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      res.status(404).json({ error: 'Data penilaian tidak ditemukan.' });
      return;
    }

    const row = rows[0];
    const pdfBuffer = await generateAssessmentPdf({
      id: row.id as string,
      createdAt: new Date(row.created_at as string).toISOString(),
      profile: row.profile,
      scores: row.scores,
      result: row.result,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="Laporan-Keberlanjutan-${id.slice(0, 8)}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err) {
    console.error('[GET /api/assessments/:id/pdf] Error:', err);
    res.status(500).json({ error: 'Gagal membuat dokumen PDF.' });
  }
});

assessmentsRouter.delete('/assessments/:id', async (req: Request, res: Response) => {
  const id = getParamId(req);
  if (!id || !UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Format ID tidak valid.' });
    return;
  }

  try {
    const { rowCount } = await pool.query(
      'DELETE FROM sustainability_assessments WHERE id = $1',
      [id]
    );

    if (!rowCount) {
      res.status(404).json({ error: 'Data tidak ditemukan.' });
      return;
    }

    res.json({ deleted: true, id });
  } catch (err) {
    console.error('[DELETE /api/assessments/:id] Error:', err);
    res.status(500).json({ error: 'Gagal menghapus data dari database.' });
  }
});
