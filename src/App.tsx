import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUpRight, Box, Check, ChevronDown, FolderOpen, Grid2X2, Layers3, PanelLeftClose, PanelLeftOpen, Plus, Search, Settings2, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react'
import { Chat } from './components/Chat'
import { Gallery } from './components/Gallery'
import { listAssets } from './lib/vault'
import type { Asset } from './types'

type View = 'create' | 'library' | 'styles'

const styles = [
  { id: 'dark-fantasy', name: 'Dark fantasy', note: 'Painterly · dramatic · tactile', colors: ['#17131b', '#a34d35', '#d2a56d', '#5a6870'] },
  { id: 'stylized-3d', name: 'Stylized 3D', note: 'Sculpted · soft light · premium', colors: ['#18252b', '#e58d55', '#d8c8a9', '#607e76'] },
  { id: 'pixel-art', name: 'Pixel art', note: 'Readable · limited palette · crisp', colors: ['#151b2a', '#e7a65a', '#a8c68b', '#8d82b7'] },
]

export default function App() {
  const [view, setView] = useState<View>('create')
  const [assets, setAssets] = useState<Asset[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [ready, setReady] = useState(false)
  const [serviceStatus, setServiceStatus] = useState<'checking' | 'ready' | 'missing' | 'offline'>('checking')

  useEffect(() => {
    let active = true
    listAssets().then((items) => {
      if (!active) return
      setAssets(items)
      setReady(true)
    }).catch(() => setReady(true))
    return () => { active = false }
  }, [])

  useEffect(() => {
    fetch('/api/health').then(async (response) => {
      if (!response.ok) throw new Error('Service unavailable')
      const health = await response.json() as { aiConfigured?: boolean }
      setServiceStatus(health.aiConfigured ? 'ready' : 'missing')
    }).catch(() => setServiceStatus('offline'))
  }, [])

  const selected = useMemo(() => assets.find((asset) => asset.id === selectedId) ?? assets[0] ?? null, [assets, selectedId])
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return query ? assets.filter((asset) => (asset.prompt + ' ' + asset.role).toLowerCase().includes(query)) : assets
  }, [assets, search])

  function addAsset(asset: Asset) {
    setAssets((current) => [asset, ...current.filter((item) => item.id !== asset.id)])
    setSelectedId(asset.id)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle navigation">
            {sidebarOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
          </button>
          <div className="brand-mark"><Sparkles size={17} strokeWidth={2.2} /></div>
          <div className="brand-name">asset<span>studio</span></div>
          <div className="brand-divider" />
          <span className="workspace-label">CREATIVE ENGINE</span>
        </div>
        <div className="topbar-right">
          <div className="system-status"><span className={"status-dot " + (serviceStatus === "offline" ? "offline" : serviceStatus === "missing" ? "warning" : "")} /> {serviceStatus === "checking" ? "Checking engine…" : serviceStatus === "ready" ? "AI engine connected" : serviceStatus === "missing" ? "AI key not configured" : "Engine unavailable"}</div>
          <button className="avatar-button" aria-label="Workspace settings"><Settings2 size={16} /></button>
        </div>
      </header>

      <div className="app-body">
        {sidebarOpen && <aside className="sidebar">
          <div className="workspace-switcher">
            <div className="workspace-icon">N</div>
            <div className="workspace-copy"><strong>Neuralwiz</strong><span>Personal workspace</span></div>
            <ChevronDown size={14} className="muted-icon" />
          </div>
          <div className="nav-caption">WORKSPACE</div>
          <nav className="primary-nav">
            <button className={view === 'create' ? 'nav-item active' : 'nav-item'} onClick={() => setView('create')}><WandSparkles size={16} /> Create <span className="nav-shortcut">⌘ K</span></button>
            <button className={view === 'library' ? 'nav-item active' : 'nav-item'} onClick={() => setView('library')}><FolderOpen size={16} /> Asset library <span className="nav-count">{assets.length}</span></button>
            <button className={view === 'styles' ? 'nav-item active' : 'nav-item'} onClick={() => setView('styles')}><Layers3 size={16} /> Style bibles</button>
          </nav>
          <div className="sidebar-section-head"><span className="nav-caption">RECENT ASSETS</span><button className="tiny-icon" onClick={() => setView('library')} aria-label="View all assets"><ArrowUpRight size={13} /></button></div>
          <div className="recent-list">
            {assets.slice(0, 5).map((asset) => <button key={asset.id} className={selectedId === asset.id ? 'recent-item selected' : 'recent-item'} onClick={() => { setSelectedId(asset.id); setView('library') }}>
              <img src={asset.imageUrl} alt="" /><span>{asset.prompt}</span>
            </button>)}
            {assets.length === 0 && <p className="empty-sidebar">Your creative history will appear here.</p>}
          </div>
          <div className="sidebar-bottom">
            <div className="engine-card"><div className="engine-icon"><Activity size={15} /></div><div><strong>Asset engine</strong><span>{serviceStatus === "ready" ? "Grok Imagine · Connected" : serviceStatus === "missing" ? "Worker ready · AI key missing" : serviceStatus === "checking" ? "Checking Worker…" : "Worker connection unavailable"}</span></div><span className="engine-pulse" /></div>
            <div className="profile-row"><div className="profile-avatar">N</div><div><strong>Neuralwiz</strong><span>Studio owner</span></div><button className="tiny-icon"><Settings2 size={14} /></button></div>
          </div>
        </aside>}

        <main className="main-panel">
          <div className="page-toolbar">
            <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{view === 'create' ? 'Create' : view === 'library' ? 'Asset library' : 'Style bibles'}</strong></div>
            <div className="toolbar-actions">
              <span className="private-label"><ShieldCheck size={13} /> Local workspace</span>
              <button className="new-button" onClick={() => setView('create')}><Plus size={15} /> New asset</button>
            </div>
          </div>

          {view === 'create' && <div className="create-view">
            <section className="hero-heading">
              <div className="eyebrow"><span className="eyebrow-line" /> AUTONOMOUS ASSET PRODUCTION</div>
              <h1>Make something<br /><em>extraordinary.</em></h1>
              <p>Describe what your world needs. Your creative agent plans the art direction, generates the asset and prepares it for production.</p>
            </section>
            <div className="create-grid">
              <section className="creation-column">
                <Chat onNewAsset={addAsset} />
                <div className="capability-row">
                  <div><Box size={15} /><span>Game-ready concepts</span></div>
                  <div><Grid2X2 size={15} /><span>Consistent art direction</span></div>
                  <div><Check size={15} /><span>Saved to your library</span></div>
                </div>
              </section>
              <aside className="preview-column">
                <div className="panel-heading"><div><span className="section-kicker">YOUR OUTPUT</span><h2>Latest creations</h2></div><button className="text-button" onClick={() => setView('library')}>View library <ArrowUpRight size={13} /></button></div>
                {!ready ? <div className="preview-empty"><div className="loader-ring" /><span>Opening your studio…</span></div> : assets.length > 0 ? <Gallery assets={assets.slice(0, 4)} selectedId={selectedId} onSelect={(asset) => { setSelectedId(asset.id); setView('library') }} compact /> : <div className="preview-empty"><div className="empty-art"><Sparkles size={25} /></div><strong>Your canvas is waiting.</strong><span>Your generated assets will appear here.</span><button className="subtle-button" onClick={() => document.querySelector<HTMLTextAreaElement>('#asset-prompt')?.focus()}>Start creating <ArrowUpRight size={13} /></button></div>}
                <div className="pipeline-card"><div className="pipeline-top"><span className="section-kicker">PRODUCTION PIPELINE</span><span className="pipeline-live"><span className="status-dot" /> READY</span></div><div className="pipeline-steps"><div className="pipeline-step complete"><span>01</span><strong>Understand</strong></div><div className="pipeline-connector" /><div className="pipeline-step complete"><span>02</span><strong>Art direct</strong></div><div className="pipeline-connector" /><div className="pipeline-step"><span>03</span><strong>Generate</strong></div><div className="pipeline-connector" /><div className="pipeline-step"><span>04</span><strong>Deliver</strong></div></div></div>
              </aside>
            </div>
          </div>}

          {view === 'library' && <div className="library-view">
            <div className="library-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR CREATIVE IP</div><h1>Asset library<span className="heading-count">{assets.length.toString().padStart(2, '0')}</span></h1><p>Every creation, kept close and ready to build on.</p></div><button className="new-button" onClick={() => setView('create')}><Plus size={15} /> Create asset</button></div>
            <div className="library-controls"><div className="search-field"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your assets…" /></div><span className="library-sort">Recently created <ChevronDown size={13} /></span></div>
            {filtered.length > 0 ? <Gallery assets={filtered} selectedId={selected?.id ?? null} onSelect={(asset) => setSelectedId(asset.id)} /> : <div className="library-empty"><div className="empty-art"><FolderOpen size={24} /></div><strong>{assets.length ? 'No matching assets' : 'Your library starts here'}</strong><span>{assets.length ? 'Try another search.' : 'Create your first asset and it will be saved in this browser.'}</span><button className="subtle-button" onClick={() => setView('create')}>Create your first asset <ArrowUpRight size={13} /></button></div>}
          </div>}

          {view === 'styles' && <div className="styles-view"><div className="eyebrow"><span className="eyebrow-line" /> ART DIRECTION SYSTEM</div><h1>Style bibles</h1><p className="styles-intro">Keep every asset in the same visual universe. Choose a direction to guide future generations.</p><div className="style-grid">{styles.map((style) => <article className="style-card" key={style.id}><div className="style-art" style={{ background: 'linear-gradient(135deg, #17151b, #29232a)' }}><div className="style-orbit" /><div className="style-symbol">{style.id === 'pixel-art' ? <Grid2X2 size={34} /> : style.id === 'stylized-3d' ? <Box size={38} /> : <Sparkles size={36} />}</div><div className="palette">{style.colors.map((color) => <i key={color} style={{ background: color }} />)}</div></div><div className="style-card-copy"><div><h3>{style.name}</h3><span>{style.note}</span></div><button className="tiny-icon" onClick={() => setView('create')} aria-label={'Use ' + style.name}><ArrowUpRight size={15} /></button></div></article>)}</div><div className="style-note"><Sparkles size={16} /><span>Style bibles are visual direction presets in this first release. Persistent editable team-wide bibles are part of the next production layer.</span></div></div>}
          <footer className="app-footer"><span>ASSET STUDIO <span className="footer-dot">·</span> CREATIVE ENGINE</span><span>Built for worlds worth exploring.</span></footer>
        </main>

        {view === 'library' && selected && <aside className="inspector"><div className="inspector-head"><span className="section-kicker">ASSET INSPECTOR</span><span className="inspector-status"><span className="status-dot" /> SAVED</span></div><div className="inspector-image"><img src={selected.imageUrl} alt={selected.prompt} /></div><div className="inspector-content"><span className="role-tag">{selected.role}</span><h2>{selected.prompt}</h2><p>Created {new Date(selected.createdAt).toLocaleString()}</p><div className="metadata-block"><span>ASSET ID</span><code>{selected.id.slice(0, 18)}…</code></div><div className="metadata-block"><span>GENERATION BRIEF</span><p>{String(selected.metadata?.brief ?? 'No additional brief saved.')}</p></div><a className="inspector-download" href={selected.imageUrl} download={'asset-' + selected.id + '.png'}><ArrowUpRight size={14} /> Open / save original</a></div></aside>}
      </div>
    </div>
  )
}
