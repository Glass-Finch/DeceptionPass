/** The evidence ledger: content-addressed nodes on a branching timeline. */
import { blake3 } from '@noble/hashes/blake3';
import { te, hex, b64, rand, canon } from './bytes';

export interface Tag { t: string; n: number }
export interface LedgerNode {
  v: 1;
  kind: string;
  text: string;
  tags: Tag[];
  parents: string[];
  branch: string;
  lamport: number;
  created_at_ms: number;   // device clock. Self-reported; only an anchor proves time.
  salt: string;            // 16 random bytes, so equal text never yields equal CIDs
}
export interface Stored { cid: string; node: LedgerNode }

export const cidOf = (node: LedgerNode) => hex(blake3(te.encode('sp:node:v2\n' + canon(node))));

/** Pythagorean reduction, master numbers kept. */
export function gematria(s: string): number {
  let t = 0;
  for (const c of s.toUpperCase()) if (c >= 'A' && c <= 'Z') t += ((c.charCodeAt(0) - 65) % 9) + 1;
  while (t > 9 && t !== 11 && t !== 22 && t !== 33) t = String(t).split('').reduce((a, d) => a + +d, 0);
  return t;
}
export function makeNode(kind: string, text: string, tagStr: string, branch: string, head: Stored | null): Stored {
  const tags = tagStr.split(',').map((s) => s.trim()).filter(Boolean).map((t) => ({ t, n: gematria(t) }));
  const node: LedgerNode = {
    v: 1, kind, text, tags, branch,
    parents: head ? [head.cid] : [],
    lamport: head ? head.node.lamport + 1 : 1,
    created_at_ms: Date.now(),
    salt: b64(rand(16)),
  };
  return { cid: cidOf(node), node };
}
/** Order never changes the root: CIDs are sorted first. */
export function anchorRoot(cids: string[]): string | null {
  if (!cids.length) return null;
  return hex(blake3(te.encode('sp:anchor:v2\n' + [...new Set(cids)].sort().join('\n'))));
}
export function verify(all: Stored[]) {
  const have = new Map(all.map((s) => [s.cid, s]));
  const broken: string[] = [];
  for (const s of all) {
    if (cidOf(s.node) !== s.cid) broken.push(s.cid.slice(0, 12) + ' (altered)');
    for (const p of s.node.parents) {
      const parent = have.get(p);
      if (!parent) broken.push(s.cid.slice(0, 12) + ' (lost parent)');
      else if (s.node.lamport <= parent.node.lamport) broken.push(s.cid.slice(0, 12) + ' (clock runs backwards)');
    }
  }
  return { total: all.length, broken };
}
/** Stable order for display and export: lamport, then CID as the tie-break. */
export const ordered = (all: Stored[]) =>
  [...all].sort((a, b) => a.node.lamport - b.node.lamport || (a.cid < b.cid ? -1 : a.cid > b.cid ? 1 : 0));
/** Everything a timeline rests on: walk parents back from its tip. A fork inherits its history. */
export function lineage(all: Stored[], tip: string | null): Stored[] {
  const by = new Map(all.map((s) => [s.cid, s])); const seen = new Set<string>(); const out: Stored[] = [];
  const stack = tip ? [tip] : [];
  while (stack.length) { const c = stack.pop()!; if (seen.has(c)) continue; seen.add(c); const s = by.get(c); if (!s) continue; out.push(s); stack.push(...s.node.parents); }
  return ordered(out);
}
