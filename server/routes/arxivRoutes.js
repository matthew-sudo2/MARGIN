import express from 'express';
import { importArxivPapers, searchArxiv } from '../controllers/arxivController.js';

const router = express.Router();

router.get('/search', searchArxiv);
router.post('/import', importArxivPapers);

export default router;
