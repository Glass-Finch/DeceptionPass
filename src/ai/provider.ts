/**
 * Pluggable outside brains for the Radar. Three shapes cover nearly everything:
 *  - ollama:  a model on your own machine (Llama, DeepSeek-R1, Qwen...). Nothing leaves the device.
 *  - openai:  any OpenAI-compatible endpoint (DeepSeek, OpenRouter, Groq, LM Studio, llama.cpp server).
 *  - gemini:  Google's API.
 * With openai/gemini the pasted text LEAVES THIS DEVICE and goes to that company.
 */
export type AiKind = 'ollama' | 'openai' | 'gemini';
export interface AiConfig { kind: AiKind; baseUrl: string; model: string; apiKey: string }
export const AI_PRESETS: Record<string, AiConfig> = {
  'Ollama (local)': { kind: 'ollama', baseUrl: 'http://localhost:11434', model: 'llama3.2', apiKey: '' },
  'DeepSeek Flash': { kind: 'openai', baseUrl: 'https://api.deepseek.com', model: 'deepseek-flash', apiKey: '' },
  'DeepSeek V4 Pro': { kind: 'openai', baseUrl: 'https://api.deepseek.com', model: 'deepseek-v4-pro', apiKey: '' },
  'OpenAI-compatible (custom, vLLM, LM Studio)': { kind: 'openai', baseUrl: 'http://localhost:1234/v1', model: '', apiKey: '' },
  'Gemini 4 Argon': { kind: 'gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-4-argon', apiKey: '' },
  'Gemini 3.8 Flash': { kind: 'gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-3.8-flash', apiKey: '' },
};
/** Parsed, not pattern-matched: `http://127.0.0.1:11434@evil.com` is evil.com with a username. */
export function isLocal(c: AiConfig): boolean {
  try {
    const u = new URL(c.baseUrl);
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.username === '' && u.password === '' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  } catch { return false; }
}
/** Refuse endpoints that smuggle credentials in the URL; nothing legitimate needs them here. */
export function endpointProblem(c: AiConfig): string | null {
  try { const u = new URL(c.baseUrl); if (u.username || u.password) return 'That endpoint has a username in it, which can send your text somewhere other than it looks.'; if (!/^https?:$/.test(u.protocol)) return 'The endpoint must start with http:// or https://'; return null; }
  catch { return "That endpoint isn't a valid address."; }
}

export interface Reading { play: string; confidence: number; quotes: string[]; why: string }

export function buildPrompt(text: string, plays: { k: string; d: string }[]) {
  return `You label manipulation tactics in a message. Choose exactly one label from this list, or "none":
${plays.map((p) => `- ${p.k}: ${p.d}`).join('\n')}

Reply with JSON only: {"play": "<label or none>", "confidence": <0 to 1>, "quotes": ["<short exact quotes from the message that show it>"], "why": "<one sentence>"}

Message:
"""
${text}
"""`;
}
export function parseReading(raw: string, plays: { k: string }[]): Reading {
  const m = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').match(/\{[\s\S]*\}/);
  if (!m) throw new Error('The model did not return JSON.');
  const j = JSON.parse(m[0]);
  const hit = plays.find((p) => p.k.toLowerCase() === String(j.play ?? '').toLowerCase());
  return {
    play: hit ? hit.k : 'none',
    confidence: Math.max(0, Math.min(1, Number(j.confidence) || 0)),
    quotes: Array.isArray(j.quotes) ? j.quotes.map(String).slice(0, 5) : [],
    why: String(j.why ?? ''),
  };
}
export async function read(cfg: AiConfig, text: string, plays: { k: string; d: string }[]): Promise<Reading> {
  const bad = endpointProblem(cfg); if (bad) throw new Error(bad);
  const prompt = buildPrompt(text, plays);
  const base = cfg.baseUrl.replace(/\/+$/, '');
  let res: Response, pick: (j: any) => string;
  if (cfg.kind === 'ollama') {
    res = await fetch(`${base}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: cfg.model, stream: false, format: 'json', messages: [{ role: 'user', content: prompt }] }) });
    pick = (j) => j.message?.content ?? '';
  } else if (cfg.kind === 'openai') {
    res = await fetch(`${base}/chat/completions`, { method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}) },
      body: JSON.stringify({ model: cfg.model, temperature: 0, messages: [{ role: 'user', content: prompt }] }) });
    pick = (j) => j.choices?.[0]?.message?.content ?? '';
  } else {
    res = await fetch(`${base}/models/${encodeURIComponent(cfg.model)}:generateContent`, { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0 } }) });
    pick = (j) => j.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ?? '';
  }
  if (!res.ok) throw new Error(`The model endpoint answered ${res.status}.`);
  return parseReading(pick(await res.json()), plays);
}
