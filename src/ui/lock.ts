/**
 * The dead-man lock. Walk away and the vault seals itself and the dark veil comes back.
 *
 * Everything is judged by the wall clock, not by a pending timer. Phones freeze timers the
 * moment a tab goes to the background, so a timer set on the way out may never fire, and
 * clearing it on the way back would leave the vault open. Instead: note when the tab was
 * hidden and when the person last did something, and check both the instant the tab is
 * seen again.
 *
 * Idle limits walk the Makifrankenacci numbers, one per unlock, so the lock is never on a
 * fixed clock. Hidden for longer than the grace period seals too; shorter than that lets you
 * switch apps to paste a password. Double-Escape seals at once.
 */
export const IDLE_SEC = [78, 133, 221];
export const HIDDEN_GRACE_SEC = 12;
export interface DeadMan { detach(): void; remaining(): number }
let unlocks = 0;
export function attachDeadManLock(onSeal: () => void, onHidden?: (hidden: boolean) => void, now: () => number = Date.now): DeadMan {
  const limit = IDLE_SEC[unlocks++ % IDLE_SEC.length] * 1000;
  let lastActive = now(), hiddenAt = 0, lastEsc = 0, dead = false;
  const overdue = () => (hiddenAt > 0 && now() - hiddenAt >= HIDDEN_GRACE_SEC * 1000) || now() - lastActive >= limit;
  const seal = () => { if (dead) return; detach(); onSeal(); };
  const check = () => { if (!dead && overdue()) seal(); };
  const active = () => { if (!hiddenAt) lastActive = now(); };
  const hide = () => { if (dead) return; if (!hiddenAt) hiddenAt = now(); onHidden?.(true); };
  const show = () => { if (dead) return; check(); if (dead) return; hiddenAt = 0; lastActive = now(); onHidden?.(false); };
  const onVis = () => (document.hidden ? hide() : show());
  const onBlur = () => { if (!dead) onHidden?.(true); };          // picture only: the app switcher photographs the page
  const onFocus = () => { if (!document.hidden) show(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { const t = performance.now(); if (t - lastEsc < 400) return seal(); lastEsc = t; }
    active();
  };
  const acts = ['pointerdown', 'wheel', 'touchstart', 'scroll'];
  const timer = window.setInterval(check, 1000);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', hide); window.addEventListener('pageshow', show);
  window.addEventListener('blur', onBlur); window.addEventListener('focus', onFocus);
  window.addEventListener('keydown', onKey, true);
  for (const n of acts) window.addEventListener(n, active, { passive: true, capture: true });
  function detach() {
    if (dead) return; dead = true; clearInterval(timer);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', hide); window.removeEventListener('pageshow', show);
    window.removeEventListener('blur', onBlur); window.removeEventListener('focus', onFocus);
    window.removeEventListener('keydown', onKey, true);
    for (const n of acts) window.removeEventListener(n, active, { capture: true });
  }
  return { detach, remaining: () => Math.max(0, Math.ceil((limit - (now() - lastActive)) / 1000)) };
}
