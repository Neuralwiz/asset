import { useState, useRef, useEffect } from 'react'
import { generateImage, buildGameAssetPrompt } from '../lib/imagine'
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
      content: 'Vad vill du skapa? Beskriv en karaktär, prop, miljö, UI-kit eller VFX så genererar jag det med Grok Imagine.',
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
      const prompt = buildGameAssetPrompt(text)
      const result = await generateImage({ prompt, n: 1, size: '1024x1024' })

      const imageUrl = result.data[0]?.url
      if (!imageUrl) throw new Error('No image URL returned')

      const asset: Asset = {
        id: crypto.randomUUID(),
        role: 'concept',
        prompt: text,
        imageUrl,
        createdAt: new Date().toISOString(),
      }

      onNewAsset(asset)

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Här är en första version. Vill du ha varianter, multi-view, sprite sheet eller justera stil?',
        assets: [asset],
      }
      setMessages((m) => [...m, assistantMsg])
    } catch (err: any) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Kunde inte generera: ${err.message || err}`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                m.role === 'user'
                  ? 'bg-[#ff6b35] text-white'
                  : 'bg-[#1e1e24] border border-white/5'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.assets?.map((a) => (
                <img
                  key={a.id}
                  src={a.imageUrl}
                  alt={a.prompt}
                  className="mt-3 rounded-xl max-w-full border border-white/10"
                />
              ))}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-neutral-400 text-sm">
            <Sparkles className="w-4 h-4 animate-pulse" />
            Genererar med Grok Imagine…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-white/5">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Beskriv asseten… (t.ex. 'mörk fantasy swordsman, stylized, readable silhouette')"
            className="flex-1 bg-[#16161a] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#ff6b35]/50"
            disabled={loading}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="bg-[#ff6b35] hover:bg-[#ff7a4a] disabled:opacity-40 text-white rounded-xl px-4 flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
