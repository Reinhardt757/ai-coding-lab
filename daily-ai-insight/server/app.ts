import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { app as apiRoutes } from './routes.js';

const app = new Hono();

// 仅允许本地 Vite 子包访问；生产需按部署域名收紧
app.use(
  '*',
  cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    allowMethods: ['GET', 'POST', 'OPTIONS'],
  }),
);

app.route('/', apiRoutes);

export { app };
