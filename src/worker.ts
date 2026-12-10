export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  XAI_API_KEY: string
  AI_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

const XAI = 'https://api.x.ai/v1'
const MAX_JSON_BYTES = 16_384
const ALLOWED_RATIOS = new Set(['1:1', '3:2', '2:3', '16:9', '9:16'])

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin')
    if (origin && origin !== url.origin) return json({ error: 'Cross-origin requests are not allowed.' }, 403)

    if (url.pathname.startsWith('/api/')) {
      if (request.method !== 'POST' && !(url.pathname === '/api/health' && request.method === 'GET')) {
        return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, POST' })
      }
      if (url.pathname === '/api/health' && request.method === 'GET') {
        return json({ ok: true, service: 'asset-studio', aiConfigured: Boolean(env.XAI_API_KEY) })
      }
      if (url.pathname === '/api/imagine' || url.pathname === '/api/plan') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
        const { success } = await env.AI_LIMITER.limit({ key: ip + ':' + url.pathname })
        if (!success) return json({ error: 'Too many requests. Please wait a minute and try again.' }, 429)
      }
      if (url.pathname === '/api/imagine') return proxyImagine(request, env)
      if (url.pathname === '/api/plan') return proxyPlan(request, env)
      return json({ error: 'API route not found.' }, 404)
    }

    return env.ASSETS.fetch(request)
  },
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get('Content-Type') || ''
  if (!contentType.toLowerCase().includes('application/json')) throw new HttpError(415, 'Content-Type must be application/json.')
  const declaredLength = Number(request.headers.get('Content-Length') || 0)
  if (declaredLength > MAX_JSON_BYTES) throw new HttpError(413, 'Request body is too large.')
  const reader = request.body?.getReader()
  if (!reader) throw new HttpError(400, 'Request body is required.')
  const chunks: Uint8Array[] = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > MAX_JSON_BYTES) {
      await reader.cancel()
      throw new HttpError(413, 'Request body is too large.')
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
  let parsed: unknown
  try { parsed = JSON.parse(new TextDecoder().decode(bytes)) } catch { throw new HttpError(400, 'Invalid JSON body.') }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError(400, 'Expected a JSON object.')
  return parsed as Record<string, unknown>
}

async function proxyImagine(request: Request, env: Env): Promise<Response> {
  if (!env.XAI_API_KEY) return json({ error: 'Image generation is not configured on this Worker.' }, 503)
  try {
    const input = await readJson(request)
    const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : ''
    if (!prompt || prompt.length > 8000) throw new HttpError(400, 'Prompt must contain between 1 and 8,000 characters.')
    const count = input.n === undefined ? 1 : Number(input.n)
    if (!Number.isInteger(count) || count < 1 || count > 4) throw new HttpError(400, 'Image count must be between 1 and 4.')
    const ratio = input.aspect_ratio === undefined ? '1:1' : String(input.aspect_ratio)
    if (!ALLOWED_RATIOS.has(ratio)) throw new HttpError(400, 'Unsupported aspect ratio.')
    const resolution = input.resolution === undefined ? '1k' : String(input.resolution)
    if (resolution !== '1k' && resolution !== '2k') throw new HttpError(400, 'Unsupported image resolution.')
    const responseFormat = input.response_format === 'url' ? 'url' : 'b64_json'
    const upstream = await fetch(XAI + '/images/generations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.XAI_API_KEY },
      body: JSON.stringify({ model: 'grok-imagine-image-2.0', prompt, n: count, aspect_ratio: ratio, resolution, response_format: responseFormat }),
    })
    return relayJson(upstream, 'Image provider')
  } catch (error) { return errorResponse(error) }
}

async function proxyPlan(request: Request, env: Env): Promise<Response> {
  if (!env.XAI_API_KEY) return json({ error: 'AI art direction is not configured on this Worker.' }, 503)
  try {
    const input = await readJson(request)
    const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : ''
    const role = typeof input.role === 'string' ? input.role.slice(0, 32) : 'game asset'
    if (!prompt || prompt.length > 4000) throw new HttpError(400, 'Prompt must contain between 1 and 4,000 characters.')
    const upstream = await fetch(XAI + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.XAI_API_KEY },
      body: JSON.stringify({
        model: 'grok-4',
        messages: [
          { role: 'system', content: 'You are the art director and production designer for a world-class game asset studio. Return a concise, actionable production brief under 140 words. Define silhouette, composition, material language, lighting, palette, camera and negative constraints. For characters include readable anatomy and likely animation needs. Preserve the requested genre and never introduce unrelated themes, casino or slot imagery.' },
          { role: 'user', content: 'Asset role: ' + role + '. Request: ' + prompt },
        ],
        temperature: 0.55,
        max_tokens: 360,
      }),
    })
    if (!upstream.ok) return relayJson(upstream, 'Art direction provider')
    const data = await upstream.json() as { choices?: Array<{ message?: { content?: string } }> }
    const brief = data.choices?.[0]?.message?.content?.trim()
    if (!brief) return json({ error: 'The art director returned an empty brief.' }, 502)
    return json({ brief })
  } catch (error) { return errorResponse(error) }
}

async function relayJson(response: Response, label: string): Promise<Response> {
  const body = await response.text()
  if (!response.ok) {
    let detail = ''
    try {
      const data = JSON.parse(body) as { error?: { message?: string } | string; message?: string }
      detail = typeof data.error === 'string' ? data.error : data.error?.message || data.message || ''
    } catch { detail = body.slice(0, 240) }
    return json({ error: detail || label + ' request failed.', upstreamStatus: response.status }, response.status >= 400 && response.status < 600 ? response.status : 502)
  }
  return new Response(body, { status: response.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
}

function errorResponse(error: unknown): Response {
  if (error instanceof HttpError) return json({ error: error.message }, error.status)
  return json({ error: 'The asset service encountered an unexpected error.' }, 502)
}

function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } })
}

class HttpError extends Error {
  constructor(public readonly status: number, message: string) { super(message) }
}
