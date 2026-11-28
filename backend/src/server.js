import process from 'node:process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import './config/env.js';
import express from 'express';
import http from 'node:http';
import cors from 'cors';
import helmet from 'helmet';
import { Server } from 'socket.io';
import { pool } from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import channelRoutes from './routes/channel.routes.js';
import messageRoutes from './routes/message.routes.js';
import { authenticate } from './middlewares/auth.middleware.js';
import { configureSocket } from './sockets/socket.js';

const app = express();
const httpServer = http.createServer(app);
const allowedOrigin = process.env.NODE_ENV === 'production'
  ? (process.env.FRONTEND_URL || false)
  : true;
const io = new Server(httpServer, { cors: { origin: allowedOrigin, credentials: true } });
app.set('io', io);
app.use(helmet({ contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false }));
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: '10kb' }));

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({ status: 'ok', database: 'connected', service: 'inseption-chat-backend' });
  } catch (error) {
    console.error('Health check failed:', error);
    return res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/v1', authRoutes);
app.use('/api/v1/channels', authenticate, channelRoutes);
app.use('/api/v1/messages', authenticate, messageRoutes);

if (process.env.NODE_ENV === 'production') {
  const currentDirectory = dirname(fileURLToPath(import.meta.url));
  const distPath = resolve(currentDirectory, '../../dist');
  app.use(express.static(distPath));
  app.get(/.*/, (_req, res) => res.sendFile(resolve(distPath, 'index.html')));
}

app.use((_req, res) => res.status(404).json({ message: 'Ruta no encontrada.' }));
configureSocket(io);

const PORT = Number(process.env.PORT) || 5001;
const server = httpServer.listen(PORT, '0.0.0.0', () => console.log(`Inseption Chat Backend ejecutándose en el puerto ${PORT}`));

let shuttingDown = false;
const shutdown = async () => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('Cerrando servidor...');
  io.close(async () => {
    await pool.end();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
server.on('error', (error) => {
  console.error('Error del servidor HTTP:', error);
  process.exitCode = 1;
});
