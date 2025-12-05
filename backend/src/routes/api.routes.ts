import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { resourceController } from '../controllers/resource.controller.js';
import authRoutes from './auth.routes.js';

const router = Router();

router.use('/auth', authRoutes);

router.get('/children', authMiddleware, (req, res, next) =>
  resourceController.getChildren(req, res, next)
);
router.post('/children', authMiddleware, (req, res, next) =>
  resourceController.createChild(req, res, next)
);
router.put('/children/:id', authMiddleware, (req, res, next) =>
  resourceController.updateChild(req, res, next)
);
router.delete('/children/:id', authMiddleware, (req, res, next) =>
  resourceController.deleteChild(req, res, next)
);

router.get('/devices', authMiddleware, (req, res, next) =>
  resourceController.getDevices(req, res, next)
);
router.post('/devices', authMiddleware, (req, res, next) =>
  resourceController.createDevice(req, res, next)
);
router.delete('/devices/:id', authMiddleware, (req, res, next) =>
  resourceController.deleteDevice(req, res, next)
);

router.get('/rules', authMiddleware, (req, res, next) =>
  resourceController.getRules(req, res, next)
);
router.post('/rules', authMiddleware, (req, res, next) =>
  resourceController.createRule(req, res, next)
);
router.patch('/rules/:id/toggle', authMiddleware, (req, res, next) =>
  resourceController.toggleRule(req, res, next)
);
router.delete('/rules/:id', authMiddleware, (req, res, next) =>
  resourceController.deleteRule(req, res, next)
);

router.get('/activities', authMiddleware, (req, res, next) =>
  resourceController.getActivities(req, res, next)
);
router.post('/activities', authMiddleware, (req, res, next) =>
  resourceController.createActivity(req, res, next)
);

router.get('/settings', authMiddleware, (req, res, next) =>
  resourceController.getSettings(req, res, next)
);
router.put('/settings', authMiddleware, (req, res, next) =>
  resourceController.updateSettings(req, res, next)
);

export default router;
