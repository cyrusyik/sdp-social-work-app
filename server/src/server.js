const {rateLimit} = require('express-rate-limit');

require('dotenv').config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set in .env and be at least 32 characters long');
}

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');
const authRoutes = require('./routes/auth')
const clientsRoutes = require('./routes/clients');
const recordsRoutes = require('./routes/records');
const voiceRoutes = require('./routes/voice');
const chatRoutes = require('./routes/chat');
const { requireAuth } = require('./middleware/auth');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  }),
);
app.use(express.json({ limit: '200kb' }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later' },
});

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests, please slow down' },
});

fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
initDb();

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/auth/login', loginLimiter)
app.use('/auth', authRoutes);
app.use('/clients', requireAuth, clientsRoutes);
app.use('/records', requireAuth, recordsRoutes);
app.use('/voice', requireAuth, aiLimiter, voiceRoutes);
app.post('/chat/sessions/:id/messages', requireAuth, aiLimiter);
app.use('/chat', requireAuth, chatRoutes);

app.use((err, _req, res, _next) => {
  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload too large' });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  if (err?.name === 'MulterError') {
    return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: err.message });
  }
  if (err?.status === 400){
    return res.status(400).json({ error: err.message || 'Bad request' });
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});