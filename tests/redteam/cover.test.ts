import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isKnock, safeToStore } from '../../src/ui/cover';

describe('red-team: the cover knock', () => {
  it('opens on the knock and on nothing else', () => {
    expect(isKnock('::open')).toBe(true);
    expect(isKnock('  ::open  ')).toBe(true);
    for (const wrong of ['', ':open', '::OPEN', '::ope', 'open', 'groceries', '::open please']) expect(isKnock(wrong)).toBe(false);
  });
  it('a half-typed or unsent knock is never kept when focus leaves', () => {
    expect(safeToStore('milk\n::op')).toBe('milk\n');
    expect(safeToStore('milk\n::open')).toBe('milk\n');
    expect(safeToStore('milk\n:')).toBe('milk\n');
    expect(safeToStore('milk\neggs')).toBe('milk\neggs');
    expect(safeToStore('call at 3:30\nbread')).toBe('call at 3:30\nbread');
  });
  it('the source does not contain the knock in the clear', () => {
    expect(readFileSync(join(process.cwd(), 'src/ui/cover.ts'), 'utf8')).not.toContain('::open');
  });
});
