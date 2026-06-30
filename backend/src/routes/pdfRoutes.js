import express from 'express';
import { exportPdf, emailPdf } from '../controllers/pdfController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/pdf', protect, exportPdf);
router.post('/email', protect, emailPdf);

export default router;
