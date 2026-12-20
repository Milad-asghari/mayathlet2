import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const coachHandler = require('./api/coach.js');
const serveHandler = require('./api/serve.js');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '100kb' }));

// Static ML models with the same headers configured in vercel.json
app.use(
  '/models',
  express.static(path.join(__dirname, 'models'), {
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Access-Control-Allow-Origin', '*');
    },
  })
);

// API endpoints (matches Vercel routes)
app.all('/api/coach', (req, res) => coachHandler(req, res));
app.all('/api/serve', (req, res) => serveHandler(req, res));

// App route & root redirect (matches vercel.json)
app.get('/app', (req, res) => serveHandler(req, res));
app.get('/index.html', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/', (_req, res) => res.redirect(302, '/app'));

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mayathlet server listening on http://0.0.0.0:${PORT}`);
});
