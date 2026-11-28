import { z } from 'zod';
import { pool } from '../config/database.js';

const channelNameSchema = z.object({ name: z.string().trim().min(3).max(20) });
const mapChannel = (row) => ({ id: row.id, name: row.name, removable: !row.is_default });

export const getChannels = async (_req, res) => {
  try {
    const result = await pool.query(`SELECT id, name, is_default FROM channels ORDER BY is_default DESC, LOWER(name) ASC`);
    return res.json(result.rows.map(mapChannel));
  } catch (error) {
    console.error('Error al consultar canales:', error);
    return res.status(500).json({ message: 'No se pudieron cargar los canales.' });
  }
};

export const createChannel = async (req, res) => {
  const validation = channelNameSchema.safeParse(req.body);
  if (!validation.success) return res.status(400).json({ message: 'El nombre debe tener entre 3 y 20 caracteres.' });
  try {
    const result = await pool.query(`INSERT INTO channels (name, is_default, created_by) VALUES ($1, FALSE, $2) RETURNING id, name, is_default`, [validation.data.name, req.user.id]);
    const channel = mapChannel(result.rows[0]);
    req.app.get('io').emit('newChannel', channel);
    return res.status(201).json(channel);
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Ya existe un canal con ese nombre.' });
    console.error('Error al crear canal:', error);
    return res.status(500).json({ message: 'No se pudo crear el canal.' });
  }
};

export const renameChannel = async (req, res) => {
  const validation = channelNameSchema.safeParse(req.body);
  if (!validation.success) return res.status(400).json({ message: 'El nombre debe tener entre 3 y 20 caracteres.' });
  try {
    const result = await pool.query(`UPDATE channels SET name = $1 WHERE id = $2 AND is_default = FALSE RETURNING id, name, is_default`, [validation.data.name, req.params.id]);
    if (!result.rowCount) {
      const exists = await pool.query('SELECT id FROM channels WHERE id = $1', [req.params.id]);
      if (!exists.rowCount) return res.status(404).json({ message: 'Canal no encontrado.' });
      return res.status(403).json({ message: 'El canal general no se puede renombrar.' });
    }
    const channel = mapChannel(result.rows[0]);
    req.app.get('io').emit('renameChannel', channel);
    return res.json(channel);
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Ya existe un canal con ese nombre.' });
    console.error('Error al renombrar canal:', error);
    return res.status(500).json({ message: 'No se pudo renombrar el canal.' });
  }
};

export const deleteChannel = async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM channels WHERE id = $1 AND is_default = FALSE RETURNING id`, [req.params.id]);
    if (!result.rowCount) {
      const exists = await pool.query('SELECT id FROM channels WHERE id = $1', [req.params.id]);
      if (!exists.rowCount) return res.status(404).json({ message: 'Canal no encontrado.' });
      return res.status(403).json({ message: 'El canal general no se puede eliminar.' });
    }
    req.app.get('io').emit('removeChannel', { id: result.rows[0].id });
    return res.status(204).end();
  } catch (error) {
    console.error('Error al eliminar canal:', error);
    return res.status(500).json({ message: 'No se pudo eliminar el canal.' });
  }
};
