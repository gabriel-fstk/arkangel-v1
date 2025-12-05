import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { resourceService } from '../services/resource.service.js';

export class ResourceController {
  async getChildren(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.getChildren(req.user!.userId, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async createChild(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, birth_date } = req.body;
      if (!name || !birth_date) {
        return res.status(400).json({ success: false, error: 'Campos obrigatórios: name, birth_date' });
      }
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.createChild(req.user!.userId, req.body, userJwt);
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async updateChild(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.updateChild(
        req.user!.userId,
        req.params.id,
        req.body,
        userJwt
      );
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async deleteChild(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.deleteChild(req.user!.userId, req.params.id, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getDevices(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.getDevices(req.user!.userId, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async createDevice(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { child_id, name, type } = req.body;
      if (!child_id || !name || !type) {
        return res.status(400).json({ success: false, error: 'Campos obrigatórios: child_id, name, type' });
      }
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.createDevice(req.user!.userId, req.body, userJwt);
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async deleteDevice(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.deleteDevice(req.user!.userId, req.params.id, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getRules(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.getRules(req.user!.userId, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async createRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, action, pattern } = req.body;
      if (!name || !action || !pattern) {
        return res.status(400).json({ success: false, error: 'Campos obrigatórios: name, action, pattern' });
      }
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.createRule(req.user!.userId, req.body, userJwt);
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async toggleRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.toggleRule(req.user!.userId, req.params.id, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async deleteRule(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.deleteRule(req.user!.userId, req.params.id, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getActivities(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.getActivities(req.user!.userId, req.query, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async createActivity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { child_id, domain, action } = req.body;
      if (!child_id || !domain || !action) {
        return res.status(400).json({ success: false, error: 'Campos obrigatórios: child_id, domain, action' });
      }
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.createActivity(req.body, userJwt);
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getSettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.getSettings(req.user!.userId, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async updateSettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { email_notifications } = req.body;
      if (typeof email_notifications !== 'boolean') {
        return res.status(400).json({ success: false, error: 'Campo obrigatório: email_notifications (boolean)' });
      }
      const userJwt = req.headers.authorization?.replace('Bearer ', '');
      const data = await resourceService.updateSettings(req.user!.userId, req.body, userJwt);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export const resourceController = new ResourceController();
