import { Router } from 'express';
import * as controller from '../controllers/activityController.js';
import { requireAuth } from '../middleware/index.js';

const router = Router();

router.get('/saved', requireAuth, controller.saved);
router.post('/saved/scholarship/:id', requireAuth, controller.toggleSavedScholarship);
router.post('/saved/scheme/:id', requireAuth, controller.toggleSavedScheme);

router.get('/reminders', requireAuth, controller.reminders);
router.post('/reminders', requireAuth, controller.createReminder);
router.patch('/reminders/:id', requireAuth, controller.updateReminder);
router.delete('/reminders/:id', requireAuth, controller.deleteReminder);

router.get('/tracker', requireAuth, controller.tracker);
router.post('/tracker', requireAuth, controller.createTrackerEntry);
router.put('/tracker/:id', requireAuth, controller.updateTrackerEntry);
router.delete('/tracker/:id', requireAuth, controller.deleteTrackerEntry);

router.get('/recently-viewed', requireAuth, controller.recentlyViewed);
router.get('/dashboard', requireAuth, controller.dashboard);

export default router;
