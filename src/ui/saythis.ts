/**
 * Say This: what to say out loud when stopped, questioned or at the door. Works before unlocking and with no signal.
 * Written in plain words from guidance the ACLU, the National Lawyers Guild and the Immigrant Legal Resource Center
 * publish. It is their guidance in our words, not their text. No lawyer has reviewed it for this app yet.
 */
export type Lang = 'en' | 'es';
export interface SayCard { id: string; title: string; say: string[]; doThis: string[]; never: string[]; know?: string }
/** One moment at a time: what they do or ask, and the one thing to say back. An empty `say` means say nothing. */
export interface Step { when: string; say: string; act?: string }

export const SAY: Record<Lang, SayCard[]> = {
  en: [
    { id: 'street', title: 'Stopped on the street',
      say: ['Am I free to go?', 'I am going to remain silent.', 'I do not consent to a search.'],
      doThis: ['Stay calm. Keep your hands where they can be seen.', 'If they say you are free to go, walk away slowly.'],
      never: ['Do not run, argue or touch the officer.', 'Do not lie or hand over false papers.'],
      know: 'In some states you must give your name if an officer asks. You do not have to say anything else.' },
    { id: 'car', title: 'Pulled over',
      say: ['I am going to remain silent.', 'I do not consent to a search of my car.', 'Am I free to go?'],
      doThis: ['Pull over safely. Engine off, inside light on, hands on the wheel.', 'The driver shows licence, registration and insurance when asked.'],
      never: ['Do not reach for anything suddenly. Say what you are reaching for first.', 'Do not get out unless told to.'],
      know: 'A passenger can ask "Am I free to leave?" and, if yes, go.' },
    { id: 'door', title: 'At your door',
      say: ['I do not consent to you coming in.', 'Slide the warrant under the door.', 'I am going to remain silent.'],
      doThis: ['Keep the door closed. Talk through it.', 'Look for a judge\'s signature and your address on the warrant.'],
      never: ['Do not open the door to talk.', 'If they force their way in, do not fight. Say "I do not consent."'],
      know: 'A paper signed by an immigration officer, and not by a judge, does not let them come in without your consent.' },
    { id: 'arrest', title: 'Arrested',
      say: ['I am going to remain silent.', 'I want a lawyer.', 'I want to make a phone call.'],
      doThis: ['Say you want a lawyer, then stop talking.', 'Remember badge numbers and names if you can.'],
      never: ['Do not resist, even if it is unfair.', 'Do not sign anything or agree to anything without a lawyer.', 'Do not talk about what happened on a jail phone. Those calls are recorded.'] },
    { id: 'ice', title: 'Immigration agent',
      say: ['I am going to remain silent.', 'I do not consent to a search.', 'I want to speak with a lawyer.', 'I will not sign anything without a lawyer.'],
      doThis: ['Stay calm. Ask "Am I free to go?" If yes, leave calmly.', 'If you have valid immigration papers with you, you can show them.'],
      never: ['Do not run.', 'Do not lie about your status or show false documents.', 'Do not sign.'],
      know: 'These rights are yours whatever your immigration status.' },
    { id: 'protest', title: 'At a protest',
      say: ['Am I free to go?', 'I am going to remain silent.', 'I do not consent to a search.', 'I want a lawyer.'],
      doThis: ['Write a lawyer or legal hotline number on your arm in marker.', 'You may film police in public. If told to move back, step back and keep filming.', 'If ordered to leave, go the way they point.'],
      never: ['Do not touch an officer or their equipment.', 'Do not unlock your phone for anyone.', 'Do not post other people\'s faces.'],
      know: 'Before you go, turn off face and fingerprint unlock. A passcode is harder to force out of you.' },
  ],
  es: [
    { id: 'street', title: 'Si le paran en la calle',
      say: ['¿Estoy libre para irme?', 'Voy a guardar silencio.', 'No doy mi consentimiento para un registro.'],
      doThis: ['Mantenga la calma. Deje las manos a la vista.', 'Si le dicen que puede irse, aléjese despacio.'],
      never: ['No corra, no discuta y no toque al agente.', 'No mienta ni entregue documentos falsos.'],
      know: 'En algunos estados debe dar su nombre si un agente se lo pide. No tiene que decir nada más.' },
    { id: 'car', title: 'Si le paran en el carro',
      say: ['Voy a guardar silencio.', 'No doy mi consentimiento para que registren mi carro.', '¿Estoy libre para irme?'],
      doThis: ['Oríllese con cuidado. Apague el motor, prenda la luz interior y ponga las manos en el volante.', 'Quien maneja muestra licencia, registro y seguro cuando se los pidan.'],
      never: ['No haga movimientos bruscos. Diga primero qué va a sacar.', 'No se baje a menos que se lo ordenen.'],
      know: 'Un pasajero puede preguntar "¿Estoy libre para irme?" y, si le dicen que sí, irse.' },
    { id: 'door', title: 'Si tocan a su puerta',
      say: ['No doy mi consentimiento para que entren.', 'Pase la orden por debajo de la puerta.', 'Voy a guardar silencio.'],
      doThis: ['Mantenga la puerta cerrada. Hable a través de ella.', 'Busque en la orden la firma de un juez y su dirección.'],
      never: ['No abra la puerta para hablar.', 'Si entran a la fuerza, no se resista. Diga "No doy mi consentimiento."'],
      know: 'Un papel firmado por un agente de inmigración, y no por un juez, no les permite entrar sin su consentimiento.' },
    { id: 'arrest', title: 'Si le arrestan',
      say: ['Voy a guardar silencio.', 'Quiero un abogado.', 'Quiero hacer una llamada.'],
      doThis: ['Diga que quiere un abogado y después no hable más.', 'Si puede, recuerde nombres y números de placa.'],
      never: ['No se resista, aunque sea injusto.', 'No firme nada ni acepte nada sin un abogado.', 'No hable de lo que pasó por el teléfono de la cárcel. Esas llamadas se graban.'] },
    { id: 'ice', title: 'Agente de inmigración',
      say: ['Voy a guardar silencio.', 'No doy mi consentimiento para un registro.', 'Quiero hablar con un abogado.', 'No voy a firmar nada sin un abogado.'],
      doThis: ['Mantenga la calma. Pregunte "¿Estoy libre para irme?" Si le dicen que sí, váyase con calma.', 'Si lleva consigo documentos de inmigración válidos, puede mostrarlos.'],
      never: ['No corra.', 'No mienta sobre su estatus ni muestre documentos falsos.', 'No firme.'],
      know: 'Estos derechos son suyos sin importar su estatus migratorio.' },
    { id: 'protest', title: 'En una protesta',
      say: ['¿Estoy libre para irme?', 'Voy a guardar silencio.', 'No doy mi consentimiento para un registro.', 'Quiero un abogado.'],
      doThis: ['Escriba en su brazo, con marcador, el número de un abogado o de una línea legal.', 'Puede grabar a la policía en público. Si le ordenan retroceder, retroceda y siga grabando.', 'Si ordenan desalojar, salga por donde le indiquen.'],
      never: ['No toque a un agente ni su equipo.', 'No desbloquee su teléfono para nadie.', 'No publique las caras de otras personas.'],
      know: 'Antes de ir, apague el desbloqueo con cara y con huella. Un código es más difícil de forzar.' },
  ],
};

export const WALK: Record<Lang, Record<string, Step[]>> = {
  en: {
    street: [
      { when: 'An officer stops you or starts asking questions.', say: 'Am I free to go?' },
      { when: 'They say yes.', say: '', act: 'Leave calmly. Say nothing more.' },
      { when: 'They say no, or keep asking questions.', say: 'I am going to remain silent.' },
      { when: 'They want to look in your pockets or bag.', say: 'I do not consent to a search.' },
      { when: 'They ask your name, in a state where you must give it.', say: 'My name is ___.' },
    ],
    car: [
      { when: 'They come to the window.', say: '', act: 'Window down, hands on the wheel. Say nothing yet.' },
      { when: 'They ask for licence, registration and insurance.', say: 'I am reaching for them now.' },
      { when: 'They ask where you are going or where you have been.', say: 'I am going to remain silent.' },
      { when: 'They ask to look in the car.', say: 'I do not consent to a search of my car.' },
      { when: 'They hand your papers back.', say: 'Am I free to go?' },
    ],
    door: [
      { when: 'Someone knocks and says police or immigration.', say: 'I am not opening the door.' },
      { when: 'They say they have a warrant.', say: 'Slide the warrant under the door.' },
      { when: 'It is not signed by a judge, or the address is wrong.', say: 'I do not consent to you coming in.' },
      { when: 'They keep asking questions through the door.', say: 'I am going to remain silent.' },
      { when: 'They come in anyway.', say: 'I do not consent. I want a lawyer.' },
    ],
    arrest: [
      { when: 'They tell you to stop, or put hands on you.', say: 'Am I being detained, or am I free to go?' },
      { when: 'They say you are detained or under arrest.', say: 'I am going to remain silent.' },
      { when: 'They search you or your things.', say: 'I do not consent to a search.' },
      { when: 'They ask what happened, or say talking will help you.', say: 'I want a lawyer.' },
      { when: 'They keep talking to you after that.', say: '', act: 'Say nothing. Wait for the lawyer.' },
      { when: 'They put a paper in front of you.', say: 'I will not sign anything without a lawyer.' },
      { when: 'You are at the station.', say: 'I want to make a phone call.' },
    ],
    ice: [
      { when: 'An agent stops you or starts asking questions.', say: 'Am I free to go?' },
      { when: 'They ask where you were born or how you came here.', say: 'I am going to remain silent.' },
      { when: 'They want to search you or your things.', say: 'I do not consent to a search.' },
      { when: 'They ask you to sign something.', say: 'I will not sign anything without a lawyer.' },
      { when: 'They take you in.', say: 'I want to speak with a lawyer.' },
    ],
    protest: [
      { when: 'Police order the crowd to move or leave.', say: '', act: 'Go the way they point. Say nothing.' },
      { when: 'An officer stops you.', say: 'Am I free to go?' },
      { when: 'They ask who organised this, or who you came with.', say: 'I am going to remain silent.' },
      { when: 'They want your phone or your bag.', say: 'I do not consent to a search.' },
      { when: 'They tell you to stop filming.', say: 'I am filming in a public place.' },
      { when: 'They arrest you.', say: 'I want a lawyer.' },
    ],
  },
  es: {
    street: [
      { when: 'Un agente le para o empieza a hacerle preguntas.', say: '¿Estoy libre para irme?' },
      { when: 'Le dicen que sí.', say: '', act: 'Váyase con calma. No diga nada más.' },
      { when: 'Le dicen que no, o siguen preguntando.', say: 'Voy a guardar silencio.' },
      { when: 'Quieren revisar sus bolsillos o su bolsa.', say: 'No doy mi consentimiento para un registro.' },
      { when: 'Le piden su nombre, en un estado donde debe darlo.', say: 'Me llamo ___.' },
    ],
    car: [
      { when: 'Se acercan a la ventana.', say: '', act: 'Baje la ventana, manos en el volante. No diga nada todavía.' },
      { when: 'Le piden licencia, registro y seguro.', say: 'Los voy a sacar ahora.' },
      { when: 'Le preguntan adónde va o de dónde viene.', say: 'Voy a guardar silencio.' },
      { when: 'Le piden revisar el carro.', say: 'No doy mi consentimiento para que registren mi carro.' },
      { when: 'Le devuelven sus papeles.', say: '¿Estoy libre para irme?' },
    ],
    door: [
      { when: 'Alguien toca y dice policía o inmigración.', say: 'No voy a abrir la puerta.' },
      { when: 'Dicen que tienen una orden.', say: 'Pase la orden por debajo de la puerta.' },
      { when: 'No la firma un juez, o la dirección está mal.', say: 'No doy mi consentimiento para que entren.' },
      { when: 'Siguen haciendo preguntas a través de la puerta.', say: 'Voy a guardar silencio.' },
      { when: 'Entran de todos modos.', say: 'No doy mi consentimiento. Quiero un abogado.' },
    ],
    arrest: [
      { when: 'Le ordenan detenerse, o le ponen las manos encima.', say: '¿Estoy detenido, o estoy libre para irme?' },
      { when: 'Le dicen que está detenido o bajo arresto.', say: 'Voy a guardar silencio.' },
      { when: 'Le registran a usted o sus cosas.', say: 'No doy mi consentimiento para un registro.' },
      { when: 'Le preguntan qué pasó, o le dicen que hablar le va a ayudar.', say: 'Quiero un abogado.' },
      { when: 'Le siguen hablando después de eso.', say: '', act: 'No diga nada. Espere al abogado.' },
      { when: 'Le ponen un papel enfrente.', say: 'No voy a firmar nada sin un abogado.' },
      { when: 'Ya está en la estación.', say: 'Quiero hacer una llamada.' },
    ],
    ice: [
      { when: 'Un agente le para o empieza a hacerle preguntas.', say: '¿Estoy libre para irme?' },
      { when: 'Le preguntan dónde nació o cómo llegó.', say: 'Voy a guardar silencio.' },
      { when: 'Quieren registrarle a usted o sus cosas.', say: 'No doy mi consentimiento para un registro.' },
      { when: 'Le piden que firme algo.', say: 'No voy a firmar nada sin un abogado.' },
      { when: 'Se lo llevan.', say: 'Quiero hablar con un abogado.' },
    ],
    protest: [
      { when: 'La policía ordena a la gente moverse o irse.', say: '', act: 'Salga por donde le indiquen. No diga nada.' },
      { when: 'Un agente le para.', say: '¿Estoy libre para irme?' },
      { when: 'Le preguntan quién organizó esto, o con quién vino.', say: 'Voy a guardar silencio.' },
      { when: 'Quieren su teléfono o su bolsa.', say: 'No doy mi consentimiento para un registro.' },
      { when: 'Le ordenan dejar de grabar.', say: 'Estoy grabando en un lugar público.' },
      { when: 'Le arrestan.', say: 'Quiero un abogado.' },
    ],
  },
};

/** Before anything happens: what to do at home so that an arrest costs you less. Maki's list, from her own losses. */
export const PREP: Record<Lang, { title: string; lead: string; items: string[]; after: string }> = {
  en: { title: 'Before you go out', lead: 'Do this at home, while nothing is wrong. Things taken at booking do not always come back.',
    items: [
      'Write a lawyer\'s number and a legal hotline number on your arm in marker. Paper and phones get taken. Skin does not.',
      'Write down the names and numbers of the people you will want to call. Learn one of them by heart.',
      'Leave a copy of those numbers with someone you trust.',
      'Take stock of what you are carrying: how much cash, which cards, bus pass, keys, phone, medicine. Photograph it and send the photo to someone you trust.',
      'Carry some cash, and know the exact amount.',
      'Leave at home what you do not need today: spare cards, other people\'s papers, anything you could not bear to lose.',
      'Keep medicine in its own bottle with your name on it.',
      'Turn off face and fingerprint unlock. Use a passcode.',
      'Tell someone where you are going and when you will check in. Agree what they do if you do not.',
      'Decide now who collects the children and feeds the animals if you do not come home tonight.',
      'Admit nothing. Not what you took, not what you drank, not what is in your bag. "I am going to remain silent" covers all of it.',
      'Police are allowed to lie to you. "Your friend already talked." "It will go easier if you explain." Believe none of it and say nothing.',
      'Give them nothing you do not have to. Some states make you say your name when you are detained. No state makes you explain yourself. Make them prove everything.',
      'Comply to the letter and not one inch further. Asked for your licence, hand over the licence. Answer nothing that was not ordered, offer nothing, explain nothing.',
      'One crime at a time. A stop is not the moment to add a second charge: no running, no fighting, and nothing in your pockets that is a charge by itself. They may lie to you, but a false name or a lie to a federal agent is a charge for you, so use silence instead.',
    ],
    after: 'If they take your things, ask for a written list of everything taken, with the cash counted in front of you. Check it against your own list. If something is missing, say so out loud and ask for that to be written down.' },
  es: { title: 'Antes de salir', lead: 'Haga esto en casa, mientras todo está bien. Lo que le quitan al ficharle no siempre regresa.',
    items: [
      'Escriba en su brazo, con marcador, el número de un abogado y el de una línea legal. El papel y el teléfono se los quitan. La piel no.',
      'Anote los nombres y números de las personas a quienes va a querer llamar. Apréndase uno de memoria.',
      'Deje una copia de esos números con alguien de confianza.',
      'Haga inventario de lo que lleva: cuánto efectivo, qué tarjetas, pase de autobús, llaves, teléfono, medicinas. Tómele una foto y mándela a alguien de confianza.',
      'Lleve algo de efectivo y sepa la cantidad exacta.',
      'Deje en casa lo que no necesita hoy: tarjetas de sobra, papeles de otras personas, cualquier cosa que no soportaría perder.',
      'Lleve las medicinas en su frasco, con su nombre.',
      'Apague el desbloqueo con cara y con huella. Use un código.',
      'Avise a alguien adónde va y a qué hora se va a reportar. Acuerden qué hará esa persona si usted no se reporta.',
      'Decida ahora quién recoge a los niños y da de comer a los animales si usted no vuelve esta noche.',
      'No admita nada. Ni lo que tomó, ni lo que bebió, ni lo que lleva en la bolsa. "Voy a guardar silencio" lo cubre todo.',
      'La policía tiene permitido mentirle. "Su amigo ya habló." "Le va a ir mejor si explica." No crea nada y no diga nada.',
      'No les dé nada que no esté obligado a dar. En algunos estados debe decir su nombre si le detienen. En ninguno tiene que dar explicaciones. Que lo prueben todo.',
      'Obedezca al pie de la letra y ni un centímetro más. Si le piden la licencia, entregue la licencia. No conteste lo que no le ordenaron, no ofrezca nada, no explique nada.',
      'Un delito a la vez. Una parada no es el momento de sumar otro cargo: no corra, no pelee, y no lleve en los bolsillos nada que sea un cargo por sí solo. Ellos pueden mentirle, pero un nombre falso o una mentira a un agente federal es un cargo para usted: use el silencio.',
    ],
    after: 'Si le quitan sus cosas, pida una lista escrita de todo lo que le quitaron, con el efectivo contado delante de usted. Compárela con su propia lista. Si falta algo, dígalo en voz alta y pida que lo anoten.' },
};

/** The questions asked first, one at a time, so nobody has to read a menu under pressure. */
export type Place = 'street' | 'car' | 'door' | 'protest' | 'custody';
export type Who = 'police' | 'ice' | 'unsure';
/** Which card a place and a who lead to. At the door the door card covers both; in custody nobody asks who. */
export function route(place: Place, who: Who): string {
  if (place === 'custody') return 'arrest';
  if (place === 'door' || place === 'protest') return place;
  return who === 'ice' ? 'ice' : place;
}
export const cardAt = (lang: Lang, id: string) => SAY[lang].findIndex((c) => c.id === id);

const W = {
  en: { where: 'Where are you right now?', who: 'Who is it?', say: 'Say this', doThis: 'Do', never: 'Do not', other: 'Español', back: 'Back', over: 'Start over', all: 'Read every card', prep: 'Not in trouble yet? Get ready first',
    places: { street: 'On the street', car: 'In a car', door: 'Home. Someone is at the door.', protest: 'At a protest', custody: 'Already in custody' },
    whos: { police: 'Police', ice: 'Immigration agents', unsure: 'I cannot tell' },
    walk: 'Take me through it, one line at a time', when: 'When', nothing: 'Say nothing.', next: 'Next', prev: 'Before', done: 'Done', more: 'What else to know',
    foot: 'General information drawn from guidance by the ACLU, the National Lawyers Guild and the Immigrant Legal Resource Center. Not legal advice, not yet reviewed by a lawyer for this app. Laws differ by state.' },
  es: { where: '¿Dónde está ahora?', who: '¿Quién es?', say: 'Diga esto', doThis: 'Haga', never: 'No haga', other: 'English', back: 'Volver', over: 'Empezar de nuevo', all: 'Leer todas las tarjetas', prep: '¿Todavía no pasa nada? Prepárese',
    places: { street: 'En la calle', car: 'En un carro', door: 'En casa. Alguien está en la puerta.', protest: 'En una protesta', custody: 'Ya bajo custodia' },
    whos: { police: 'Policía', ice: 'Agentes de inmigración', unsure: 'No sé' },
    walk: 'Guíeme, una frase a la vez', when: 'Cuando', nothing: 'No diga nada.', next: 'Siguiente', prev: 'Anterior', done: 'Listo', more: 'Qué más saber',
    foot: 'Información general tomada de guías de la ACLU, el National Lawyers Guild y el Immigrant Legal Resource Center. No es asesoría legal y ningún abogado la ha revisado todavía para esta aplicación. Las leyes cambian según el estado.' },
} as const;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const tail = (lang: Lang, over = false) => `<div class="bar" style="margin-top:1.2rem">${over ? `<button type="button" class="act ghost" id="sayOver">${W[lang].over}</button>` : ''}<button type="button" class="act ghost" id="sayLang">${W[lang].other}</button><button type="button" class="act ghost" id="sayBack">${W[lang].back}</button></div>`;

/** First question: where are you. One tap each, biggest things on the screen. */
export function whereHtml(lang: Lang): string {
  const w = W[lang];
  return `<div class="say" lang="${lang}"><h2>${w.where}</h2>
    <div class="choices">${(Object.keys(w.places) as Place[]).map((p, i) => `<button type="button" class="choice k${(i * 2) % 8 + 1}" data-place="${p}">${w.places[p]}</button>`).join('')}</div>
    <button type="button" class="peek" id="sayPrep">${w.prep}</button><button type="button" class="peek" id="sayAll">${w.all}</button>${tail(lang)}<p class="sayfoot">${w.foot}</p></div>`;
}
/** Second question: who is it. */
export function whoHtml(lang: Lang): string {
  const w = W[lang];
  return `<div class="say" lang="${lang}"><h2>${w.who}</h2>
    <div class="choices">${(Object.keys(w.whos) as Who[]).map((k, i) => `<button type="button" class="choice k${i * 3 + 2}" data-who="${k}">${w.whos[k]}</button>`).join('')}</div>${tail(lang, true)}</div>`;
}
/** The getting-ready list. No ticks are stored: this screen is outside the vault. */
export function prepHtml(lang: Lang): string {
  const p = PREP[lang];
  return `<div class="say" lang="${lang}"><h2>${esc(p.title)}</h2><p class="note">${esc(p.lead)}</p>
    <ul class="saydo prep">${p.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="note">${esc(p.after)}</p>${tail(lang, true)}<p class="sayfoot">${W[lang].foot}</p></div>`;
}
/** Every card as a list, for reading ahead of time. */
export function allHtml(lang: Lang): string {
  return `<div class="say" lang="${lang}"><h2>${W[lang].all}</h2>
    <div class="choices">${SAY[lang].map((c, i) => `<button type="button" class="choice k${(i % 8) + 1}" data-card="${i}">${esc(c.title)}</button>`).join('')}</div>${tail(lang, true)}</div>`;
}
/** One whole card: everything to say, do and not do. */
export function sayHtml(lang: Lang, at: number): string {
  const c = SAY[lang][at], w = W[lang];
  const list = (xs: readonly string[]) => xs.map((x) => `<li>${esc(x)}</li>`).join('');
  return `<div class="say" lang="${lang}"><h2>${esc(c.title)}</h2>
    <button type="button" class="act full" id="sayWalk">${w.walk}</button>
    <p class="saylabel">${w.say}</p><ul class="saylines">${list(c.say)}</ul>
    <p class="saylabel">${w.doThis}</p><ul class="saydo">${list(c.doThis)}</ul>
    <p class="saylabel">${w.never}</p><ul class="saynever">${list(c.never)}</ul>
    ${c.know ? `<p class="note">${esc(c.know)}</p>` : ''}${tail(lang, true)}<p class="sayfoot">${w.foot}</p></div>`;
}
/** One step, filling the screen: the moment, then the one line to say. */
export function walkHtml(lang: Lang, at: number, stepAt: number): string {
  const c = SAY[lang][at], steps = WALK[lang][c.id], st = steps[stepAt], w = W[lang], last = stepAt === steps.length - 1;
  return `<div class="say walk" lang="${lang}">
    <p class="walkwhere">${esc(c.title)} · ${stepAt + 1} / ${steps.length}</p>
    <p class="walkwhen"><b>${w.when}:</b> ${esc(st.when)}</p>
    <p class="walksay${st.say ? '' : ' hush'}" aria-live="polite">${esc(st.say || st.act || w.nothing)}</p>
    <div class="walkbar"><button type="button" class="act ghost" id="walkPrev"${stepAt === 0 ? ' disabled' : ''}>${w.prev}</button><button type="button" class="act" id="walkNext">${last ? w.done : w.next}</button></div>
    <button type="button" class="peek" id="walkOut">${w.more}</button></div>`;
}
