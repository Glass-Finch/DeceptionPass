/**
 * Red-team 1: DOM and keyboard hygiene.
 * Static lint over src/ so a future UI edit cannot quietly bring a leak back.
 * Failing here means something a phone keyboard, a password manager, DevTools or a
 * screen-scraper could read.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(process.cwd(), 'src');
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : []; });
}
const files = walk(SRC).map((p) => ({ p: p.replace(process.cwd() + '/', ''), s: readFileSync(p, 'utf8') }));
const ui = files.filter((f) => f.p.startsWith('src/ui/'));

describe('red-team: DOM and keyboard hygiene', () => {
  it('every text field tells keyboards and password managers to keep their hands off', () => {
    const need: [string, RegExp][] = [
      ['autocomplete', /\bautocomplete="(off|new-password|current-password)"/],
      ['autocorrect="off"', /\bautocorrect="off"/],
      ['autocapitalize="off"', /\bautocapitalize="off"/],
      ['spellcheck="false"', /\bspellcheck="false"/],
      ['data-1p-ignore', /\bdata-1p-ignore\b/],
      ['data-lpignore="true"', /\bdata-lpignore="true"/],
      ['data-bwignore', /\bdata-bwignore\b/],
    ];
    const bad: string[] = [];
    for (const f of ui) for (const m of f.s.matchAll(/<(input|textarea)\b([^>]*)>/g)) {
      if (/type="(number|file|checkbox)"/.test(m[2])) continue;   // nothing a keyboard can learn from
      // ${NOKB} is the file's shared attribute set; expand it so it is checked, never trusted blind.
      const nokb = f.s.match(/const NOKB = '([^']*)'/)?.[1] ?? '';
      const attrs = m[2].replace('${NOKB}', nokb);
      const missing = need.filter(([, re]) => !re.test(attrs)).map(([n]) => n);
      if (missing.length) bad.push(`${f.p}: <${m[1]} ${m[2].trim().slice(0, 50)}…> missing ${missing.join(', ')}`);
    }
    expect(bad).toEqual([]);
  });

  it('no secret is ever written into a data-* attribute or read back from one', () => {
    const bad: string[] = [];
    for (const f of ui) {
      for (const re of [/\bdata-(val|copy|s|secret|pass)\b/g, /\bdataset\.(val|copy|s|secret|pass)\b/g])
        for (const m of f.s.matchAll(re)) bad.push(`${f.p}: ${m[0]}`);
    }
    expect(bad).toEqual([]);
  });

  it('the API key is never rendered into markup', () => {
    const bad = ui.filter((f) => /value="\$\{[^}]*apiKey/.test(f.s)).map((f) => f.p);
    expect(bad).toEqual([]);
  });

  it('nothing logs to the console', () => {
    const bad = files.filter((f) => /\bconsole\.(log|info|debug|warn|error|trace)\b/.test(f.s)).map((f) => f.p);
    expect(bad).toEqual([]);
  });

  it('locking never reloads the page (offline, a reload lands on an error page instead of the cover)', () => {
    const bad = files.filter((f) => /location\.(reload|assign|replace)|location\.href\s*=/.test(f.s)).map((f) => f.p);
    expect(bad).toEqual([]);
  });

  it('browser storage is touched only for the notes text and the one open-as-notes switch', () => {
    const allowed = ['src/ui/cover.ts', 'src/ui/boot.ts', 'src/ui/splash.ts'];
    const bad = files.filter((f) => !allowed.includes(f.p) && /\b(localStorage|sessionStorage)\b/.test(f.s)).map((f) => f.p);
    const keys = new Set(files.flatMap((f) => [...f.s.matchAll(/'(scratchpad_[a-z0-9]+)'/g)].map((m) => m[1])));
    expect([...keys].sort()).toEqual(['scratchpad_layout', 'scratchpad_mode', 'scratchpad_v1']);   // _mode is the old name, read once and removed
    expect(bad).toEqual([]);
  });
});
