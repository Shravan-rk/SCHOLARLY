import { Router } from 'express';
import * as controller from '../controllers/profileController.js';
import { requireAuth } from '../middleware/index.js';

const router = Router();

router.get('/', requireAuth, controller.getProfile);
router.put('/', requireAuth, controller.saveProfile);

export default router;
