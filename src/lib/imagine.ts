export interface ImagineRequest {
  prompt: string
  n?: number
  aspect_ratio?: string
  resolution?: '1k' | '2k'
  model?: string
  response_format?: 'url' | 'b64_json'
}

export interface ImagineResponse {
  data: Array<{ url?: string; b64_json?: string; revised_prompt?: string }>
}

export async function generateImage(req: ImagineRequest): Promise<ImagineResponse> {
  const response = await fetch('/api/imagine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: req.model ?? 'grok-imagine-image-2.0',
      prompt: req.prompt,
      n: req.n ?? 1,
      response_format: req.response_format ?? 'b64_json',
      ...(req.aspect_ratio && { aspect_ratio: req.aspect_ratio }),
      ...(req.resolution && { resolution: req.resolution }),
    }),
  })
  if (!response.ok) throw new Error(await readApiError(response, 'Image generation failed'))
  const data = await response.json() as ImagineResponse
  if (!Array.isArray(data.data)) throw new Error('The image service returned an unexpected response.')
  return data
}

export async function planAsset(prompt: string, role: string): Promise<string> {
  const response = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, role }),
  })
  if (!response.ok) throw new Error(await readApiError(response, 'Art direction failed'))
  const data = await response.json() as { brief?: string }
  if (!data.brief) throw new Error('The art director returned an empty brief.')
  return data.brief
}

export function buildGameAssetPrompt(userPrompt: string, brief: string, role: string): string {
  const constraints = [
    'Create one coherent production-quality game asset, not a collage or moodboard.',
    'No text, labels, UI overlays, watermark, casino imagery, slot-machine motifs or unrelated objects.',
    'Strong readable silhouette, deliberate material definition, clear focal point and professional lighting.',
    'Keep the complete subject inside the frame with clean separation from the background.',
  ]
  return [userPrompt, 'Asset role: ' + role + '.', brief, constraints.join(' ')].join('\n\n')
}

async function readApiError(response: Response, fallback: string): Promise<string> {
  const text = await response.text()
  try {
    const data = JSON.parse(text) as { error?: string; message?: string }
    return data.error || data.message || fallback + ' (' + response.status + ')'
  } catch { return fallback + ' (' + response.status + '): ' + text.slice(0, 220) }
}
