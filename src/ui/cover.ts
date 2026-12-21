/**
 * The cover: a plain notes page that is what it looks like until you knock. It is a
 * convenience for a glance at the screen, not a lock. The passphrase is the lock.
 *
 * Two ways in: type the knock on its own line and press Enter, or press and hold the word
 * count for a second and a half (three quick taps also works).
 *
 * The knock is stored as a keyed hash, so reading the shipped files does not hand it over.
 * It is a short phrase, so anyone who guesses it can confirm it. This hides it from grep and
 * a casual look, not from someone who works at it.
 *
 * A half-typed knock is never saved: only finished lines are written while typing, and when
 * the pad loses focus an unfinished last line is written only if it could not be a knock.
 */
import { blake3 } from '@noble/hashes/blake3';
import { te, hex } from '../core/bytes';

const DIGEST = '8b256cd3c0c794630719e700fcab34bb3dde4eb1325b23675f35b2f2f8dcecda';
export const isKnock = (line: string) => hex(blake3(te.encode(line.trim()), { context: 'sp:knock' })) === DIGEST;
/** What is safe to keep when focus leaves: drop a last line that is, or might be turning into, a knock. */
export function safeToStore(value: string): string {
  const cut = value.lastIndexOf('\n') + 1, last = value.slice(cut);
  return last.trimStart().startsWith(':') || isKnock(last) ? value.slice(0, cut) : value;
}

const KEY = 'scratchpad_v1', FIRST = 'Groceries\n- coffee filters\n- butter\n- tortillas\n';
export const padText = () => { try { return localStorage.getItem(KEY) ?? FIRST; } catch { return FIRST; } };
const write = (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* the pad still works unsaved */ } };
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
const words = (t: string) => { const s = t.trim(); return `${s ? s.split(/\s+/).length : 0} words`; };
const stamp = () => new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

/** The same page as a still picture, laid over the app the instant the tab is hidden. */
export const coverStill = () => `<div class="pad"><div class="pad-head"><h1>Scratchpad</h1><span id="wc">${words(padText())}</span></div>
  <div class="pad-meta"><span>${stamp()}</span></div><pre>${esc(padText())}</pre></div>`;

export function mountCover(root: HTMLElement, onReveal: () => void) {
  document.title = 'Scratchpad';
  root.innerHTML = `<div class="pad" id="padpage"><div class="pad-head"><h1>Scratchpad</h1><span id="wc"></span></div>
    <div class="pad-meta"><span>${stamp()}</span></div>
    <textarea id="pad" aria-label="Notes" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore></textarea></div>`;
  const pad = document.getElementById('pad') as HTMLTextAreaElement, wc = document.getElementById('wc')!, page = document.getElementById('padpage')!;
  pad.value = padText();
  const count = () => { wc.textContent = words(pad.value); };
  count();
  let done = false;
  const reveal = () => {
    if (done) return; done = true; pad.blur();
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (calm) return onReveal();
    page.classList.add('swing'); window.setTimeout(onReveal, 400);   // the page swings open like a door
  };
  const finished = () => pad.value.slice(0, pad.value.lastIndexOf('\n') + 1);
  pad.oninput = () => {
    if (pad.value.endsWith('\n')) {
      const lines = pad.value.slice(0, -1).split('\n');
      if (isKnock(lines[lines.length - 1])) { lines.pop(); pad.value = lines.length ? lines.join('\n') + '\n' : ''; write(pad.value); return reveal(); }
    }
    write(finished()); count();
  };
  pad.onblur = () => { if (!done) write(safeToStore(pad.value)); };
  let taps = 0, tapTimer = 0, hold = 0;
  wc.onclick = () => { clearTimeout(tapTimer); if (++taps >= 3) return reveal(); tapTimer = window.setTimeout(() => (taps = 0), 600); };
  const press = () => { clearTimeout(hold); hold = window.setTimeout(reveal, 1500); }, release = () => clearTimeout(hold);
  wc.addEventListener('pointerdown', press); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) wc.addEventListener(n, release);
  wc.addEventListener('contextmenu', (e) => e.preventDefault());
}
