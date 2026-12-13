// 🤝 Escenas extra: ayudar a otros pensando (si te equivocas, puedes volver a intentarlo), y el epílogo de cada final.
(() => {
  'use strict';
  const E = window.HIST_ESC = window.HIST_ESC || {};
  const p = (t, e) => ['peach', t, e], f = (t, e) => ['finn', t, e], m = (t, e) => ['mimo', t, e], x = (t, e) => ['nox', t, e], o = (t, e) => ['oldo', t, e], y = (t) => ['yo', t];
  const tp = (t, e) => ['topo', t, e], g = (t, e) => ['garceta', t, e], j = (t, e) => ['marinero', t, e], V = (...a) => ({ varias: a });
  const esta = (s, k) => (k === 'nox' ? !!s.f.nox_grupo : !s.f[k + '_fuera']);
  const amigos = (s) => ['finn', 'mimo', 'nox'].filter((k) => esta(s, k));
  const grupo = (s, extra = []) => ['peach', ...amigos(s), ...extra].slice(0, 5);
  // un acertijo: la escena «base» y otra corta para reintentar después de un error
  const acertijo = (id, base, pregunta, ops, otra) => {
    // una respuesta equivocada ya no vuelve a salir: así siempre se avanza pensando
    const marca = (lista) => lista.map((o, i) => (o.ir === id + '_r' ? { ...o, fx: { ...(o.fx || {}), [`_${id}_${i}`]: 1 }, si: (s) => !s.f[`_${id}_${i}`] } : o));
    E[id] = { ...base, pregunta, op: marca(ops(id + '_r')) };
    E[id + '_r'] = { quien: base.quien, t: otra, pregunta, op: marca(ops(id + '_r')) };
  };

  // =================== CAPÍTULO 1 (misiones secundarias del albergue) ===================
  acertijo('c1x_llave', { fx: { sec_llave: 1 }, lugar: 'albergue_noche', mus: 'estrellas', quien: ['peach', 'topo'], t: [
    'Esa noche, alguien tocaba la puerta del comedor… con la frente.',
    'Era el topo que roncaba sentado. Tenía tres llaves en la pata y cara de no haber dormido en dos días.',
    tp('Perdón. Perdón. No veo bien de noche. Ni de día. Se me revolvieron las llaves.', 'pena'),
    tp('Lo que sí sé es que mi cuarto está más arriba que el de la garceta.'),
    tp('Pero no en la rama más alta. Ahí no llego: me da vértigo.', 'miedo'),
    p('¡Es un acertijo! Me encantan los acertijos.', 'emocion'),
    'Las llaves tenían dibujada una hoja, una bellota y una luna. En el roble, cada rama tenía el mismo dibujo en sus puertas: la hoja en la rama baja, la bellota en la de en medio y la luna arriba de todo.',
    'Y la garceta, que se quejaba del pan, dormía en la rama baja.',
  ] }, '¿Qué llave es la del topo?', (r) => [
    { t: '🍃 La de la hoja (rama baja).', ir: r, dice: ['Subieron a la rama baja y probaron la llave de la hoja. La puerta se abrió… y adentro la garceta se despertó de un brinco.', g('¡Este es MI cuarto! ¡Fuera! ¡Fuera!', 'enojo'), p('Perdón, perdón. Error de cálculo.', 'verguenza'), 'El topo dijo que su cuarto era más arriba que el de ella. Ya lo había dicho.'] },
    { t: '🌰 La de la bellota (rama de en medio).', fx: { topo_amigo: 1, vela: 1, peach: 1, oldo: 1 }, dice: [{ sfx: 'acierto' }, 'Más arriba que la garceta, pero no hasta arriba: la rama de en medio. La bellota giró con un clic suavecito.', tp('¡Mi cuarto! ¡Mi almohada! ¡Mi otra almohada!', 'feliz'),
      'Antes de cerrar, el topo te dio un cabo de vela.', tp('Para cuando necesites ver en lo oscuro. Yo nunca la uso. Ya te dije que no veo.'), p('¿Viste? Le ganamos al acertijo.', 'orgullo'), 'Guardaste la vela. Nunca se sabe.'] },
    { t: '🌙 La de la luna (rama más alta).', ir: r, dice: ['Subieron hasta la rama más alta. A medio camino, el topo se abrazó del tronco.', tp('Aquí no. Ya te dije que aquí no llego.', 'miedo'), 'Bajaron despacio, un escalón a la vez.'] },
    { t: 'Pedirle que repita la pista.', ir: r, dice: [tp('Más arriba que la garceta. No en la rama más alta.'), p('Más arriba que la garceta… pero no hasta arriba…', 'duda')] },
  ], [p('Pensemos otra vez. ¿Cuál falta?', 'duda')]);
  E.c1x_llave.ir = 'c1_libre'; E.c1x_llave_r.ir = 'c1_libre';

  acertijo('c1x_pan', { fx: { sec_pan: 1 }, lugar: 'cocina', mus: 'albergue', quien: ['peach', 'garceta', 'oldo'], t: [
    'En el desayuno, la garceta empujó su plato con la punta del pico.',
    g('Este pan está duro como piedra. Con este pico no puedo. Es un pico fino, ¿sabes? De familia.', 'enojo'),
    o('Es el pan de siempre.'), g('Por eso.'),
    'Oldo siguió sirviendo sopa como si nada. Pero el cucharón tardaba más de la cuenta.',
    p('Hay que ayudarla… sin pelearnos con Oldo.', 'duda'),
  ] }, '¿Qué haces con el pan?', (r) => [
    { t: 'Partirlo con una piedra.', ir: r, dice: [{ sfx: 'golpecito' }, 'El pan no se partió: explotó. Hubo migajas en el techo, en la sopa y en la garceta.', o('Quien entra con lodo, limpia. Quien tira migajas, también.'), 'Te dio la escoba. La garceta seguía sin desayunar.'] },
    { t: 'Remojarlo un momento en la sopa caliente.', fx: { oldo: 1, garceta_amiga: 1, peach: 1 }, dice: [{ sfx: 'acierto' }, 'Lo remojaste lo justo: suave por dentro, todavía crujiente por fuera.', g('Hmm.'), g('Aceptable. Muy aceptable.', 'feliz'),
      'Oldo dejó el cucharón.', o('Así lo comía mi madre.'), 'Fue lo más largo que dijo esa mañana sin que pareciera un consejo.', p('Oldo tuvo mamá. No lo había pensado.', 'sorpresa')] },
    { t: 'Pedirle a Oldo un pan nuevo.', ir: r, dice: [o('El pan nuevo sale mañana. Hoy sale el de hoy.'), 'No había forma de discutir con eso.'] },
    { t: 'Que Peach se coma el pan duro.', ir: r, dice: [{ sfx: 'comer' }, 'Peach lo mordió. Crunch. Crunch. Crunch.', p('¡Está buenísimo! Solo hay que tener dientes.', 'risa'), g('No tengo dientes. Tengo pico. Fino.', 'enojo')] },
  ], [p('Otra idea. Algo que lo ablande…', 'duda')]);
  E.c1x_pan.ir = 'c1_libre'; E.c1x_pan_r.ir = 'c1_libre';

  E.c1x_cerca = {
    fx: { sec_cerca: 1 }, lugar: 'albergue_fuera', mus: 'sendero', quien: ['peach', 'finn'],
    t: ['Detrás del albergue, Finn peleaba con un poste de la cerca. Cada vez que clavaba un lado, el otro se caía.', { sfx: 'golpecito' },
      f('No digas nada.'), f('Y no me ayudes. No me gustan los favores.', 'enojo'),
      p('Pero… se te está cayendo todo.', 'preocupa'), 'Peach te miró. Había que ayudarlo sin que pareciera un favor.'],
    pregunta: '¿Cómo ayudas a Finn?',
    op: [
      { t: 'Quitarle el martillo y hacerlo tú.', fx: { finn: -1 }, dice: ['Clavaste el poste en tres golpes. Quedó perfecto.', f('¿Ves? Esto. Esto es un favor.', 'enojo'), 'Se fue a correr. La cerca quedó bien. Él no.'] },
      { t: 'Sostener el poste mientras él clava.', fx: { finn: 2, cerca_juntos: 1 }, dice: [{ sfx: 'acierto' }, 'Sostuviste el poste. No dijiste nada. Él clavó.', f('…Así sí.'), f('Esto no es un favor. Es trabajo en equipo. Es distinto.', 'orgullo'), p('Totalmente distinto.', 'risa')] },
      { t: 'Proponer una carrera: quien termine su lado primero gana.', fx: { finn: 1 }, dice: [f('Hecho.', 'emocion'), { sfx: 'paso' }, 'Nunca se había arreglado una cerca tan rápido. Ganó él, por supuesto. Pero quedó derecha.', f('Otra vez mañana.')] },
      { t: 'Darle consejos desde lejos.', dice: [f('Gracias, maestro.', 'enojo'), 'Lo dijo de una forma que no era gracias.', p('Creo que no era eso.', 'verguenza')] },
    ],
    ir: 'c1_libre',
  };

  // =================== CAPÍTULO 2 ===================
  // La cría del jaguar: bajarla sin que la madre se asuste
  acertijo('c2x_cria', { quien: (s) => grupo(s, ['jaguar']), t: [
    'La cría estaba atorada entre dos ramas, demasiado alta para saltar. La madre daba vueltas, gruñendo bajito.',
    f('Si nos acercamos rápido, va a pensar que la queremos lastimar.', 'preocupa'),
    'Junto al árbol había un tronco caído, largo y delgado.',
  ] }, '¿Cómo la ayudan?', (r) => [
    { t: 'Que Peach trepe rápido y la baje.', ir: r, dice: ['Peach dio un salto hacia el tronco. La madre rugió tan fuerte que se le cayó la bufanda.', p('¡Ya entendí! ¡Ya entendí! ¡Bajo!', 'miedo'), 'Había que hacerlo sin asustarla.'] },
    { t: 'Sacudir el árbol para que la cría caiga.', ir: r, dice: [p('¡No! Se puede lastimar. Y la mamá nos va a… ya sabes.', 'miedo'), 'Soltaste el árbol antes de empezar.'] },
    { t: 'Recargar el tronco caído en el árbol, como rampa, y alejarse.', fx: { jaguar: 1, peach: 1 }, dice: [{ sfx: 'golpecito' }, 'Entre todos levantaron el tronco y lo recargaron en la rama, despacio, sin mirar a la madre a los ojos.', 'Luego dieron diez pasos atrás.',
      'La cría olfateó el tronco. Bajó resbalando, de panza, hasta caer en el pasto.', 'La madre la lamió de la cabeza a la cola. Después los miró un largo rato, inclinó la cabeza y se fue.', p('Lo hicimos sin tocarla.', 'orgullo'), 'Era una deuda. Y se iba a cobrar.'] },
    { t: 'Mejor alejarse despacio.', dice: ['Se fueron sin hacer ruido. Peach volteó varias veces.', p('Ojalá alguien la ayude.', 'pena')] },
  ], [f('Piensa. Algo que no la asuste.')]);
  E.c2x_cria.ir = 'c2m3_ruinas'; E.c2x_cria_r.ir = 'c2m3_ruinas';

  // La gotera del tejedor: buscar por dónde entra el agua y taparla bien
  acertijo('c2x_gotera', { lugar: 'casa_tejedor', quien: (s) => grupo(s, ['tejedor']), t: [
    'Plic. Plic. Plic. Caía una gota justo en medio del telar, y el tejedor movía el hilo para esquivarla sin darse cuenta.',
    'Subiste a ver. La gota no caía derecha: escurría por la viga inclinada antes de soltarse.',
  ] }, '¿Dónde está el agujero?', (r) => [
    { t: 'Justo arriba de donde cae la gota.', ir: r, dice: ['Ahí la madera estaba seca. Ni una gota.', p('¿Entonces de dónde viene?', 'duda')] },
    { t: 'Más arriba, siguiendo la viga hacia donde sube.', ir: 'c2x_gotera2', dice: ['Seguiste el hilito de agua por la viga, hacia arriba. Dos palmos más allá, entre dos tejas, había un hueco por donde se veía el cielo.', { sfx: 'acierto' }, p('¡La gota viajaba! Como nosotros.', 'emocion')] },
    { t: 'En la chimenea.', ir: r, dice: ['La chimenea estaba seca y calientita. El agua venía de otro lado.'] },
  ], [p('Fíjate por dónde escurre el agua.', 'duda')]);
  E.c2x_gotera2 = {
    quien: (s) => grupo(s, ['tejedor']), t: ['Ahora había que taparlo. En la bolsa tenías varias cosas.'],
    pregunta: '¿Con qué tapas el hueco?',
    op: [
      { t: 'Con una tuerca de Mimo.', ir: 'c2x_gotera2', si: (s) => !s.f._tuerca_gotera, fx: { _tuerca_gotera: 1 }, dice: ['La tuerca tapó la mitad. El agua entró por la otra mitad, y por el agujero de la tuerca.', m('Mis tuercas no son para eso.', 'enojo')] },
      { t: 'Con un pedazo de tela untado de cera de vela.', fx: { finn: 1, tejedor: 1, pistas: 1 }, dice: [{ sfx: 'golpecito' }, 'La cera tapó el hueco y la tela la sostuvo. La gota dejó de caer.', 'El tejedor levantó la vista del telar como si oyera el silencio por primera vez.', ['tejedor', 'Treinta inviernos con esa gota. La extrañaré un poco.', 'risa'], 'Después te miró de otra forma, y se animó a contar más de lo que pensaba.'] },
      { t: 'Con nieve apretada.', ir: 'c2x_gotera2', si: (s) => !s.f._nieve_gotera, fx: { _nieve_gotera: 1 }, dice: ['Funcionó… hasta que el calor de la chimenea la derritió. Ahora caían dos gotas.', p('Ups.', 'verguenza')] },
    ],
    ir: 'c2m5b',
  };

  // =================== CAPÍTULO 3 ===================
  // Trabajo en el puerto: cargar el bote con lógica
  acertijo('c3x_puerto', { quien: (s) => grupo(s, ['marinero']), t: [
    'El marinero te puso a trabajar sin preguntar.', j('Un bote mal cargado se voltea en la primera ola. Tres cajas: una de hierro, una de pan y una de huevos.'),
    j('Tú dime cuál va abajo. Si aciertas, te ganas la comida. Si no, te ganas un chapuzón.'), p('Yo no quiero chapuzón.', 'miedo'),
  ] }, '¿Qué caja va hasta abajo?', (r) => [
    { t: 'La de huevos.', ir: r, dice: [{ sfx: 'reventar' }, 'Pusiste el hierro encima. Se oyó un crac de cuarenta huevos al mismo tiempo.', j('Esa fue la cena.'), p('Perdón, cena.', 'verguenza')] },
    { t: 'La de pan.', ir: r, dice: ['Pusiste el hierro encima del pan. El pan quedó delgadito, como hoja de cuaderno.', p('Sigue siendo pan. Más o menos.', 'duda')] },
    { t: 'La de hierro, la más pesada.', ir: 'c3x_puerto2', dice: [{ sfx: 'acierto' }, 'Hierro abajo, pan en medio, huevos arriba.', j('Bien. Lo pesado abajo, lo frágil arriba. Igual que en la vida.')] },
  ], [j('Piensa qué pasa con lo de abajo.')]);
  E.c3x_puerto2 = {
    quien: (s) => grupo(s, ['marinero']), t: [j('Ahora el nudo. Hay que amarrar el bote al muelle para que no se lo lleve la marea.'), 'Te enseñó tres nudos.'],
    pregunta: '¿Cuál usas?',
    op: [
      { t: 'El que se suelta de un jalón.', ir: 'c3x_puerto2', si: (s) => !s.f._nudo1, fx: { _nudo1: 1 }, dice: [{ sfx: 'chapuzon' }, 'Una ola jaló el bote. El nudo se soltó de un jalón, exactamente como prometía.', 'Tuviste que meterte al agua a traerlo.', j('Ese nudo es para cuando quieres soltar algo rápido. No hoy.')] },
      { t: 'El que se aprieta más cuando lo jalan.', fx: { pasajes: 1, puerto_amigos: 1 }, dice: [{ sfx: 'acierto' }, 'La marea jaló y el nudo se apretó. El bote se quedó quieto.', j('Ese. Como los amigos de verdad: entre más jalas, más aguantan.'), 'Cargaron cajas hasta la tarde, pescaron y cosieron velas. No te dio secretos, pero te dio amigos con pasajes.'] },
      { t: 'Un moño bonito.', ir: 'c3x_puerto2', si: (s) => !s.f._nudo3, fx: { _nudo3: 1 }, dice: [p('¡Se ve precioso!', 'feliz'), 'Duró hasta la primera ola.', j('Precioso y en el fondo del mar.')] },
    ],
    ir: 'c3m3',
  };
  E.c3x_puerto.ir = 'c3m3'; E.c3x_puerto_r.ir = 'c3m3';

  // El motor que no arranca: descubrir qué le pasa
  acertijo('c3x_motor', { lugar: 'mar', quien: (s) => grupo(s), t: ['Abajo, en la playa, Mimo quitó la lona y le dio vuelta a la manivela.', { sfx: 'robot' }, 'El motor tosió una vez… dos… tres… y se apagó.',
    m('No. No, no, no. Hoy no. Hoy tenía que funcionar.', 'preocupa'),
    'Revisaron juntos: el tanque estaba lleno y la chispa brillaba, pero del tubo salía muy poquito humo… y había arena pegada en la boca del tubo de aire.',
    p('¿Qué le pasa?', 'duda')] }, '¿Qué crees que tiene?', (r) => [
    { t: 'Le falta combustible.', ir: r, dice: [m('El tanque está lleno. Lo llené yo. Dos veces.'), 'No era eso.'] },
    { t: 'No le entra aire: la arena tapa el tubo.', fx: { mimo: 2, motor_arreglo: 1 }, dice: [{ sfx: 'acierto' }, 'Soplaste la arena del tubo. Mimo lo limpió con la punta de la cola.', (s) => (s.f.motor ? m('¡Claro! Sin aire no hay fuego. Tú entendiste el motor desde el bosque.', 'emocion') : m('¡Claro! Sin aire no hay fuego. ¿Cómo no lo vi?', 'emocion')), 'Le dieron vuelta a la manivela otra vez.'] },
    { t: 'Está descompuesto para siempre.', ir: r, dice: [m('Nada está descompuesto para siempre. Solo descompuesto por ahora.', 'enojo'), p('Eso me gustó.', 'feliz')] },
  ], [m('Piensa. Hay arena en el tubo de aire…', 'duda')]);
  E.c3x_motor.ir = 'c3m3_vehiculo'; E.c3x_motor_r.ir = 'c3m3_vehiculo';

  // En la terminal: una garcetita perdida
  acertijo('c3x_perdida', { lugar: 'terminal', mus: 'estrellas', quien: (s) => grupo(s, ['garceta']), t: [
    'Esa tarde, en la terminal, una garcetita muy chica lloraba junto a las maletas. Nadie se detenía: todos llevaban prisa.',
    p('Espérame.', 'preocupa'), 'Peach se agachó a su altura.', p('¿Estás perdida?'), g('Mi mamá… tiene sombrero rojo… y un boleto que dice NEW YORK…', 'llora'),
    'En la sala había tres garzas: una de sombrero rojo con boleto a PARÍS, una de sombrero azul con boleto a NEW YORK y otra de sombrero rojo con boleto a NEW YORK, que miraba para todos lados.',
  ] }, '¿Cuál es su mamá?', (r) => [
    { t: 'La de sombrero rojo que va a París.', ir: r, dice: ['La garza leyó un libro sin levantar el pico.', ['garceta', '¿Perdón? Yo no he perdido nada.'], p('El boleto no era…', 'verguenza')] },
    { t: 'La de sombrero azul que va a New York.', ir: r, dice: ['La garza de sombrero azul negó con la cabeza.', p('El sombrero tenía que ser rojo.', 'duda')] },
    { t: 'La de sombrero rojo que va a New York y busca a alguien.', fx: { peach: 2, crece: 1, ayudo_terminal: 1 }, dice: [{ sfx: 'acierto' }, 'Sombrero rojo, boleto a NEW YORK, y buscando con los ojos muy abiertos.', 'La garcetita salió corriendo y se le metió debajo del ala.',
      ['garceta', '¡Gracias! ¡Gracias! Me distraje un segundo y…', 'llora'], p('No pasa nada. A mí también me pasaba.', 'amor'),
      'Cuando se fueron, Peach se quedó mirando la pantalla de vuelos.', p('Antes yo era el que se perdía. Ahora ayudé a alguien a encontrarse.', 'orgullo')] },
    { t: 'Llevarla al mostrador de información.', fx: { peach: 1, ayudo_terminal: 1 }, dice: ['La llevaron al mostrador. Por las bocinas sonó un aviso, y en un minuto llegó corriendo una garza de sombrero rojo.', ['garceta', '¡Aquí estás!', 'llora'], p('También eso funcionaba. Lo importante era no dejarla sola.', 'feliz')] },
  ], [p('Fíjate bien: sombrero rojo y boleto a NEW YORK.', 'duda')]);
  E.c3x_perdida.ir = 'c3_puerta'; E.c3x_perdida_r.ir = 'c3_puerta';

  // =================== EPÍLOGO: lo que pasó después ===================
  window.HIST_EPILOGO = (s, id) => {
    if (id === 'c3_f12') return [];
    const L = [{ lugar: 'creditos', quien: ['peach'] }, 'Lo que pasó después…'];
    const fin = id.replace('c3_', '');
    // Finn
    if (esta(s, 'finn')) L.push({ quien: ['peach', 'finn'] }, s.f.finn_guia ? 'Finn se hizo guía. Enseña a leer las marcas de tres rayas a quien quiera aprender. Cuando alguien se pierde, él va a buscarlo.' : s.finn >= 3 ? 'Finn sigue corriendo cada mañana. Ya no compite con nadie: corre para llegar.' : 'Finn todavía convierte todo en carrera. Pero ahora, a veces, espera a los demás en la meta.', s.f.finn_carta ? f('Puedo perder una carrera. Lo dice la carta.', 'risa') : f('Otra vez mañana.'));
    else L.push('Finn siguió su propio camino. A veces aparecen tres rayas en un tronco, recién talladas: «pasé por aquí y estoy bien».');
    // Mimo
    if (esta(s, 'mimo')) L.push({ quien: ['peach', 'mimo'] }, s.f.nombre_vehiculo ? `El vehículo «${s.f.nombre_vehiculo}» sigue andando. Casi siempre.` : s.f.vehiculo ? 'El vehículo de Mimo sigue andando. Casi siempre.' : 'Mimo empezó un invento nuevo. Dice que este no se va a quemar. Estadísticamente es dudoso.', s.f.tuerca_madera ? 'En el bolsillo de su camisa todavía guarda la tuerca de madera de su cumpleaños.' : 'Ahora, cuando alguien le pregunta cómo funciona algo, se queda a explicarlo. Y alguien se queda a escuchar.', m('Bueno. Bueno. Bueno.', 'amor'));
    else L.push('Mimo abrió un taller lejos de aquí. En la puerta colgó un letrero: «Se explican inventos. Sin prisa».');
    // Nox
    if (esta(s, 'nox')) L.push({ quien: ['peach', 'nox'] }, fin === 'f4' ? 'Nox encontró a su familia. Ahora silba la canción de siempre, pero a dos voces.' : s.nox >= 3 ? 'Nox aprendió a pedir ayuda en voz alta. Le costó. Lo sigue practicando.' : 'Nox sigue buscando respuestas. Pero ya no lo hace solo.', x('…Gracias.'), s.f.silbar ? 'Y tú, por fin, sabes silbar.' : 'Todavía no le sale el silbido a nadie más que a él.');
    else L.push('Nadie sabe dónde está Nox. En el albergue, Oldo le guarda un plato. Por si acaso.');
    // Oldo, Bruna y los demás
    L.push({ quien: ['peach', 'oldo'] }, 'Oldo sigue poniendo un plato de más en la mesa. Ahora, a veces, alguien llega a comérselo.', o('Quien entra con historias, se queda a contarlas.'));
    if (s.f.bruna_aliada) L.push({ quien: ['peach', 'bruna'] }, 'Bruna volvió a dibujar mapas. Mapas con puertas chiquitas, para quien necesite empezar de nuevo.');
    else if (s.f.bruna_enemiga) L.push('Bruna sigue en su torre, entre cientos de mapas que se mecen con el viento. Ninguno lleva a ella.');
    if (s.f.lumo_grupo) L.push('Lumo volvió al pueblo de las montañas. Dice que conoce todos los atajos. Casi todos.');
    if (s.f.jaguar) L.push('La cría del jaguar ya es grande. Cuando pasa alguien perdido por la selva, lo acompaña hasta las ruinas.');
    if (s.f.topo_amigo) L.push('El topo ya no confunde sus llaves: les pintó una bellota a todas.');
    if (s.f.boton) L.push('La urraca guarda tu botón en lo más alto de su nido. Dice que es lo más brillante que tiene.');
    else if (s.f.urraca) L.push('La urraca todavía se acuerda de tu cara. Te saluda con un graznido, por si se te olvida.');
    if (s.f.tejona) L.push('El puente de la tejona sigue en pie. Sus tres crías ya cruzan solas.');
    // Peach
    L.push({ quien: ['peach'] }, 'Y Peach…',
      { f1: 'Peach dibuja Nueva York desde la ventana, una luz a la vez. Dice que le van a faltar hojas.', f2: 'Peach escribe una carta cada semana. Las contesta todas, aunque le lleguen las respuestas al revés.', f3: 'Peach sale de viaje y siempre vuelve al roble. Ahora tiene a dónde regresar.', f4: 'Peach guarda el secreto del refugio. Solo se lo cuenta a quien necesita una puerta chiquita.', f5: 'Peach aprendió que a veces lo valiente no es irse, sino quedarse a ayudar.', f6: 'Peach cuenta la noche del rescate cada vez que puede. Cada vez el jaguar es más grande.', f7: 'Peach manda una postal cada tres meses. Siempre vuelve en primavera.', f8: 'Peach y tú siguen planeando el segundo intento. Esta vez, con más cuerda.', f9: 'Peach tiene una esquina del mapa que dice «pendiente». Es su favorita.', f10: 'Peach a veces encuentra tres rayas en un tronco y sonríe: alguien pasó por ahí y está bien.', f11: 'Peach dejó la puerta del albergue sin llave. Por si alguien quiere volver.' }[fin] || 'Peach sigue dibujando.',
      'En la última página del cuaderno dejó un espacio en blanco. Para la próxima aventura.', p('¿Vamos?', 'feliz'));
    return L;
  };
})();
