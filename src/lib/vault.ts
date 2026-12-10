import type { Asset } from '../types'

const DB_NAME = 'asset-studio-vault'
const STORE = 'assets'
const VERSION = 1

interface StoredAsset { asset: Asset; blob: Blob }

function openVault(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'asset.id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open the local asset vault.'))
  })
}

export async function saveAsset(asset: Asset, blob: Blob): Promise<Asset> {
  const db = await openVault()
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite')
    transaction.objectStore(STORE).put({ asset: { ...asset, imageUrl: '' }, blob } satisfies StoredAsset)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not save this asset.'))
    transaction.onabort = () => reject(transaction.error ?? new Error('Asset save was cancelled.'))
  })
  db.close()
  return { ...asset, imageUrl: URL.createObjectURL(blob) }
}

export async function listAssets(): Promise<Asset[]> {
  const db = await openVault()
  const records = await new Promise<StoredAsset[]>((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
    request.onsuccess = () => resolve(request.result as StoredAsset[])
    request.onerror = () => reject(request.error ?? new Error('Could not read the asset library.'))
  })
  db.close()
  return records.sort((a, b) => b.asset.createdAt.localeCompare(a.asset.createdAt)).map(({ asset, blob }) => ({ ...asset, imageUrl: URL.createObjectURL(blob) }))
}

export async function getAssetBlob(id: string): Promise<Blob | null> {
  const db = await openVault()
  const record = await new Promise<StoredAsset | undefined>((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(id)
    request.onsuccess = () => resolve(request.result as StoredAsset | undefined)
    request.onerror = () => reject(request.error ?? new Error('Could not read this asset.'))
  })
  db.close()
  return record?.blob ?? null
}
