import process from 'node:process';
import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Autenticación requerida.' });
  }
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      return res.status(500).json({ message: 'El servicio de autenticación no está configurado.' });
    }
    const payload = jwt.verify(token, secret);
    if (!payload.sub || !payload.username) {
      return res.status(401).json({ message: 'Token inválido.' });
    }
    req.user = { id: payload.sub, username: payload.username };
    return next();
  } catch {
    return res.status(401).json({ message: 'Token inválido o expirado.' });
  }
};
