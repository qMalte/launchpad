import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { config } from 'dotenv';
import { errorHandler } from './middleware/error.middleware';
// import { asyncHandler } from './middleware/async.middleware';

config();

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
app.use(helmet({
  contentSecurityPolicy: isProduction ? undefined : false,
}));
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// TODO: Add API routes here
// app.use('/api/...', router);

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
