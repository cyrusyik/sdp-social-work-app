require('dotenv').config();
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

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
initDb();

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/auth', authRoutes);
app.use('/clients', requireAuth, clientsRoutes);
app.use('/records', requireAuth, recordsRoutes);
app.use('/voice', requireAuth, voiceRoutes);
app.use('/chat', requireAuth, chatRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});