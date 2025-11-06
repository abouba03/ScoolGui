import fs from 'fs';

// Prefer the official DeepSeek chat completions endpoint per vendor docs.
const ENV_ENDPOINT = process.env.DEEPSEEK_API_URL;
const CANDIDATE_ENDPOINTS = ENV_ENDPOINT
  ? [ENV_ENDPOINT]
  : [
      'https://api.deepseek.com/chat/completions',
      'https://api.deepseek.com/v1/chat/completions',
      'https://deepseek.ai/chat/completions',
      'https://deepseek.ai/v1/chat/completions',
      // keep some older generation endpoints as fallback
      'https://api.deepseek.com/v1/generate',
      'https://deepseek.ai/v1/generate',
    ];

export async function callDeepSeek(prompt: string, opts: { apiKey?: string; timeoutMs?: number } = {}) {
  const apiKey = opts.apiKey ?? process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY not configured');

  const timeoutMs = opts.timeoutMs ?? 15000;

  // try candidate endpoints sequentially until one works
  let lastErr: any = null;
  for (const url of CANDIDATE_ENDPOINTS) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    // Use the chat/completions payload shape recommended by DeepSeek
    const body: Record<string, any> = {
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.7,
    };

    try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(id);

        // Protect against extremely large responses by reading as stream and limiting total bytes.
        const MAX_BYTES = 512 * 1024; // 512 KB
        let text: string;
        try {
          if (res.body && typeof (res.body as any).getReader === 'function') {
            const reader = (res.body as any).getReader();
            const chunks: Uint8Array[] = [];
            let received = 0;
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value) {
                received += value.byteLength;
                if (received > MAX_BYTES) {
                  // abort to free resources
                  try { controller.abort(); } catch {}
                  throw new Error('DeepSeek response too large')
                }
                chunks.push(value);
              }
            }
            const combined = new Uint8Array(received);
            let offset = 0;
            for (const c of chunks) {
              combined.set(c, offset);
              offset += c.byteLength;
            }
            text = new TextDecoder().decode(combined);
          } else {
            // Fallback: if body reader not available, use text() (may allocate large buffer)
            text = await res.text();
          }
        } catch (streamErr) {
          // if stream read failed due to size, log and throw
          const log = `\n[${new Date().toISOString()}] DeepSeek stream read failed for ${url}: ${String(streamErr)}\n`;
          try { fs.appendFileSync('deepseek-debug.log', log); } catch (e) {}
          throw streamErr;
        }
      if (!res.ok) {
        const log = `\n[${new Date().toISOString()}] DeepSeek ${res.status} for ${url}\nREQUEST BODY: ${JSON.stringify(body)}\nRESPONSE BODY: ${text}\n`;
        try { fs.appendFileSync('gemini-debug.log', log); } catch (e) {}
        lastErr = new Error(`DeepSeek ${res.status}: ${text}`);
        // try next endpoint
        continue;
      }

      // parse JSON if possible and normalize
      try {
        const parsed = JSON.parse(text);
        return { raw: text, parsed };
      } catch (e) {
        return { raw: text, parsed: null };
      }
    } catch (err: any) {
      clearTimeout(id);
      lastErr = err;
      const log = `\n[${new Date().toISOString()}] DeepSeek request failed for ${url} - ${String(err)}\n`;
      try { fs.appendFileSync('gemini-debug.log', log); } catch (e) {}
      // try next
      continue;
    }
  }

  throw lastErr ?? new Error('No DeepSeek endpoints succeeded');
}

export default callDeepSeek;
