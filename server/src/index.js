import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import marketplaceRoutes from './routes/marketplace.js';
import orderRoutes from './routes/orders.js';
import serviceRoutes from './routes/services.js';
import promotionRoutes from './routes/promotions.js';
import settingsRoutes from './routes/settings.js';

const { MONGODB_URI, JWT_SECRET, PORT = 5000, CLIENT_ORIGIN } = process.env;

if (!MONGODB_URI || !JWT_SECRET) {
  console.error('Thiếu MONGODB_URI hoặc JWT_SECRET. Hãy copy server/.env.example thành server/.env');
  process.exit(1);
}

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../../client/dist');

app.set('trust proxy', 1);
app.use(
  helmet({
    // Frontend dùng ảnh/phông chữ/EmailJS từ nguồn ngoài, nên tắt CSP mặc định
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors({ origin: CLIENT_ORIGIN ? CLIENT_ORIGIN.split(',') : false }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found' }));

// Production: phục vụ bản build của React
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Lỗi máy chủ' });
});

await mongoose.connect(MONGODB_URI);
console.log('MongoDB connected');
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
