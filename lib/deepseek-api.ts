const ENV_ENDPOINT = process.env.DEEPSEEK_API_URL;
const CANDIDATE_ENDPOINTS = ENV_ENDPOINT ? [ENV_ENDPOINT] : ['https://api.deepseek.com/chat/completions'];
const CANDIDATE_MODELS = ['deepseek-chat', 'deepseek-v3', 'deepseek-v4-flash'];

export async function callDeepSeek(prompt: string, opts: { apiKey?: string; timeoutMs?: number } = {}) {
  const apiKey = opts.apiKey ?? process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY not configured');
  const timeoutMs = opts.timeoutMs ?? 15000;
  let lastErr: any = null;

  for (const url of CANDIDATE_ENDPOINTS) {
    for (const model of CANDIDATE_MODELS) {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeoutMs);
      const body = { model, messages: [{ role: 'user', content: prompt }], max_tokens: 8000, temperature: 0.7 };

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(id);
        const text = await res.text();

        if (!res.ok) {
          lastErr = new Error(`DeepSeek ${res.status} for model ${model}: ${text}`);
          continue;
        }

        try {
          const parsed = JSON.parse(text);
          return { raw: text, parsed };
        } catch (e) {
          return { raw: text, parsed: null };
        }
      } catch (err: any) {
        clearTimeout(id);
        lastErr = err;
      }
    }
  }

  throw lastErr ?? new Error('No DeepSeek endpoints succeeded');
}

export default callDeepSeek;
