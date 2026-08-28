require('dotenv').config();
require('./config/env');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const internRoutes = require('./routes/internRoutes');
const opportunityRoutes = require('./routes/opportunityRoutes');
const institutionRoutes = require('./routes/institutionRoutes');
const placementRoutes = require('./routes/placementRoutes');
const skillRoutes = require('./routes/skillRoutes');
const matchingRoutes = require('./routes/matchingRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'THET Connect API' });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(503).json({ status: 'unavailable', service: 'THET Connect API' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/interns', internRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/institutions', institutionRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/matching', matchingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Unexpected server error.' });
});

const PORT = Number(process.env.PORT) || 5000;
const server = app.listen(PORT, () => console.log(`THET Connect API running on port ${PORT}`));

function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  server.close(() => pool.end().finally(() => process.exit(0)));
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));
