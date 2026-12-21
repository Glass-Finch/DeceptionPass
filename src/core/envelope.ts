import { te, td, rand, canon } from './bytes';
/** AES-256-GCM. The row's identity is bound in as AAD, so a sealed row cannot be moved under another id. */
export async function seal(key: CryptoKey, aad: string, value: unknown): Promise<Uint8Array> {
  const iv = rand(12);
  const ct = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: te.encode(aad) }, key, te.encode(canon(value))));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  return out;
}
export async function open<T>(key: CryptoKey, aad: string, env: Uint8Array): Promise<T> {
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: env.subarray(0, 12), additionalData: te.encode(aad) }, key, env.subarray(12));
  return JSON.parse(td.decode(pt)) as T;
}
