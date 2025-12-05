import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { sqliteService } from './sqlite.service.js';
import { AppError } from '../middlewares/error.middleware.js';
import { logger } from '../config/logger.js';
import { Child, Device, Rule, Activity, Settings } from '../types/index.js';

export class ResourceService {
  async getChildren(userId: string, userJwt?: string) {
    // logger.info('[getChildren] userId:', userId, '| JWT (first 12):', userJwt ? userJwt.slice(0, 12) : 'none');
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: {
        headers: {
          Authorization: `Bearer ${userJwt}`,
        },
      },
    });
    const { data, error } = await supabaseUser
      .from('children')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      logger.error('Failed to fetch children:', error);
      throw new AppError(500, 'Failed to fetch children');
    }

    return Array.isArray(data) ? data : [];

    // // Filter out null/undefined children (in case of stale cache)
    // const filtered = Array.isArray(data) ? data.filter(Boolean) : [];
    // logger.info(`[getChildren] returning ${filtered.length} children for userId: ${userId}`);
    // return filtered;
  }

  async createChild(
    userId: string,
    childData: Omit<Child, 'id' | 'user_id' | 'created_at' | 'updated_at'>,
    userJwt?: string
  ) {
    try {
      const childId = crypto.randomUUID();

      // Garante que screen_time_today seja sempre um número
      const screenTime = typeof childData.screen_time_today === 'number' && !isNaN(childData.screen_time_today)
        ? childData.screen_time_today
        : 0;

      const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: `Bearer ${userJwt}` } },
      });
      const { data, error } = await supabaseUser
        .from('children')
        .insert({
          id: childId,
          user_id: userId,
          ...childData,
          screen_time_today: screenTime,
        })
        .select()
        .single();

      if (error) {
        logger.error('Supabase insert error (full):', error);
        throw new AppError(500, 'Failed to create child');
      }

      await sqliteService.run(
        `INSERT INTO children (id, user_id, name, birth_date, initials, screen_time_today, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [childId, userId, childData.name, childData.birth_date, childData.initials, childData.screen_time_today, childData.status]
      );

      await sqliteService.addToSyncQueue('child_created', data);

      return data;
    } catch (error) {
      logger.error('Error creating child (full error):', error);
      throw new AppError(500, 'Failed to create child');
    }
  }

  async updateChild(userId: string, childId: string, updates: Partial<Child>, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data, error } = await supabaseUser
      .from('children')
      .update(updates)
      .eq('id', childId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      logger.error('Failed to update child:', error);
      throw new AppError(500, 'Failed to update child');
    }

    const fields = Object.keys(updates);
    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (updates as any)[f]);

    await sqliteService.run(
      `UPDATE children SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`,
      [...values, childId, userId]
    );

    return data;
  }

  async deleteChild(userId: string, childId: string, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { error } = await supabaseUser
      .from('children')
      .delete()
      .eq('id', childId)
      .eq('user_id', userId);

    if (error) {
      logger.error('Failed to delete child:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
      throw new AppError(500, `Failed to delete child: ${error.message || ''}`);
    }

    await sqliteService.run('DELETE FROM children WHERE id = ? AND user_id = ?', [childId, userId]);

    return { success: true };
  }

  async getDevices(userId: string, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data, error } = await supabaseUser
      .from('devices')
      .select(`
        *,
        children!inner(user_id)
      `)
      .eq('children.user_id', userId);

    if (error) {
      logger.error('Failed to fetch devices:', error);
      throw new AppError(500, 'Failed to fetch devices');
    }

    return data;
  }

  async createDevice(userId: string, deviceData: Omit<Device, 'id' | 'created_at' | 'updated_at'>, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data: child } = await supabaseUser
      .from('children')
      .select('id')
      .eq('id', deviceData.child_id)
      .eq('user_id', userId)
      .maybeSingle();

    if (!child) {
      throw new AppError(403, 'Cannot create device for this child');
    }

    const deviceId = crypto.randomUUID();

    const { data, error } = await supabaseUser
      .from('devices')
      .insert({
        id: deviceId,
        ...deviceData,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create device:', error);
      throw new AppError(500, 'Failed to create device');
    }

    await sqliteService.run(
      `INSERT INTO devices (id, child_id, name, type, status, battery, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [deviceId, deviceData.child_id, deviceData.name, deviceData.type, deviceData.status, deviceData.battery, deviceData.ip_address]
    );

    return data;
  }

  async deleteDevice(userId: string, deviceId: string, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data: device } = await supabaseUser
      .from('devices')
      .select(`
        id,
        children!inner(user_id)
      `)
      .eq('id', deviceId)
      .eq('children.user_id', userId)
      .maybeSingle();

    if (!device) {
      throw new AppError(403, 'Cannot delete this device');
    }

    const { error } = await supabaseUser.from('devices').delete().eq('id', deviceId);

    if (error) {
      logger.error('Failed to delete device:', error);
      throw new AppError(500, 'Failed to delete device');
    }

    await sqliteService.run('DELETE FROM devices WHERE id = ?', [deviceId]);

    return { success: true };
  }

  async getRules(userId: string, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data: rules, error: rulesError } = await supabaseUser
      .from('rules')
      .select('*')
      .eq('user_id', userId);

    if (rulesError) {
      logger.error('Failed to fetch rules:', rulesError);
      throw new AppError(500, 'Failed to fetch rules');
    }

    const rulesWithChildren = await Promise.all(
      rules.map(async (rule) => {
        const { data: ruleChildren } = await supabaseUser
          .from('rule_children')
          .select('child_id')
          .eq('rule_id', rule.id);

        return {
          ...rule,
          appliedTo: ruleChildren?.map((rc) => rc.child_id) || [],
        };
      })
    );

    return rulesWithChildren;
  }

    

  async createRule(userId: string, ruleData: any, userJwt?: string) {
    const ruleId = crypto.randomUUID();
    const { appliedTo, ...ruleFields } = ruleData;
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data, error } = await supabaseUser
      .from('rules')
      .insert({
        id: ruleId,
        user_id: userId,
        ...ruleFields,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create rule:', error);
      throw new AppError(500, 'Failed to create rule');
    }

    if (appliedTo && appliedTo.length > 0) {
      const ruleChildrenData = appliedTo.map((childId: string) => ({
        rule_id: ruleId,
        child_id: childId,
      }));

      await supabaseUser.from('rule_children').insert(ruleChildrenData);
    }

    await sqliteService.run(
      `INSERT INTO rules (id, user_id, name, description, category, enabled, pattern, action, schedule_start_time, schedule_end_time, schedule_days) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ruleId, userId, ruleFields.name, ruleFields.description || '', ruleFields.category, ruleFields.enabled ? 1 : 0, ruleFields.pattern || null, ruleFields.action, ruleFields.schedule_start_time || null, ruleFields.schedule_end_time || null, ruleFields.schedule_days ? JSON.stringify(ruleFields.schedule_days) : null]
    );

    return { ...data, appliedTo };
  }

  async toggleRule(userId: string, ruleId: string, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data: rule } = await supabaseUser
      .from('rules')
      .select('enabled')
      .eq('id', ruleId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!rule) {
      throw new AppError(404, 'Rule not found');
    }

    const { data, error } = await supabaseUser
      .from('rules')
      .update({ enabled: !rule.enabled })
      .eq('id', ruleId)
      .select()
      .single();

    if (error) {
      logger.error('Failed to toggle rule:', error);
      throw new AppError(500, 'Failed to toggle rule');
    }

    await sqliteService.run('UPDATE rules SET enabled = ? WHERE id = ?', [!rule.enabled ? 1 : 0, ruleId]);

    return data;
  }

  async deleteRule(userId: string, ruleId: string, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { error } = await supabaseUser
      .from('rules')
      .delete()
      .eq('id', ruleId)
      .eq('user_id', userId);

    if (error) {
      logger.error('Failed to delete rule:', error);
      throw new AppError(500, 'Failed to delete rule');
    }

    await sqliteService.run('DELETE FROM rules WHERE id = ? AND user_id = ?', [ruleId, userId]);

    return { success: true };
  }

  async getActivities(userId: string, filters?: any, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    let query = supabaseUser
      .from('activities')
      .select(`
        *,
        children!inner(user_id, name),
        devices(name, type)
      `)
      .eq('children.user_id', userId)
      .order('timestamp', { ascending: false })
      .limit(100);

    if (filters?.childId) {
      query = query.eq('child_id', filters.childId);
    }

    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    const { data, error } = await query;

    if (error) {
      logger.error('Failed to fetch activities:', error);
      throw new AppError(500, 'Failed to fetch activities');
    }

    return data;
  }

    

  async createActivity(activityData: Omit<Activity, 'id' | 'timestamp' | 'created_at'>, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const activityId = crypto.randomUUID();
    const { data, error } = await supabaseUser
      .from('activities')
      .insert({
        id: activityId,
        ...activityData,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create activity:', error);
      throw new AppError(500, 'Failed to create activity');
    }

    await sqliteService.run(
      `INSERT INTO activities (id, child_id, device_id, domain, category, action, type) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [activityId, activityData.child_id, activityData.device_id, activityData.domain, activityData.category, activityData.action, activityData.type]
    );

    return data;
  }

  async getSettings(userId: string, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data, error } = await supabaseUser
      .from('settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      logger.error('Failed to fetch settings:', error);
      throw new AppError(500, 'Failed to fetch settings');
    }

    return data;
  }

  async updateSettings(userId: string, updates: Partial<Settings>, userJwt?: string) {
    const supabaseUser = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data, error } = await supabaseUser
      .from('settings')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      logger.error('Failed to update settings:', error);
      throw new AppError(500, 'Failed to update settings');
    }

    return data;
  }
}

export const resourceService = new ResourceService();
