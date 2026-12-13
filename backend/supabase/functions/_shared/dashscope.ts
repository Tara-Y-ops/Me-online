// Alibaba Cloud Model Studio (DashScope), mainland China (Beijing) site.
// A key only works on the site it was made on. See docs/ai.md.

export const DASHSCOPE_URL = 'https://dashscope.aliyuncs.com';
export const TEXT_MODEL = Deno.env.get('QWEN_TEXT_MODEL') ?? 'qwen-plus';

// The API key secret, trimmed in case a space was pasted with it. It never
// leaves the server.
export function dashscopeKey(): string | null {
  return Deno.env.get('DASHSCOPE_API_KEY')?.trim() || null;
}

// Asks Qwen for a JSON object. On failure, returns Model Studio's error
// message, which never contains the API key.
export async function askQwen(
  messages: { role: string; content: string }[],
  options: { temperature: number; max_tokens?: number },
  // deno-lint-ignore no-explicit-any
): Promise<{ content: any } | { error: string }> {
  const apiKey = dashscopeKey();
  if (!apiKey) {
    return { error: 'DASHSCOPE_API_KEY is not set' };
  }
  const reply = await fetch(`${DASHSCOPE_URL}/compatible-mode/v1/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: TEXT_MODEL, messages, response_format: { type: 'json_object' }, ...options }),
  });
  if (!reply.ok) {
    return { error: `Model request failed: ${reply.status} ${(await reply.text()).slice(0, 300)}` };
  }
  const data = await reply.json();
  return { content: JSON.parse(data.choices?.[0]?.message?.content ?? '{}') };
}
