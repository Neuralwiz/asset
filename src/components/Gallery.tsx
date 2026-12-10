import type { Asset } from '../types'

export function Gallery({ assets }: { assets: Asset[] }) {
  if (assets.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-neutral-500 text-sm px-6 text-center">
        Genererade assets dyker upp här.
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="sticky top-0 z-10 bg-[#09090b]/90 backdrop-blur-md px-4 py-3 border-b border-white/[0.06]">
        <h2 className="text-[11px] uppercase tracking-[0.12em] text-neutral-500 font-medium">Assets</h2>
      </div>
      <div className="p-3 grid grid-cols-2 gap-2.5">
        {assets.map((a) => (
          <div
            key={a.id}
            className="group relative rounded-xl overflow-hidden border border-white/[0.06] bg-[#121214] hover:border-white/15 transition-colors"
          >
            <img
              src={a.imageUrl}
              alt={a.prompt}
              className="w-full aspect-square object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex items-end">
              <p className="text-[11px] text-white leading-snug line-clamp-3">{a.prompt}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
