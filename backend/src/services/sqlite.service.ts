import sqlite3 from 'sqlite3';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import fs from 'fs';
import path from 'path';

export class SQLiteService {
  private db: sqlite3.Database;
  private ready: Promise<void>;

  constructor(dbPath: string = env.SQLITE_DB_PATH) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        logger.error('Failed to open SQLite database:', err);
        throw err;
      }
    });

    this.ready = this.initializeTables();
    logger.info(`SQLite database initialized at ${dbPath}`);
  }

  private async initializeTables(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA busy_timeout = 5000;

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          name TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS children (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          name TEXT NOT NULL,
          birth_date TEXT NOT NULL,
          initials TEXT DEFAULT '',
          screen_time_today INTEGER DEFAULT 0,
          status TEXT DEFAULT 'active',
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS devices (
          id TEXT PRIMARY KEY,
          child_id TEXT NOT NULL,
          name TEXT NOT NULL,
          type TEXT NOT NULL,
          status TEXT DEFAULT 'offline',
          battery INTEGER,
          last_seen TEXT DEFAULT CURRENT_TIMESTAMP,
          ip_address TEXT DEFAULT '',
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS rules (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          name TEXT NOT NULL,
          description TEXT DEFAULT '',
          category TEXT NOT NULL,
          enabled INTEGER DEFAULT 1,
          pattern TEXT,
          action TEXT NOT NULL DEFAULT 'BLOCK',
          schedule_start_time TEXT,
          schedule_end_time TEXT,
          schedule_days TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS rule_children (
          rule_id TEXT NOT NULL,
          child_id TEXT NOT NULL,
          PRIMARY KEY (rule_id, child_id),
          FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE CASCADE,
          FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS activities (
          id TEXT PRIMARY KEY,
          child_id TEXT NOT NULL,
          device_id TEXT NOT NULL,
          domain TEXT NOT NULL,
          category TEXT DEFAULT '',
          action TEXT DEFAULT '',
          type TEXT NOT NULL,
          timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
          FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS sync_queue (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          data TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          error_message TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          processed_at TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_children_user_id ON children(user_id);
        CREATE INDEX IF NOT EXISTS idx_devices_child_id ON devices(child_id);
        CREATE INDEX IF NOT EXISTS idx_rules_user_id ON rules(user_id);
        CREATE INDEX IF NOT EXISTS idx_activities_child_id ON activities(child_id);
        CREATE INDEX IF NOT EXISTS idx_activities_timestamp ON activities(timestamp DESC);
        CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(status);
      `, (err) => {
        if (err) {
          logger.error('Failed to initialize tables:', err);
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async ensureReady(): Promise<void> {
    await this.ready;
  }

  async run(sql: string, params: any[] = []): Promise<void> {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row as T);
      });
    });
  }

  async all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    await this.ensureReady();
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows as T[]);
      });
    });
  }

  getDatabase(): sqlite3.Database {
    return this.db;
  }

  close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) {
          logger.error('Failed to close database:', err);
          reject(err);
        } else {
          logger.info('SQLite database connection closed');
          resolve();
        }
      });
    });
  }

  async addToSyncQueue(type: string, data: any): Promise<string> {
    const id = crypto.randomUUID();
    await this.run(
      `INSERT INTO sync_queue (id, type, data, status) VALUES (?, ?, ?, 'pending')`,
      [id, type, JSON.stringify(data)]
    );
    return id;
  }

  async getPendingSyncItems(limit: number = 50): Promise<any[]> {
    return this.all(
      `SELECT * FROM sync_queue WHERE status = 'pending' ORDER BY created_at ASC LIMIT ?`,
      [limit]
    );
  }

  async markSyncItemCompleted(id: string): Promise<void> {
    await this.run(
      `UPDATE sync_queue SET status = 'completed', processed_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id]
    );
  }

  async markSyncItemFailed(id: string, errorMessage: string): Promise<void> {
    await this.run(
      `UPDATE sync_queue SET status = 'failed', error_message = ?, processed_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [errorMessage, id]
    );
  }
}

export const sqliteService = new SQLiteService();
