import { useState } from 'react'
import { Chat } from './components/Chat'
import { Gallery } from './components/Gallery'
import type { Asset } from './types'
import { Sparkles, PanelRightClose, PanelRightOpen } from 'lucide-react'

export default function App() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [showGallery, setShowGallery] = useState(true)

  function addAsset(a: Asset) {
    setAssets((prev) => [a, ...prev])
  }

  return (
    <div className="h-screen flex flex-col bg-[#09090b]">
      <header className="h-14 border-b border-white/[0.06] flex items-center justify-between px-5 shrink-0 bg-[#09090b]/80 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#ff6b35] to-[#ff8a5b] flex items-center justify-center shadow-lg shadow-[#ff6b35]/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-medium tracking-tight text-[15px]">Asset Studio</span>
          <span className="text-[11px] text-neutral-500 mono px-1.5 py-0.5 rounded bg-white/5">v0.2</span>
        </div>
        <button
          onClick={() => setShowGallery((s) => !s)}
          className="text-neutral-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
          title={showGallery ? 'Dölj gallery' : 'Visa gallery'}
        >
          {showGallery ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 flex flex-col min-w-0">
          <Chat onNewAsset={addAsset} />
        </main>
        {showGallery && (
          <aside className="w-[340px] border-l border-white/[0.06] bg-[#09090b] flex flex-col shrink-0">
            <Gallery assets={assets} />
          </aside>
        )}
      </div>
    </div>
  )
}
