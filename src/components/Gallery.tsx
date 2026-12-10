import { ArrowDownToLine, ArrowUpRight, Image as ImageIcon } from 'lucide-react'
import type { Asset } from '../types'
import { getAssetBlob } from '../lib/vault'

export function Gallery({ assets, selectedId, onSelect, compact = false }: { assets: Asset[]; selectedId?: string | null; onSelect: (asset: Asset) => void; compact?: boolean }) {
  if (assets.length === 0) return <div className="gallery-empty"><ImageIcon size={20} /><span>No assets yet</span></div>
  return <div className={compact ? 'asset-grid compact' : 'asset-grid'}>
    {assets.map((asset) => <button key={asset.id} className={'asset-card ' + (selectedId === asset.id ? 'selected' : '')} onClick={() => onSelect(asset)}>
      <div className="asset-thumb"><img src={asset.imageUrl} alt={asset.prompt} loading="lazy" /><span className="asset-role">{asset.role}</span><span className="asset-open"><ArrowUpRight size={14} /></span></div>
      <div className="asset-card-meta"><strong>{asset.prompt}</strong><span>{new Date(asset.createdAt).toLocaleDateString()}</span></div>
    </button>)}
  </div>
}

export async function downloadAsset(asset: Asset) {
  const blob = await getAssetBlob(asset.id)
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'asset-' + asset.id + '.png'
  link.click()
  URL.revokeObjectURL(url)
}
