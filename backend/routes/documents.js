import { Router } from 'express';
import * as controller from '../controllers/documentController.js';
import { requireAuth } from '../middleware/index.js';

const router = Router();
router.use(requireAuth);

router.get('/', controller.listAll);
router.get('/:type/:id', controller.listEntity);
router.put('/:type/:id', controller.replaceEntity);
router.post('/:type/:id/toggle', controller.toggle);
router.delete('/:type/:id/:key', controller.remove);

export default router;
