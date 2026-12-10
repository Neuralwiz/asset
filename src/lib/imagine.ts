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
 * Call Grok Imagine via the Worker proxy (/api/imagine).
 * The XAI_API_KEY stays on the server.
 */
export async function generateImage(req: ImagineRequest): Promise<ImagineResponse> {
  const body = {
    model: req.model ?? 'grok-imagine-image-2.0',
    prompt: req.prompt,
    n: req.n ?? 1,
    response_format: req.response_format ?? 'url',
    ...(req.aspect_ratio && { aspect_ratio: req.aspect_ratio }),
    ...(req.resolution && { resolution: req.resolution }),
  }

  const res = await fetch('/api/imagine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Imagine ${res.status}: ${text}`)
  }
  return res.json()
}

export function buildGameAssetPrompt(userPrompt: string, extra?: string): string {
  const base = `${userPrompt}. High-end game asset, clean silhouette, readable at game scale, production quality, no text, no watermark, coherent art direction.`
  return extra ? `${base} ${extra}` : base
}

/**
 * Plan via Worker proxy (/api/plan).
 */
export async function planAsset(prompt: string): Promise<string> {
  const res = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  })
  if (!res.ok) return prompt
  const data = await res.json()
  return data.brief || prompt
}
