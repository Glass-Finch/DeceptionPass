/**
 * The cover: a plain notepad that is what it looks like until you type the knock on its own
 * line and press Enter. It is a convenience for a glance at the screen, not a lock. The
 * passphrase is the lock.
 *
 * The knock is stored as a keyed hash, so reading the shipped files does not hand it over.
 * Be clear about the limit: it is a short phrase, so anyone who guesses it can confirm it.
 * This hides it from grep and a casual look, not from someone who works at it.
 *
 * A half-typed knock is not saved while you are still typing. Whole lines are saved as you
 * finish them, the unfinished last line only when the pad loses focus.
 */
import { blake3 } from '@noble/hashes/blake3';
import { te, hex } from '../core/bytes';

const DIGEST = '8b256cd3c0c794630719e700fcab34bb3dde4eb1325b23675f35b2f2f8dcecda';
export const isKnock = (line: string) => hex(blake3(te.encode(line.trim()), { context: 'sp:knock' })) === DIGEST;

const KEY = 'scratchpad_v1';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* the pad still works unsaved */ } };

export function mountCover(root: HTMLElement, onReveal: () => void) {
  document.title = 'Scratchpad';
  root.innerHTML = `<div class="wrap" style="max-width:640px;padding-top:1.5rem">
    <header style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:1rem">
      <h1 style="font-size:1.1rem;margin:0;font-family:var(--b)">Scratchpad</h1>
      <span id="wc" style="font-size:.8rem;color:var(--muted);user-select:none"></span></header>
    <textarea id="pad" aria-label="Notes" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore style="width:100%;min-height:70vh;line-height:1.6"></textarea></div>`;
  const pad = document.getElementById('pad') as HTMLTextAreaElement, wc = document.getElementById('wc')!;
  pad.value = read() ?? 'Groceries:\n- coffee filters\n- butter\n- tortillas\n';
  const count = () => { const t = pad.value.trim(); wc.textContent = `${t ? t.split(/\s+/).length : 0} words`; };
  count();
  let done = false;
  const reveal = () => { if (done) return; done = true; window.removeEventListener('keydown', onKey); onReveal(); };
  const finished = () => pad.value.slice(0, pad.value.lastIndexOf('\n') + 1);
  pad.oninput = () => {
    if (pad.value.endsWith('\n')) {
      const lines = pad.value.slice(0, -1).split('\n');
      if (isKnock(lines[lines.length - 1])) { lines.pop(); pad.value = lines.length ? lines.join('\n') + '\n' : ''; write(pad.value); return reveal(); }
    }
    write(finished()); count();
  };
  pad.onblur = () => write(pad.value);
  let taps = 0, timer = 0;
  wc.onclick = () => { clearTimeout(timer); if (++taps >= 3) return reveal(); timer = window.setTimeout(() => (taps = 0), 600); };
  const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') { e.preventDefault(); reveal(); } };
  window.addEventListener('keydown', onKey);
}
