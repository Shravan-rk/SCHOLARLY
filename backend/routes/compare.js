import { Router } from 'express';
import { compare, compareQuery } from '../controllers/compareController.js';

const router = Router();

router.get('/', compareQuery);
router.post('/', compare);

export default router;
