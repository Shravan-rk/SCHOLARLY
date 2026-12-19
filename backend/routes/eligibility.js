import { Router } from 'express';
import * as controller from '../controllers/eligibilityController.js';

const router = Router();

router.post('/check', controller.check);
router.get('/latest', controller.latest);

export default router;
