import { Router } from 'express';
import { createChannel, deleteChannel, getChannels, renameChannel } from '../controllers/channel.controller.js';
const router = Router();
router.get('/', getChannels);
router.post('/', createChannel);
router.patch('/:id', renameChannel);
router.delete('/:id', deleteChannel);
export default router;
