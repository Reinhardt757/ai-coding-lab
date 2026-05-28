/**
 * 流水线 CLI 入口：`npm run pipeline`。
 * 等价于 HTTP POST /api/run，但同步阻塞并在终端打印 extract/analyze 进度。
 */
import { runPipeline } from './index.js';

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
