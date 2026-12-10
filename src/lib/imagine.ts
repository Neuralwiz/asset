const XAI_API_BASE = 'https://api.x.ai/v1'

export interface ImagineRequest {
  prompt: string
  n?: number
  aspect_ratio?: string
  resolution?: '1k' | '2k'
  model?: string
  response_format?: 'url' | 'b64_json'
}

export interface ImagineResponse {
  data: Array<{
    url?: string
    b64_json?: string
    revised_prompt?: string
  }>
}

/**
 * Call Grok Imagine (xAI image generation).
 * Production must proxy the key.
 */
export async function generateImage(req: ImagineRequest): Promise<ImagineResponse> {
  const apiKey = import.meta.env.VITE_XAI_API_KEY || import.meta.env.XAI_API_KEY
  if (!apiKey) throw new Error('XAI_API_KEY missing')

  const body: Record<string, unknown> = {
    model: req.model ?? 'grok-imagine-image-2.0',
    prompt: req.prompt,
    n: req.n ?? 1,
    response_format: req.response_format ?? 'url',
  }
  if (req.aspect_ratio) body.aspect_ratio = req.aspect_ratio
  if (req.resolution) body.resolution = req.resolution

  const res = await fetch(`${XAI_API_BASE}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Grok Imagine ${res.status}: ${text}`)
  }
  return res.json()
}

export function buildGameAssetPrompt(userPrompt: string, extra?: string): string {
  const base = `${userPrompt}. High-end game asset, clean silhouette, readable at game scale, production quality, no text, no watermark, coherent art direction.`
  return extra ? `${base} ${extra}` : base
}

/**
 * Simple agentic expansion using Grok chat (for planning style + recipe).
 * In full version this becomes a multi-step loop with tools.
 */
export async function planAsset(prompt: string): Promise<string> {
  const apiKey = import.meta.env.VITE_XAI_API_KEY || import.meta.env.XAI_API_KEY
  if (!apiKey) return prompt

  const res = await fetch(`${XAI_API_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'grok-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert game asset art director. Expand the user prompt into a concise production brief: role, style, materials, silhouette notes, suggested animation clips if character. Keep it under 120 words. No fluff.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 300,
    }),
  })

  if (!res.ok) return prompt
  const data = await res.json()
  return data.choices?.[0]?.message?.content || prompt
}
