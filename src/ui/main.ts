import { b64 } from '../core/bytes';
import { calibrate, fingerprints, zeroRing, type Keyring } from '../core/keyring';
import { createContainer, unlock, openWithDk, saveSlot, rewrapSlot, kdfOf, isContainer, SIZE } from '../core/container';
import './app.css';
import { loadBlob, storeBlob, loadDraw, storeDraw } from '../store/kv';
import { CARDS, DRAW, fold, phraseFrom, weakness, thin, thinDraw, packDraw, unpackDraw } from '../core/deck';
import { splashHtml, disguised, setDisguised, CAT_SAYS } from './splash';
import { whereHtml, whoHtml, allHtml, prepHtml, tellHtml, tellText, smsUrl, mailUrl, TELL, DIRECT, sayHtml, walkHtml, route, cardAt, SAY, WALK, type Lang, type Place, type Who } from './saythis';
import { mountCover, coverStill } from './cover';
import { scene } from './scene';
import { TRIAGE, TRIAGE_IDS } from './triage';
import { startKennyDrill, attemptKennyResurrection, dryRunRealShards, type KennySession } from '../core/kenny';
import { split, combine, encodeShare, decodeShare } from '../core/shamir';
import { makeNode, anchorRoot, verify, lineage, type Stored } from '../core/ledger';
import { buildWard, sealWard } from '../export/ward';
import { AI_PRESETS, read as aiRead, isLocal, type AiConfig } from '../ai/provider';
import { PLAYS } from './plays';
import { attachDeadManLock, type DeadMan } from './lock';

/* ---------- state ---------- */
interface Branches { cur: string; b: Record<string, { name: string; tip: string | null }> }
interface Rec { id: string; type: string; title: string; f: Record<string, string>; updated: number }
interface State { nodes: Stored[]; branches: Branches; recs: Rec[]; ai: AiConfig | null; checks?: string[] }
let blob: Uint8Array | null = null, slot: 0 | 1 = 0, ring: Keyring | null = null;
const freshState = (): State => ({ nodes: [], branches: { cur: 'main', b: { main: { name: 'main', tip: null } } }, recs: [], ai: null, checks: [] });
const today = () => { const d = new Date(), z = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };   // local date, not UTC
let nodes: Stored[] = [], branches: Branches = { cur: 'main', b: { main: { name: 'main', tip: null } } };
let recs: Rec[] = [], ai: AiConfig | null = null, checks: string[] = [], tab = 'ledger';
/** The cards drawn on this device, when it remembers them. Card numbers only. */
let drawn: number[] | null = null;
/** Kept on every text field: phone keyboards and password managers must not learn passphrase words. */
const NOKB = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore';

/**
 * Passphrase fields are text fields drawn as dots, where the browser can do that. A real password
 * field makes phones offer to save the phrase to a keychain whatever we ask. Where dots cannot be
 * drawn on a text field, it falls back to a password field so the phrase is never shown by accident.
 */
const DOTS = typeof CSS !== 'undefined' && CSS.supports?.('-webkit-text-security', 'disc');
const PWT = DOTS ? 'text' : 'password';
const peek = DOTS ? '<button type="button" class="peek" data-peek>Show what I typed</button>' : '';
function wirePeek() { root.querySelectorAll<HTMLElement>('[data-peek]').forEach((b) => (b.onclick = () => {
  const on = b.textContent!.startsWith('Show'); root.querySelectorAll('input.pw').forEach((i) => i.classList.toggle('plain', on));
  b.textContent = on ? 'Hide what I typed' : 'Show what I typed'; })); }

const root = document.getElementById('root')!;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
let tt = 0;
function toast(m: string) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = window.setTimeout(() => t.classList.remove('show'), 1800); }
async function copy(s: string) { try { await navigator.clipboard.writeText(s); toast('Copied'); } catch { toast('Select the text to copy'); } }
function download(bytes: Uint8Array, name: string, type = 'application/octet-stream') {
  const url = URL.createObjectURL(new Blob([bytes], { type })); const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ---------- persistence ---------- */
/** The whole vault is written at once, so a save either lands completely or not at all. */
async function save() { blob = await saveSlot(blob!, slot, ring!, { nodes, branches, recs, ai, checks } satisfies State); await storeBlob(blob); }
function adopt(o: { slot: 0 | 1; ring: Keyring; state: State }) { slot = o.slot; ring = o.ring; ({ nodes, branches, recs, ai } = o.state); checks = o.state.checks ?? []; }
async function addNode(kind: string, text: string, tags: string) {
  const tip = branches.b[branches.cur].tip;
  const head = tip ? nodes.find((n) => n.cid === tip) ?? null : null;
  const s = makeNode(kind, text, tags, branches.cur, head);
  nodes.push(s); branches.b[branches.cur].tip = s.cid; await save();
}

/* ---------- lock screens ---------- */
function lockShell(inner: string) {
  document.title = disguised() ? 'Scratchpad' : 'Deception Pass';
  root.innerHTML = `<div class="gate"><div class="hero">${scene('hero')}<div class="mark"><h1>Deception Pass</h1><p class="coords">48°24′N 122°39′W</p></div></div>
    <div class="wrap"><div class="lockcard">${inner}</div></div></div>`;
  wirePeek();
}
function fatal(msg: string) { lockShell(`<p>${esc(msg)}</p>`); }

/** One answer field per drawn card. The question is the label and the only hint there is. */
const answerFields = (draw: number[], p: string) => draw.map((c, i) =>
  `<label class="fld q k${(c % 8) + 1}" for="${p}${i}"><b>${i + 1}</b>${esc(CARDS[c])}</label><input ${NOKB} type="${PWT}" class="pw" id="${p}${i}">`).join('');
const answersOf = (p: string) => Array.from({ length: DRAW }, (_, i) => $<HTMLInputElement>(p + i).value);
const clearAnswers = (p: string) => { for (let i = 0; i < DRAW; i++) $<HTMLInputElement>(p + i).value = ''; };

/** Step one of making a vault, and the way back in when this device has forgotten the draw: pick cards, in order. */
function showDeck(title: string, lead: string, done: (draw: number[]) => void, back?: [string, () => void]) {
  const draw: number[] = [];
  lockShell(`<h2>${title}</h2><p>${lead}</p>
    <div class="deck" id="deck">${CARDS.map((q, i) => `<button type="button" class="qcard k${(i % 8) + 1}" data-c="${i}"><i></i><span>${esc(q)}</span></button>`).join('')}</div>
    <button class="act full" id="go" disabled>Pick ${DRAW} cards</button>
    <div class="alt">${back ? `<a href="#" id="bk">${back[0]}</a>` : ''}</div>`);
  const paint = () => {
    root.querySelectorAll<HTMLElement>('.qcard').forEach((b) => { const n = draw.indexOf(+b.dataset.c!); b.classList.toggle('on', n >= 0); b.querySelector('i')!.textContent = n >= 0 ? String(n + 1) : ''; });
    const why = thinDraw(draw);
    const g = $<HTMLButtonElement>('go'); g.disabled = !!why; g.textContent = why ?? 'These are my cards';
  };
  $('deck').onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.qcard'); if (!b) return;
    const c = +b.dataset.c!, at = draw.indexOf(c);
    if (at >= 0) draw.splice(at, 1); else if (draw.length < DRAW) draw.push(c);
    paint();
  };
  $('go').onclick = () => done([...draw]);
  if (back) $('bk').onclick = (e) => { e.preventDefault(); back[1](); };
}

function showCreate() {
  showDeck('Draw your five', `Pick ${DRAW} cards in the order you want to be asked. Your answers, in that order, become the key. Pick memories from before them, or ones you never told anyone. Answer with the detail, not the fact: the taste, the colour, what was in your hands. Short is fine. Capitals do not matter.`,
    showAnswers, ['Write my own passphrase instead', showCreatePlain]);
  const alt = root.querySelector('.alt')!;
  alt.insertAdjacentHTML('beforeend', `<label class="fld" for="rf">Or restore from a backup file</label><input type="file" id="rf" aria-label="Backup file"><div class="err" id="err"></div>`);
  wireRestore();
}
function wireRestore() {
  $<HTMLInputElement>('rf').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    const b = new Uint8Array(await f.arrayBuffer());
    if (!isContainer(b)) return void ($('err').textContent = "That file isn't a backup from here.");
    if (!(await takeTab())) return void ($('err').textContent = BUSY_TAB);
    blob = b; await storeBlob(b); await storeDraw(null); drawn = null; dropTab(); showUnlock();
  };
}
/** Step two: answer the cards, then answer them again from memory. Typing it twice is the only safety net there is. */
function showAnswers(draw: number[]) {
  let first: string | null = null, firstCover: string | null = null;
  lockShell(`<form id="f"><h2 id="hd">Answer your cards</h2>
    <p id="ld">There is no reset and no server that could hand these back. Nothing you type here is stored.</p>
    ${answerFields(draw, 'a')}${peek}
    <details style="margin:.8rem 0"><summary>A second vault behind cover answers (optional)</summary>
      <p class="note">The same five cards, answered differently, open a different and separate vault in the same file. Put ordinary things in it. If you are ever made to open this, those are the answers you give. Nothing in the file shows whether a second vault exists. It can only be set up now, not added later.</p>
      ${answerFields(draw, 'c')}</details>
    <button class="act full" id="go">Next: once more from memory</button><progress id="pg" max="1" value="0" hidden></progress>
    <div class="err" id="err"></div><div class="alt"><a href="#" id="bk">Pick different cards</a></div></form>`);
  $('bk').onclick = (e) => { e.preventDefault(); showCreate(); };
  $('f').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('err'); err.textContent = '';
    const a = answersOf('a'), c = answersOf('c'), hasCover = c.some((x) => fold(x));
    const w = weakness(a) ?? (hasCover ? weakness(c) : null);
    if (w) return void (err.textContent = (hasCover && !weakness(a) ? 'Cover answers: ' : '') + w);
    const phrase = phraseFrom(a), cover = hasCover ? phraseFrom(c) : null;
    if (cover === phrase) return void (err.textContent = 'The cover answers must be different from the real ones.');
    if (first === null) {
      first = phrase; firstCover = cover; clearAnswers('a'); clearAnswers('c');
      $('hd').textContent = 'Once more, from memory'; $('ld').textContent = 'Same cards, same answers. If you set cover answers, those again too.';
      $('go').textContent = 'Create vault'; root.querySelectorAll('input.pw').forEach((i) => i.classList.remove('plain')); $<HTMLInputElement>('a0').focus(); return;
    }
    if (phrase !== first || cover !== firstCover) { first = firstCover = null; $('hd').textContent = 'Answer your cards'; $('go').textContent = 'Next: once more from memory'; return void (err.textContent = "Those didn't match the first time. Start over: answer, then answer again."); }
    await make(phrase, cover, draw);
  });
}
async function make(a: string, q: string | null, draw: number[] | null) {
  busy(true, 'Hardening the key…');
  if (!(await takeTab())) { busy(false); return void ($('err').textContent = BUSY_TAB); }
  if (isContainer(blob)) { dropTab(); busy(false); return void ($('err').textContent = 'A vault was just made on this device in another tab. Reload and unlock it.'); }
  try {
    const vaults = [{ pass: a, state: freshState() }, ...(q ? [{ pass: q, state: freshState() }] : [])];
    const made = await createContainer<State>(vaults, await calibrate(), { onProgress: prog });
    blob = made.blob; await storeBlob(blob); await storeDraw(draw ? packDraw(draw) : null); drawn = draw;
    if (made.opened[1]) zeroRing(made.opened[1].ring);   // the other vault's key does not stay in memory
    adopt(made.opened[0]); app();
  } catch { dropTab(); busy(false); $('err').textContent = "Couldn't create the vault on this device."; }
}
function showCreatePlain() {
  lockShell(`<form id="f"><h2>Make your vault</h2>
    <p>Make a passphrase out of real things: memories, names, a couple of non-sequiturs only you'd ever string together. Long and yours beats short and clever. Capitals do not matter. It is never stored. There is no reset and no server that could hand it over.</p>
    <label class="fld" for="p1">Passphrase</label><input ${NOKB} type="${PWT}" class="pw" id="p1">
    <label class="fld" for="p2">Again</label><input ${NOKB} type="${PWT}" class="pw" id="p2">${peek}
    <details style="margin:.8rem 0"><summary>A second vault behind a second passphrase (optional)</summary>
      <p class="note">A different phrase that opens a different, separate vault in the same file. Put ordinary things in it. If you are ever made to open this, that is the phrase you give. Nothing in the file shows whether a second vault exists. It can only be set up now, not added later.</p>
      <label class="fld" for="q1">Second passphrase</label><input ${NOKB} type="${PWT}" class="pw" id="q1">
      <label class="fld" for="q2">Again</label><input ${NOKB} type="${PWT}" class="pw" id="q2"></details>
    <button class="act full" id="go">Create vault</button><progress id="pg" max="1" value="0" hidden></progress>
    <div class="err" id="err"></div>
    <div class="alt"><a href="#" id="bk">Use question cards instead</a></div></form>`);
  $('bk').onclick = (e) => { e.preventDefault(); showCreate(); };
  $('f').addEventListener('submit', async (e) => {
    e.preventDefault(); const v = (id: string) => fold($<HTMLInputElement>(id).value); const a = v('p1'), q = v('q1');
    if (thin(a)) return void ($('err').textContent = thin(a));
    if (a !== v('p2')) return void ($('err').textContent = "Those two don't match.");
    if (q && thin(q)) return void ($('err').textContent = 'Second passphrase: ' + thin(q));
    if (q && q !== v('q2')) return void ($('err').textContent = "The second passphrases don't match.");
    if (q && q === a) return void ($('err').textContent = 'The two passphrases must be different.');
    await make(a, q || null, null);
  });
}
function prog(f: number) { const p = document.getElementById('pg') as HTMLProgressElement | null; if (p) p.value = f; }
function busy(on: boolean, label?: string) {
  const g = $<HTMLButtonElement>('go'); g.disabled = on; if (label && on) g.textContent = label;
  const p = document.getElementById('pg'); if (p) p.hidden = !on;
}
/** Opens with the folded phrase; a vault made before folding existed still opens exactly as typed. */
async function tryOpen(typed: string) {
  const f = fold(typed);
  try { return await unlock<State>(blob!, f, { onProgress: prog }); }
  catch (e) { if (f === typed) throw e; return unlock<State>(blob!, typed, { onProgress: prog }); }
}
function showUnlock(plain = false) {
  const cards = drawn && !plain;
  lockShell(`<form id="f"><h2>Unlock</h2><p>${cards ? 'Answer your cards. Capitals do not matter.' : 'Enter your passphrase.'}</p>
    ${cards ? answerFields(drawn!, 'a') : `<input ${NOKB} type="${PWT}" class="pw" id="p1" aria-label="Passphrase">`}${peek}
    <button class="act full" id="go">Unlock</button><progress id="pg" max="1" value="0" hidden></progress>
    <div class="err" id="err"></div>
    <div class="alt"><a href="#" id="sw">${cards ? 'Type the whole passphrase instead' : 'I answered question cards'}</a><br><a href="#" id="rec">Lost it? Rebuild from shards</a><br><a href="#" id="sayU">Say This: your rights, out loud</a></div>
    <p class="note">Key hardening: Argon2id, ${kdfOf(blob!).m / 1024} MiB × ${kdfOf(blob!).t}.</p></form>`);
  $('rec').onclick = (e) => { e.preventDefault(); showRecover(); };
  $('sayU').onclick = (e) => { e.preventDefault(); showSay(() => showUnlock(plain)); };
  $('sw').onclick = (e) => {
    e.preventDefault();
    if (cards) return showUnlock(true);
    if (drawn) return showUnlock();
    showDeck('Which five were yours?', 'This device does not remember your cards. Pick them again, in the order you answer them.', (d) => { drawn = d; showUnlock(); }, ['Back', () => showUnlock(true)]);
  };
  $('f').addEventListener('submit', async (e) => {
    e.preventDefault(); const a = cards ? phraseFrom(answersOf('a')) : $<HTMLInputElement>('p1').value; if (!fold(a).replace(/[ /]/g, '')) return;
    busy(true, 'Opening…');
    if (!(await takeTab())) { busy(false); $<HTMLButtonElement>('go').textContent = 'Unlock'; return void ($('err').textContent = BUSY_TAB); }
    try { adopt(await tryOpen(a)); if (cards) await storeDraw(packDraw(drawn!)); app(); }
    catch { dropTab(); ring = null; busy(false); $<HTMLButtonElement>('go').textContent = 'Unlock'; $('err').textContent = cards ? "Those answers didn't open the vault." : "That passphrase didn't open the vault."; }
  });
}
function showRecover() {
  lockShell(`<form id="f"><h2>Rebuild from shards</h2><p>Paste your shards, one per line. Enough of them rebuild the key; then you set a new passphrase.</p>
    <textarea ${NOKB} id="sh" style="min-height:120px" placeholder="3.1.…" aria-label="Shards"></textarea>
    <label class="fld" for="p1">New passphrase</label><input ${NOKB} type="${PWT}" class="pw" id="p1">
    <label class="fld" for="p2">Again</label><input ${NOKB} type="${PWT}" class="pw" id="p2">${peek}
    <button class="act full" id="go">Rebuild and re-seal</button><progress id="pg" max="1" value="0" hidden></progress>
    <div class="err" id="err"></div><div class="alt"><a href="#" id="back">Back to passphrase</a></div></form>`);
  $('back').onclick = (e) => { e.preventDefault(); showUnlock(); };
  $('f').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('err');
    const parsed = $<HTMLTextAreaElement>('sh').value.split('\n').map((s) => s.trim()).filter(Boolean).map(decodeShare);
    if (!parsed.length || parsed.some((p) => !p)) return void (err.textContent = "One of those lines isn't a shard.");
    const sh = parsed as NonNullable<(typeof parsed)[number]>[]; const k = sh[0].k;
    if (new Set(sh.map((s) => s.x)).size !== sh.length) return void (err.textContent = 'Two of those are the same shard.');
    if (sh.length < k) return void (err.textContent = `This split needs ${k} shards. You pasted ${sh.length}.`);
    const a = fold($<HTMLInputElement>('p1').value), b = fold($<HTMLInputElement>('p2').value);
    if (thin(a)) return void (err.textContent = 'New passphrase: ' + thin(a));
    if (a !== b) return void (err.textContent = "The new passphrases don't match.");
    let dk: Uint8Array;
    try { dk = combine(sh.slice(0, k)); } catch { return void (err.textContent = "Those shards don't fit together. Check that they come from the same set."); }
    if (!(await takeTab())) { dk.fill(0); return void (err.textContent = BUSY_TAB); }
    let found; try { found = await openWithDk<State>(blob!, dk); } catch { dropTab(); dk.fill(0); return void (err.textContent = "Those shards don't rebuild a vault in this file."); }
    busy(true, 'Re-sealing…');
    try {
      // A phrase that already opens something in this file would hide this vault behind it for good.
      const taken = await unlock<State>(blob!, a, { onProgress: prog }).then((o) => { zeroRing(o.ring); return true; }, () => false);
      if (taken) { dropTab(); dk.fill(0); busy(false); return void (err.textContent = 'Choose a different passphrase.'); }
      blob = await rewrapSlot(blob!, found.slot, dk, a, { onProgress: prog }); await storeBlob(blob); await storeDraw(null); drawn = null;
      adopt(found); app(); toast('Vault rebuilt from shards');
    } catch { dropTab(); dk.fill(0); busy(false); err.textContent = "Couldn't re-seal the vault."; }
  });
}

/* ---------- app ---------- */
const ICON: Record<string, string> = {
  check: '<path d="M4 11l4 4 8-10"/>', ledger: '<path d="M4 5h12M4 10h12M4 15h8"/>',
  vault: '<rect x="4" y="9" width="12" height="8" rx="1.5"/><path d="M7 9V6.5a3 3 0 016 0V9"/>',
  radar: '<circle cx="10" cy="10" r="6.5"/><path d="M10 10l4.2-4.2"/><circle cx="10" cy="10" r="1"/>',
  shards: '<path d="M10 3l6 5-3 9H7L4 8z"/><path d="M10 3v14M4 8h12"/>', export: '<path d="M10 13V3M6 7l4-4 4 4M4 13v4h12v-4"/>',
};
const TABS: [string, string, string][] = [['check', 'Check', 'Before you trust this'], ['ledger', 'Ledger', 'Ledger'], ['vault', 'Vault', 'Vault'], ['radar', 'Radar', 'Radar'], ['shards', 'Shards', 'Shards'], ['export', 'Export', 'Anchor and export']];
let clock = 0;
function app() {
  guard?.detach(); guard = attachDeadManLock(lockNow, veil);   // the idle lock starts when a vault opens, never on the front page or mid-form
  root.innerHTML = `<div class="app"><header class="top">${scene('band')}<div class="topline"><div><h1>Deception Pass</h1><p class="status" id="idle"></p></div>
      <button class="lockbtn" id="lockNow">Lock</button></div></header>
    <div class="wrap"><main id="main"></main>
    <footer>Argon2id (${kdfOf(blob!).m / 1024} MiB × ${kdfOf(blob!).t}), BLAKE3 key-splitter, AES-256-GCM over one fixed 4 MiB container. Sealed on this device: no account, no server. What is real crypto and what is convenience is written down in THREAT-MODEL.md.</footer></div>
    <nav class="tabs" id="tabs" role="tablist"></nav></div>`;
  $('lockNow').onclick = (e) => { e.preventDefault(); lockNow(); };
  const tick = () => { const el = document.getElementById('idle'); if (!el || !guard) return; const r = guard.remaining(); el.textContent = `Locks itself in ${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')} if you walk away`; };
  clearInterval(clock); clock = window.setInterval(tick, 1000); tick();
  draw();
}
function draw() {
  $('tabs').innerHTML = TABS.map(([id, n]) => `<button class="tab" role="tab" data-t="${id}" aria-selected="${id === tab}"><svg viewBox="0 0 20 20" aria-hidden="true">${ICON[id]}</svg><span>${n}</span></button>`).join('');
  $('tabs').querySelectorAll<HTMLElement>('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t!; draw(); window.scrollTo(0, 0); }));
  ({ check: drawCheck, ledger: drawLedger, vault: drawVault, radar: drawRadar, shards: drawShards, export: drawExport } as Record<string, () => void>)[tab]();
  main().insertAdjacentHTML('afterbegin', `<h2>${TABS.find((t) => t[0] === tab)![2]}</h2>`);
}
const main = () => $('main');

function drawCheck() {
  const done = TRIAGE_IDS.filter((id) => checks.includes(id)).length;
  main().innerHTML = `<p class="lead">The things that find people are rarely the cipher. They are a shared account, a car app, a photo that synced. Go down this once, slowly, on a day you have time. This page cannot see any of these settings; it only tells you where to look.</p>
  <p class="note" id="tally">${done} of ${TRIAGE_IDS.length} checked</p>
  ${TRIAGE.map((g) => `<div class="card"><label class="fld">${esc(g.group)}</label>${g.items.map((i) => `<label class="item"><input type="checkbox" data-ck="${i.id}"${checks.includes(i.id) ? ' checked' : ''}><span><b>${esc(i.t)}</b><span class="why">${esc(i.why)}</span><span class="where">${esc(i.where)}</span></span></label>`).join('')}</div>`).join('')}`;
  main().querySelectorAll<HTMLInputElement>('[data-ck]').forEach((c) => (c.onchange = async () => {
    checks = c.checked ? [...new Set([...checks, c.dataset.ck!])] : checks.filter((x) => x !== c.dataset.ck);
    $('tally').textContent = `${TRIAGE_IDS.filter((id) => checks.includes(id)).length} of ${TRIAGE_IDS.length} checked`; await save(); }));
}
let drill: KennySession | null = null;
function drawLedger() {
  const list = lineage(nodes, branches.b[branches.cur].tip).reverse();   // a fork shows the history it rests on
  main().innerHTML = `<p class="lead">Every receipt is sealed and named by the hash of its exact contents. Change one character and the name stops matching. Fork a timeline when you're not sure yet and keep both readings.</p>
  <div class="bar"><label class="fld" style="margin:0" for="br">Timeline</label>
    <select id="br">${Object.entries(branches.b).map(([k, v]) => `<option value="${esc(k)}"${k === branches.cur ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
    <input ${NOKB} id="fork" placeholder="name a new hypothesis" style="width:220px"><button class="act ghost" id="forkGo">Fork</button></div>
  <div class="card"><label class="fld" for="kind">Receipt type</label>
    <select id="kind">${['note', 'text message', 'voice memo', 'screenshot', 'document', 'hunch / pattern', 'incident'].map((o) => `<option>${o}</option>`).join('')}</select>
    <label class="fld" for="text">What happened</label><textarea ${NOKB} id="text" placeholder="Your own words. Facts, dates, who said what."></textarea>
    <label class="fld" for="tags">Tags, comma-separated (each gets its number)</label><input ${NOKB} id="tags" class="full">
    <div style="margin-top:.7rem"><button class="act" id="add">Seal receipt</button></div></div>
  ${list.length ? list.map(({ cid, node }) => `<div class="node${node.branch === branches.cur ? '' : ' inherited'}"><div class="meta"><span class="hash">#${cid.slice(0, 12)}</span>${node.branch === branches.cur ? '' : `<span>from ${esc(branches.b[node.branch]?.name ?? node.branch)}</span>`}<span>${new Date(node.created_at_ms).toLocaleString()}</span><span class="typ">${esc(node.kind)}</span><span>clk ${node.lamport}</span></div><div class="txt">${esc(node.text)}</div>${node.tags.length ? `<div class="tags">${node.tags.map((t) => `<span class="tag">${esc(t.t)} <b>${t.n}</b></span>`).join('')}</div>` : ''}</div>`).join('') : '<p class="empty">Nothing on this timeline yet. The first receipt you seal becomes its root.</p>'}`;
  $<HTMLSelectElement>('br').onchange = async (e) => { branches.cur = (e.target as HTMLSelectElement).value; await save(); draw(); };
  $('forkGo').onclick = async () => {
    const name = $<HTMLInputElement>('fork').value.trim(); if (!name) return toast('Name the hypothesis');
    let key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'b'; if (branches.b[key]) key += '-' + Date.now();
    branches.b[key] = { name, tip: branches.b[branches.cur].tip }; branches.cur = key; await save(); draw();
  };
  $('add').onclick = async () => {
    const t = $<HTMLTextAreaElement>('text').value.trim(); if (!t) return toast('Write what happened first');
    await addNode($<HTMLSelectElement>('kind').value, t, $<HTMLInputElement>('tags').value); draw(); toast('Sealed');
  };
}

const REC_TYPES: Record<string, { label: string; fields: [string, string, boolean?][] }> = {
  login: { label: 'Login', fields: [['site', 'Site or app'], ['user', 'Username'], ['secret', 'Password', true], ['notes', 'Notes']] },
  medical: { label: 'Medical ID', fields: [['conditions', 'Conditions'], ['meds', 'Medications and doses'], ['allergies', 'Allergies'], ['blood', 'Blood type'], ['directives', 'Directives and wishes']] },
  emergency: { label: 'Emergency contact', fields: [['who', 'Name and relation'], ['reach', 'How to reach them'], ['role', 'What they should do']] },
  document: { label: 'Document', fields: [['what', 'What it is'], ['where', 'Where the original lives'], ['detail', 'Numbers and details', true]] },
  letter: { label: "If I'm gone", fields: [['body', 'What they need to know', true]] },
};
function drawVault() {
  const types = Object.entries(REC_TYPES);
  main().innerHTML = `<p class="lead">The things you'd need if everything else were gone: logins, medical ID, who to call, where the papers are. Sealed with the same key as the Ledger, so the same shards bring it back.</p>
  <div class="card"><div class="bar"><label class="fld" style="margin:0" for="rt">New</label>
    <select id="rt">${types.map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></div>
    <div id="form"></div><button class="act" id="save">Seal it</button></div>
  ${recs.length ? [...recs].sort((a, b) => b.updated - a.updated).map((r) => `<div class="node"><div class="meta"><span class="typ">${esc(REC_TYPES[r.type]?.label ?? r.type)}</span><span>${new Date(r.updated).toLocaleDateString()}</span></div>
    <div class="rec">${(REC_TYPES[r.type]?.fields ?? []).filter(([f]) => r.f[f]).map(([f, label, hide]) => `<div><div class="k" style="margin:0">${label}</div><div class="secret" data-rid="${esc(r.id)}" data-fld="${esc(f)}">${hide ? '••••••••' : esc(r.f[f])}</div></div>
      <div>${hide ? `<button class="act ghost" data-show>Show</button> ` : ''}<button class="act ghost" data-cp data-rid="${esc(r.id)}" data-fld="${esc(f)}">Copy</button></div>`).join('')}</div>
    <div style="margin-top:.6rem"><button class="act danger" data-del="${esc(r.id)}">Delete</button></div></div>`).join('') : '<p class="empty">Nothing sealed here yet.</p>'}`;
  const form = () => { const t = REC_TYPES[$<HTMLSelectElement>('rt').value];
    $('form').innerHTML = t.fields.map(([f, label]) => `<label class="fld" for="f_${f}">${label}</label>${f === 'body' || f === 'notes' || f === 'directives' || f === 'detail' || f === 'meds' ? `<textarea ${NOKB} id="f_${f}"></textarea>` : `<input ${NOKB} class="full" id="f_${f}">`}`).join(''); };
  form(); $<HTMLSelectElement>('rt').onchange = form;
  $('save').onclick = async () => {
    const type = $<HTMLSelectElement>('rt').value; const f: Record<string, string> = {};
    for (const [k] of REC_TYPES[type].fields) { const v = $<HTMLInputElement>('f_' + k).value.trim(); if (v) f[k] = v; }
    if (!Object.keys(f).length) return toast('Fill in at least one field');
    const r: Rec = { id: 'rec:' + crypto.randomUUID(), type, title: Object.values(f)[0].slice(0, 60), f, updated: Date.now() };
    recs.push(r); await save(); draw(); toast('Sealed');
  };
  const secretOf = (rid?: string, fld?: string) => recs.find((x) => x.id === rid)?.f[fld ?? ''] ?? '';
  main().querySelectorAll<HTMLElement>('[data-cp]').forEach((b) => (b.onclick = () => copy(secretOf(b.dataset.rid, b.dataset.fld))));
  main().querySelectorAll<HTMLElement>('[data-show]').forEach((b) => (b.onclick = () => {
    const s = b.parentElement!.previousElementSibling!.querySelector<HTMLElement>('.secret')!; const shown = b.textContent === 'Hide';
    s.textContent = shown ? '••••••••' : secretOf(s.dataset.rid, s.dataset.fld); b.textContent = shown ? 'Show' : 'Hide'; }));
  main().querySelectorAll<HTMLElement>('[data-del]').forEach((b) => (b.onclick = async () => {
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Press again to delete'; return; }
    recs = recs.filter((r) => r.id !== b.dataset.del); await save(); draw(); }));
}

function drawRadar() {
  const cfg = ai ?? AI_PRESETS['Ollama (local)'];
  main().innerHTML = `<p class="lead">Find the move you're seeing. The radar names what usually follows and the counter that collapses it.</p>
  <div class="card"><label class="fld" for="msg">Paste a message and have a model read it (optional)</label>
    <textarea ${NOKB} id="msg" placeholder="Paste the text, email or letter."></textarea>
    <div class="bar" style="margin-top:.6rem"><select id="preset" aria-label="Model source">${Object.keys(AI_PRESETS).map((k) => `<option${AI_PRESETS[k].kind === cfg.kind && AI_PRESETS[k].baseUrl === cfg.baseUrl ? ' selected' : ''}>${k}</option>`).join('')}</select>
      <input ${NOKB} id="aiUrl" value="${esc(cfg.baseUrl)}" aria-label="Endpoint" style="width:240px"><input ${NOKB} id="aiModel" value="${esc(cfg.model)}" aria-label="Model" placeholder="model" style="width:150px">
      <input ${NOKB} id="aiKey" type="${PWT}" class="pw" aria-label="API key" placeholder="API key (if needed)" style="width:170px"></div>
    <p class="note warn" id="leak"></p><button class="act" id="readBtn">Read it</button><div id="reading"></div></div>
  ${PLAYS.map((p, i) => `<div class="card"><div class="nm">${p.k}</div><div class="lead" style="margin:0">${p.d}</div>
    <div class="k next">Likely next moves</div><ul>${p.next.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="k">Counter</div><ul>${p.counter.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <button class="act ghost" data-log="${i}">Log this pattern to the Ledger</button></div>`).join('')}`;
  $<HTMLInputElement>('aiKey').value = cfg.apiKey;
  const cur = (): AiConfig => ({ kind: AI_PRESETS[$<HTMLSelectElement>('preset').value].kind, baseUrl: $<HTMLInputElement>('aiUrl').value.trim(), model: $<HTMLInputElement>('aiModel').value.trim(), apiKey: $<HTMLInputElement>('aiKey').value.trim() });
  const leak = () => { const c = cur(); $('leak').textContent = isLocal(c) ? 'This model runs on your own machine. The text stays here.' : `Pressing Read sends the pasted text off this device to ${c.baseUrl}. Use a local model for anything you wouldn't hand that company.`; $('leak').classList.toggle('warn', !isLocal(c)); };
  $<HTMLSelectElement>('preset').onchange = () => { const p = AI_PRESETS[$<HTMLSelectElement>('preset').value]; $<HTMLInputElement>('aiUrl').value = p.baseUrl; $<HTMLInputElement>('aiModel').value = p.model; leak(); };
  $('aiUrl').oninput = leak; leak();
  $('readBtn').onclick = async () => {
    const text = $<HTMLTextAreaElement>('msg').value.trim(); if (!text) return toast('Paste something first');
    const c = cur(); if (!c.model) return toast('Name the model');
    ai = c; await save();
    const btn = $<HTMLButtonElement>('readBtn'); btn.disabled = true; $('reading').innerHTML = '<p class="note">Reading…</p>';
    try {
      const r = await aiRead(c, text, PLAYS);
      $('reading').innerHTML = `<p class="note"><b>${esc(r.play)}</b> · confidence ${Math.round(r.confidence * 100)}%<br>${esc(r.why)}${r.quotes.length ? '<br>' + r.quotes.map((q) => '“' + esc(q) + '”').join('<br>') : ''}</p>
        <button class="act ghost" id="logRead">Log the message and this reading</button>`;
      $('logRead').onclick = async () => { await addNode('text message', text + `\n\n[model reading: ${r.play}, ${Math.round(r.confidence * 100)}%. ${r.why}]`, r.play === 'none' ? '' : r.play); toast('Logged'); };
    } catch (e) { $('reading').innerHTML = `<p class="note warn">${esc(e instanceof Error ? e.message : 'The model could not be reached.')} Check the endpoint, model name and key.</p>`; }
    btn.disabled = false;
  };
  main().querySelectorAll<HTMLElement>('[data-log]').forEach((b) => (b.onclick = async () => { const p = PLAYS[+b.dataset.log!]; await addNode('hunch / pattern', `Observed pattern: ${p.k}. ${p.d} Watching for: ${p.next.join('; ')}`, p.k); toast('Logged to ' + branches.b[branches.cur].name); }));
}

function drawShards() {
  main().innerHTML = `<p class="lead">Cut the vault's key into n shards. Any k rebuild it; k−1 reveal nothing. Hand them to people you trust and hide them in different places. Lose the phone, forget the phrase: gather k and the vault opens.</p>
  <div class="card"><div class="bar"><label class="fld" style="margin:0" for="n">Shards (n)</label><input id="n" type="number" min="2" max="12" value="5" style="width:72px">
    <label class="fld" style="margin:0" for="k">Needed (k)</label><input id="k" type="number" min="2" max="12" value="3" style="width:72px"><button class="act" id="cut">Cut shards</button></div>
    <p class="note">Shown once and not kept. Anyone holding k of them holds your vault, so choose the k with that in mind.</p><div id="out"></div></div>
  <div class="card"><label class="fld">Practice run</label>
    <p class="lead">Rehearse a recovery with a throwaway key. Nothing here touches your vault. Start it, copy three of the practice lines somewhere, paste them back.</p>
    <button class="act ghost" id="kStart">Start a practice run</button><div id="kOut"></div></div>
  <div class="card"><label class="fld">Check my real shards</label>
    <p class="lead">Paste shards you have already handed out. This rebuilds the key in memory, tries it, and writes nothing.</p>
    <textarea ${NOKB} id="rs" style="min-height:90px" aria-label="Real shards to check"></textarea>
    <button class="act ghost" id="rsGo">Check them</button><p class="note" id="rsOut"></p></div>
  <div class="card"><label class="fld">Key-splitter (BLAKE3 forks of the data key)</label>${fingerprints(ring!).map((f) => `<div class="fp"><span>${f.name}</span><b>${f.fp}…</b></div>`).join('')}</div>`;
  const kDraw = () => { if (!drill) return;
    $('kOut').innerHTML = drill.shards.map((x) => `<div class="shard"><code>${esc(x)}</code></div>`).join('') +
      `<textarea ${NOKB} id="kIn" style="min-height:90px;margin-top:.6rem" aria-label="Practice shards" placeholder="paste ${drill.k} practice lines"></textarea><button class="act" id="kGo">Bring it back</button><p class="note" id="kMsg"></p>`;
    $('kGo').onclick = async () => { const r = await attemptKennyResurrection(drill!, $<HTMLTextAreaElement>('kIn').value); $('kMsg').textContent = r.ok ? '✓ ' + r.msg : r.reason; $('kMsg').className = 'note ' + (r.ok ? 'ok' : 'warn'); }; };
  $('kStart').onclick = async () => { drill = await startKennyDrill(5, 3); kDraw(); }; kDraw();
  $('rsGo').onclick = async () => { const r = await dryRunRealShards(blob!, $<HTMLTextAreaElement>('rs').value); $('rsOut').textContent = (r.ok ? '✓ ' : '✗ ') + r.reason; $('rsOut').className = 'note ' + (r.ok ? 'ok' : 'warn bad'); };
  $('cut').onclick = () => {
    const n = Math.max(2, Math.min(12, +$<HTMLInputElement>('n').value || 5)), k = Math.max(2, Math.min(n, +$<HTMLInputElement>('k').value || 3));
    const shares = split(ring!.dk, n, k); const strs = shares.map(encodeShare); const good = b64(combine(shares.slice(n - k))) === b64(ring!.dk);
    $('out').innerHTML = `<p class="${good ? 'ok' : 'bad'}">${good ? `✓ ${k}-of-${n} checked: these rebuild the key` : '✗ generation failed, cut again'}</p>` +
      shares.map((s, i) => `<div class="shard"><span class="sx">x=${s.x}</span><code>${esc(strs[i])}</code><button class="act ghost" data-i="${i}">Copy</button></div>`).join('');
    $('out').querySelectorAll<HTMLElement>('[data-i]').forEach((b) => (b.onclick = () => copy(strs[+b.dataset.i!])));
  };
}

function drawExport() {
  const r = anchorRoot(nodes.map((n) => n.cid));
  main().innerHTML = `<p class="lead">One root for every receipt. It gives away nothing and fixes the exact bytes that exist right now.</p>
  <div class="card"><label class="fld">Anchor root · ${nodes.length} receipt(s), ${Object.keys(branches.b).length} timeline(s)</label>
    <div class="rootbox">${r ?? '(seal a receipt first)'}</div>
    <div style="margin-top:.7rem"><button class="act ghost" id="cp">Copy root</button> <button class="act ghost" id="vf">Verify chain</button></div><div id="vo"></div>
    <p class="note">Until timestamp anchoring ships, send this string somewhere dated that you don't control.</p></div>
  <div class="card"><label class="fld">Evidence bundle (.ward)</label>
    <p class="lead">A zip holding a print-ready record for a clerk or advocate, plus the raw entries so anyone can recompute every hash.</p>
    <p class="note warn">A plain .ward can be read by anyone who gets the file. Seal it with its own passphrase unless you are handing it over right now.</p>
    <input ${NOKB} type="${PWT}" class="pw full" id="xp" placeholder="export passphrase, exact: capitals count here (empty for a plain bundle)" aria-label="Export passphrase">
    <label class="fld" style="margin-top:.6rem"><input type="checkbox" id="formal"> Name the file as evidence (only when you are handing it to an advocate or a clerk)</label>
    <div style="margin-top:.7rem"><button class="act" id="mk">Download bundle</button></div></div>
  <div class="card"><label class="fld">Backup</label>
    <p class="lead">The whole vault as one sealed file, always the same size. It opens with the same passphrase or the same shards. Restore it from the first screen on a device with no vault.</p>
    <button class="act ghost" id="raw">Download backup</button></div>`;
  $('cp').onclick = () => r && copy(r);
  $('vf').onclick = () => { const v = verify(nodes); $('vo').innerHTML = `<p class="note ${v.broken.length ? 'warn bad' : 'ok'}">${v.broken.length ? `✗ ${v.broken.length} problem(s): ${esc(v.broken.join(', '))}` : `✓ all ${v.total} receipts verify. Every hash matches.`}</p>`; };
  $('mk').onclick = async () => {
    if (!nodes.length) return toast('Nothing to export yet');
    const b = $<HTMLButtonElement>('mk'); b.disabled = true;
    try { const zip = buildWard('all timelines', nodes); const pass = $<HTMLInputElement>('xp').value;
      const formal = $<HTMLInputElement>('formal').checked;
      if (pass) download(await sealWard(zip, pass), formal ? 'evidence.ward.sealed' : `notes-${today()}.bin`); else download(zip, formal ? 'evidence-PLAIN.ward' : `notes-${today()}.zip`, 'application/zip');
      toast(pass ? 'Sealed bundle saved' : 'Plain bundle saved'); } catch { toast('Export failed'); }
    b.disabled = false;
  };
  $('raw').onclick = () => { if (!blob || blob.length !== SIZE) return toast('Backup failed'); download(blob, `scratchpad-${today()}.bin`); toast('Backup saved'); };
}

/* ---------- lock and boot ---------- */
let guard: DeadMan | null = null, releaseTabLock: (() => void) | null = null;
/** A still picture of the notes page goes over everything the moment the tab is hidden, so the app switcher photographs groceries. */
function veil(on: boolean) { const v = $('veil'); if (on) { v.innerHTML = disguised() ? coverStill() : ''; v.classList.toggle('dark', !disguised()); v.hidden = false; } else { v.hidden = true; v.innerHTML = ''; } }
/** No page reload: that needs the network, and offline it would land on an error page instead of the cover. */
function lockNow() {
  zeroRing(ring); ring = null; blob = null;
  ({ nodes, branches, recs, ai } = freshState()); checks = []; drill = null; tab = 'ledger';
  guard?.detach(); guard = null; clearInterval(clock);
  dropTab();                                                    // nothing locked, nothing held
  try { performance.clearResourceTimings(); } catch { /* best effort */ }
  root.innerHTML = ''; $('toast').textContent = ''; veil(false);
  if (disguised()) mountCover(root, start); else void start();
}
const BUSY_TAB = 'This is already open in another tab. Close that one first.';
/** One tab at a time may open, make or rebuild a vault. Taken at that moment; a page that is only being read holds nothing. */
async function takeTab(): Promise<boolean> {
  if (!navigator.locks || releaseTabLock) return true;
  const got = await new Promise<boolean>((res) => { navigator.locks.request('scratchpad-lock', { ifAvailable: true }, (l) => {
    if (!l) { res(false); return undefined; }
    return new Promise<void>((done) => { releaseTabLock = done; res(true); }); }); });
  if (got) { try { blob = await loadBlob(); } catch { /* keep what this page loaded */ } }   // another tab may have written since this page opened
  return got;
}
function dropTab() { releaseTabLock?.(); releaseTabLock = null; }
async function boot() {
  lockShell('<p>Opening storage…</p>');
  try { blob = await loadBlob(); } catch { return fatal('This browser will not give durable storage here, so nothing can be sealed.'); }
  try { await navigator.storage?.persist?.(); } catch { /* best effort */ }
  try { drawn = unpackDraw(await loadDraw()); } catch { drawn = null; }
  const has = isContainer(blob);
  if (has && disguised()) showUnlock(); else showSplash(has);
}
/**
 * Say This. Reachable before unlocking: nobody types five memories with lights in the mirror.
 * It asks one thing at a time (where are you, who is it), then gives one line at a time.
 */
let tellDraft: { text: Record<string, string>; needs: number[] } | null = null;   // never written anywhere
type SayAt = { v: 'where' } | { v: 'who'; place: Place } | { v: 'all' } | { v: 'prep' } | { v: 'ask' } | { v: 'tell'; ice?: boolean } | { v: 'card'; at: number } | { v: 'walk'; at: number; step: number };
function showSay(back: () => void, lang: Lang = navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en', at: SayAt = { v: 'where' }) {
  const go = (to: SayAt, l: Lang = lang) => showSay(back, l, to);
  const on = (id: string, fn: () => void) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
  const each = (sel: string, fn: (b: HTMLElement) => void) => root.querySelectorAll<HTMLElement>(sel).forEach((b) => (b.onclick = () => fn(b)));
  if (at.v === 'where') {
    lockShell(whereHtml(lang));
    each('[data-place]', (b) => { const place = b.dataset.place as Place; DIRECT.includes(place) ? go({ v: 'walk', at: cardAt(lang, route(place, 'police')), step: 0 }) : go({ v: 'who', place }); });
    on('sayAll', () => go({ v: 'all' }));
    on('sayPrep', () => go({ v: 'prep' }));
    on('sayAsk', () => go({ v: 'ask' }));
    on('sayTell', () => go({ v: 'tell' }));
  } else if (at.v === 'who') {
    lockShell(whoHtml(lang));
    each('[data-who]', (b) => go({ v: 'walk', at: cardAt(lang, route(at.place, b.dataset.who as Who)), step: 0 }));
  } else if (at.v === 'tell') {
    // Nothing here is stored or sent by us: the message is handed to the phone's own share sheet, Messages or Mail.
    lockShell(tellHtml(lang));
    const ids = ['tellWhere', 'tellCharge', 'tellOfficer', 'tellHurt', 'tellOther'] as const;
    const box = (id: string) => document.getElementById(id) as HTMLInputElement;
    const ticks = () => [...root.querySelectorAll<HTMLInputElement>('[data-need]')];
    if (tellDraft) { ids.forEach((id) => (box(id).value = tellDraft!.text[id] ?? '')); ticks().forEach((c) => (c.checked = tellDraft!.needs.includes(+c.dataset.need!))); }
    const when = new Date().toLocaleString(lang, { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' });   // filled in for them: nobody types the time in handcuffs
    const draw = () => {
      const needs = ticks().filter((c) => c.checked).map((c) => +c.dataset.need!);
      tellDraft = { text: Object.fromEntries(ids.map((id) => [id, box(id).value])), needs };   // kept in memory only, so switching language does not wipe it
      const text = tellText(lang, { where: box('tellWhere').value, charge: box('tellCharge').value, needs, other: box('tellOther').value, ice: at.ice, when, officer: box('tellOfficer').value, hurt: box('tellHurt').value });
      $('tellOut').textContent = text;
      ($('tellSms') as HTMLAnchorElement).href = smsUrl(text); ($('tellMail') as HTMLAnchorElement).href = mailUrl(lang, text);
      return text;
    };
    root.querySelectorAll('.tell input').forEach((i) => i.addEventListener('input', draw)); draw();
    on('tellLoc', () => {   // asks the phone, once, on a tap; the answer goes into the message and nowhere else
      const b = $('tellLoc'); b.textContent = TELL[lang].locWait;
      const no = () => { b.textContent = TELL[lang].locNo; };
      if (!navigator.geolocation) return no();
      navigator.geolocation.getCurrentPosition((g) => {
        const ll = `${g.coords.latitude.toFixed(5)},${g.coords.longitude.toFixed(5)}`;
        box('tellWhere').value = `${ll} https://maps.google.com/?q=${ll}`; b.textContent = TELL[lang].loc; draw();
      }, no, { enableHighAccuracy: true, timeout: 10000 });
    });
    const share = $('tellShare');
    if (typeof navigator.share === 'function') {   // the share sheet works where sms: links do not, so it leads when the phone has one
      share.hidden = false; $('tellSms').classList.add('ghost');
      share.onclick = () => void navigator.share({ text: draw() }).catch(() => {});
    }
    on('tellCopy', () => void navigator.clipboard?.writeText(draw()).then(() => { $('tellCopy').textContent = TELL[lang].copied; }).catch(() => {}));
  } else if (at.v === 'ask') {
    lockShell(prepHtml(lang, 'ask'));
  } else if (at.v === 'prep') {
    lockShell(prepHtml(lang));
  } else if (at.v === 'all') {
    lockShell(allHtml(lang));
    each('[data-card]', (b) => go({ v: 'card', at: +b.dataset.card! }));
  } else if (at.v === 'card') {
    lockShell(sayHtml(lang, at.at));
    on('sayWalk', () => go({ v: 'walk', at: at.at, step: 0 }));
    on('sayTell', () => go({ v: 'tell', ice: ['ice', 'detention'].includes(SAY[lang][at.at].id) }));
  } else {
    lockShell(walkHtml(lang, at.at, at.step));
    const n = WALK[lang][SAY[lang][at.at].id].length;
    on('walkPrev', () => go({ v: 'walk', at: at.at, step: Math.max(0, at.step - 1) }));
    on('walkNext', () => (at.step === n - 1 ? go({ v: 'card', at: at.at }) : go({ v: 'walk', at: at.at, step: at.step + 1 })));
    on('walkOut', () => go({ v: 'card', at: at.at }));
    on('walkShow', () => {   // one line, whole screen, for a window or for when your voice will not come
      const el = root.querySelector<HTMLElement>('.walksay')!, big = document.createElement('div');
      big.className = 'showbig'; big.lang = lang; big.textContent = el.textContent; big.setAttribute('role', 'dialog');
      let lock: { release(): Promise<void> } | undefined;
      void (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {});
      big.onclick = () => { big.remove(); void lock?.release().catch(() => {}); };
      document.body.appendChild(big);
    });
  }
  on('sayLang', () => go(at, lang === 'en' ? 'es' : 'en'));
  on('sayOver', () => { tellDraft = null; go({ v: 'where' }); });
  on('sayBack', () => { tellDraft = null; back(); });
  on('sayCopy', () => {   // copied to the phone's clipboard, not put in a web address: what you were reading stays yours
    const text = [...root.querySelectorAll('.say h2,.say li,.say .note,.say .choice,.say summary,.say label,.say .tellout')].map((e) => (e.textContent ?? '').trim()).filter(Boolean).join('\n');
    void navigator.clipboard?.writeText(text).then(() => { $('sayCopy').textContent = lang === 'es' ? 'Copiado' : 'Copied'; }).catch(() => {});
  });
  root.querySelector('.gate')?.classList.add('urgent');   // the picture shrinks: the words are what matter here
  window.scrollTo(0, 0);
}
/** What this is and how to begin. Shown first, unless the notes-page disguise is on and a vault already exists. */
function showSplash(has: boolean) {
  lockShell(splashHtml(has, disguised()));
  $('begin').onclick = () => (has ? showUnlock() : showCreate());
  $('say').onclick = () => showSay(() => showSplash(has));
  const hb = document.getElementById('haveBackup'); if (hb) hb.onclick = (e) => { e.preventDefault(); showCreate(); requestAnimationFrame(() => document.getElementById('rf')?.scrollIntoView()); };
  $<HTMLInputElement>('padMode').onchange = (e) => { const on = (e.target as HTMLInputElement).checked; setDisguised(on); document.title = on ? 'Scratchpad' : 'Deception Pass'; toast(on ? 'Next time this opens as a notepad' : 'Opens here from now on'); };
  let said = -1, hush = 0;
  $('cat').onclick = () => {
    said = (said + 1) % CAT_SAYS.length; const b = $('says'); b.textContent = CAT_SAYS[said]; b.classList.add('on');
    root.querySelector('.scene .lights')?.classList.add('flick');
    clearTimeout(hush); hush = window.setTimeout(() => { b.classList.remove('on'); root.querySelector('.scene .lights')?.classList.remove('flick'); }, 2600);
  };
}
/** Called on load, or by the notes page once the knock is typed. */
export async function start() {
  await boot();
}
