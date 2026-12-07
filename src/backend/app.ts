import express from 'express';
import cors from 'cors';

export const app = express();

app.use(cors());
app.use(express.json());

// Basic health check route
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'portfolio-backend'
  });
});

export default app;
