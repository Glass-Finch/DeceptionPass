/**
 * The dead-man lock: walk away and the page reloads back to the cover.
 * Idle limits walk the Makifrankenacci numbers so the lock is never on a clock.
 * Hiding the tab starts a short grace timer instead of locking at once, so switching apps
 * to copy a password does not throw you out. Double-Escape locks immediately.
 */
export const IDLE_SEC = [78, 133, 221];
export const HIDDEN_GRACE_SEC = 12;
export function attachDeadManLock(onSeal: () => void): () => void {
  let step = 0, idle = 0, hidden = 0, lastEsc = 0;
  const arm = () => { clearTimeout(idle); idle = window.setTimeout(onSeal, IDLE_SEC[step++ % IDLE_SEC.length] * 1000); };
  const onVis = () => { clearTimeout(hidden); if (document.hidden) hidden = window.setTimeout(onSeal, HIDDEN_GRACE_SEC * 1000); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { const now = performance.now(); if (now - lastEsc < 400) return onSeal(); lastEsc = now; }
    arm();
  };
  const ev: [EventTarget, string][] = [[window, 'keydown'], [window, 'pointerdown'], [window, 'wheel'], [window, 'touchstart'], [window, 'scroll']];
  document.addEventListener('visibilitychange', onVis);
  for (const [t, n] of ev) t.addEventListener(n, n === 'keydown' ? (onKey as EventListener) : arm, { passive: true, capture: true });
  arm();
  return () => { clearTimeout(idle); clearTimeout(hidden); document.removeEventListener('visibilitychange', onVis);
    for (const [t, n] of ev) t.removeEventListener(n, n === 'keydown' ? (onKey as EventListener) : arm, { capture: true }); };
}
