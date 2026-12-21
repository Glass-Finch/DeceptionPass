import { describe, it, expect } from 'vitest';
import { SAY, WALK, sayHtml, walkHtml, whereHtml, whoHtml, route, cardAt, PREP, ASK, prepHtml, DIRECT, NOW, TELL, tellText, tellHtml, smsUrl, mailUrl } from '../src/ui/saythis';

describe('Say This', () => {
  it('has the same cards in both languages, in the same order', () => {
    expect(SAY.es.map((c) => c.id)).toEqual(SAY.en.map((c) => c.id));
    expect(SAY.en.length).toBe(10);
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
    expect(route('jail', 'ice')).toBe('jail'); expect(route('detention', 'unsure')).toBe('detention'); expect(route('access', 'police')).toBe('access');
    for (const p of ['street', 'car', 'door', 'protest', 'custody', 'jail', 'detention', 'hold', 'access'] as const) for (const w of ['police', 'ice', 'unsure'] as const) for (const l of ['en', 'es'] as const) expect(cardAt(l, route(p, w))).toBeGreaterThanOrEqual(0);
    expect(whereHtml('en').match(/data-place=/g)!.length).toBe(9); expect(route('hold', 'police')).toBe('hold'); expect(whoHtml('es')).toContain('Agentes de inmigración');
  });
  it('renders with the page language set and escapes its text', () => {
    expect(sayHtml('es', 2)).toContain('lang="es"');
    expect(sayHtml('en', 2)).toContain('Slide the warrant under the door.');
    expect(sayHtml('en', 0)).not.toMatch(/<script/i);
  });
  it('has a getting-ready list of the same length in both languages, reachable from the first question', () => {
    expect(PREP.es.items.length).toBe(PREP.en.items.length);
    expect(PREP.en.items.length).toBeGreaterThanOrEqual(10);
    expect(ASK.es.items.length).toBe(ASK.en.items.length); expect(ASK.en.items.join(' ')).toMatch(/body camera/); expect(ASK.en.items.join(' ')).toMatch(/crisis team/);
    expect(prepHtml('en', 'ask')).toContain(ASK.en.title); expect(whereHtml('es')).toContain('id="sayAsk"');
    expect(PREP.en.items.join(' ')).toMatch(/cash/); expect(PREP.en.items.join(' ')).toMatch(/Admit nothing/);
    for (const lang of ['en', 'es'] as const) { expect(whereHtml(lang)).toContain('id="sayPrep"'); expect(prepHtml(lang)).toContain(PREP[lang].title); expect(prepHtml(lang)).not.toMatch(/<input/); }
  });
  it('puts no words in the translator address, and offers a copy button', () => {
    expect(prepHtml('en')).toMatch(/<a class="peek xl"[^>]*rel="noopener noreferrer" href="https:\/\/translate\.google\.com\/"/);
    expect(prepHtml('en')).toContain('id="sayCopy"'); expect(prepHtml('en')).not.toMatch(/translate\.google\.com\/\?/);
  });
  it('asks who only where the answer changes the card, and shows five choices before the drawers', () => {
    for (const p of ['door', 'protest', 'custody', 'jail', 'detention', 'hold', 'access'] as const) expect(DIRECT).toContain(p);
    expect(DIRECT).not.toContain('street'); expect(DIRECT).not.toContain('car'); expect(NOW.length).toBe(5);
    const top = whereHtml('en').split('<details')[0]; expect(top.match(/data-place=/g)!.length).toBe(5); expect(top).toContain('id="sayTell"');
    expect(walkHtml('en', 0, 0)).toContain('id="walkShow"'); expect(walkHtml('es', 0, 0)).toContain('id="sayLang"');
  });
  it('leads the message screen with the message and the send button', () => {
    const h = tellHtml('en'); expect(h.indexOf('id="tellOut"')).toBeLessThan(h.indexOf('id="tellWhere"')); expect(h.indexOf('id="tellShare"')).toBeLessThan(h.indexOf('id="tellWhere"'));
    expect(h.split('<details')[0].match(/data-need=/g)!.length).toBe(4); expect(h.split('<details')[1]).toContain('id="tellOfficer"');
  });
  it('writes the arrest message from what was filled in, and leaves out what was not', () => {
    expect(TELL.es.needs.length).toBe(TELL.en.needs.length);
    const full = tellText('en', { where: 'County jail', charge: 'none given', needs: [0, 2], other: 'bring my glasses' });
    expect(full).toBe('I have been arrested. I am OK.\nWhere I am: County jail\nCharge they gave: none given\nWhat I need from you: Call my lawyer; Feed my animals; bring my glasses\nDo not ask me what happened on the phone. Jail calls are recorded.');
    expect(tellText('es', { where: ' ', charge: '', needs: [], other: '' })).toBe('Me arrestaron. Estoy bien.\nNo me pregunte por teléfono qué pasó. Las llamadas de la cárcel se graban.');
    expect(tellText('en', { where: '', charge: '', needs: [], other: '', ice: true, when: '2:07 AM' })).toBe('Immigration agents have detained me. I am OK.\nWritten at: 2:07 AM\nDo not ask me what happened on the phone. Jail calls are recorded.');
    expect(tellHtml('en')).toMatch(/id="tellNeed0" data-need="0" checked/); expect(sayHtml('en', 3)).toContain('id="sayTell"');
    expect(tellText('en', { where: '', charge: '', needs: [], other: '', officer: 'Badge 1234', hurt: 'left wrist' })).toContain('Officers: Badge 1234\nI am hurt: left wrist'); expect(tellText('es', { where: '', charge: '', needs: [], other: '', hurt: 'muñeca' })).toContain('Tengo lesiones: muñeca');
    expect(SAY.en[3].say).toContain('What is your name and badge number?'); expect(SAY.en[3].know).toMatch(/fight it in court/);
    expect(smsUrl('a b&c')).toBe('sms:?&body=a%20b%26c'); expect(mailUrl('en', 'x')).toMatch(/^mailto:\?subject=I%20have%20been%20arrested&body=x$/);
    expect(tellHtml('en')).not.toMatch(/name=|action=|<form/);
  });
});
