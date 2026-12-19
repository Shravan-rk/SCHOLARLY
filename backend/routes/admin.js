import { Router } from 'express';
import * as controller from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/index.js';

const router = Router();
router.use(requireAdmin);

router.post('/scholarships', controller.createScholarship);
router.put('/scholarships/:id', controller.updateScholarship);
router.delete('/scholarships/:id', controller.deleteScholarship);

router.post('/schemes', controller.createScheme);
router.put('/schemes/:id', controller.updateScheme);
router.delete('/schemes/:id', controller.deleteScheme);

router.get('/criteria/:type/:id', controller.criteria);

router.get('/users', controller.users);
router.patch('/users/:id/role', controller.changeRole);
router.delete('/users/:id', controller.removeUser);

router.get('/stats', controller.stats);

export default router;
