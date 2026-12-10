import { useState, useRef, useEffect } from 'react'
import { generateImage, buildGameAssetPrompt, planAsset } from '../lib/imagine'
import type { Asset } from '../types'
import { Send, Sparkles } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  assets?: Asset[]
}

export function Chat({ onNewAsset }: { onNewAsset: (a: Asset) => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Beskriv asseten. Jag planerar style, genererar och levererar — full auto.',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    const text = input.trim()
    if (!text || loading) return

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: text }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setLoading(true)

    try {
      const brief = await planAsset(text)
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Plan: ${brief.slice(0, 280)}${brief.length > 280 ? '…' : ''}`,
        },
      ])

      const prompt = buildGameAssetPrompt(text, brief)
      const result = await generateImage({
        prompt,
        n: 1,
        aspect_ratio: '1:1',
        resolution: '1k',
      })

      const imageUrl = result.data[0]?.url
      if (!imageUrl) throw new Error('Ingen bild returnerades')

      const asset: Asset = {
        id: crypto.randomUUID(),
        role: 'concept',
        prompt: text,
        imageUrl,
        createdAt: new Date().toISOString(),
        metadata: { brief },
      }

      onNewAsset(asset)

      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'Koncept klart. Justera fritt så fortsätter jag.',
          assets: [asset],
        },
      ])
    } catch (err: any) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Fel: ${err.message || err}`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[78%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#ff6b35] text-white shadow-lg shadow-[#ff6b35]/15'
                  : 'bg-[#1a1a1e] border border-white/[0.06]'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.assets?.map((a) => (
                <img
                  key={a.id}
                  src={a.imageUrl}
                  alt={a.prompt}
                  className="mt-3 rounded-xl max-w-full border border-white/10 shadow-xl"
                />
              ))}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2.5 text-neutral-400 text-sm">
            <Sparkles className="w-4 h-4 animate-pulse text-[#ff6b35]" />
            Planerar och genererar…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-white/[0.06] bg-[#09090b]/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Beskriv asseten — jag tar resten."
            className="flex-1 bg-[#121214] border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-[#ff6b35]/40 focus:ring-1 focus:ring-[#ff6b35]/20 transition-all text-[15px] placeholder:text-neutral-500"
            disabled={loading}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="bg-[#ff6b35] hover:bg-[#ff7a4a] disabled:opacity-40 text-white rounded-xl px-4 flex items-center justify-center transition-colors shadow-lg shadow-[#ff6b35]/10"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
