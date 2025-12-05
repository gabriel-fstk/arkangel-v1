import { sqliteService } from './services/sqlite.service.js';
import { createClient } from '@supabase/supabase-js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

class SyncWorker {
  private syncInterval: NodeJS.Timeout | null = null;
  private isOnline: boolean = true;

  startAutoSync(intervalMs: number = 30000): void {
    this.syncInterval = setInterval(() => {
      this.syncAll().catch(err => logger.error('[sync] Auto-sync error:', err));
    }, intervalMs);
    logger.info(`[sync] Auto-sync started (interval: ${intervalMs}ms)`);
    this.syncAll(); // Run once on startup
  }

  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      logger.info('[sync] Auto-sync stopped');
    }
  }

  async syncAll(): Promise<void> {
    if (!this.isOnline) {
      logger.warn('[sync] Offline mode - skipping sync');
      return;
    }
    try {
      await this.syncQueue();
      logger.info('[sync] Sync completed successfully');
    } catch (error) {
      logger.error('[sync] Sync failed:', error);
      this.isOnline = false;
      setTimeout(() => { this.isOnline = true; }, 30000);
    }
  }
  

  async syncQueue(): Promise<void> {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Supabase URL or Service Role Key is not defined in environment variables.');
    }
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
    const items = await sqliteService.getPendingSyncItems(20);
    for (const item of items) {
      try {
        const { type, data, id } = item;
        const payload = typeof data === 'string' ? JSON.parse(data) : data;
        let error;
        switch (type) {
          case 'child_created':
            ({ error } = await supabase.from('children').insert(payload));
            break;
          case 'device_created':
            ({ error } = await supabase.from('devices').insert(payload));
            break;
          case 'rule_created':
            ({ error } = await supabase.from('rules').insert(payload));
            break;
          case 'activity_created':
            ({ error } = await supabase.from('activities').insert(payload));
            break;
          case 'settings_created':
            ({ error } = await supabase.from('settings').insert(payload));
            break;
          // Updates
          case 'child_updated':
            ({ error } = await supabase.from('children').update(payload).eq('id', payload.id));
            break;
          case 'device_updated':
            ({ error } = await supabase.from('devices').update(payload).eq('id', payload.id));
            break;
          case 'rule_updated':
            ({ error } = await supabase.from('rules').update(payload).eq('id', payload.id));
            break;
          case 'activity_updated':
            ({ error } = await supabase.from('activities').update(payload).eq('id', payload.id));
            break;
          case 'settings_updated':
            ({ error } = await supabase.from('settings').update(payload).eq('id', payload.id));
            break;
          // Deletes
          case 'child_deleted':
            ({ error } = await supabase.from('children').delete().eq('id', payload.id));
            break;
          case 'device_deleted':
            ({ error } = await supabase.from('devices').delete().eq('id', payload.id));
            break;
          case 'rule_deleted':
            ({ error } = await supabase.from('rules').delete().eq('id', payload.id));
            break;
          case 'activity_deleted':
            ({ error } = await supabase.from('activities').delete().eq('id', payload.id));
            break;
          case 'settings_deleted':
            ({ error } = await supabase.from('settings').delete().eq('id', payload.id));
            break;
          default:
            logger.warn(`[sync] Unknown sync type: ${type}`);
            error = undefined;
        }
        if (error) throw error;
        await sqliteService.markSyncItemCompleted(id);
        logger.info(`[sync] Synced item ${id} (${type}) successfully.`);
      } catch (err) {
        logger.error(`[sync] Failed to sync item ${item.id}:`, err);
        const errorMessage = (err instanceof Error) ? err.message : String(err);
        await sqliteService.markSyncItemFailed(item.id, errorMessage);
      }
    }
  }
}

const worker = new SyncWorker();
worker.startAutoSync(30000);

// Para parar: worker.stopAutoSync();


