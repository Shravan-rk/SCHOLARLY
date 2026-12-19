import { Router } from 'express';
import * as controller from '../controllers/scholarshipController.js';

const router = Router();

router.get('/', controller.list);
router.get('/:id', controller.detail);

export default router;
