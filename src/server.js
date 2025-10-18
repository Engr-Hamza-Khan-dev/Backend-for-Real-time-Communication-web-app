import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import app from './app.js';
import connectDB from './config/database.js';

const server = express()
const PORT = process.env.PORT || 5000;

// Middleware
server.use(cors());
server.use(express.json());

// Logger
server.use((req, res, next) => {
  if (process.env.ENABLE_LOGGER !== 'false') {
    const timestamp = new Date().toISOString();
    const { method, originalUrl: url } = req;
    const ip = req.ip || req.socket.remoteAddress;
    const payload =
      req.body && Object.keys(req.body).length > 0
        ? JSON.stringify(req.body, (key, value) =>
            key.toLowerCase().includes('password') ? '****' : value
          )
        : 'No payload';

    console.log(`[${timestamp}] ${method} ${url} - IP: ${ip} - Payload: ${payload}`);
  }
  next();
});

server.use('/api',app)

// Health check
server.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});


connectDB()
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
