import process from 'node:process';
import jwt from 'jsonwebtoken';

export const configureSocket = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const secret = process.env.JWT_SECRET;
      if (!token || !secret) return next(new Error('No autorizado.'));
      const payload = jwt.verify(token, secret);
      if (!payload.sub || !payload.username) return next(new Error('Token inválido.'));
      socket.user = { id: payload.sub, username: payload.username };
      return next();
    } catch {
      return next(new Error('Token inválido o expirado.'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket autenticado: ${socket.user.username} (${socket.id})`);
    socket.on('disconnect', (reason) => console.log(`Socket desconectado: ${socket.id} (${reason})`));
  });
};
