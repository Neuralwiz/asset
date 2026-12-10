const XAI_API_BASE = 'https://api.x.ai/v1'

export interface ImagineRequest {
  prompt: string
  n?: number
  size?: '1024x1024' | '1792x1024' | '1024x1792'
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
 * Call Grok Imagine (xAI image generation) directly.
 * In production this should go through a backend proxy so the API key never hits the browser.
 */
export async function generateImage(req: ImagineRequest): Promise<ImagineResponse> {
  const apiKey = import.meta.env.VITE_XAI_API_KEY || import.meta.env.XAI_API_KEY

  if (!apiKey) {
    throw new Error('XAI_API_KEY missing. Set VITE_XAI_API_KEY in .env for local development.')
  }

  const body = {
    model: req.model ?? 'grok-2-image',
    prompt: req.prompt,
    n: req.n ?? 1,
    size: req.size ?? '1024x1024',
    response_format: req.response_format ?? 'url',
  }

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
    throw new Error(`Grok Imagine error ${res.status}: ${text}`)
  }

  return res.json()
}

export function buildGameAssetPrompt(userPrompt: string, styleBible?: { notes?: string; palette?: string[] }): string {
  const style = styleBible
    ? `Style bible: ${styleBible.notes || ''} Palette: ${(styleBible.palette || []).join(', ')}.`
    : 'High-end game asset, coherent art direction, production quality.'

  return `${userPrompt}. ${style} Clean silhouette, readable at game scale, no text, no watermark, high detail, suitable for game production.`
}
