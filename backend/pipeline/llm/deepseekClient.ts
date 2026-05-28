/**
 * DeepSeek Chat Completions 客户端（OpenAI 兼容协议）。
 *
 * 统一约束：
 *   - response_format: json_object（配合 prompt 要求纯 JSON 输出）
 *   - 网络层最多 3 次重试（与 extract 业务重试独立）
 *
 * 退避策略：
 *   - 429：按 Retry-After 头或默认 5s
 *   - 5xx / 空 content：线性退避 1s、2s、3s
 */
import { CONFIG } from '../config.js';

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

/**
 * 发起一次 chat completion，返回 assistant 文本内容（预期为 JSON 字符串）。
 */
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
