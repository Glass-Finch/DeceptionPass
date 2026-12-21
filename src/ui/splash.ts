/**
 * The first thing anyone sees: what this is for, and the way in for someone new or someone coming back.
 * The notepad disguise is a choice made here, off by default. Front-page words and the cat's lines are Gemini's.
 */
const KEY = 'scratchpad_layout', OLD = 'scratchpad_mode';
/** True when this opens as a plain notepad. Kept as an ordinary-looking setting; an earlier name is carried over once. */
export const disguised = (): boolean => {
  try { if (localStorage.getItem(OLD) === 'pad') { localStorage.setItem(KEY, 'compact'); localStorage.removeItem(OLD); } return localStorage.getItem(KEY) === 'compact'; } catch { return false; }
};
export function setDisguised(on: boolean) { try { localStorage.removeItem(OLD); if (on) localStorage.setItem(KEY, 'compact'); else localStorage.removeItem(KEY); } catch { /* stays as it was */ } }

/** What the cat says when touched. Lines by Gemini. */
export const CAT_SAYS = ['no cops in this house', 'four megabytes of pure static, officer', 'yes, your ex can still see your iCloud photos', "pet me again and i'm sharding your keys",
  'the second vault is for casserole recipes', 'still no server, still not sorry'];

/** The house cat, one square at a time. B fur, E eye, N nose, W bib, T tail. */
const CAT = ['..B.......B.....', '..BB.....BB.....', '..BBBBBBBBB.....', '..BBBBBBBBB.....', '..BEBBBBBEB.....', '..BBBBNBBBB.....', '..BBBWWWBBB.....', '...BBBBBBB......',
  '..BBBBBBBBB...T.', '..BBBWWWBBB...T.', '..BBBWWWBBB..TT.', '..BBBWWWBBB.TT..', '..BBBBBBBBBTT...', '..BB.BBB.BB.....'];
export function cat(): string {
  const px: Record<string, string> = { B: '', E: '', N: '', W: '', T: '' };
  CAT.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') px[c] += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`; }));
  return `<svg class="cat" viewBox="0 0 16 14" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><g class="fur">${px.B}</g><g class="tail">${px.T}</g><g class="bib">${px.W}</g><g class="eyes">${px.E}</g><g class="nose">${px.N}</g></svg>`;
}

export function splashHtml(hasVault: boolean, pad: boolean): string {
  const top = hasVault
    ? `<p class="pitch">Back on the bridge.</p><p class="three">Sealed tight. Zero servers. Everything stays on this phone.</p>`
    : `<p class="pitch">Keep the receipts. Keep a fake drawer for whoever asks to look.</p>
    <p class="three">Lives on your phone, never on a server, never asks your name. Two vaults in one locked box: one for the truth, one for grocery lists.</p>`;
  const more = hasVault ? '' : `<ul class="brag"><li>Receipts that can't be gaslit.</li><li>Split your key across friends.</li><li>24 ways your phone is snitching on you.</li></ul>`;
  const made = `<p class="made">A Glass Finch build by <a href="https://maki-lisk-maki-jurowskis-projects.vercel.app" target="_blank" rel="noopener noreferrer">King Maki Lisk</a></p>`;
  return `<div class="catrow"><span class="says" id="says" role="status"></span><button type="button" class="catbtn" id="cat" aria-label="The cat">${cat()}</button></div>${top}
    <button class="act full" id="begin">${hasVault ? 'Unlock' : 'Build my vault'}</button>
    <button class="act full ghost" id="say" style="margin-top:.6rem">Say This: your rights, out loud</button>
    ${hasVault ? '' : '<div class="alt"><a href="#" id="haveBackup">Restore a backup</a></div>'}${more}${made}
    <details class="hide"><summary>Disguise this as a boring notepad</summary>
      <p>Flip this and it opens as a dull notes page. To get in: press and hold the word count for a second and a half, or type <code>::open</code> on its own line. It fools a glance, not a search.</p>
      <label class="fld"><input type="checkbox" id="padMode"${pad ? ' checked' : ''}> Open as a notepad from now on</label></details>`;
}
