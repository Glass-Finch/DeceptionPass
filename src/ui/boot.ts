import { mountCover } from './cover';
mountCover(document.getElementById('root')!, async () => { const m = await import('./main'); await m.start(); });
