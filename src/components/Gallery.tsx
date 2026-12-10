import type { Asset } from '../types'

export function Gallery({ assets }: { assets: Asset[] }) {
  if (assets.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-neutral-500 text-sm">
        Genererade assets dyker upp här.
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <h2 className="text-xs uppercase tracking-wider text-neutral-500 mb-3">Assets</h2>
      <div className="grid grid-cols-2 gap-3">
        {assets.map((a) => (
          <div key={a.id} className="group relative rounded-xl overflow-hidden border border-white/5 bg-[#16161a]">
            <img src={a.imageUrl} alt={a.prompt} className="w-full aspect-square object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex items-end">
              <p className="text-xs text-white line-clamp-2">{a.prompt}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
