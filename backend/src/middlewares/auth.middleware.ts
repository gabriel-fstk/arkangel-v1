import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/supabase.js';
import { logger } from '../config/logger.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided',
      });
    }
    const token = authHeader.substring(7);
    // Validate JWT with Supabase
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      logger.error('Supabase Auth error:', error);
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
      });
    }
    req.user = {
      userId: data.user.id,
      email: data.user.email || '',
    };
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
    });
  }
};
