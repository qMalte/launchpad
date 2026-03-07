import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth';
import { errorHandler } from './middleware/error.middleware';
import projectsRouter from './routes/projects.routes';
import releasesRouter from './routes/releases.routes';
import configsRouter from './routes/configs.routes';

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
app.use(helmet({
  contentSecurityPolicy: isProduction ? undefined : false,
}));

// CORS with credentials (important for cookie-based sessions)
app.use(cors({
  origin: isProduction
    ? process.env.FRONTEND_URL
    : "http://localhost:4200",
  credentials: true
}));

// Better Auth routes (must come before express.json() for raw body handling)
app.all("/api/auth/*", toNodeHandler(auth));

// JSON body parser for other routes
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/projects', projectsRouter);
app.use('/api/releases', releasesRouter);
app.use('/api/configs', configsRouter);

// Serve static frontend in production
if (isProduction) {
  // __dirname = /app/packages/backend/dist -> go up to /app/public
  const publicPath = process.env.PUBLIC_PATH || path.join(__dirname, '../../../public');
  app.use(express.static(publicPath));

  // SPA fallback - serve index.html for all non-API routes
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path === '/health') {
      return next();
    }
    res.sendFile(path.join(publicPath, 'index.html'));
  });
}

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`ShipKit Backend running on port ${PORT}`);
});
