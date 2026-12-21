import { describe, it, expect, vi, beforeEach } from 'vitest';

// A stand-in for the browser: enough of window and document to drive the lock by hand.
let win: EventTarget & Record<string, any>, doc: EventTarget & { hidden: boolean };
beforeEach(() => {
  win = Object.assign(new EventTarget(), { setInterval: () => 1, clearInterval: () => {} });
  doc = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal('window', win); vi.stubGlobal('document', doc); vi.stubGlobal('clearInterval', () => {});
});
const hide = () => { doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); };
const show = () => { doc.hidden = false; doc.dispatchEvent(new Event('visibilitychange')); };

describe('dead-man lock runs on the wall clock, not on timers a phone can freeze', () => {
  it('thirty minutes in the background seals on return, even though no timer ever fired', async () => {
    const { attachDeadManLock } = await import('../src/ui/lock');
    let t = 1_000_000; const seal = vi.fn(), veil = vi.fn();
    attachDeadManLock(seal, veil, () => t);
    hide(); expect(veil).toHaveBeenLastCalledWith(true); expect(seal).not.toHaveBeenCalled();
    t += 30 * 60 * 1000;            // frozen: nothing runs
    show(); expect(seal).toHaveBeenCalledTimes(1);
    expect(veil).not.toHaveBeenLastCalledWith(false);   // the picture stays until the cover is back
  });
  it('a five-second app switch comes back unlocked and lifts the picture', async () => {
    const { attachDeadManLock } = await import('../src/ui/lock');
    let t = 1_000_000; const seal = vi.fn(), veil = vi.fn();
    attachDeadManLock(seal, veil, () => t);
    hide(); t += 5000; show();
    expect(seal).not.toHaveBeenCalled(); expect(veil).toHaveBeenLastCalledWith(false);
  });
  it('sitting idle past the limit seals; activity resets the count; detaching stops everything', async () => {
    const { attachDeadManLock, IDLE_SEC } = await import('../src/ui/lock');
    let t = 1_000_000; const seal = vi.fn();
    const g = attachDeadManLock(seal, undefined, () => t);
    const start = g.remaining(); expect(IDLE_SEC).toContain(start);
    t += (start - 10) * 1000; expect(g.remaining()).toBe(10);
    win.dispatchEvent(new Event('pointerdown')); expect(g.remaining()).toBe(start);
    t += (start + 1) * 1000; win.dispatchEvent(new Event('focus')); expect(seal).toHaveBeenCalledTimes(1);
    const seal2 = vi.fn(); const g2 = attachDeadManLock(seal2, undefined, () => t); g2.detach();
    t += 3600_000; show(); expect(seal2).not.toHaveBeenCalled();
  });
  it('losing focus puts the picture up at once without starting the clock', async () => {
    const { attachDeadManLock } = await import('../src/ui/lock');
    let t = 1_000_000; const seal = vi.fn(), veil = vi.fn();
    attachDeadManLock(seal, veil, () => t);
    win.dispatchEvent(new Event('blur')); expect(veil).toHaveBeenLastCalledWith(true);
    t += 60_000; win.dispatchEvent(new Event('focus')); expect(seal).not.toHaveBeenCalled(); expect(veil).toHaveBeenLastCalledWith(false);
  });
});
