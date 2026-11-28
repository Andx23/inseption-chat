import { z } from 'zod';
import { pool } from '../config/database.js';

const messageSchema = z.object({ body: z.string().trim().min(1).max(2000), channelId: z.string().uuid() });
const mapMessage = (row) => ({ id: row.id, body: row.body, channelId: row.channel_id, username: row.username, removable: false, createdAt: row.created_at });

export const getMessages = async (_req, res) => {
  try {
    const result = await pool.query(`SELECT m.id, m.body, m.channel_id, u.username, m.created_at FROM messages m INNER JOIN users u ON u.id = m.user_id ORDER BY m.created_at ASC, m.id ASC`);
    return res.json(result.rows.map(mapMessage));
  } catch (error) {
    console.error('Error al consultar mensajes:', error);
    return res.status(500).json({ message: 'No se pudieron cargar los mensajes.' });
  }
};

export const createMessage = async (req, res) => {
  const validation = messageSchema.safeParse(req.body);
  if (!validation.success) return res.status(400).json({ message: 'El mensaje debe tener entre 1 y 2000 caracteres y un canal válido.' });
  try {
    const channel = await pool.query('SELECT id FROM channels WHERE id = $1', [validation.data.channelId]);
    if (!channel.rowCount) return res.status(404).json({ message: 'El canal no existe.' });
    const result = await pool.query(`INSERT INTO messages (body, user_id, channel_id) VALUES ($1, $2, $3) RETURNING id, body, channel_id, created_at`, [validation.data.body, req.user.id, validation.data.channelId]);
    const message = mapMessage({ ...result.rows[0], username: req.user.username });
    req.app.get('io').emit('newMessage', message);
    return res.status(201).json(message);
  } catch (error) {
    console.error('Error al crear mensaje:', error);
    return res.status(500).json({ message: 'No se pudo enviar el mensaje.' });
  }
};
