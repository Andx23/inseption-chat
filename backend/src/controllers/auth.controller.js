import { Buffer } from 'node:buffer';
import process from 'node:process';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from '../config/database.js';

const credentialsSchema = z.object({
  username: z.string().trim().min(3).max(20),
  password: z.string().min(6),
});

const createToken = (user) => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET no está configurado correctamente.');
  }

  return jwt.sign(
    { username: user.username },
    secret,
    {
      subject: user.id,
      expiresIn: '7d',
    },
  );
};

export const signup = async (req, res) => {
  const validation = credentialsSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: 'El usuario debe tener entre 3 y 20 caracteres y la contraseña al menos 6.',
    });
  }

  const { username, password } = validation.data;

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({
      message: 'La contraseña no puede superar los 72 bytes.',
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (username, password_hash)
       VALUES ($1, $2)
       RETURNING id, username`,
      [username, passwordHash],
    );

    const user = result.rows[0];

    return res.status(201).json({
      token: createToken(user),
      username: user.username,
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Ese nombre de usuario ya está registrado.',
      });
    }

    console.error('Error en el registro:', error);

    return res.status(500).json({
      message: 'No se pudo completar el registro.',
    });
  }
};

export const login = async (req, res) => {
  const validation = credentialsSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: 'Nombre de usuario o contraseña inválidos.',
    });
  }

  const { username, password } = validation.data;

  try {
    const result = await pool.query(
      `SELECT id, username, password_hash
       FROM users
       WHERE LOWER(username) = LOWER($1)
       LIMIT 1`,
      [username],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos.',
      });
    }

    const user = result.rows[0];
    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos.',
      });
    }

    return res.status(200).json({
      token: createToken(user),
      username: user.username,
    });
  } catch (error) {
    console.error('Error en el inicio de sesión:', error);

    return res.status(500).json({
      message: 'No se pudo iniciar sesión.',
    });
  }
};
