import { runPipeline } from './runPipeline.js';

runPipeline({
  onProgress: (p) => {
    if (p.phase === 'extract') {
      console.log(`[extract] ${p.current}/${p.total}`);
    } else {
      console.log('[analyze] running...');
    }
  },
})
  .then((r) => {
    console.log('Pipeline done:', r);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
