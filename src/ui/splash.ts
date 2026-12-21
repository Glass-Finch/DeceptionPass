/**
 * The first thing anyone sees: what this is for, and the way in for someone new or someone coming back.
 * The notes-page disguise is a choice made here, off by default.
 */
export const MODE_KEY = 'scratchpad_mode';
export const disguised = (): boolean => { try { return localStorage.getItem(MODE_KEY) === 'pad'; } catch { return false; } };
export function setDisguised(on: boolean) { try { if (on) localStorage.setItem(MODE_KEY, 'pad'); else localStorage.removeItem(MODE_KEY); } catch { /* stays as it was */ } }

const NEW = ['Draw five odd cards', 'Answer them twice', 'Seal your first receipt', 'Cut shards for people you trust', 'Run the phone check'];
const BACK = ['Answer your cards', 'Pick up where you left off', 'Walk away whenever: it locks itself'];

/** The house cat, one square at a time. B fur, E eye, N nose, W bib, T tail. */
const CAT = ['..B.......B.....', '..BB.....BB.....', '..BBBBBBBBB.....', '..BBBBBBBBB.....', '..BEBBBBBEB.....', '..BBBBNBBBB.....', '..BBBWWWBBB.....', '...BBBBBBB......',
  '..BBBBBBBBB...T.', '..BBBWWWBBB...T.', '..BBBWWWBBB..TT.', '..BBBWWWBBB.TT..', '..BBBBBBBBBTT...', '..BB.BBB.BB.....'];
export function cat(): string {
  const px: Record<string, string> = { B: '', E: '', N: '', W: '', T: '' };
  CAT.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') px[c] += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`; }));
  return `<svg class="cat" viewBox="0 0 16 14" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><g class="fur">${px.B}</g><g class="tail">${px.T}</g><g class="bib">${px.W}</g><g class="eyes">${px.E}</g><g class="nose">${px.N}</g></svg>`;
}

export function splashHtml(hasVault: boolean, pad: boolean): string {
  const steps = (hasVault ? BACK : NEW).map((t) => `<li>${t}</li>`).join('');
  return `${cat()}<p class="pitch">A locked place on your phone for the things you may need to prove later.</p>
    <p class="three">No account. No server. Two vaults: one for you, one for showing.</p>
    <h2>${hasVault ? 'Welcome back' : 'New here?'}</h2>
    <ol class="walk">${steps}</ol>
    <button class="act full" id="begin">${hasVault ? 'Unlock' : 'Make my vault'}</button>
    ${hasVault ? '' : '<div class="alt"><a href="#" id="haveBackup">I have a backup file</a></div>'}
    <details class="hide"><summary>If someone checks your phone</summary>
      <p>This can open as a plain notes page instead. To get in from there, type <code>::open</code> on its own line and press Enter. It fools a glance, not a search.</p>
      <label class="fld"><input type="checkbox" id="padMode"${pad ? ' checked' : ''}> Open as a notes page from now on</label></details>`;
}
