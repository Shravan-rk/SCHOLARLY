import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { attachUser } from './middleware/index.js';
import { seed } from './services/seedService.js';

import authRouter from './routes/auth.js';
import profileRouter from './routes/profile.js';
import scholarshipsRouter from './routes/scholarships.js';
import schemesRouter from './routes/schemes.js';
import eligibilityRouter from './routes/eligibility.js';
import activityRouter from './routes/activity.js';
import adminRouter from './routes/admin.js';
import statsRouter from './routes/stats.js';
import compareRouter from './routes/compare.js';
import documentsRouter from './routes/documents.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 5000;

const seedResult = seed();
if (seedResult.seeded) {
  console.log(`[db] Seeded ${seedResult.scholarships} scholarships and ${seedResult.schemes} schemes.`);
}

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(attachUser);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'scholarly-api' }));

app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/scholarships', scholarshipsRouter);
app.use('/api/schemes', schemesRouter);
app.use('/api/eligibility', eligibilityRouter);
app.use('/api/stats', statsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/compare', compareRouter);
app.use('/api/documents', documentsRouter);
app.use('/api', activityRouter);

app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));

const clientDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[server error]', err);
  if (res.headersSent) return;
  res.status(err.status || 500).json({ message: err.message || 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`[scholarly] API listening on http://localhost:${PORT}`);
});
