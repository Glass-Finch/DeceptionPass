/**
 * The first thing anyone sees: what this is for, and the way in for someone new or someone coming back.
 * The notes-page disguise is a choice made here, off by default.
 */
export const MODE_KEY = 'scratchpad_mode';
export const disguised = (): boolean => { try { return localStorage.getItem(MODE_KEY) === 'pad'; } catch { return false; } };
export function setDisguised(on: boolean) { try { if (on) localStorage.setItem(MODE_KEY, 'pad'); else localStorage.removeItem(MODE_KEY); } catch { /* stays as it was */ } }

const NEW = [
  ['Draw five cards', 'Odd questions. Your answers, in order, are the only key. Nobody can reset it for you, and nobody can hand it over.'],
  ['Answer them twice', 'The second time from memory. Capitals do not matter.'],
  ['Seal your first receipt', 'A message, a date, what was said. Each one is sealed and chained to the one before, so it can be shown later to be unchanged.'],
  ['Cut shards', 'Split the key into pieces for people you trust. Enough pieces rebuild the vault if you ever lose your answers.'],
  ['Run the check', 'Twenty-four things on your phone and accounts that could be telling someone where you are.'],
];
const BACK = [
  ['Answer your cards', 'The same five, the same answers.'],
  ['Pick up where you left off', 'Your receipts, records and check list are as you left them.'],
  ['Walk away whenever', 'It locks itself in a minute or two, and the moment you switch apps.'],
];

export function splashHtml(hasVault: boolean, pad: boolean): string {
  const steps = (hasVault ? BACK : NEW).map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('');
  return `<p class="pitch">A locked place on your own phone for the things you may need to prove later.</p>
    <ul class="three"><li><b>Yours alone.</b> No account, no server, nothing sent anywhere.</li>
      <li><b>Two vaults, one file.</b> If you are ever made to open it, there is a second set of answers that opens something ordinary.</li>
      <li><b>Built to be believed.</b> Every receipt is sealed so a clerk or an advocate can check it was not changed.</li></ul>
    <h2>${hasVault ? 'Welcome back' : 'If you are new'}</h2>
    <ol class="walk">${steps}</ol>
    <button class="act full" id="begin">${hasVault ? 'Unlock' : 'Make my vault'}</button>
    ${hasVault ? '' : '<div class="alt"><a href="#" id="haveBackup">I have a backup file</a></div>'}
    <details class="hide"><summary>If someone checks your phone</summary>
      <p>You can make this open as a plain notes page called Scratchpad instead of this screen. To get in from there, type <code>::open</code> on its own line and press Enter, or press and hold the word count. It hides this from a glance, not from someone who goes looking. Your answers are the lock.</p>
      <label class="fld"><input type="checkbox" id="padMode"${pad ? ' checked' : ''}> Open as a notes page from now on</label></details>`;
}
