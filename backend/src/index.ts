import app from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { sqliteService } from './services/sqlite.service.js';
import './syncWorker.js';

const server = app.listen(env.PORT, () => {
  logger.info(`🚀 Arkangel API Server running on port ${env.PORT}`);
  logger.info(`📊 Environment: ${env.NODE_ENV}`);
  logger.info(`🔒 CORS enabled for: ${env.CORS_ORIGIN}`);
  logger.info(`💾 SQLite database: ${env.SQLITE_DB_PATH}`);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    sqliteService.close();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    sqliteService.close();
    process.exit(0);
  });
});

export default server;
