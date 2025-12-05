import { Router } from 'express';
import { simulateProxyHandler } from '../controllers/proxy.controller.js';

const router = Router();

// Endpoint para simulação do proxy
router.post('/simulate-proxy', simulateProxyHandler);

export default router;
