import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import motorcycleRoutes from './routes/motorcycleRoutes.js';
import maintenanceLogRoutes from './routes/maintenanceLogRoutes.js';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// --- Middleware ---
// CORS: restrict to the frontend origin in production via CLIENT_URL
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  })
);
app.use(express.json());

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/motorcycles', motorcycleRoutes);
app.use('/api/logs', maintenanceLogRoutes);

// Health check (useful for Render's health monitoring)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Server is healthy',
    uptime: process.uptime(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

// Render injects PORT automatically — never hardcode it
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🏍️  MotoLog API running on port ${PORT}`);
});
