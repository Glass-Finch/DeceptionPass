/**
 * The .ward bundle. From Gemini's exporter, with the review fixes:
 *  - the anchor root is order-independent; entries sort by lamport then CID;
 *  - time is labelled as the device clock, because that is all it is;
 *  - a sealed mode wraps the same bundle under an export passphrase.
 * A plain .ward is READABLE BY ANYONE who holds the file. That is the point
 * (a clerk can open it) and the risk (so can whoever takes the laptop).
 */
import { zipSync, strToU8 } from 'fflate';
import { argon2idAsync } from '@noble/hashes/argon2';
import { te, canon, rand, concat } from '../core/bytes';
import { anchorRoot, ordered, type Stored } from '../core/ledger';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function dossier(branch: string, root: string, nodes: Stored[], at: string) {
  const rows = nodes.map(({ cid, node }) => `
    <article class="entry">
      <div class="meta"><span><b>Clock:</b> #${node.lamport}</span>
        <span><b>Device time, self-reported (UTC):</b> ${new Date(node.created_at_ms).toISOString()}</span>
        <span><b>Type:</b> ${esc(node.kind)}</span></div>
      <p class="narrative">${esc(node.text).replace(/\n/g, '<br/>')}</p>
      <p class="cid"><b>BLAKE3 CID:</b> ${cid}<br/><b>Parents:</b> ${node.parents.map((p) => p.slice(0, 16)).join(', ') || 'GENESIS'}</p>
    </article>`).join('\n');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Verified Evidence Record: ${esc(branch)}</title>
<style>body{font-family:Georgia,"Times New Roman",serif;color:#111;max-width:780px;margin:2rem auto;line-height:1.5;padding:0 1rem}
header{border-bottom:2px solid #111;padding-bottom:1rem;margin-bottom:2rem}.mono,.cid{font-family:ui-monospace,Menlo,monospace;font-size:.75rem;word-break:break-all}
.entry{border:1px solid #bbb;padding:1rem;margin-bottom:1.25rem;page-break-inside:avoid}.meta{display:flex;flex-wrap:wrap;gap:1.2rem;font-size:.85rem;color:#333}
.cid{color:#444;background:#f4f4f4;padding:.5rem;margin-top:.75rem}.note{font-size:.85rem;color:#333}@media print{body{margin:.5in}}</style></head><body>
<header><h1>Verified Chronological Evidence Record</h1>
<p><b>Timeline:</b> ${esc(branch)} &nbsp;|&nbsp; <b>Entries:</b> ${nodes.length}</p><p><b>Exported (UTC):</b> ${esc(at)}</p>
<p class="mono"><b>Anchor root (BLAKE3):</b> ${root}</p>
<p class="note">Each entry's identifier is the BLAKE3 hash of its exact contents; altering any character changes the identifier. Entry times are the recording device's own clock and are not independently proven. The file dag/nodes.canonical.jsonl lets anyone recompute every identifier.</p></header>
${rows}</body></html>`;
}

export function buildWard(branch: string, all: Stored[], generatedAt = new Date().toISOString()): Uint8Array {
  const nodes = ordered(all);
  const root = anchorRoot(nodes.map((n) => n.cid)) ?? '';
  const manifest = {
    format: 'ward-bundle/v1', timeline: branch, generated_at: generatedAt, node_count: nodes.length,
    anchor_root: root, hash_algorithm: 'BLAKE3',
    cid_rule: "blake3('sp:node:v2\\n' + canonical_json(node))",
    root_rule: "blake3('sp:anchor:v2\\n' + sorted_unique_cids.join('\\n'))",
    time_note: 'created_at_ms is the device clock (self-reported)',
    files: { dag: 'dag/nodes.canonical.jsonl', dossier: 'dossier/printable-evidence-record.html' },
  };
  return zipSync({
    'manifest.json': strToU8(JSON.stringify(manifest, null, 2)),
    'dag/nodes.canonical.jsonl': strToU8(nodes.map((n) => canon(n)).join('\n')),
    'dossier/printable-evidence-record.html': strToU8(dossier(branch, root, nodes, generatedAt)),
  }, { level: 6 });
}

const MAGIC = te.encode('DPWARD2\n');
const EXPORT_KDF = { m: 19456, t: 2, p: 1 };
async function exportKey(pass: string, salt: Uint8Array, k: { m: number; t: number; p: number }) {
  const raw = await argon2idAsync(te.encode(pass.normalize('NFKC')), salt, { ...k, dkLen: 32 });
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
/** magic(8) | salt(16) | m,t,p as u32 LE (12) | iv(12) | AES-GCM(bundle). Everything before the ciphertext is AAD. */
export async function sealWard(bundle: Uint8Array, pass: string, kdf = EXPORT_KDF): Promise<Uint8Array> {
  const salt = rand(16), iv = rand(12), params = new Uint8Array(12);
  const dv = new DataView(params.buffer); dv.setUint32(0, kdf.m, true); dv.setUint32(4, kdf.t, true); dv.setUint32(8, kdf.p, true);
  const head = concat(MAGIC, salt, params, iv);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: head }, await exportKey(pass, salt, kdf), bundle));
  return concat(head, ct);
}
export async function openSealedWard(file: Uint8Array, pass: string): Promise<Uint8Array> {
  const n = MAGIC.length, H = n + 16 + 12 + 12;
  if (file.length < H + 16 || !MAGIC.every((b, i) => file[i] === b)) throw new Error('not a sealed .ward');
  const dv = new DataView(file.buffer, file.byteOffset + n + 16, 12);
  const kdf = { m: dv.getUint32(0, true), t: dv.getUint32(4, true), p: dv.getUint32(8, true) };
  if (kdf.m > 1 << 21 || kdf.t > 16 || kdf.p !== 1 || kdf.m < 8) throw new Error('sealed .ward has unreasonable key parameters');
  const key = await exportKey(pass, file.subarray(n, n + 16), kdf);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: file.subarray(H - 12, H), additionalData: file.subarray(0, H) }, key, file.subarray(H)));
}
