import { mountCover } from './cover';
const go = async () => { const m = await import('./main'); await m.start(); };
let pad = false; try { pad = localStorage.getItem('scratchpad_layout') === 'compact' || localStorage.getItem('scratchpad_mode') === 'pad'; } catch { /* storage refused: open plainly */ }
if (pad) mountCover(document.getElementById('root')!, go); else void go();
