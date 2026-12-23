import cors, { type CorsOptions } from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import assignmentRoutes from './routes/assignment.routes';
import authRoutes from './routes/auth.routes';
import courseRoutes from './routes/course.routes';
import groupRoutes from './routes/group.routes';

export const app = express();

const allowedOrigins = env.frontendUrl
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }

    const normalized = origin.replace(/\/$/, '');
    const isExplicitlyAllowed =
      allowedOrigins.includes(normalized) || allowedOrigins.includes('*');

    if (isExplicitlyAllowed) {
      callback(null, true);
      return;
    }

    console.warn(
      `CORS blocked origin: "${origin}". Allowed FRONTEND_URL origins: ${JSON.stringify(
        allowedOrigins
      )}`
    );
    callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'joineazy-assign-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api', courseRoutes);
app.use('/api', assignmentRoutes);
app.use('/api', groupRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
