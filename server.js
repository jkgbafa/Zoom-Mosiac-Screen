import express from 'express';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const SDK_KEY = process.env.ZOOM_SDK_KEY;
const SDK_SECRET = process.env.ZOOM_SDK_SECRET;

// Required headers for SharedArrayBuffer (Meeting SDK performance)
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  next();
});

// In production, serve the Vite build output
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, 'dist')));
}

// ── API: Generate Meeting SDK Signature ──
app.post('/api/signature', (req, res) => {
  const { meetingNumber, role = 0 } = req.body;

  if (!SDK_KEY || !SDK_SECRET) {
    return res.status(500).json({
      error: 'Zoom SDK credentials not configured. Add ZOOM_SDK_KEY and ZOOM_SDK_SECRET to .env',
    });
  }

  if (!meetingNumber) {
    return res.status(400).json({ error: 'meetingNumber is required' });
  }

  const iat = Math.round(Date.now() / 1000) - 30;
  const exp = iat + 60 * 60 * 2; // 2 hours

  const signature = jwt.sign(
    {
      sdkKey: SDK_KEY,
      mn: parseInt(meetingNumber),
      role: parseInt(role),
      iat,
      exp,
      tokenExp: exp,
    },
    SDK_SECRET,
    { algorithm: 'HS256' }
  );

  res.json({ signature, sdkKey: SDK_KEY });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    sdkConfigured: !!(SDK_KEY && SDK_SECRET),
  });
});

// In production, serve index.html for all non-API routes (SPA)
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log('');
  console.log('  Zoom Mosaic — API Server');
  console.log(`  Local:  http://localhost:${PORT}`);
  console.log(`  SDK:    ${SDK_KEY ? 'Configured' : 'NOT configured — add credentials to .env'}`);
  console.log('');
});
