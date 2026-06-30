import express from 'express';
import {
  shareTrip,
  getCollaborators,
  removeCollaborator,
  getPendingInvitations,
  acceptInvite,
  declineInvite,
  getChatMessages
} from '../controllers/collabController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/share', protect, shareTrip);
router.get('/share/:tripId', protect, getCollaborators);
router.delete('/share/:id', protect, removeCollaborator);

router.get('/invitations', protect, getPendingInvitations);
router.post('/accept', protect, acceptInvite);
router.post('/decline', protect, declineInvite);
router.get('/chat/:tripId', protect, getChatMessages);

export default router;
