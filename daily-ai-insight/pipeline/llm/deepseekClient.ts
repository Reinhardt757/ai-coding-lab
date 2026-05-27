import { CONFIG } from '../config.js';

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

/** OpenAI 兼容接口；固定 json_object，便于 Zod 校验（笔试要求可审计的结构化输出） */
export async function chatCompletion(opts: {
  messages: ChatMessage[];
  temperature: number;
  maxTokens: number;
}): Promise<string> {
  if (!CONFIG.deepseekApiKey) {
    throw new Error('DEEPSEEK_API_KEY is required');
  }

  const url = `${CONFIG.deepseekBaseUrl.replace(/\/$/, '')}/v1/chat/completions`;
  let lastError: Error | undefined;

  // 最多 3 次：429 按 Retry-After 退避，其它 5xx/空响应线性退避
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${CONFIG.deepseekApiKey}`,
      },
      body: JSON.stringify({
        model: CONFIG.deepseekModel,
        messages: opts.messages,
        temperature: opts.temperature,
        max_tokens: opts.maxTokens,
        response_format: { type: 'json_object' },
      }),
    });

    if (res.status === 429) {
      const retryAfter = res.headers.get('Retry-After');
      const waitMs = retryAfter ? Number(retryAfter) * 1000 : 5000;
      await sleep(waitMs);
      continue;
    }

    if (!res.ok) {
      const body = await res.text();
      lastError = new Error(`DeepSeek HTTP ${res.status}: ${body.slice(0, 200)}`);
      await sleep(1000 * (attempt + 1));
      continue;
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      lastError = new Error('Empty completion content');
      continue;
    }
    return content;
  }

  throw lastError ?? new Error('DeepSeek request failed');
}

/** 重试间隔等待 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
