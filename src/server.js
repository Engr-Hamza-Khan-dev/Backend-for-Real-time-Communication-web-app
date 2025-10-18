import express from 'express'
import app from './app.js'

const PORT = process.env.PORT || 5000;

// Create Express app
const server = express();


// Logger middleware
server.use((req, res, next) => {
  if (process.env.ENABLE_LOGGER !== 'false') {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.originalUrl;
    const ip = req.ip || req.socket.remoteAddress;
    const payload =
      req.body && Object.keys(req.body).length > 0 ? JSON.stringify(req.body) : 'No payload';

    console.log(`[${timestamp}] ${method} ${url} - IP: ${ip} - Payload: ${payload}`);
  }
  next();
});

// Health check route
server.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Use app.js as a router
server.use('/api', app);

// Error handling middleware
server.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
  });
});



server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});