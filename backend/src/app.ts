import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import apiRoutes from './routes/api.routes.js';
import proxyRoutes from './routes/proxy.routes.js';
import { logger } from './config/logger.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Arkangel Backend API is running',
    timestamp: new Date().toISOString(),
  });
});


app.use('/api', apiRoutes);
app.use('/api/proxy', proxyRoutes);

app.use(errorMiddleware);

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

export default app;
