import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import sequelize from './config/sequelize';
import './models/index'; // load associations

import authRoutes from './routes/auth';
import courseRoutes from './routes/courses';
import userRoutes from './routes/users';
import enrollmentRoutes from './routes/enrollments';
import categoryRoutes from './routes/categories';
import instructorRoutes from './routes/instructor';

import { errorHandler, notFound } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy headers (required for rate limiting behind Vercel)
app.set('trust proxy', 1);

// ── Security Middleware ──────────────────────────────────────────────
app.use(helmet());

const vercelOrigins = [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
  .filter(Boolean)
  .map((host) => `https://${host}`);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)
  .concat(vercelOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin header (curl, health checks, server-to-server)
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Rate Limiting ────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
});

// ── General Middleware ───────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
// Increased limit to support base64-encoded video uploads in course creation
app.use(express.json({ limit: '200mb' }));
app.use(express.urlencoded({ extended: true, limit: '200mb' }));

// ── Lazy DB Connection (for Vercel Serverless) ───────────────────────
let dbConnectionPromise: Promise<void> | null = null;
const ensureDbConnected = async () => {
  if (!dbConnectionPromise) {
    dbConnectionPromise = sequelize.authenticate().catch((err) => {
      dbConnectionPromise = null;
      throw err;
    });
  }
  await dbConnectionPromise;
};

app.use('/api', async (_req, _res, next) => {
  try {
    await ensureDbConnected();
    next();
  } catch (err) {
    next(err);
  }
});

// ── Health Check ─────────────────────────────────────────────────────
const healthHandler = (_req: express.Request, res: express.Response) => {
  res.json({ success: true, message: 'MetaLearn API is running', timestamp: new Date().toISOString() });
};
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// ── Routes ───────────────────────────────────────────────────────────
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/instructor', instructorRoutes);

// ── 404 & Error Handlers ─────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Database & Server Start (local / non-serverless only) ────────────
const startServer = async () => {
  try {
    await ensureDbConnected();
    console.log('✅ PostgreSQL connected successfully');

    // Sync models in development (use migrations in production)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      console.log('✅ Models synced');
    }

    app.listen(PORT, () => {
      console.log(`🚀 MetaLearn API running on http://localhost:${PORT}`);
      console.log(`📄 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;
