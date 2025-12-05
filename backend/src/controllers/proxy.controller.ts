import { Request, Response } from 'express';
import { URL } from 'url';
import { filterService } from '../services/filter.service.js';
import { logger } from '../config/logger.js';

// Simula o comportamento do proxy HTTP, sem redirecionar tráfego real
export const simulateProxyHandler = async (req: Request, res: Response) => {
  try {
    const { url, method, headers, body } = req.body;
    if (!url || !method) {
      return res.status(400).json({ success: false, error: 'url e method são obrigatórios' });
    }
    const parsedUrl = new URL(url);
    const domain = parsedUrl.hostname;

    logger.info(`[SIMULATE] HTTP Request: ${method} ${domain}${parsedUrl.pathname}`);

    const filterResult = await filterService.checkDomain(domain);

    // Simula o log de atividade (não persiste)
    // Simula a resposta conforme a lógica do proxy real
    if (filterResult.action === 'BLOCK') {
      logger.warn(`[SIMULATE] Blocked: ${domain} - ${filterResult.reason}`);
      return res.status(403).json({
        success: true,
        action: 'BLOCK',
        domain,
        reason: filterResult.reason,
        html: `<!DOCTYPE html><html><head><title>Access Blocked - Arkangel</title></head><body><h1>Access Blocked</h1><p><strong>${domain}</strong></p><p>${filterResult.reason}</p></body></html>`
      });
    }

    if (filterResult.action === 'WARN') {
      logger.info(`[SIMULATE] Warning: ${domain} - ${filterResult.reason}`);
      // Simula resposta de warning
      return res.status(200).json({
        success: true,
        action: 'WARN',
        domain,
        reason: filterResult.reason,
        message: 'Atenção: domínio classificado como potencialmente inadequado.'
      });
    }

    // ALLOW
    logger.info(`[SIMULATE] Allowed: ${domain}`);
    return res.status(200).json({
      success: true,
      action: 'ALLOW',
      domain,
      message: 'Requisição permitida pelo proxy.'
    });
  } catch (error) {
    logger.error('[SIMULATE] Proxy simulation error:', error);
    return res.status(500).json({ success: false, error: 'Erro interno na simulação do proxy.' });
  }
};
