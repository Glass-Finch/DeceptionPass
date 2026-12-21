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
      know: 'In some states you must give your name if you are being detained. You do not have to say anything else.' },
    { id: 'car', title: 'Pulled over',
      say: ['I am going to remain silent.', 'I do not consent to a search of my car.', 'Am I free to go?'],
      doThis: ['Pull over safely. Engine off, inside light on, hands on the wheel.', 'The driver shows licence, registration and insurance when asked.'],
      never: ['Do not reach for anything suddenly. Say what you are reaching for first.', 'Do not get out unless told to.'],
      know: 'A passenger can ask "Am I free to leave?" and, if yes, go.' },
    { id: 'door', title: 'At your door',
      say: ['I do not consent to you coming in.', 'Slide the warrant under the door.', 'I am going to remain silent.'],
      doThis: ['Keep the door closed. Talk through it.', 'Look for a judge\'s signature and your address on the warrant.'],
      never: ['Do not open the door to talk.', 'If they force their way in, do not fight. Say "I do not consent."'],
      know: 'A paper signed by an immigration officer, and not by a judge, does not let them come in without your consent. An arrest warrant signed by a judge lets them into the home of the person named on it, if they believe that person is inside. A search warrant signed by a judge covers the address written on it.' },
    { id: 'arrest', title: 'Arrested',
      say: ['I am going to remain silent.', 'I want a lawyer.', 'I want to make a phone call.', 'What is your name and badge number?', 'I need medical attention.'],
      doThis: ['Say you want a lawyer, then stop talking.', 'Ask every officer for a name, a badge number and who their supervisor is. Say the answers out loud so cameras and witnesses hear them.', 'Note the agency on the uniform and the number on the car.', 'Protect your body by going still: hands open and in view, say "I am not resisting" loudly, cover your head if you are struck.', 'Protect your case with witnesses, cameras, names, a medical record, a written complaint and a lawyer. That is where you win.', 'If you are hurt, say so and ask for medical care. Get photographs of every injury as soon as you can, and see a doctor so there is a record.'],
      never: ['Do not resist, even if it is unfair.', 'Do not hit back. In most states using force against an arrest is a crime even when the arrest is illegal. The narrow exception, force that could kill or maim you, is judged later by a court that mostly believes the officer.', 'Do not sign anything or agree to anything without a lawyer.', 'Do not talk about what happened on a jail phone. Those calls are recorded.'],
      know: 'They may make you wait until booking for the phone call. Keep asking. If you think the arrest is wrong, the street is not where you win it. Say "I do not consent" and "I want a lawyer", go along with your body, and fight it in court. Afterwards write down everything while it is fresh: time, place, names, badge numbers, witnesses, cameras nearby, what was said.' },
    { id: 'ice', title: 'Immigration agent',
      say: ['I am going to remain silent.', 'I do not consent to a search.', 'I want to speak with a lawyer.', 'I will not sign anything without a lawyer.'],
      doThis: ['Stay calm. Ask "Am I free to go?" If yes, leave calmly.', 'If you have valid immigration papers with you, you can show them.'],
      never: ['Do not run.', 'Do not lie about your status or show false documents.', 'Do not hand over a foreign passport or consular ID. It shows where you are from.', 'Do not sign.'],
      know: 'These rights are yours whatever your immigration status.' },
    { id: 'protest', title: 'At a protest',
      say: ['Am I free to go?', 'I am going to remain silent.', 'I do not consent to a search.', 'I want a lawyer.'],
      doThis: ['Write a lawyer or legal hotline number on your arm in marker.', 'You may film police in public. If told to move back, step back and keep filming.', 'If ordered to leave, go the way they point.'],
      never: ['Do not touch an officer or their equipment.', 'Do not unlock your phone for anyone.', 'Do not post other people\'s faces.'],
      know: 'Before you go, turn off face and fingerprint unlock. A passcode is harder to force out of you.' },
    { id: 'jail', title: 'In jail',
      say: ['I want a lawyer.', 'I am going to remain silent.', 'I need medical attention.', 'When do I see a judge?'],
      doThis: ['Ask for a public defender if you cannot pay for a lawyer.', 'Ask when you will see a judge. It is normally within about two days.', 'Say out loud any medicine or care you need. If refused, ask for a grievance form and write it down.', 'Keep the property receipt they give you.', 'Except for court orders and routine intake screenings, you can usually say no to treatment, tests or medicine you do not want: "I do not consent to that." Ask what it is and why first.', 'Before any evaluation or interview about your mind, say: "I want to speak with my lawyer first." What you say in it can be used.'],
      never: ['Do not talk about your case with anyone inside. Cellmates can be witnesses.', 'Do not talk about it on the jail phone, in letters or in messages. Only calls with your lawyer are private.', 'Do not plead to anything or sign anything before you have spoken with a lawyer.'],
      know: 'Being held is not being guilty. You keep the right to a lawyer, to silence, to medical care and to be safe from violence the whole time you are inside.' },
    { id: 'detention', title: 'In immigration detention',
      say: ['I am going to remain silent.', 'I want to speak with a lawyer.', 'I will not sign anything without a lawyer.', 'I want a hearing before an immigration judge.'],
      doThis: ['Ask for the list of free legal services. The facility has to give you one.', 'Learn your A-number, the number on your papers. Your family can find you with it on the ICE detainee locator.', 'Ask to call your consulate if you want their help.', 'Ask whether you can have a bond hearing.', 'If you are afraid to go back to your country, tell an officer in those words.'],
      never: ['Do not sign "voluntary departure" or any paper you do not fully understand.', 'Do not show false documents or claim a status you do not have.', 'Do not discuss your case with officers or other people held with you.'],
      know: 'Immigration court does not give you a free lawyer, but you have the right to find one and the right to time to look. These rights are yours whatever your status.' },
    { id: 'hold', title: 'Welfare check, or held for mental health',
      say: ['I do not consent to you coming in.', 'I am going to remain silent.', 'Am I being detained? Under what law?', 'I want a lawyer and the patients\' rights advocate.', 'I do not consent to medication.'],
      doThis: ['You do not have to open the door for a welfare check. You can talk through it, or not answer.', 'If they take you to be evaluated, ask three things: under what law, for how long, and when you get a hearing.', 'Ask for the patients\' rights advocate and a lawyer. To hold you past the first few days, most states owe you a hearing and a lawyer.', 'You can usually say no to medication unless there is an emergency or a court order.', 'Ask for a phone call and tell your people where you are.'],
      never: ['Do not struggle with your body. It gets written down as the reason to keep you.', 'Do not sign admission papers until you understand them. Signing in as voluntary changes how you can leave.', 'Do not hand over your phone unlocked.'],
      know: 'A hold is not a crime and not a conviction. An emergency hold has a time limit set by state law, often 24 to 72 hours, and up to five days in some states. If police believe someone inside is in immediate danger, they can come in without a warrant.' },
    { id: 'access', title: 'Disabled, or I need something to be safe',
      say: ['I have a disability. I need an accommodation.', 'I need an interpreter.', 'I need my medication.', 'I cannot do that with my body. I am not refusing.', 'I am going to remain silent.'],
      doThis: ['Say what you need in plain words: interpreter, sign language, things in writing, my chair or cane, my medicine, a quiet place.', 'If you are Deaf or hard of hearing, ask for a qualified interpreter before any questions.', 'Before you move, say what your body cannot do, so it is not taken as refusing.', 'Carry a card with your condition, your medicines and one emergency contact.', 'Ask again at every new place. Each handoff forgets.'],
      never: ['Do not let a chair, cane, hearing aid or medicine be taken without saying out loud that you need it.', 'Do not sign anything you cannot read or do not understand.', 'Do not answer questions without the interpreter you asked for.'],
      know: 'The Americans with Disabilities Act and Section 504 cover police, jails and immigration detention. They owe you reasonable accommodation at every step.' },
  ],
  es: [
    { id: 'street', title: 'Si le paran en la calle',
      say: ['¿Puedo irme?', 'Voy a guardar silencio.', 'No doy mi consentimiento para un registro.'],
      doThis: ['Mantenga la calma. Deje las manos a la vista.', 'Si le dicen que puede irse, aléjese despacio.'],
      never: ['No corra, no discuta y no toque al agente.', 'No mienta ni entregue documentos falsos.'],
      know: 'En algunos estados debe dar su nombre si le están deteniendo. No tiene que decir nada más.' },
    { id: 'car', title: 'Si le paran en el carro',
      say: ['Voy a guardar silencio.', 'No doy mi consentimiento para que registren mi carro.', '¿Puedo irme?'],
      doThis: ['Oríllese con cuidado. Apague el motor, prenda la luz interior y ponga las manos en el volante.', 'Quien maneja muestra licencia, registro y seguro cuando se los pidan.'],
      never: ['No haga movimientos bruscos. Diga primero qué va a sacar.', 'No se baje a menos que se lo ordenen.'],
      know: 'Un pasajero puede preguntar "¿Puedo irme?" y, si le dicen que sí, irse.' },
    { id: 'door', title: 'Si tocan a su puerta',
      say: ['No doy mi consentimiento para que entren.', 'Pase la orden por debajo de la puerta.', 'Voy a guardar silencio.'],
      doThis: ['Mantenga la puerta cerrada. Hable a través de ella.', 'Busque en la orden la firma de un juez (judicial warrant) y su dirección.'],
      never: ['No abra la puerta para hablar.', 'Si entran a la fuerza, no se resista. Diga "No doy mi consentimiento."'],
      know: 'Un papel firmado por un agente de inmigración, y no por un juez, no les permite entrar sin su consentimiento. Una orden de arresto firmada por un juez (judicial warrant) les deja entrar a la casa de la persona nombrada, si creen que está adentro. Una orden de registro firmada por un juez cubre la dirección escrita en ella.' },
    { id: 'arrest', title: 'Si le arrestan',
      say: ['Voy a guardar silencio.', 'Quiero un abogado.', 'Quiero hacer una llamada.', '¿Cuál es su nombre y su número de placa?', 'Necesito atención médica.'],
      doThis: ['Diga que quiere un abogado y después no hable más.', 'Pida a cada agente su nombre, su número de placa y quién es su supervisor. Repita las respuestas en voz alta para que las oigan cámaras y testigos.', 'Fíjese en la agencia del uniforme y en el número de la patrulla.', 'Proteja su cuerpo quedándose quieto: manos abiertas y a la vista, diga fuerte "No me estoy resistiendo", cúbrase la cabeza si le golpean.', 'Proteja su caso con testigos, cámaras, nombres, un expediente médico, una queja por escrito y un abogado. Ahí es donde se gana.', 'Si tiene lesiones, dígalo y pida atención médica. Tome fotos de cada lesión en cuanto pueda y vea a un médico para que quede constancia.'],
      never: ['No se resista, aunque sea injusto.', 'No devuelva los golpes. En la mayoría de los estados usar la fuerza contra un arresto es delito aunque el arresto sea ilegal. La excepción, una fuerza que pueda matarle o mutilarle, la juzga después una corte que casi siempre le cree al agente.', 'No firme nada ni acepte nada sin un abogado.', 'No hable de lo que pasó por el teléfono de la cárcel. Esas llamadas se graban.'],
      know: 'Puede que le hagan esperar hasta ficharle para la llamada. Siga pidiéndola. Si cree que el arresto es injusto, la calle no es donde se gana. Diga "No doy mi consentimiento" y "Quiero un abogado", coopere con el cuerpo y peléelo en la corte. Después anote todo mientras lo recuerda: hora, lugar, nombres, números de placa, testigos, cámaras cercanas, lo que se dijo.' },
    { id: 'ice', title: 'Agente de inmigración',
      say: ['Voy a guardar silencio.', 'No doy mi consentimiento para un registro.', 'Quiero hablar con un abogado.', 'No voy a firmar nada sin un abogado.'],
      doThis: ['Mantenga la calma. Pregunte "¿Puedo irme?" Si le dicen que sí, váyase con calma.', 'Si lleva consigo documentos de inmigración válidos, puede mostrarlos.'],
      never: ['No corra.', 'No mienta sobre su estatus ni muestre documentos falsos.', 'No entregue un pasaporte extranjero ni una matrícula consular. Muestra de dónde es usted.', 'No firme.'],
      know: 'Estos derechos son suyos sin importar su estatus migratorio.' },
    { id: 'protest', title: 'En una protesta',
      say: ['¿Puedo irme?', 'Voy a guardar silencio.', 'No doy mi consentimiento para un registro.', 'Quiero un abogado.'],
      doThis: ['Escriba en su brazo, con marcador, el número de un abogado o de una línea legal.', 'Puede grabar a la policía en público. Si le ordenan retroceder, retroceda y siga grabando.', 'Si ordenan desalojar, salga por donde le indiquen.'],
      never: ['No toque a un agente ni su equipo.', 'No desbloquee su teléfono para nadie.', 'No publique las caras de otras personas.'],
      know: 'Antes de ir, apague el desbloqueo con cara y con huella. Un código es más difícil de forzar.' },
    { id: 'jail', title: 'En la cárcel',
      say: ['Quiero un abogado.', 'Voy a guardar silencio.', 'Necesito atención médica.', '¿Cuándo voy a ver a un juez?'],
      doThis: ['Pida un defensor público si no puede pagar un abogado.', 'Pregunte cuándo verá a un juez. Normalmente es en unos dos días.', 'Diga en voz alta qué medicina o atención necesita. Si se la niegan, pida un formulario de queja y anótelo.', 'Guarde el recibo de sus pertenencias.', 'Salvo órdenes judiciales y exámenes de rutina al ingresar, normalmente puede decir que no a un tratamiento, examen o medicina que no quiere: "No doy mi consentimiento." Antes pregunte qué es y para qué.', 'Antes de cualquier evaluación o entrevista sobre su mente, diga: "Primero quiero hablar con mi abogado." Lo que diga ahí se puede usar.'],
      never: ['No hable de su caso con nadie adentro. Sus compañeros de celda pueden ser testigos.', 'No hable del caso por el teléfono de la cárcel, ni en cartas ni mensajes. Solo las llamadas con su abogado son privadas.', 'No se declare culpable ni firme nada antes de hablar con un abogado.'],
      know: 'Estar detenido no es ser culpable. Usted conserva el derecho a un abogado, al silencio, a atención médica y a estar a salvo de violencia todo el tiempo que esté adentro.' },
    { id: 'detention', title: 'En detención de inmigración',
      say: ['Voy a guardar silencio.', 'Quiero hablar con un abogado.', 'No voy a firmar nada sin un abogado.', 'Quiero una audiencia ante un juez de inmigración.'],
      doThis: ['Pida la lista de servicios legales gratuitos. El centro tiene que dársela.', 'Apréndase su número A, el número en sus papeles. Su familia puede encontrarle con él en el localizador de detenidos de ICE.', 'Pida llamar a su consulado si quiere su ayuda.', 'Pregunte si puede tener una audiencia de fianza.', 'Si tiene miedo de volver a su país, dígaselo a un oficial con esas palabras.'],
      never: ['No firme una "salida voluntaria" ni ningún papel que no entienda del todo.', 'No muestre documentos falsos ni diga tener un estatus que no tiene.', 'No hable de su caso con oficiales ni con otras personas detenidas.'],
      know: 'La corte de inmigración no le da un abogado gratis, pero usted tiene derecho a buscar uno y a tiempo para buscarlo. Estos derechos son suyos sin importar su estatus.' },
    { id: 'hold', title: 'Visita de bienestar, o retención por salud mental',
      say: ['No doy mi consentimiento para que entren.', 'Voy a guardar silencio.', '¿Me están deteniendo? ¿Bajo qué ley?', 'Quiero un abogado y al defensor de pacientes.', 'No doy mi consentimiento para medicamentos.'],
      doThis: ['No tiene que abrir la puerta en una visita de bienestar. Puede hablar a través de ella, o no contestar.', 'Si se lo llevan para evaluarle, pregunte tres cosas: bajo qué ley, por cuánto tiempo y cuándo tendrá una audiencia.', 'Pida al defensor de los derechos de pacientes (patients\' rights advocate) y un abogado. Para retenerle más de los primeros días, la mayoría de los estados le deben una audiencia y un abogado.', 'Normalmente puede decir que no a los medicamentos, salvo en una emergencia o con una orden judicial.', 'Pida una llamada y avise a su gente dónde está.'],
      never: ['No forcejee. Lo anotan como la razón para retenerle.', 'No firme papeles de ingreso hasta entenderlos. Ingresar como voluntario cambia cómo puede salir.', 'No entregue su teléfono desbloqueado.'],
      know: 'Una retención no es un delito ni una condena. Una retención de emergencia tiene un límite de tiempo fijado por la ley estatal, a menudo de 24 a 72 horas, y hasta cinco días en algunos estados. Si la policía cree que alguien adentro corre peligro inmediato, puede entrar sin orden.' },
    { id: 'access', title: 'Tengo una discapacidad, o necesito algo para estar a salvo',
      say: ['Tengo una discapacidad. Necesito una adaptación.', 'Necesito un intérprete.', 'Necesito mi medicina.', 'Mi cuerpo no puede hacer eso. No me estoy negando.', 'Voy a guardar silencio.'],
      doThis: ['Diga con palabras sencillas lo que necesita: intérprete, lengua de señas, las cosas por escrito, mi silla o bastón, mi medicina, un lugar tranquilo.', 'Si es sordo o tiene dificultad para oír, pida un intérprete calificado antes de cualquier pregunta.', 'Antes de moverse, diga lo que su cuerpo no puede hacer, para que no lo tomen como negarse.', 'Lleve una tarjeta con su condición, sus medicinas y un contacto de emergencia.', 'Vuelva a pedirlo en cada lugar nuevo. En cada traslado se olvida.'],
      never: ['No deje que le quiten una silla, un bastón, un audífono o una medicina sin decir en voz alta que lo necesita.', 'No firme nada que no pueda leer o no entienda.', 'No conteste preguntas sin el intérprete que pidió.'],
      know: 'La Ley de Estadounidenses con Discapacidades y la Sección 504 cubren a la policía, las cárceles y la detención de inmigración. Le deben adaptaciones razonables en cada paso.' },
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
    jail: [
      { when: 'They book you: photo, fingerprints, your things.', say: 'I want a written list of my property.' },
      { when: 'They ask about your health or your medicine.', say: 'I need my medication.', act: 'Health questions at booking are the ones to answer.' },
      { when: 'A guard, a detective or a cellmate asks what happened.', say: 'I am going to remain silent.' },
      { when: 'Someone says a lawyer will only slow things down.', say: 'I want a lawyer.' },
      { when: 'You are hurt, sick or in danger.', say: 'I need medical attention.' },
      { when: 'You are in front of the judge.', say: 'I want a lawyer before I say anything.' },
    ],
    detention: [
      { when: 'An officer asks where you were born or how you came.', say: 'I am going to remain silent.' },
      { when: 'They put a paper in front of you.', say: 'I will not sign anything without a lawyer.' },
      { when: 'They say signing will get you out faster.', say: 'I want to speak with a lawyer.' },
      { when: 'You arrive at the facility.', say: 'I want the list of free legal services.' },
      { when: 'They talk about sending you back.', say: 'I want a hearing before an immigration judge.' },
      { when: 'You are afraid of what waits in your country.', say: 'I am afraid to return to my country.' },
    ],
    hold: [
      { when: 'Police knock and say it is a welfare check.', say: '', act: 'Stay behind the closed door. Answer through it, or not at all.' },
      { when: 'They ask to come in and look around.', say: 'I do not consent to you coming in.' },
      { when: 'They say they are taking you to be evaluated.', say: 'Am I being detained? Under what law?' },
      { when: 'At the hospital, staff start asking questions.', say: 'I want a lawyer and the patients\' rights advocate.' },
      { when: 'They bring medication you do not want.', say: 'I do not consent to medication.' },
      { when: 'They hand you admission papers.', say: 'I will not sign until I understand this.' },
    ],
    access: [
      { when: 'An officer gives an order your body cannot follow.', say: 'I cannot do that with my body. I am not refusing.' },
      { when: 'You cannot hear or understand them.', say: 'I need an interpreter.' },
      { when: 'They reach for your chair, cane, hearing aid or medicine.', say: 'I need that. I have a disability.' },
      { when: 'They start asking questions anyway.', say: 'I am going to remain silent.' },
      { when: 'You are moved to a new place or a new officer.', say: 'I have a disability. I need an accommodation.' },
      { when: 'It is time for a dose, or you feel unwell.', say: 'I need my medication.' },
    ],
  },
  es: {
    street: [
      { when: 'Un agente le para o empieza a hacerle preguntas.', say: '¿Puedo irme?' },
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
      { when: 'Le devuelven sus papeles.', say: '¿Puedo irme?' },
    ],
    door: [
      { when: 'Alguien toca y dice policía o inmigración.', say: 'No voy a abrir la puerta.' },
      { when: 'Dicen que tienen una orden.', say: 'Pase la orden por debajo de la puerta.' },
      { when: 'No la firma un juez, o la dirección está mal.', say: 'No doy mi consentimiento para que entren.' },
      { when: 'Siguen haciendo preguntas a través de la puerta.', say: 'Voy a guardar silencio.' },
      { when: 'Entran de todos modos.', say: 'No doy mi consentimiento. Quiero un abogado.' },
    ],
    arrest: [
      { when: 'Le ordenan detenerse, o le ponen las manos encima.', say: '¿Me están deteniendo, o puedo irme?' },
      { when: 'Le dicen que está detenido o bajo arresto.', say: 'Voy a guardar silencio.' },
      { when: 'Le registran a usted o sus cosas.', say: 'No doy mi consentimiento para un registro.' },
      { when: 'Le preguntan qué pasó, o le dicen que hablar le va a ayudar.', say: 'Quiero un abogado.' },
      { when: 'Le siguen hablando después de eso.', say: '', act: 'No diga nada. Espere al abogado.' },
      { when: 'Le ponen un papel enfrente.', say: 'No voy a firmar nada sin un abogado.' },
      { when: 'Ya está en la estación.', say: 'Quiero hacer una llamada.' },
    ],
    ice: [
      { when: 'Un agente le para o empieza a hacerle preguntas.', say: '¿Puedo irme?' },
      { when: 'Le preguntan dónde nació o cómo llegó.', say: 'Voy a guardar silencio.' },
      { when: 'Quieren registrarle a usted o sus cosas.', say: 'No doy mi consentimiento para un registro.' },
      { when: 'Le piden que firme algo.', say: 'No voy a firmar nada sin un abogado.' },
      { when: 'Se lo llevan.', say: 'Quiero hablar con un abogado.' },
    ],
    protest: [
      { when: 'La policía ordena a la gente moverse o irse.', say: '', act: 'Salga por donde le indiquen. No diga nada.' },
      { when: 'Un agente le para.', say: '¿Puedo irme?' },
      { when: 'Le preguntan quién organizó esto, o con quién vino.', say: 'Voy a guardar silencio.' },
      { when: 'Quieren su teléfono o su bolsa.', say: 'No doy mi consentimiento para un registro.' },
      { when: 'Le ordenan dejar de grabar.', say: 'Estoy grabando en un lugar público.' },
      { when: 'Le arrestan.', say: 'Quiero un abogado.' },
    ],
    jail: [
      { when: 'Le fichan: foto, huellas, sus pertenencias.', say: 'Quiero una lista escrita de mis pertenencias.' },
      { when: 'Le preguntan por su salud o sus medicinas.', say: 'Necesito mi medicina.', act: 'Las preguntas de salud al ingresar sí conviene contestarlas.' },
      { when: 'Un guardia, un detective o un compañero de celda pregunta qué pasó.', say: 'Voy a guardar silencio.' },
      { when: 'Alguien dice que un abogado solo va a retrasar todo.', say: 'Quiero un abogado.' },
      { when: 'Tiene lesiones, está enfermo o está en peligro.', say: 'Necesito atención médica.' },
      { when: 'Está frente al juez.', say: 'Quiero un abogado antes de decir algo.' },
    ],
    detention: [
      { when: 'Un oficial pregunta dónde nació o cómo llegó.', say: 'Voy a guardar silencio.' },
      { when: 'Le ponen un papel enfrente.', say: 'No voy a firmar nada sin un abogado.' },
      { when: 'Le dicen que si firma saldrá más rápido.', say: 'Quiero hablar con un abogado.' },
      { when: 'Llega al centro de detención.', say: 'Quiero la lista de servicios legales gratuitos.' },
      { when: 'Hablan de mandarle de regreso.', say: 'Quiero una audiencia ante un juez de inmigración.' },
      { when: 'Tiene miedo de lo que le espera en su país.', say: 'Tengo miedo de volver a mi país.' },
    ],
    hold: [
      { when: 'La policía toca y dice que es una visita de bienestar.', say: '', act: 'Quédese tras la puerta cerrada. Conteste a través de ella, o no conteste.' },
      { when: 'Piden entrar a revisar.', say: 'No doy mi consentimiento para que entren.' },
      { when: 'Dicen que se lo llevan para evaluarle.', say: '¿Me están deteniendo? ¿Bajo qué ley?' },
      { when: 'En el hospital, el personal empieza a preguntar.', say: 'Quiero un abogado y al defensor de pacientes.' },
      { when: 'Le traen un medicamento que no quiere.', say: 'No doy mi consentimiento para medicamentos.' },
      { when: 'Le dan papeles de ingreso.', say: 'No voy a firmar hasta entender esto.' },
    ],
    access: [
      { when: 'Un agente da una orden que su cuerpo no puede cumplir.', say: 'Mi cuerpo no puede hacer eso. No me estoy negando.' },
      { when: 'No puede oírles o entenderles.', say: 'Necesito un intérprete.' },
      { when: 'Van a quitarle su silla, bastón, audífono o medicina.', say: 'Lo necesito. Tengo una discapacidad.' },
      { when: 'Empiezan a hacer preguntas de todos modos.', say: 'Voy a guardar silencio.' },
      { when: 'Le trasladan a otro lugar o con otro agente.', say: 'Tengo una discapacidad. Necesito una adaptación.' },
      { when: 'Le toca una dosis, o se siente mal.', say: 'Necesito mi medicina.' },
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
      'Turn off face and fingerprint unlock. Use a passcode. On an iPhone, pressing the side button five times shuts both off at once.',
      'Save your lawyer and your people as favourites in your phone\'s own Contacts, and fill in the emergency or Medical ID card that shows on the lock screen. That is what you can reach without unlocking anything.',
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
      'Apague el desbloqueo con cara y con huella. Use un código. En un iPhone, apretar cinco veces el botón lateral apaga los dos de una vez.',
      'Guarde a su abogado y a su gente como favoritos en los Contactos del teléfono, y llene la ficha de emergencia o de datos médicos que aparece en la pantalla bloqueada. Eso es lo que puede alcanzar sin desbloquear nada.',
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

/** Things a person may ask for at any point. None is promised; each is worth having on the record. */
export const ASK: Record<Lang, { title: string; lead: string; items: string[]; after: string }> = {
  en: { title: 'Things you can ask for', lead: 'Asking costs nothing. They may say no. The asking is still on the recording.',
    items: [
      'The camera: "Is your body camera on? I am asking that this be recorded and kept."',
      'Who they are: "What is your name, your badge number and your agency?"',
      'Their boss: "I want to speak with your supervisor."',
      'Proof they are real: call 911 and ask dispatch whether an officer was sent to where you are. In an unmarked car stop, hazards on, drive slowly to a lit public place, stay on the line.',
      'The reason: "Why am I being stopped? Am I being detained?"',
      'The paper: "Show me the warrant."',
      'Who searches you: "I am asking for a woman officer to search me," or a man, whichever is right for you. Say it before hands are on you, so it is on the camera. Street pat-down rules differ by department. Inside jails, federal rules limit cross-gender strip searches outside emergencies.',
      'A crisis team in place of police: "I am asking for a mental health crisis team, not officers." Calling or texting 988 can send one in many places, but some 988 centres still send police. Trans Lifeline, 877-565-8860, does not send anyone without your say.',
      'Help for a disability: "I have a disability. I need an accommodation."',
      'An interpreter: "I need an interpreter." That includes sign language.',
      'A doctor: "I need medical attention."',
      'A lawyer and a phone call: "I want a lawyer. I want to make a phone call."',
      'A list of what they took: "I want a written list of my property, with the cash counted."',
    ],
    after: 'Afterwards, in writing and fast: ask the agency to keep and release body camera, dash camera, jail video and 911 audio for your date, time and place. Footage is deleted on a schedule. To report an officer: file a written complaint with the department\'s internal affairs unit or the civilian oversight office, and you can also report to your state attorney general and to the US Department of Justice at civilrights.justice.gov. Give the name, badge number, date, time, place, witnesses and your injuries. Keep a copy. Yours may not be the first complaint about that officer, and the count matters.' },
  es: { title: 'Cosas que puede pedir', lead: 'Pedir no cuesta nada. Pueden decir que no. Aun así queda grabado que lo pidió.',
    items: [
      'La cámara: "¿Está prendida su cámara corporal? Pido que esto se grabe y se conserve."',
      'Quiénes son: "¿Cuál es su nombre, su número de placa y su agencia?"',
      'Su jefe: "Quiero hablar con su supervisor."',
      'Prueba de que son reales: llame al 911 y pregunte si mandaron a un agente a donde usted está. Si le para un carro sin marcas, prenda las intermitentes, maneje despacio a un lugar público con luz y siga en la línea.',
      'La razón: "¿Por qué me paran? ¿Me están deteniendo?"',
      'El papel: "Muéstreme la orden."',
      'Quién le registra: "Pido que me registre una agente mujer", o un hombre, lo que corresponda para usted. Dígalo antes de que le toquen, para que quede en la cámara. Las reglas de cacheo en la calle cambian según el departamento. Dentro de las cárceles, las reglas federales limitan los registros al desnudo por alguien de otro género fuera de emergencias.',
      'Un equipo de crisis en lugar de policía: "Pido un equipo de crisis de salud mental, no agentes." Llamar o escribir al 988 puede mandar uno en muchos lugares, pero algunos centros del 988 todavía mandan policía. Trans Lifeline, 877-565-8860, no manda a nadie sin su permiso.',
      'Ayuda por una discapacidad: "Tengo una discapacidad. Necesito una adaptación."',
      'Un intérprete: "Necesito un intérprete." Incluye lengua de señas.',
      'Un médico: "Necesito atención médica."',
      'Un abogado y una llamada: "Quiero un abogado. Quiero hacer una llamada."',
      'Una lista de lo que le quitaron: "Quiero una lista escrita de mis pertenencias, con el efectivo contado."',
    ],
    after: 'Después, por escrito y pronto: pida a la agencia que conserve y entregue la cámara corporal, la cámara de la patrulla, el video de la cárcel y el audio del 911 de su fecha, hora y lugar. Las grabaciones se borran según un calendario. Para denunciar a un agente: presente una queja por escrito ante asuntos internos del departamento o la oficina de supervisión civil; también puede denunciar ante el fiscal general de su estado y ante el Departamento de Justicia en civilrights.justice.gov. Dé el nombre, número de placa, fecha, hora, lugar, testigos y sus lesiones. Guarde una copia. Puede que la suya no sea la primera queja contra ese agente, y el número cuenta.' },
};

/** The questions asked first, one at a time, so nobody has to read a menu under pressure. */
export type Place = 'street' | 'car' | 'door' | 'protest' | 'custody' | 'jail' | 'detention' | 'hold' | 'access';
/** Places where nobody needs to be asked who it is. */
export const DIRECT: readonly Place[] = ['door', 'protest', 'custody', 'jail', 'detention', 'hold', 'access'];
export type Who = 'police' | 'ice' | 'unsure';
/** Which card a place and a who lead to. At the door the door card covers both; in custody nobody asks who. */
export function route(place: Place, who: Who): string {
  if (place === 'custody') return 'arrest';
  if (place === 'door' || place === 'protest' || place === 'jail' || place === 'detention' || place === 'hold' || place === 'access') return place;
  return who === 'ice' ? 'ice' : place;
}
/** Tell my people: one message, written here, sent by the phone's own Messages or Mail to whoever the person picks. */
export const TELL: Record<Lang, { title: string; lead: string; where: string; charge: string; needLabel: string; needs: string[]; other: string;
  officer: string; hurt: string; officerIs: string; hurtIs: string; speak: string; open: string; openIce: string; sent: string; loc: string; locWait: string; locNo: string; held: string; chargeIs: string; need: string; close: string; sms: string; mail: string; share: string; copy: string; copied: string; subject: string }> = {
  en: { title: 'Tell my people', lead: 'Fill in what you know. Nothing typed here is saved. Your phone picks who gets it.',
    where: 'Where they are holding me or taking me', charge: 'The charge they gave, if any', needLabel: 'What I need from you',
    needs: ['Call my lawyer', 'Pick up my children', 'Feed my animals', 'Bring my medicine', 'Help with bail', 'Tell my work I am out', 'Come to my first court date', 'Keep my inventory list and photo safe'],
    other: 'Anything else', officer: 'Officers: names, badge numbers, agency, supervisor', hurt: 'Injuries, if any', officerIs: 'Officers', hurtIs: 'I am hurt', speak: 'Faster than typing: tap the microphone on your keyboard and say it.',
    open: 'I have been arrested. I am OK.', openIce: 'Immigration agents have detained me. I am OK.', sent: 'Written at', loc: 'Add where I am right now', locWait: 'Finding you…', locNo: 'The phone would not share a location. Type it instead.', held: 'Where I am', chargeIs: 'Charge they gave', need: 'What I need from you',
    close: 'Do not ask me what happened on the phone. Jail calls are recorded.',
    sms: 'Send as a text', mail: 'Send as an email', share: 'Send it', copy: 'Copy the message', copied: 'Copied', subject: 'I have been arrested' },
  es: { title: 'Avisar a mi gente', lead: 'Llene lo que sepa. Nada de lo que escriba aquí se guarda. Su teléfono elige quién lo recibe.',
    where: 'Dónde me tienen o adónde me llevan', charge: 'El cargo que me dijeron, si hay', needLabel: 'Lo que necesito de usted',
    needs: ['Llame a mi abogado', 'Recoja a mis hijos', 'Dé de comer a mis animales', 'Tráigame mi medicina', 'Ayude con la fianza', 'Avise en mi trabajo que no voy', 'Venga a mi primera audiencia', 'Guarde mi lista de inventario y la foto'],
    other: 'Algo más', officer: 'Agentes: nombres, números de placa, agencia, supervisor', hurt: 'Lesiones, si hay', officerIs: 'Agentes', hurtIs: 'Tengo lesiones', speak: 'Más rápido que escribir: toque el micrófono del teclado y dígalo.',
    open: 'Me arrestaron. Estoy bien.', openIce: 'Me detuvieron agentes de inmigración. Estoy bien.', sent: 'Escrito a las', loc: 'Agregar dónde estoy ahora', locWait: 'Buscando…', locNo: 'El teléfono no compartió la ubicación. Escríbala.', held: 'Dónde estoy', chargeIs: 'Cargo que me dijeron', need: 'Lo que necesito de usted',
    close: 'No me pregunte por teléfono qué pasó. Las llamadas de la cárcel se graban.',
    sms: 'Enviar por mensaje de texto', mail: 'Enviar por correo', share: 'Enviarlo', copy: 'Copiar el mensaje', copied: 'Copiado', subject: 'Me arrestaron' },
};
export function tellText(lang: Lang, f: { where: string; charge: string; needs: number[]; other: string; ice?: boolean; when?: string; officer?: string; hurt?: string }): string {
  const t = TELL[lang], needs = [...f.needs.map((i) => t.needs[i]).filter(Boolean), f.other.trim()].filter(Boolean);
  return [f.ice ? t.openIce : t.open, f.when && `${t.sent}: ${f.when}`, f.where.trim() && `${t.held}: ${f.where.trim()}`, f.charge.trim() && `${t.chargeIs}: ${f.charge.trim()}`,
    f.officer?.trim() && `${t.officerIs}: ${f.officer.trim()}`, f.hurt?.trim() && `${t.hurtIs}: ${f.hurt.trim()}`,
    needs.length && `${t.need}: ${needs.join('; ')}`, t.close].filter(Boolean).join('\n');
}
export const smsUrl = (body: string) => `sms:?&body=${encodeURIComponent(body)}`;
export const mailUrl = (lang: Lang, body: string) => `mailto:?subject=${encodeURIComponent(TELL[lang].subject)}&body=${encodeURIComponent(body)}`;
/** The thirty-second version: the message and the send button first, everything optional underneath. */
export function tellHtml(lang: Lang): string {
  const t = TELL[lang], w = W[lang];
  const fld = (id: string, label: string) => `<label class="fld">${label}<input id="${id}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore></label>`;
  const tick = (n: string, i: number) => `<label class="tick"><input type="checkbox" id="tellNeed${i}" data-need="${i}"${i === 0 ? ' checked' : ''}><span>${esc(n)}</span></label>`;
  return `<div class="say tell" lang="${lang}"><h2>${t.title}</h2>
    <pre class="tellout" id="tellOut" aria-live="polite"></pre>
    <button type="button" class="act full ghost" id="tellLoc">${t.loc}</button>
    <button type="button" class="act full" id="tellShare" hidden>${t.share}</button>
    <a class="act full" id="tellSms" href="sms:">${t.sms}</a>
    <button type="button" class="act full ghost" id="tellCopy">${t.copy}</button>
    <p class="note">${t.lead} ${t.speak}</p>
    ${fld('tellWhere', t.where)}${fld('tellCharge', t.charge)}
    <p class="saylabel">${t.needLabel}</p>
    <div class="ticks">${t.needs.slice(0, 4).map(tick).join('')}</div>
    <details class="drawer"><summary>${w.moreTell}</summary>
      ${fld('tellOfficer', t.officer)}${fld('tellHurt', t.hurt)}
      <div class="ticks">${t.needs.slice(4).map((n, i) => tick(n, i + 4)).join('')}</div>
      ${fld('tellOther', t.other)}
      <a class="act full ghost" id="tellMail" href="mailto:">${t.mail}</a>
    </details>${tail(lang, true)}</div>`;
}
export const cardAt = (lang: Lang, id: string) => SAY[lang].findIndex((c) => c.id === id);

const W = {
  en: { where: 'Where are you right now?', who: 'Who is it?', say: 'Say this', doThis: 'Do', never: 'Do not', other: 'Español', back: 'Back', over: 'Start over', all: 'Read every card', prep: 'Not in trouble yet? Get ready first', xl: 'Open Google Translate', copy: 'Copy this screen, to paste into a translator', copied: 'Copied', show: 'Show this to the officer', inside: 'Already inside, or a special situation', ref: 'Get ready, and reference', moreTell: 'Add officers, injuries or more', ask: 'Things you can ask for: body camera, supervisor, crisis team', tell: 'Tell my people I have been arrested',
    places: { street: 'On the street', car: 'In a car', door: 'Home. Someone is at the door.', protest: 'At a protest', custody: 'Being arrested or detained right now', jail: 'In jail', detention: 'In immigration detention', hold: 'A welfare check, or held for mental health', access: 'I am disabled, or I need something to be safe' },
    whos: { police: 'Police', ice: 'Immigration agents', unsure: 'I cannot tell' },
    walk: 'Take me through it, one line at a time', when: 'When', nothing: 'Say nothing.', next: 'Next', prev: 'Before', done: 'Done', more: 'What else to know',
    foot: 'General information drawn from guidance by the ACLU, the National Lawyers Guild and the Immigrant Legal Resource Center. Not legal advice, not yet reviewed by a lawyer for this app. Laws differ by state.' },
  es: { where: '¿Dónde está ahora?', who: '¿Quién es?', say: 'Diga esto', doThis: 'Haga', never: 'No haga', other: 'English', back: 'Volver', over: 'Empezar de nuevo', all: 'Leer todas las tarjetas', prep: '¿Todavía no pasa nada? Prepárese', xl: 'Abrir Google Translate', copy: 'Copiar esta pantalla, para pegarla en un traductor', copied: 'Copiado', show: 'Mostrar esto al agente', inside: 'Ya estoy adentro, o una situación especial', ref: 'Prepararse, y consulta', moreTell: 'Agregar agentes, lesiones o más', ask: 'Cosas que puede pedir: cámara, supervisor, equipo de crisis', tell: 'Avisar a mi gente que me arrestaron',
    places: { street: 'En la calle', car: 'En un carro', door: 'En casa. Alguien está en la puerta.', protest: 'En una protesta', custody: 'Me están arrestando o deteniendo ahora', jail: 'En la cárcel', detention: 'En detención de inmigración', hold: 'Visita de bienestar, o retención por salud mental', access: 'Tengo una discapacidad, o necesito algo para estar a salvo' },
    whos: { police: 'Policía', ice: 'Agentes de inmigración', unsure: 'No sé' },
    walk: 'Guíeme, una frase a la vez', when: 'Cuando', nothing: 'No diga nada.', next: 'Siguiente', prev: 'Anterior', done: 'Listo', more: 'Qué más saber',
    foot: 'Información general tomada de guías de la ACLU, el National Lawyers Guild y el Immigrant Legal Resource Center. No es asesoría legal y ningún abogado la ha revisado todavía para esta aplicación. Las leyes cambian según el estado.' },
} as const;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const tail = (lang: Lang, over = false) => `<div class="bar" style="margin-top:1.2rem">${over ? `<button type="button" class="act ghost" id="sayOver">${W[lang].over}</button>` : ''}<button type="button" class="act ghost" id="sayLang">${W[lang].other}</button><button type="button" class="act ghost" id="sayBack">${W[lang].back}</button></div><div class="xlrow"><button type="button" class="peek" id="sayCopy">${W[lang].copy}</button><a class="peek xl" id="sayXl" target="_blank" rel="noopener noreferrer" href="https://translate.google.com/">${W[lang].xl}</a></div>`;

/** First question: where are you. One tap each, biggest things on the screen. */
export const NOW: readonly Place[] = ['street', 'car', 'door', 'custody', 'protest'];
export function whereHtml(lang: Lang): string {
  const w = W[lang], all = Object.keys(w.places) as Place[];
  const btn = (p: Place) => `<button type="button" class="choice k${(all.indexOf(p) * 3) % 8 + 1}" data-place="${p}">${w.places[p]}</button>`;
  return `<div class="say" lang="${lang}"><h2>${w.where}</h2>
    <div class="choices">${NOW.map(btn).join('')}</div>
    <button type="button" class="act full" id="sayTell">${w.tell}</button>
    <details class="drawer"><summary>${w.inside}</summary><div class="choices">${all.filter((p) => !NOW.includes(p)).map(btn).join('')}</div></details>
    <details class="drawer"><summary>${w.ref}</summary><button type="button" class="peek" id="sayPrep">${w.prep}</button><button type="button" class="peek" id="sayAsk">${w.ask}</button><button type="button" class="peek" id="sayAll">${w.all}</button></details>
    ${tail(lang)}<p class="sayfoot">${w.foot}</p></div>`;
}
/** Second question: who is it. */
export function whoHtml(lang: Lang): string {
  const w = W[lang];
  return `<div class="say" lang="${lang}"><h2>${w.who}</h2>
    <div class="choices">${(Object.keys(w.whos) as Who[]).map((k, i) => `<button type="button" class="choice k${i * 3 + 2}" data-who="${k}">${w.whos[k]}</button>`).join('')}</div>${tail(lang, true)}</div>`;
}
/** The getting-ready list. No ticks are stored: this screen is outside the vault. */
export function prepHtml(lang: Lang, which: 'prep' | 'ask' = 'prep'): string {
  const p = (which === 'ask' ? ASK : PREP)[lang];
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
    <button type="button" class="act full ghost" id="sayTell" style="margin-top:.55rem">${w.tell}</button>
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
    <button type="button" class="act full ghost" id="walkShow" style="margin-top:.6rem">${w.show}</button>
    <div class="xlrow"><button type="button" class="peek" id="walkOut">${w.more}</button><button type="button" class="peek" id="sayLang">${w.other}</button></div></div>`;
}
