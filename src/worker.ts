export interface Env {
  ASSETS: Fetcher
  XAI_API_KEY: string
}

const XAI = 'https://api.x.ai/v1'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    // API proxy — keeps the key off the client
    if (url.pathname === '/api/imagine' && request.method === 'POST') {
      return proxyImagine(request, env)
    }
    if (url.pathname === '/api/plan' && request.method === 'POST') {
      return proxyPlan(request, env)
    }

    // Static assets (Vite build)
    return env.ASSETS.fetch(request)
  },
}

async function proxyImagine(request: Request, env: Env): Promise<Response> {
  if (!env.XAI_API_KEY) {
    return new Response(JSON.stringify({ error: 'XAI_API_KEY not configured' }), { status: 500 })
  }
  const body = await request.json()
  const res = await fetch(`${XAI}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.XAI_API_KEY}`,
    },
    body: JSON.stringify(body),
  })
  return new Response(res.body, {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function proxyPlan(request: Request, env: Env): Promise<Response> {
  if (!env.XAI_API_KEY) {
    return new Response(JSON.stringify({ error: 'XAI_API_KEY not configured' }), { status: 500 })
  }
  const { prompt } = await request.json() as { prompt: string }
  const res = await fetch(`${XAI}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.XAI_API_KEY}`,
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
  const data = await res.json()
  const brief = data.choices?.[0]?.message?.content || prompt
  return Response.json({ brief })
}
