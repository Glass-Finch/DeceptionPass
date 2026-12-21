import { describe, it, expect } from 'vitest';
import { SAY, WALK, sayHtml, walkHtml, whereHtml, whoHtml, route, cardAt, PREP, prepHtml } from '../src/ui/saythis';

describe('Say This', () => {
  it('has the same cards in both languages, in the same order', () => {
    expect(SAY.es.map((c) => c.id)).toEqual(SAY.en.map((c) => c.id));
    expect(SAY.en.length).toBe(6);
  });
  it('every card gives something to say, something to do and something not to do', () => {
    for (const lang of ['en', 'es'] as const) for (const c of SAY[lang]) {
      expect(c.say.length).toBeGreaterThanOrEqual(3); expect(c.doThis.length).toBeGreaterThan(0); expect(c.never.length).toBeGreaterThan(0);
      for (const line of c.say) expect(line.length).toBeLessThanOrEqual(60);   // has to be sayable in one breath
    }
  });
  it('every card says to stay silent, and none promises an outcome', () => {
    for (const c of SAY.en) expect(c.say.join(' ')).toMatch(/remain silent|do not consent/);
    for (const c of SAY.es) expect(c.say.join(' ')).toMatch(/guardar silencio|No doy mi consentimiento/);
    const all = JSON.stringify(SAY);
    expect(all).not.toMatch(/guarantee|will be released|cannot arrest|they have to let you|garantiza/i);
  });
  it('tells nobody to run, resist or lie', () => {
    for (const lang of ['en', 'es'] as const) for (const c of SAY[lang]) for (const line of [...c.say, ...c.doThis]) expect(line).not.toMatch(/\b(run|resist|lie|corra|resista|mienta)\b/i);
  });
  it('every card can be walked one line at a time, the same number of steps in both languages', () => {
    for (const c of SAY.en) { expect(WALK.en[c.id].length).toBeGreaterThanOrEqual(5); expect(WALK.es[c.id].length).toBe(WALK.en[c.id].length); }
    for (const lang of ['en', 'es'] as const) for (const steps of Object.values(WALK[lang])) for (const st of steps) { expect(st.when.length).toBeGreaterThan(8); expect(st.say.length).toBeLessThanOrEqual(60); }
    expect(WALK.en.arrest.map((s) => s.say)).toContain('I want a lawyer.');
    expect(walkHtml('en', 3, 0)).toContain('1 / 7');
    expect(walkHtml('en', 3, 4)).toContain('Wait for the lawyer.');
    expect(walkHtml('es', 3, 6)).toContain('Listo');
  });
  it('two questions lead to the right card', () => {
    expect(route('custody', 'unsure')).toBe('arrest');
    expect(route('street', 'police')).toBe('street'); expect(route('street', 'ice')).toBe('ice'); expect(route('car', 'unsure')).toBe('car');
    expect(route('door', 'ice')).toBe('door'); expect(route('protest', 'police')).toBe('protest');
    for (const p of ['street', 'car', 'door', 'protest', 'custody'] as const) for (const w of ['police', 'ice', 'unsure'] as const) for (const l of ['en', 'es'] as const) expect(cardAt(l, route(p, w))).toBeGreaterThanOrEqual(0);
    expect(whereHtml('en').match(/data-place=/g)!.length).toBe(5); expect(whoHtml('es')).toContain('Agentes de inmigración');
  });
  it('renders with the page language set and escapes its text', () => {
    expect(sayHtml('es', 2)).toContain('lang="es"');
    expect(sayHtml('en', 2)).toContain('Slide the warrant under the door.');
    expect(sayHtml('en', 0)).not.toMatch(/<script/i);
  });
  it('has a getting-ready list of the same length in both languages, reachable from the first question', () => {
    expect(PREP.es.items.length).toBe(PREP.en.items.length);
    expect(PREP.en.items.length).toBeGreaterThanOrEqual(10);
    expect(PREP.en.items.join(' ')).toMatch(/cash/); expect(PREP.en.items.join(' ')).toMatch(/Admit nothing/);
    for (const lang of ['en', 'es'] as const) { expect(whereHtml(lang)).toContain('id="sayPrep"'); expect(prepHtml(lang)).toContain(PREP[lang].title); expect(prepHtml(lang)).not.toMatch(/<input/); }
  });
});
