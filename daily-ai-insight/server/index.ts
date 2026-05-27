import { serve } from '@hono/node-server';
import { app } from './app.js';
import { CONFIG } from '../pipeline/config.js';

serve(
  {
    fetch: app.fetch,
    port: CONFIG.port,
  },
  () => {
    console.log(`daily-ai-insight API http://localhost:${CONFIG.port}`);
  },
);
