import bcrypt from 'bcryptjs';
import { supabase, supabaseAdmin } from '../config/supabase.js';
import { sqliteService } from './sqlite.service.js';
import { User } from '../types/index.js';
import { AppError } from '../middlewares/error.middleware.js';
import { logger } from '../config/logger.js';

export class AuthService {
  async signup(email: string, password: string, name: string) {
    try {
      // Use Supabase Auth signUp
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      });
      if (error) {
        logger.error('Supabase Auth signup error:', error);
        throw new AppError(400, error.message || 'Failed to sign up');
      }
      // data.session will contain access_token if email confirmation is disabled
      const user = data.user;
      const session = data.session;
      if (!user) {
        throw new AppError(400, 'User not returned from Supabase');
      }
      // Insere o usuário na tabela users para garantir integridade da foreign key
      const { error: userInsertError } = await supabaseAdmin.from('users').insert({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || '',
        password_hash: '-', // dummy, pois senha é gerenciada pelo Supabase Auth
      });
      if (userInsertError) {
        logger.error('Failed to insert user:', userInsertError);
      } else {
        await this.createDefaultSettings(user.id);
      }
      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.user_metadata?.name || '',
        },
        accessToken: session?.access_token || null,
        refreshToken: session?.refresh_token || null,
      };
    } catch (err) {
      console.error('AuthService.signup error:', err);
      throw err;
    }
  }

  async login(email: string, password: string) {
    try {
      // Use Supabase Auth signInWithPassword
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        logger.error('Supabase Auth login error:', error);
        throw new AppError(401, error.message || 'Invalid credentials');
      }
      const user = data.user;
      const session = data.session;
      if (!user || !session) {
        throw new AppError(401, 'Invalid credentials');
      }
      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.user_metadata?.name || '',
        },
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
      };
    } catch (err) {
      console.error('AuthService.login error:', err);
      throw err;
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      // Use Supabase Auth refreshSession
      const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
      if (error) {
        logger.error('Supabase Auth refreshToken error:', error);
        throw new AppError(401, error.message || 'Invalid refresh token');
      }
      const session = data.session;
      if (!session) {
        throw new AppError(401, 'Invalid refresh token');
      }
      return {
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
      };
    } catch (err) {
      console.error('AuthService.refreshToken error:', err);
      throw err;
    }
  }

  private async createDefaultSettings(userId: string) {
    const { error } = await supabaseAdmin.from('settings').insert({
      user_id: userId,
      email_notifications: true,
      content_block_alerts: true,
      time_limit_warnings: true,
      daily_summary: false,
      two_factor_enabled: false,
      device_authorization: true,
      activity_logging: true,
      analytics: true,
      proxy_address: 'localhost:8888',
      api_endpoint: 'http://localhost:4000',
    });
    if (error) {
      logger.error('Failed to create default settings:', error);
    }
  }
}

export const authService = new AuthService();
