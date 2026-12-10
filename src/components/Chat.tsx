import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Check, ChevronDown, ImagePlus, LoaderCircle, Sparkles, WandSparkles } from 'lucide-react'
import { buildGameAssetPrompt, generateImage, planAsset } from '../lib/imagine'
import { saveAsset } from '../lib/vault'
import type { Asset, AssetRole } from '../types'

type Stage = 'idle' | 'planning' | 'generating' | 'saving'

interface Message { id: string; role: 'user' | 'assistant'; content: string; asset?: Asset }

const roles: { id: AssetRole; label: string }[] = [
  { id: 'character', label: 'Character' }, { id: 'environment', label: 'Environment' },
  { id: 'prop', label: 'Prop' }, { id: 'sprite', label: 'Sprite' },
  { id: 'vfx', label: 'VFX' }, { id: 'ui', label: 'UI element' },
]

export function Chat({ onNewAsset }: { onNewAsset: (asset: Asset) => void }) {
  const [messages, setMessages] = useState<Message[]>([{ id: 'welcome', role: 'assistant', content: 'I’m your autonomous art director. Tell me what you need for your world — I’ll shape the brief, generate a visual and save the result to your library.' }])
  const [input, setInput] = useState('')
  const [role, setRole] = useState<AssetRole>('character')
  const [ratio, setRatio] = useState('1:1')
  const [stage, setStage] = useState<Stage>('idle')
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const busy = stage !== 'idle'

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, stage])

  async function send() {
    const promptText = input.trim()
    if (!promptText || busy) return
    setError('')
    setMessages((items) => [...items, { id: crypto.randomUUID(), role: 'user', content: promptText }])
    setInput('')
    try {
      setStage('planning')
      const brief = await planAsset(promptText, role)
      setMessages((items) => [...items, { id: crypto.randomUUID(), role: 'assistant', content: 'Art direction locked. I’m translating the brief into a production-focused image prompt now.' }])
      setStage('generating')
      const result = await generateImage({ prompt: buildGameAssetPrompt(promptText, brief, role), n: 1, aspect_ratio: ratio, resolution: '1k', response_format: 'b64_json' })
      const generated = result.data[0]
      if (!generated?.b64_json && !generated?.url) throw new Error('The image service returned no usable image.')
      setStage('saving')
      const imageBlob = generated.b64_json ? base64ToBlob(generated.b64_json, 'image/png') : await fetchImage(generated.url!)
      const asset: Asset = { id: crypto.randomUUID(), role, prompt: promptText, imageUrl: '', createdAt: new Date().toISOString(), metadata: { brief, revisedPrompt: generated.revised_prompt ?? null, aspectRatio: ratio, resolution: '1k', mimeType: imageBlob.type || 'image/png' } }
      const saved = await saveAsset(asset, imageBlob)
      onNewAsset(saved)
      setMessages((items) => [...items, { id: crypto.randomUUID(), role: 'assistant', content: 'Creation complete. The original image is saved in your local asset library — ready to inspect or download.', asset: saved }])
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Something went wrong while creating this asset.'
      setError(message)
      setMessages((items) => [...items, { id: crypto.randomUUID(), role: 'assistant', content: 'I couldn’t complete this generation. Your prompt is still here — correct the issue and try again.' }])
    } finally { setStage('idle') }
  }

  return <section className="chat-card">
    <div className="chat-card-head"><div className="agent-avatar"><Sparkles size={16} /></div><div className="agent-heading"><strong>Creative agent</strong><span><i /> Autonomous production · Grok Imagine</span></div><div className="agent-mode"><span className="mode-dot" /> AUTO</div></div>
    <div className="chat-thread">
      {messages.map((message) => <div key={message.id} className={'message-row ' + message.role}><div className={message.role === 'assistant' ? 'message-avatar' : 'message-avatar user-avatar'}>{message.role === 'assistant' ? <Sparkles size={13} /> : 'Y'}</div><div className="message-body"><div className="message-author">{message.role === 'assistant' ? 'CREATIVE AGENT' : 'YOU'} <span>·</span> {message.role === 'assistant' ? 'ART DIRECTION' : 'PROMPT'}</div><p>{message.content}</p>{message.asset && <div className="message-asset"><img src={message.asset.imageUrl} alt={message.asset.prompt} /><div><Check size={13} /> Saved to library</div></div>}</div></div>)}
      {busy && <div className="stage-card"><div className="stage-spinner"><LoaderCircle size={16} /></div><div><strong>{stage === 'planning' ? 'Reading your creative brief' : stage === 'generating' ? 'Generating your asset' : 'Saving original to library'}</strong><span>{stage === 'planning' ? 'Establishing role, silhouette and visual language' : stage === 'generating' ? 'Grok Imagine is rendering the concept' : 'Writing the image and production metadata'}</span></div><div className="stage-progress"><i className={stage === 'planning' ? 'current' : 'done'} /><i className={stage === 'generating' ? 'current' : stage === 'saving' ? 'done' : ''} /><i className={stage === 'saving' ? 'current' : ''} /></div></div>}
      {error && <div className="error-note">{error}</div>}
      <div ref={bottomRef} />
    </div>
    <div className="composer-wrap">
      <div className="composer-tools"><div className="role-picker"><WandSparkles size={13} /><select aria-label="Asset type" value={role} onChange={(event) => setRole(event.target.value as AssetRole)}>{roles.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select><ChevronDown size={12} /></div><div className="ratio-picker"><ImagePlus size={13} /><select aria-label="Image aspect ratio" value={ratio} onChange={(event) => setRatio(event.target.value)}><option value="1:1">Square · 1:1</option><option value="3:2">Landscape · 3:2</option><option value="2:3">Portrait · 2:3</option><option value="16:9">Wide · 16:9</option><option value="9:16">Tall · 9:16</option></select><ChevronDown size={12} /></div><span className="composer-hint">AI will handle the details</span></div>
      <div className="composer-input"><textarea id="asset-prompt" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send() } }} placeholder="Describe an asset… e.g. A fallen paladin, ancient obsidian armor, ember cracks, readable heroic silhouette." rows={2} maxLength={4000} disabled={busy} /><button className="send-button" onClick={() => void send()} disabled={busy || !input.trim()} aria-label="Generate asset">{busy ? <LoaderCircle size={17} className="spin" /> : <ArrowUp size={18} />}</button></div>
      <div className="composer-foot"><span>↵ Generate <span>·</span> ⇧↵ New line</span><span>{input.length.toLocaleString()} / 4,000</span></div>
    </div>
  </section>
}

function base64ToBlob(value: string, mime: string): Blob {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return new Blob([bytes], { type: mime })
}

async function fetchImage(url: string): Promise<Blob> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not retrieve the generated image.')
  return response.blob()
}
