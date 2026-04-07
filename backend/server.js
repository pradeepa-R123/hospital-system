import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

import authRoutes         from './routes/auth.js';
import patientRoutes      from './routes/patients.js';
import bloodRequestRoutes from './routes/bloodRequests.js';
import Patient            from './models/Patient.js';

// ── Express + WebSocket setup ──────────────────────────────────
const app    = express();
const server = createServer(app);
const wss    = new WebSocketServer({ server });

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── MongoDB ────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
})
  .then(async () => {
    console.log('✅ MongoDB Atlas connected');

    // Auto-seed 25 patients on first run
    const count = await Patient.countDocuments();
    if (count === 0) {
      const { default: seed } = await import('./config/seed.js');
      await seed(); // ✅ actually call the seed function
    } else {
      console.log(`ℹ️  ${count} patients already in database`);
    }
  })
  .catch(err => console.error('❌ MongoDB connection error:', err.message));

// ── MongoDB connection event listeners ─────────────────────────
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});
mongoose.connection.on('reconnected', () => {
  console.log('🔄 MongoDB reconnected');
});
mongoose.connection.on('error', err => {
  console.error('❌ MongoDB error:', err.message);
});

// ── API Routes ─────────────────────────────────────────────────
app.get('/api/health', (_, res) =>
  res.json({ status: 'ok', app: 'Hospital Backend', port: process.env.PORT || 4001 })
);

app.use('/api/auth',           authRoutes);
app.use('/api/patients',       patientRoutes);
app.use('/api/blood-requests', bloodRequestRoutes);

// ── 404 handler ────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.path}` }));

// ── Global error handler ───────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// ── WebSocket ──────────────────────────────────────────────────
export function broadcast(data) {
  const payload = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(payload);
  });
}

wss.on('connection', ws => {
  ws.send(JSON.stringify({ type: 'CONNECTED', app: 'Hospital', ts: new Date().toISOString() }));
  ws.on('error', err => console.warn('WS error:', err.message));
});

// ── Start ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 4001;
server.listen(PORT, () => {
  console.log(`🚀 Hospital Backend  → http://localhost:${PORT}`);
  console.log(`🔌 WebSocket         → ws://localhost:${PORT}`);
  console.log(`🩺 Blood Bank API    → ${process.env.BLOODBANK_API}`);
});