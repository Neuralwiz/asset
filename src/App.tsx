import { useState } from 'react'
import { Chat } from './components/Chat'
import { Gallery } from './components/Gallery'
import type { Asset } from './types'
import { Sparkles } from 'lucide-react'

export default function App() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [showGallery, setShowGallery] = useState(true)

  function addAsset(a: Asset) {
    setAssets((prev) => [a, ...prev])
  }

  return (
    <div className="h-screen flex flex-col bg-[#0c0c0e]">
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#ff6b35]" />
          <span className="font-medium tracking-tight">Asset Studio</span>
          <span className="text-xs text-neutral-500 mono">v0.1</span>
        </div>
        <button
          onClick={() => setShowGallery((s) => !s)}
          className="text-sm text-neutral-400 hover:text-white"
        >
          {showGallery ? 'Dölj gallery' : 'Visa gallery'}
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 flex flex-col">
          <Chat onNewAsset={addAsset} />
        </main>
        {showGallery && (
          <aside className="w-80 border-l border-white/5 bg-[#0c0c0e]">
            <Gallery assets={assets} />
          </aside>
        )}
      </div>
    </div>
  )
}
