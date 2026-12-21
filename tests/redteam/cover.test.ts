import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isKnock } from '../../src/ui/cover';

describe('red-team: the cover knock', () => {
  it('opens on the knock and on nothing else', () => {
    expect(isKnock('::open')).toBe(true);
    expect(isKnock('  ::open  ')).toBe(true);
    for (const wrong of ['', ':open', '::OPEN', '::ope', 'open', 'groceries', '::open please']) expect(isKnock(wrong)).toBe(false);
  });
  it('the source does not contain the knock in the clear', () => {
    expect(readFileSync(join(process.cwd(), 'src/ui/cover.ts'), 'utf8')).not.toContain('::open');
  });
});
