/** The whole vault is one opaque value in IndexedDB. Reads and writes are atomic. */
const DB = 'scratchpad-cache', STORE = 'drafts', KEY = 'snapshot', DRAWN = 'order';
function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error ?? new Error('storage refused'));
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise<T>((res, rej) => {
    const t = d.transaction(STORE, mode); const q = fn(t.objectStore(STORE));
    t.oncomplete = () => { d.close(); res(q.result); };
    t.onerror = t.onabort = () => { d.close(); rej(t.error ?? new Error('storage write failed')); };
  });
}
export const loadBlob = async () => ((await tx('readonly', (s) => s.get(KEY))) as Uint8Array | undefined) ?? null;
export const storeBlob = async (b: Uint8Array) => { await tx('readwrite', (s) => s.put(b, KEY)); };
/** Which question cards were drawn: five small numbers, the same whether one vault exists or two. */
export const loadDraw = async () => (await tx('readonly', (s) => s.get(DRAWN))) as unknown;
export const storeDraw = async (d: Uint8Array | null) => { if (d) await tx('readwrite', (s) => s.put(d, DRAWN)); else await tx('readwrite', (s) => s.delete(DRAWN)); };
