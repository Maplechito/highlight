// 📖 Capítulo 3: El mundo es más grande de lo que soñábamos (10 misiones, «Antes de la última puerta», 12 finales y créditos)
(() => {
  'use strict';
  const E = window.HIST_ESC = window.HIST_ESC || {};
  const p = (t, e) => ['peach', t, e], f = (t, e) => ['finn', t, e], m = (t, e) => ['mimo', t, e], x = (t, e) => ['nox', t, e], o = (t, e) => ['oldo', t, e], b = (t, e) => ['bruna', t, e], y = (t) => ['yo', t];
  const Q = (...q) => ({ quien: q }), V = (...a) => ({ varias: a });
  const conf = (s, k) => (s[k] >= 3 ? 'alta' : s[k] >= 0 ? 'media' : 'baja');
  const esta = (s, k) => (k === 'nox' ? !!s.f.nox_grupo : !s.f[k + '_fuera']);
  const amigos = (s) => ['finn', 'mimo', 'nox'].filter((k) => esta(s, k));
  const grupo = (s, extra = []) => ['peach', ...amigos(s), ...extra].slice(0, 5);
  const NOM = { finn: 'Finn', mimo: 'Mimo', nox: 'Nox' };
  const volver = (s, k) => { if (k === 'nox') s.f.nox_grupo = 1; else s.f[k + '_fuera'] = 0; };

  Object.assign(E, {
    c3_cap: { cap: { n: 3, t: 'El mundo es más grande de lo que soñábamos' }, lugar: 'albergue_lluvia', t: ['Pasaron unas semanas. Todo lo que hiciste en el camino viaja contigo: cada promesa, cada amigo y cada error.'], ir: 'c3m1' },

    // ---------------- Misión 1 ----------------
    c3m1: {
      mision: 'Misión 1. El último mapa', lugar: 'albergue_lluvia', mus: 'albergue', amb: 'h_lluvia', quien: (s) => grupo(s),
      t: ['El último capítulo recoge todo lo que sembraste.', 'Llovía sobre el albergue y las goteras marcaban el tiempo en tres cubetas.', 'El mapa estaba sobre la mesa.',
        (s) => (s.f.final2 === 'perdida' || s.f.final2 === 'ultima' || s.f.mapa_roto ? 'El mapa eran pedazos. Los unieron copiando los dibujos del cuaderno de Peach.'
          : amigos(s).length < 3 ? V('Peach sirvió un plato de más sin darse cuenta. Y se lo quedó mirando.', { sfx: 'golpecito' })
            : 'Mimo había puesto tuercas en las esquinas para que no se enrollara. No quedaba una silla libre.'),
        'Peach abrió el cuaderno, que ya tenía las esquinas negras de tanto pasarlo.', p('No hemos llegado hasta aquí para rendirnos.', 'orgullo')],
      op: [
        { t: 'Repartir tareas y decidir quién carga el mapa.', ir: 'c3m1_tareas' },
        { t: 'Ir a buscar a quien se fue.', si: (s) => amigos(s).length < 3, ir: 'c3m1_buscar' },
        { t: 'Reconstruir la ruta desde cero.', fx: { pistas: 1, ruta_reconstruida: 1 }, dice: [{ lugar: 'puente' }, 'Volvieron al puente…', { lugar: 'rio' }, '…al río…', { lugar: 'techo' }, '…y al techo de las estrellas. Todo estaba un poco cambiado. Ustedes también.', { lugar: 'albergue_lluvia' }, p('Ya me acuerdo de todo. Y lo dibujé otra vez, mejor.', 'feliz')] },
        { t: 'Preguntarle a Peach qué quiere hacer él.', ir: 'c3m1_peach' },
      ],
      ir: 'c3m2',
    },
    c3m1_tareas: {
      t: ['Cada uno tomó una tarea. Faltaba decidir quién cargaba el mapa.'],
      op: [
        { t: 'Peach.', fx: { mapa_carga: 'peach', peach: 1 }, dice: [p('¡No lo suelto ni para dormir!', 'orgullo')] },
        { t: 'Finn.', si: (s) => esta(s, 'finn'), fx: { mapa_carga: 'finn', finn: 1 }, dice: [f('Bien.')] },
        { t: 'Nox.', si: (s) => esta(s, 'nox'), fx: { mapa_carga: 'nox', nox: 2 }, dice: [x('…Lo cuidaré.')] },
        { t: 'Tú.', fx: { mapa_carga: 'yo' }, dice: ['Lo doblaste y lo guardaste en tu mochila.'] },
      ],
      ir: 'c3m2',
    },
    c3m1_buscar: {
      t: ['Solo alcanzaba para buscar a uno primero.'],
      op: [
        { t: 'Buscar a Finn en el mirador.', si: (s) => !esta(s, 'finn'), fx: (s) => { volver(s, 'finn'); s.finn = Math.min(5, s.finn + 1); }, dice: [{ lugar: 'mirador', quien: ['finn'] }, 'Finn estaba en el mirador, mirando la línea del mar.', f('Tardaste.'), 'Y se levantó para venir.'] },
        { t: 'Buscar a Mimo.', si: (s) => !esta(s, 'mimo'), fx: (s) => { volver(s, 'mimo'); s.mimo = Math.min(5, s.mimo + 1); }, dice: [{ lugar: 'cobertizo', quien: ['mimo'] }, 'Mimo estaba desarmando su invento para venderlo por partes.', y('No lo vendas. Lo vamos a necesitar. Y a ti también.'), m('…Bueno.', 'llora'), 'Volvió a atornillar la primera pieza.'] },
        { t: 'Buscar a Nox.', si: (s) => !esta(s, 'nox'), ir: (s) => (s.f.acuso && !s.f.nox_escuchado ? 'c3m1_nox_no' : 'c3m1_nox_si') },
      ],
      ir: 'c3m2',
    },
    c3m1_nox_si: { lugar: 'cabana', quien: ['nox'], fx: (s) => { volver(s, 'nox'); s.nox = Math.min(5, s.nox + 1); }, t: ['La puerta de Nox estaba entreabierta.', x('¿Por qué yo primero?'), y('Porque sí.'), 'Nox tomó su capa.'], ir: 'c3m2' },
    c3m1_nox_no: { lugar: 'cabana', quien: [], t: ['Tocaste la puerta de Nox. No se abrió.', 'Lo habías acusado sin escucharlo. Hay puertas que tardan más.'], ir: 'c3m2' },
    c3m1_peach: {
      fx: (s) => { s.crece += 1; for (const k of ['finn', 'mimo', 'nox']) if (!esta(s, k) && s[k] >= 0 && !(k === 'nox' && s.f.acuso && !s.f.nox_escuchado)) { volver(s, k); s.f.volvio_por_peach = 1; } },
      t: ['Peach tardó en contestar.', p('Nadie me había dejado decidir algo tan grande.', 'sorpresa'), p('Quiero ir. Pero no quiero ir sin preguntarles.'), 'Y fue, puerta por puerta, a preguntarles.', (s) => (s.f.volvio_por_peach ? V({ quien: grupo(s) }, 'Volvió con más mochilas de las que se llevó.', p('¡Dijeron que sí!', 'feliz')) : null)],
      ir: 'c3m2',
    },

    // ---------------- Misión 2 ----------------
    c3m2: {
      mision: 'Misión 2. La costa de los viajeros', lugar: 'mar', mus: 'mar', amb: 'playa', quien: (s) => grupo(s),
      t: ['El mar apareció detrás de una loma, sin aviso.', 'Peach se quedó con la boca abierta.', p('¿Dónde se acaba?', 'sorpresa')],
      op: [
        { t: '«Sigue en otra orilla.»', fx: { peach: 1 }, dice: [p('¿Y en la otra orilla hay alguien preguntando lo mismo?', 'duda')] },
        { t: 'No decir nada y meter los pies con él.', fx: { peach: 2 }, dice: [{ sfx: 'ola' }, 'Metieron los pies hasta que una ola les mojó la mochila.', p('¡Está salada! ¡Nadie me dijo que estaba salada!', 'risa')] },
      ],
      ir: 'c3m2_puerto',
    },
    c3m2_puerto: {
      lugar: 'puerto', quien: (s) => grupo(s, ['marinero']),
      t: ['El puerto olía a sal y a pan.', 'Un marinero viejo, con un ojo más abierto que el otro, vio la estrella y dejó de remendar.',
        ['marinero', 'Ese símbolo perteneció a una expedición que llegó mucho más lejos que cualquiera de nosotros. Su ruta termina en una ciudad enorme.'],
        (s) => (s.f.carta_cerrada ? V('Entonces te acordaste: la carta sin dueño. El nombre del sobre era el suyo.', y('Esto es para usted. Nadie la abrió.'), ['marinero', '…La cuidaste. Cerrada. Eres alguien de fiar.', 'llora'], { fx: { pasajes: 1, marinero_amigo: 1 } }) : s.f.carta_abierta ? V('Le diste la carta sin dueño. La miró, vio que estaba abierta y la guardó sin decir nada.') : null)],
      pregunta: '¿Qué investigas en el puerto?',
      op: [
        { t: 'La historia de la expedición.', fx: { pistas: 1, firma_bruna: 1 }, dice: ['En un registro de cartas náuticas encontraste una firma elegante: Bruna.'] },
        { t: 'Los barcos.', fx: { pistas: 1, bodega: 1 }, dice: [['marinero', 'Uno volvió con menos gente de la que se fue. Y la bodega sellada.']] },
        { t: 'La ciudad.', fx: { sabe_ny: 1 }, dice: ['El marinero dibujó en la arena una estatua con el brazo en alto y un campo donde aterrizaban máquinas con alas.', p('¡Máquinas con alas! ¿Como pájaros de metal?', 'sorpresa')] },
        { t: 'Los desaparecidos.', fx: { pistas: 1, lista_desaparecidos: 1 }, dice: ['En la lista había dos apellidos.', (s) => (esta(s, 'finn') && esta(s, 'nox') ? 'Finn y Nox se callaron al mismo tiempo.' : esta(s, 'finn') ? 'Finn se quedó callado.' : esta(s, 'nox') ? 'Nox se quedó callado.' : 'Pensaste en Finn y en Nox, que no estaban ahí para leerlos.')] },
        { t: 'Trabajar en el puerto.', ir: 'c3x_puerto' },
      ],
      ir: 'c3m3',
    },

    // ---------------- Misión 3 ----------------
    c3m3: {
      mision: 'Misión 3. El sueño de Finn', lugar: 'faro', mus: 'rio', amb: 'playa', quien: (s) => (esta(s, 'finn') ? ['peach', 'finn'] : ['peach']),
      t: [(s) => (esta(s, 'finn') ? V('En lo alto de un faro abandonado, dentro de un baúl con olor a humedad, Finn encontró un papel con las tres rayas dibujadas en la esquina.', 'Lo leyó dos veces.', f('No nos abandonó. Se detuvo para ayudar a otros viajeros.', 'sorpresa'), 'Bajó la hoja.', f('Todos estos años estuve enojado con alguien que estaba cargando mochilas ajenas.', 'llora'), { fx: { finn_carta: 1, pistas: 1 } })
        : V('Finn no estaba. Pero en lo alto de un faro abandonado, dentro de un baúl, encontraste un papel con tres rayas en la esquina.', 'Lo guardaste para él. Algún día se lo vas a dar.', { fx: { carta_finn_guardada: 1, pistas: 1 } }))],
      op: [
        { t: '«Puedes dejar de buscarlo sin dejar de quererlo.»', si: (s) => esta(s, 'finn'), fx: { finn: 1, finn_guia: 1 }, dice: ['Se quedó mirando el mar mucho rato.', f('Voy a ser guía. Enseñar a otros a leer marcas. Así él sigue marcando caminos.')] },
        { t: 'Animarlo a seguir buscando.', si: (s) => esta(s, 'finn'), fx: { finn: 1 }, dice: ['Finn recuperó el paso de cuando corría.', f('¡Vamos! ¡Hay mucho que buscar!', 'feliz')] },
        { t: '«Decide tú.»', si: (s) => esta(s, 'finn'), dice: [(s) => (s.finn >= 3 ? f('Voy a seguir. Y te lo voy a contar todo. Lo prometo.') : V('Finn asintió y no dijo más. Al día siguiente decidió sin avisarle a nadie.', { fx: { finn_solo: 1 } }))] },
        { t: 'Leer juntos la carta entera.', si: (s) => esta(s, 'finn'), fx: { finn: 2, pistas: 1 }, dice: ['La última línea decía:', '«Si mi hijo lee esto, dile que puede perder una carrera.»', { sfx: 'risa' }, 'Finn se rio y lloró a la vez, y no le importó que lo vieran.'] },
        { t: 'Seguir.', si: (s) => !esta(s, 'finn') },
      ],
      ir: (s) => (s.f.vehiculo && esta(s, 'mimo') ? 'c3x_motor' : 'c3m3_vehiculo'),
    },
    c3m3_vehiculo: {
      lugar: 'mar', mus: 'aventura', quien: (s) => grupo(s),
      t: [(s) => (s.f.vehiculo && esta(s, 'mimo') ? V('Abajo, en la playa, Mimo quitó la lona.', 'El vehículo tenía ruedas desiguales, el mantel por vela y la tapa de olla por timón.', { sfx: 'robot' }, 'Tosió tres veces y arrancó.', m('¡No es perfecto, pero funciona! Bueno, casi siempre.', 'feliz'), 'Peach ya estaba arriba.', p('¡Esto va a ser increíble!', 'feliz'))
        : esta(s, 'mimo') ? V('Mimo extendió sus piezas sobre la arena. No estaba terminado, pero tenía planos.', m('Algún día va a andar. Lo prometo.')) : 'El vehículo de Mimo seguía bajo una lona, lejos de aquí.')],
      op: [
        { t: 'Manejarlo tú.', si: (s) => s.f.vehiculo && esta(s, 'mimo'), fx: { mimo: 1 }, dice: [{ sfx: 'cohete' }, 'Diste tres vueltas por la playa. Peach gritó en todas.', p('¡OTRA VEZ!', 'risa')] },
        { t: 'Ponerle nombre.', si: (s) => s.f.vehiculo && esta(s, 'mimo'), ir: 'c3m3_nombre' },
        { t: 'Desarmarlo para arreglar el muelle y conseguir los pasajes.', si: (s) => s.f.vehiculo && esta(s, 'mimo'), fx: { pasajes: 1, vehiculo: 0, mimo: -1, desarmo: 1 }, ir: 'c3m3_cena' },
        { t: 'Seguir.', si: (s) => !(s.f.vehiculo && esta(s, 'mimo')) },
      ],
      ir: 'c3m4',
    },
    c3m3_nombre: {
      t: [m('¿Cómo le ponemos?')],
      op: [
        { t: '«Roble.»', fx: { nombre_vehiculo: 'Roble', mimo: 1 }, dice: [m('Roble. Como el albergue. Me gusta.', 'feliz')] },
        { t: '«Ronquido.»', fx: { nombre_vehiculo: 'Ronquido', peach: 1 }, dice: [p('¡Por ti! ¡Porque roncas!', 'risa')] },
        { t: '«Casi Siempre.»', fx: { nombre_vehiculo: 'Casi Siempre', mimo: 2 }, dice: [m('Porque funciona casi siempre. Es el nombre más honesto del mundo.', 'risa')] },
      ],
      ir: 'c3m4',
    },
    c3m3_cena: {
      lugar: 'dunas', quien: (s) => grupo(s),
      t: ['El muelle quedó arreglado y consiguieron los pasajes.', 'Mimo no dijo nada en toda la cena.'],
      op: [
        { t: '«Sé lo que te costó.»', fx: { mimo: 3 }, dice: [m('…Gracias por saberlo.', 'llora')] },
        { t: 'Dejarlo en paz.', dice: ['Mimo se fue a dormir temprano.'] },
      ],
      ir: 'c3m4',
    },

    // ---------------- Misión 4 ----------------
    c3m4: {
      mision: 'Misión 4. La última pista de Nox', lugar: 'dunas', mus: 'nox', amb: 'h_fuego', quien: (s) => grupo(s),
      t: [(s) => (esta(s, 'nox') ? V('Nox se sentó con ustedes junto a la fogata de las dunas.', ({ alta: x('Siéntate. No hace falta hablar.'), media: x('¿Necesitas algo?'), baja: x('Ya me iba.') })[conf(s, 'nox')]) : 'Nox se había ido. La fogata de las dunas se veía más grande sin él.')],
      op: [
        { t: 'Escucharlo.', si: (s) => esta(s, 'nox'), ir: 'c3m4_carta' },
        { t: 'Ir a su refugio.', si: (s) => !esta(s, 'nox'), ir: (s) => (s.nox >= -1 ? 'c3m4_vuelve' : 'c3m4_nada') },
        { t: 'Mandarle un mensaje con la ardilla.', si: (s) => !esta(s, 'nox') && s.f.ardilla, ir: 'c3m4_ardilla' },
        { t: 'Pedirle perdón.', si: (s) => !esta(s, 'nox'), ir: (s) => (s.nox >= -3 ? 'c3m4_perdon' : 'c3m4_nada') },
      ],
    },
    c3m4_ardilla: { quien: ['peach', 'ardilla'], t: ['La ardilla mensajera que liberaste en el bosque apareció de la nada.', ['ardilla', '¡Les dije que era la más rápida! ¿A quién le llevo qué?', 'feliz'], 'Volvió esa misma noche. Con Nox detrás.'], fx: (s) => { volver(s, 'nox'); s.nox = Math.min(5, s.nox + 1); }, ir: 'c3m4_carta' },
    c3m4_vuelve: { lugar: 'cabana', quien: ['peach', 'nox'], fx: (s) => { volver(s, 'nox'); }, t: ['Encontraron su refugio. Nox abrió la puerta.', x('…Pasen. Está lloviendo.')], ir: 'c3m4_carta' },
    c3m4_perdon: { quien: ['peach', 'nox'], fx: (s) => { volver(s, 'nox'); s.nox = Math.min(5, s.nox + 2); }, t: [y('Perdón, Nox.'), 'Perdón no garantizaba nada. Nox se quedó callado mucho tiempo.', x('No sé qué se contesta.'), x('Quédense a cenar.')], ir: 'c3m4_carta' },
    c3m4_nada: { t: ['No hubo respuesta. A veces el silencio también es una respuesta.', 'Nunca supiste qué decía la carta de Nox.'], ir: 'c3m5' },
    c3m4_carta: {
      lugar: 'dunas', quien: (s) => grupo(s),
      t: ['Nox traía una carta con el sello de la estrella.', x('No la he podido leer en voz alta.')],
      op: [
        { t: 'Leerla por él.', fx: { nox: 1 }, dice: [y('«El verdadero destino nunca fue el tesoro. Era el lugar donde los viajeros podían comenzar una nueva vida.»')] },
        { t: 'Esperar a que pueda.', fx: { nox: 2 }, dice: ['Esperaste. La fogata se hizo brasas.', x('«El verdadero destino nunca fue el tesoro. Era el lugar donde los viajeros podían comenzar una nueva vida.»')] },
      ],
      ir: 'c3m4_fin',
    },
    c3m4_fin: { fx: { pistas: 1, carta_nox: 1 }, t: ['Nox dobló la carta con cuidado.', x('Quizá no se perdió.'), x('Quizá se quedó.', 'llora')], ir: 'c3m5' },

    // ---------------- Misión 5 ----------------
    c3m5: {
      mision: 'Misión 5. El accidente y la habitación blanca', lugar: 'barranco', mus: 'tension', amb: 'h_lluvia', quien: (s) => grupo(s),
      t: ['La ruta pasaba por un barranco. Antes de entrar había que decidir quién cargaba el cuaderno.'],
      op: [
        { t: 'Tú.', fx: { cuaderno_carga: 'yo' } },
        { t: 'Peach.', fx: { cuaderno_carga: 'peach', peach: 1 } },
        { t: 'Finn.', si: (s) => esta(s, 'finn'), fx: { cuaderno_carga: 'finn' } },
        { t: 'Mimo.', si: (s) => esta(s, 'mimo'), fx: { cuaderno_carga: 'mimo' } },
      ],
      ir: 'c3m5_cae',
    },
    c3m5_cae: {
      t: [{ sfx: 'boom' }, 'Llovió como si el cielo se hubiera roto.', 'El piso cedió y caíste.', 'Lo último que viste fue la bufanda amarilla asomando por el borde.', { negro: 1, mus: 'triste' }, { quien: ['peach'] }, 'Peach bajó resbalando. Te jaló del brazo y no pudo moverte ni un dedo. Era demasiado pequeño.', p('¡Oye! ¡Despierta! ¡Necesito que me ayudes!', 'llora'), 'Desde aquí juegas como él.'],
      pregunta: 'Eres Peach. ¿Qué haces?',
      op: [
        { t: 'Gritar hasta quedarte sin voz.', fx: { peach_grito: 1 }, dice: [p('¡AYUDA! ¡AYUDAAA!', 'miedo'), 'Gritó hasta que la voz se le hizo un hilo. Alguien, por fin, contestó arriba.'] },
        { t: 'Dejar tres rayas en los troncos para que los encuentren.', fx: { crece: 1 }, dice: [(s) => (s.f.marcas_peach ? 'Talló tres rayas derechitas, como le enseñó Finn. Pasé por aquí y estoy bien. Los encontraron en una hora.' : 'Talló tres rayas chuecas. No sabía si se entendían. Los encontraron al amanecer.')] },
        { t: 'Cubrir a tu amigo con la mochila y no separarte.', fx: { peach: 2, no_se_separo: 1 }, dice: ['Peach te tapó con su mochila y se acostó a tu lado toda la noche, para que no tuvieras frío.', p('No me voy. No me voy.', 'llora')] },
        { t: 'Correr por ayuda.', fx: { culpa: 1 }, dice: ['Corrió como nunca había corrido. Trajo ayuda.', 'Pero después se culpó por haberse ido.'] },
      ],
      ir: 'c3m5_hospital',
    },
    c3m5_hospital: {
      lugar: 'hospital', mus: 'estrellas', amb: null, quien: ['peach'],
      t: ['Despertaste en un cuarto blanco. Una cortina se movía. Se oía un reloj.', { sfx: 'tic' }, 'Junto a la puerta, en una silla demasiado grande para él, Peach esperaba con tu cuaderno en las piernas.',
        p('¡Despertaste!', 'sorpresa'), p('No sabía qué hacer. Intenté ayudarte, pero no podía.', 'llora'), p('Pensé que si me iba, quizá cuando despertaras no encontrarías a nadie.', 'pena'), 'Se acercó.', p('Me alegra que estés aquí.', 'amor'),
        (s) => (s.peach >= 3 ? V('Y te fue recordando cosas, una por una, para que no se te olvidaran.', p('El roble. La primera noche.'), s.f.urraca ? p('La urraca que te odiaba.', 'risa') : p('La urraca y su rueda.'), p('La carrera al mirador.'), s.f.promesa ? null : p('Todo.', 'amor')) : null)],
      ir: (s) => (s.peach <= 0 ? 'c3m5_duda' : s.f.promesa ? 'c3m5_promesa' : 'c3m6'),
    },
    c3m5_duda: {
      t: ['Peach bajó la voz.', p('¿Todavía quieres seguir conmigo?', 'pena')],
      op: [
        { t: '«Sí.»', fx: { peach: 2 }, dice: [p('…Bueno.', 'llora'), 'Se le salió una sonrisa enorme.'] },
        { t: '«No lo sé.»', dice: [p('Está bien. Yo te espero.')] },
        { t: '«Perdón por no escucharte.»', fx: { peach: 3, perdon_peach: 1 }, dice: ['Peach no dijo nada. Solo puso la cabeza en tu hombro.'] },
      ],
      ir: (s) => (s.f.promesa ? 'c3m5_promesa' : 'c3m6'),
    },
    c3m5_promesa: {
      t: [p('¿Te acuerdas de lo que me dijiste aquella vez?')],
      op: [
        { t: '«Sí. Que viajaríamos juntos.»', fx: { peach: 1 }, dice: [p('Yo tampoco la he olvidado.', 'amor')] },
        { t: '«No me acuerdo.»', dice: [p('No pasa nada.'), p('Yo sí me acuerdo.', 'amor')] },
        { t: '«Claro que sí.»', ir: 'c3m5_prueba' },
      ],
      ir: 'c3m6',
    },
    c3m5_prueba: {
      t: [p('A ver. ¿Dónde estábamos?', 'duda')],
      op: [
        { t: 'En el techo del albergue.', fx: { peach: 2 }, dice: ['Sonrió con toda la cara.', p('¡En el techo!', 'feliz')] },
        { t: 'En el río.', dice: [p('Casi. Era en el techo. Pero casi cuenta.', 'risa')] },
        { t: 'En la carrera.', dice: [p('Nooo. En el techo, contando estrellas. Treinta y dos y me perdí, ¿te acuerdas?', 'risa')] },
      ],
      ir: 'c3m6',
    },

    // ---------------- Misión 6 ----------------
    c3m6: {
      mision: 'Misión 6. Bruna', lugar: 'torre', mus: 'nox', amb: null, quien: (s) => grupo(s, ['bruna']),
      t: ['Su torre estaba sobre un acantilado. Por dentro colgaban cientos de mapas, meciéndose con el viento.', 'La garza no se levantó.', b('¿Saben qué pasa con un lugar secreto cuando todos lo conocen?'), b('Deja de ser un lugar donde empezar de nuevo.')],
      op: [
        { t: 'Negociar con el mapa.', fx: { bruna: 0 }, dice: [b('El mapa ya lo tengo en la cabeza. Lo dibujé yo.'), 'No le interesó.'] },
        { t: 'Negociar con la insignia.', si: (s) => s.f.insignia, fx: { bruna: 2 }, dice: ['La tocó con la punta del ala.', b('Yo cosí la primera.', 'pena')] },
        { t: 'Negociar con tu palabra.', fx: (s) => { if (s.f.mintio_nox) s.bruna -= 1; else s.bruna += 2; }, dice: [(s) => (s.f.mintio_nox ? b('Tu palabra ya la rompiste una vez. Con el gato. Me lo contaron.') : b('Tu palabra… Hace mucho que nadie me ofrecía algo que valiera tanto.'))] },
        { t: 'Investigar sus motivos.', ir: 'c3m6_motivos' },
        { t: 'Preparar un plan contra ella.', fx: { bruna_enemiga: 1 }, dice: ['Planearon cómo quitarle los mapas. Bruna los vio venir desde la ventana.'] },
        { t: 'Enfrentarla.', fx: { bruna_enemiga: 1 }, dice: [y('¡Tú tienes la culpa de todo!'), b('Entonces ya no tenemos nada que hablar.', 'enojo')] },
        { t: 'Escucharla hasta el final.', fx: { bruna: 2, pistas: 2, secreto_bruna: 1 }, dice: ['La escuchaste sin interrumpir. Al final dijo lo que nadie más sabía.', b('El zorro volvió por tres.'), b('La del gato se quedó porque quiso.')] },
      ],
      ir: 'c3m7',
    },
    c3m6_motivos: {
      fx: { pistas: 1, refugio_saqueado: 1 },
      t: ['Descubriste lo del refugio saqueado: ella había compartido la ruta, y unos cazadores de tesoros la siguieron.'],
      op: [
        { t: '«No fue culpa tuya.»', fx: { bruna: 3 }, dice: ['Bruna se quedó quieta. Algo se le desarmó por dentro.', b('Nadie me había dicho eso en veinte años.', 'llora')] },
        { t: '«Tú empezaste todo.»', fx: { bruna_enemiga: 1 }, dice: [b('Lo sé. Y por eso nadie más va a terminarlo.', 'enojo'), 'Desde ese momento fue tu enemiga para siempre.'] },
      ],
      ir: 'c3m7',
    },

    // ---------------- Misión 7 ----------------
    c3m7: {
      mision: 'Misión 7. La captura y el rescate', fx: (s) => { s.f.bruna_aliada = s.bruna >= 2 && !s.f.bruna_enemiga ? 1 : 0; },
      lugar: (s) => (s.bruna >= 2 && !s.f.bruna_enemiga ? 'cima' : 'bodega'), mus: 'tension', amb: null, quien: (s) => (s.bruna >= 2 && !s.f.bruna_enemiga ? grupo(s, ['bruna']) : ['peach']),
      t: [(s) => (s.f.bruna_aliada ? V('Bruna era tu aliada. No hubo captura.', b('Síganme. Les voy a enseñar el camino que nadie conoce.'), 'Los guió ella misma.') : V('Despertaron en la bodega de un barco encallado, sin mochilas.', p('¿Crees que nuestros amigos vendrán?', 'miedo')))],
      op: [
        { t: '«Confía.»', si: (s) => !s.f.bruna_aliada, fx: { peach: 1 }, dice: [p('Confío.')] },
        { t: 'Buscar juntos la salida.', si: (s) => !s.f.bruna_aliada, dice: ['Tantearon las paredes en la oscuridad. Encontraron una tabla floja.'] },
        { t: '«No sé, pero no te voy a abandonar.»', si: (s) => !s.f.bruna_aliada, fx: { peach: 2 }, dice: [p('Yo tampoco.', 'amor')] },
        { t: '«Todavía no hemos terminado.»', si: (s) => !s.f.bruna_aliada, fx: { crece: 1 }, dice: ['Peach sacó de la oreja el lápiz y empezó a aflojar el nudo.', p('Tienes razón.', 'orgullo')] },
        { t: 'Encender la vela del topo y mirar hacia dónde se mueve la llama.', si: (s) => !s.f.bruna_aliada && s.f.vela, fx: { salida_vela: 1, peach: 1 }, dice: ['Prendiste el cabo de vela que te dio el topo. La llama se inclinó hacia una esquina: por ahí entraba aire.', 'Detrás de unas redes había una escotilla. Peach sacó la bufanda por la rendija y la agitó como bandera.', p('¡Si entra aire, entra gente! ¡Aquí estamos!', 'emocion')] },
        { t: 'Dejar que salga por un hueco a buscar ayuda.', oculta: true, si: (s) => !s.f.bruna_aliada && s.crece >= 2, fx: { peach: 2, peach_salio: 1 }, dice: [p('Antes no me habría atrevido.', 'orgullo'), 'Y desapareció por el hueco.'] },
        { t: 'Seguir a Bruna.', si: (s) => s.f.bruna_aliada },
      ],
      ir: (s) => (s.f.bruna_aliada ? 'c3m8' : 'c3m7_rescate'),
    },
    c3m7_rescate: {
      fx: (s) => { let n = 0; for (const c of [esta(s, 'nox') && s.nox >= 1, s.f.vehiculo && esta(s, 'mimo'), esta(s, 'finn') && s.finn >= 1, s.oldo >= 2, s.f.tejona, s.f.jaguar, s.f.caja_ranas, s.f.marinero_amigo || s.f.puerto_amigos, s.f.salida_vela]) if (c) n++; s.f.n_rescate = n; s.f.rescatados = n >= 2 ? 1 : 0; if (!n) s.pistas = Math.max(0, s.pistas - 2); },
      quien: ['peach'],
      t: [(s) => (esta(s, 'nox') && s.nox >= 1 ? V({ sfx: 'silbato' }, 'Primero se oyó un silbido.') : null),
        (s) => (s.f.vehiculo && esta(s, 'mimo') ? V({ sfx: 'robot' }, 'Después, un motor que tosía, fallaba y arrancaba.', { quien: ['peach', 'mimo'] }) : null),
        (s) => (esta(s, 'finn') && s.finn >= 1 ? V({ quien: ['peach', 'finn'] }, 'Finn entró leyendo el barco como si fuera un mapa.', s.f.finn_quedaste ? f('Aquella vez te quedaste. En las ruinas. Ahora me toca a mí.') : null) : null),
        (s) => (s.oldo >= 2 ? V({ quien: ['peach', 'oldo'] }, 'Oldo hacía señales con un farol desde el faro.') : null),
        (s) => (s.f.tejona ? V({ quien: ['peach', 'tejona'] }, 'La tejona les prestó su madriguera para esconderse.') : null),
        (s) => (s.f.jaguar ? V({ quien: ['peach', 'jaguar'] }, 'El jaguar se sentó frente a los guardias, y nadie quiso discutir con él.') : null),
        (s) => (s.f.caja_ranas ? V({ sfx: 'grillos' }, 'Mimo abrió la caja del concierto de ranas. El guardia se fue a buscar las ranas.') : null),
        (s) => (s.f.marinero_amigo || s.f.puerto_amigos ? 'Los amigos del puerto acercaron una lancha.' : null),
        (s) => (s.f.salida_vela ? 'La bufanda amarilla seguía ondeando en la escotilla. Desde afuera, se veía de lejos.' : null),
        (s) => (s.f.n_rescate ? V({ quien: grupo(s) }, p('¡Vinieron por nosotros!', 'feliz'), 'Cada uno que llegaba era una decisión tuya de meses atrás.') : V('No llegó nadie.', 'Escaparon nadando. El mapa se deshizo en el agua.', p('…Pero estamos vivos.', 'pena')))],
      ir: 'c3m8',
    },

    // ---------------- Misión 8 ----------------
    c3m8: {
      mision: 'Misión 8. El último viaje', lugar: 'cima', mus: 'ciudad', amb: 'jardin', quien: (s) => grupo(s),
      t: ['Desde una cima vieron la pista larga y un avión diminuto.', 'La última pista decía: NEW YORK.', 'Peach miró el mapa varios segundos.', p('Es enorme. ¿De verdad podremos llegar hasta allí?', 'duda')],
      op: [
        { t: 'Recordarle la promesa.', si: (s) => s.f.promesa || s.f.promesa_peach, fx: { peach: 1 }, dice: [p('La promesa de cola.', 'amor')] },
        { t: '«Hemos llegado demasiado lejos para no intentarlo.»', dice: [p('Es verdad.', 'orgullo')] },
        { t: '«Lo descubriremos juntos.»', fx: { peach: 1 }, dice: [p('Juntos.', 'feliz')] },
        { t: '«Lo que importa es el viaje.»', dice: [p('Sí. Pero el destino importa un poquito.', 'risa')] },
        { t: '«¿Todavía quieres ir?»', fx: { crece: 1 }, dice: [p('Sí.'), p('Ya no porque sea lejos. Quiero ver quién llego a ser allá.', 'amor')] },
      ],
      ir: 'c3m8b',
    },
    c3m8b: { t: ['Peach guardó el mapa y sonrió.'], ir: 'c3m9' },

    // ---------------- Misión 9 ----------------
    c3m9: {
      mision: 'Misión 9. La despedida del albergue', lugar: 'amanecer', mus: 'albergue', amb: 'jardin', quien: (s) => [...grupo(s).slice(0, 4), 'oldo'],
      t: [o('Cuando llegaron, apenas conocían el bosque.'), o('Ahora llevan historias que podrían contar durante toda una vida.'), 'Peach miró el roble.', p('Aquí empezó todo.', 'llora'),
        (s) => (esta(s, 'finn') ? f('Una última carrera. Sin trampas.') : null),
        (s) => (esta(s, 'mimo') ? V(m('Toma. Es la primera tuerca que no perdí.'), { fx: { tuerca_mimo: 1 } }) : null),
        (s) => (esta(s, 'nox') && s.nox >= 2 ? V('Nox te enseñó a silbar. Era su forma de querer a alguien.', { sfx: 'silbato', fx: { silbar: 1 } }) : null),
        'La tortuga les entregó un sobre con una dirección en Nueva York.', 'Antes de salir podías dejar algo en el roble.'],
      op: [
        { t: 'La brújula.', si: (s) => s.f.brujula && !s.f.brujula_nox, fx: { roble: 'brujula' }, dice: ['La colgaste de una rama. La aguja, por primera vez, apuntó al norte.'] },
        { t: 'La insignia.', si: (s) => s.f.insignia, fx: { roble: 'insignia' }, dice: ['La prendiste en la corteza. Oldo se quitó los lentes para limpiarlos.'] },
        { t: 'Un dibujo.', fx: { roble: 'dibujo' }, dice: ['Peach arrancó una hoja con todos ustedes dibujados y la clavó en el tronco.'] },
        { t: 'Nada.', fx: { roble: 'nada' }, dice: ['No dejaste nada. Te llevaste todo.'] },
      ],
      ir: 'c3x_perdida',
    },

    // ---------------- Antes de la última puerta ----------------
    c3_puerta: {
      lugar: 'terminal', mus: 'estrellas', amb: null, quien: (s) => grupo(s),
      t: ['Antes de la última puerta.', 'La noche anterior al aeropuerto, el grupo durmió en el suelo de la terminal, usando las mochilas como almohadas.', 'No había peligro ni pistas. Solo conversación.',
        'Peach abrió el cuaderno desde la primera página y fue preguntando.', p('¿Te acuerdas de este?'), 'Era tu cara dormida.',
        (s) => (s.f.vio_cuaderno ? p('Fuiste la primera persona que me preguntó.', 'amor') : s.f.cuaderno_cerrado ? p('Me diste un susto. Casi ya no dibujo a nadie.', 'risa') : p('Saliste chueco. Pero roncabas.', 'risa')),
        'Pasó la hoja.'],
      pregunta: '¿Qué dibujo recuerdas?',
      op: [
        { t: 'La cueva bajo el mirador.', dice: [(s) => (s.f.cueva ? V('Peach asintió.', p('¡Esa! Nadie miraba hacia abajo.', 'feliz')) : V(p('Mmm, no. Esa la encontré yo solito. Tú estabas corriendo con Finn.', 'risa'), 'Te corrigió con paciencia, y exagerando su parte.'))] },
        { t: 'El puente de la tejona.', dice: [(s) => (s.f.tejona ? V('Peach asintió.', p('¡Y las crías corriendo! Yo pasé primero, de puntitas.', 'orgullo')) : V(p('Ese no lo hicimos. Pasamos de largo, ¿te acuerdas?', 'pena'), 'Lo dibujó igual. Con el puente arreglado.'))] },
        { t: 'La urraca con su rueda.', dice: [(s) => (s.f.urraca ? p('¡La que te odiaba! Todavía te odia, seguro.', 'risa') : s.f.boton ? p('¡La del botón! «Trato justo.»', 'risa') : p('¡Esa! Yo bajé la rueda. Bueno, más o menos.', 'orgullo'))] },
        { t: 'El jaguar.', dice: [(s) => (s.f.jaguar ? V(p('¡El jaguar! Era tres veces más grande que esto. Y yo no tuve nada de miedo.', 'orgullo'), { quien: grupo(s) }, (s2) => (esta(s2, 'finn') ? V('Finn, con los ojos cerrados, corrigió desde su rincón.', f('Temblabas.'), p('Era de frío.', 'orgullo')) : null)) : p('No lo ayudamos… pero en mi dibujo sí. En mi dibujo todo sale bien.', 'pena'))] },
      ],
      ir: 'c3_puerta2',
    },
    c3_puerta2: {
      t: [(s) => (esta(s, 'mimo') ? V(m('¿Alguien ha visto mi llave?'), 'La tenía en la mano.') : null), (s) => (esta(s, 'nox') ? V({ sfx: 'silbato' }, 'Nox silbó muy bajo la canción que había enseñado. Uno por uno, dejaron de hablar.') : null),
        'Entonces Peach llegó a la última hoja escrita y se detuvo. Había una esquina doblada.',
        (s) => (s.f.conto_miedo ? V('Debajo estaba lo que anotó aquella noche en el techo, con letra chiquita: {miedo}.', p('Lo anoté para acordarme de ayudarte.'), p('¿Todavía te da?')) : V('Debajo estaba lo que él mismo anotó aquella noche: «Que un día ya no quiera ir a ningún lado».', p('¿Sabes? Creo que se me quitó.'), p('Ahora me da miedo otra cosa: querer ir y que ustedes no estén.', 'pena')))],
      op: [
        { t: '«Sí, todavía.»', si: (s) => s.f.conto_miedo, dice: ['Cerró el cuaderno y se acomodó junto a ti.', p('Bueno. A mí todavía me da el mío.'), p('Podemos tenerlos juntos.', 'amor')] },
        { t: '«Ya no.»', si: (s) => s.f.conto_miedo, dice: ['Borró con cuidado una sola letra. Luego se arrepintió.', p('No. Lo voy a dejar.'), p('Para que veas cuánto caminaste.', 'orgullo')] },
        { t: '«¿Y el tuyo?»', si: (s) => s.f.conto_miedo, dice: ['Miró las pantallas llenas de nombres de lugares.', p('Creo que se me quitó.'), p('Ahora me da miedo otra cosa: querer ir y que ustedes no estén.', 'pena')] },
        { t: 'Abrazarlo.', si: (s) => !s.f.conto_miedo, fx: { peach: 1 }, dice: [p('…Gracias.', 'amor')] },
      ],
      ir: 'c3_puerta3',
    },
    c3_puerta3: {
      t: ['Nadie contestó enseguida.', (s) => (esta(s, 'mimo') ? V('Mimo le puso una tuerca en la palma.', m('Para que te acuerdes de que uno de nosotros pierde cosas, pero no personas.'), 'Era mentira lo de las cosas, porque acababa de perder la llave otra vez.', { sfx: 'risa' }, 'Todos se rieron hasta que un guardia les pidió silencio, igual que Oldo la primera noche.') : 'Se quedaron un rato en silencio, oyendo los aviones.'),
        { sfx: 'ronquido' }, 'Peach se durmió con el cuaderno abierto sobre la panza. Roncaba.'],
      op: [
        { t: 'Tomar su lápiz y dibujarlo.', fx: { lo_dibujaste: 1 }, dice: [{ sfx: 'pintar' }, 'Lo dibujaste. Te salió un poco chueco.'] },
        { t: 'Dejarlo dormir.', dice: ['Le acomodaste la bufanda y te dormiste también.'] },
      ],
      ir: 'c3m10',
    },

    // ---------------- Misión 10 ----------------
    c3m10: {
      mision: 'Misión 10. La puerta de embarque', lugar: 'puerta', mus: 'ciudad', amb: null, quien: (s) => grupo(s),
      t: ['Ventanales más altos que el árbol, pantallas con nombres de lugares, ruedas de maletas.', 'Peach pegó las dos manos al vidrio.', p('¡Es increíble! ¡Vamos a volar!', 'feliz'), 'Luego bajó la voz.', p('Antes de subir. ¿Qué quieres tú?'), p('No lo que yo quiero. Tú.')],
      op: [
        { t: 'Volar con él.', fx: { eleccion: 'volar' } },
        { t: 'Quedarte con los amigos.', fx: { eleccion: 'quedarte' } },
        { t: 'Fundar un lugar para todos.', fx: { eleccion: 'fundar' } },
        { t: 'Volver al albergue a descansar.', fx: { eleccion: 'volver' } },
      ],
      ir: (s) => {
        const a = amigos(s).length;
        if (a <= 1 && s.pistas <= 3) return 'c3_f12';
        const completo = a === 3 && s.finn >= 3 && s.mimo >= 3 && s.nox >= 3 && s.peach >= 3 && s.pistas >= 8 && s.f.promesa;
        switch (s.f.eleccion) {
          case 'volar': return s.f.bruna_enemiga ? 'c3_f8' : completo ? 'c3_f1' : s.f.promesa && s.pistas >= 6 ? 'c3_f2' : 'c3_f9';
          case 'quedarte': return 'c3_f7';
          case 'fundar': return s.f.bruna_aliada ? 'c3_f4' : a === 3 ? 'c3_f3' : 'c3_f10';
          default: return s.f.salvado ? 'c3_f5' : s.f.rescatados ? 'c3_f6' : 'c3_f11';
        }
      },
    },

    // ---------------- Los doce finales ----------------
    c3_f1: { lugar: 'avion', mus: 'ciudad', quien: ['peach'], t: ['Subieron al avión. Peach abrió su viejo cuaderno sobre las rodillas.', 'En la primera página seguía el dibujo del principio: un pequeño mono explorador que quería conocer el mundo.', 'Miró el dibujo, miró por la ventana y volvió a mirar el dibujo.', p('Lo conseguimos.', 'llora'), { lugar: 'ny' }, 'Aterrizaron en Nueva York, donde las luces no se apagaban.', { lugar: 'ny_cuarto' }, 'Había una habitación preparada para los dos. Dejó la mochila, puso el cuaderno sobre la mesa y se asomó.', p('¿Sabes algo? Creo que esta es una buena manera de comenzar otra aventura.', 'amor')], final: { id: '3-1', t: 'Final 1. Nuestro nuevo hogar', tipo: 'muy bueno' }, fin: true },
    c3_f2: { lugar: 'ny', mus: 'ciudad', quien: (s) => grupo(s), t: ['Algunos amigos decidieron quedarse.', 'Finn dijo que no lo abrazaran y fue el primero en abrazar. Mimo explicó tres veces cómo se manda una carta.', { quien: ['peach'] }, { lugar: 'ny_cuarto' }, 'En la habitación nueva, Peach colocó la foto del grupo junto a la ventana.', p('Aunque estemos lejos, siempre tendremos esta aventura.', 'amor'), 'La primera carta llegó antes de que terminaran de desempacar.'], final: { id: '3-2', t: 'Final 2. La promesa cumplida', tipo: 'muy bueno' }, fin: true },
    c3_f3: { lugar: 'roble_comunidad', mus: 'albergue', quien: (s) => grupo(s, ['oldo']), t: ['Entendieron que la recompensa no era una ciudad.', 'Alrededor del roble levantaron una pequeña comunidad de exploradores.', 'Mimo abrió un taller, Finn construyó un mirador y Nox empezó a cuidar un archivo con los nombres de quienes no volvieron.', p('Voy a seguir viajando.', 'feliz'), p('Pero ahora tengo a dónde regresar.', 'amor'), 'En la mesa siempre había un plato de más, por si llegaba alguien.'], final: { id: '3-3', t: 'Final 3. Una familia para siempre', tipo: 'muy bueno' }, fin: true },
    c3_f4: { lugar: 'calle_refugio', mus: 'ciudad', quien: (s) => grupo(s, ['bruna']), t: ['Bruna los guió a una calle angosta, lejos de todo, donde vivían viajeros que habían empezado de nuevo.', (s) => (esta(s, 'finn') ? 'Finn reconoció en un buzón la letra de su padre.' : null), (s) => (esta(s, 'nox') ? 'Nox oyó un silbido que no escuchaba desde niño y se quedó sin poder moverse, hasta que alguien muy viejo salió a la puerta.' : null), b('Ahora ustedes también cargan el secreto.'), b('¿Qué van a hacer con él?'), 'Peach lo pensó.', p('Contarlo a quien necesite un lugar.'), p('Puerta chiquita.', 'amor')], final: { id: '3-4', t: 'Final 4. El refugio', tipo: 'muy bueno' }, fin: true },
    c3_f5: { lugar: 'acantilado', mus: 'albergue', quien: (s) => grupo(s), t: ['De regreso, el antiguo traidor volvió a quedar en peligro junto al acantilado.', p('¡No podemos dejarlo aquí!', 'miedo'), 'Lo subieron entre todos.', { lugar: 'albergue_noche' }, 'Esa noche, en la cocina, murmuró:', (s) => [s.f.traidor || 'lumo', 'No esperaba que me ayudaras después de todo lo que hice.'], 'Peach le acercó la sopa.', p('Todavía puedes hacer las cosas de otra manera.'), 'Y se quedó a intentarlo.'], final: { id: '3-5', t: 'Final 5. El último rescate', tipo: 'bueno' }, fin: true },
    c3_f6: { lugar: 'fogata', mus: 'albergue', amb: 'h_fuego', quien: (s) => grupo(s), t: ['Encendieron en el patio la fogata más grande que hubo en el roble.', 'Contaron la noche de la captura imitando cada voz.', p('¡Sabía que vendrían!', 'feliz'), (s) => (esta(s, 'finn') ? f('Yo no sabía que íbamos a poder.') : null), (s) => (esta(s, 'nox') ? V(x('Yo tampoco.'), x('Vine igual.')) : null), 'Esa vez nadie quiso separarse.'], final: { id: '3-6', t: 'Final 6. Los amigos nunca olvidan', tipo: 'bueno' }, fin: true },
    c3_f7: { lugar: 'albergue_fuera', mus: 'sendero', quien: ['peach'], t: ['Peach cumplió su sueño de recorrer el mundo, y tú te quedaste con los amigos que encontraste.', 'Lo entendió.', 'En la puerta te entregó una copia de su cuaderno, dibujada a mano durante muchas noches.', p('No importa dónde estemos.'), p('Siempre recordaré todo lo que vivimos.', 'llora'), 'Tres meses después llegó una postal: tú, roncando, frente a una torre altísima.', 'Al reverso decía que volvería en primavera.', 'Y volvió.'], final: { id: '3-7', t: 'Final 7. Dos caminos', tipo: 'bueno' }, fin: true },
    c3_f8: { lugar: 'llanura_noche', mus: 'tension', quien: ['peach'], t: ['La gente de Bruna saboteó el avión y hubo que bajar de emergencia en una región aislada.', 'En el caos, Peach se separó de ti.', 'Lo buscaste gritando su nombre hasta que tu propia mochila contestó.', p('¡Pensé que no volvería a verte!', 'llora'), { mus: 'sendero' }, 'Caminaron hacia unas luces.', p('No es Nueva York.'), y('No.'), p('Pero sigues aquí.', 'amor'), { lugar: 'pueblo' }, 'Desde ese pueblo mandaron aviso a los demás. Esa misma semana empezaron a planear el segundo intento.'], final: { id: '3-8', t: 'Final 8. El viaje inesperado', tipo: 'bueno' }, fin: true },
    c3_f9: { lugar: 'ny', mus: 'estrellas', quien: ['peach'], t: ['Llegaron a la ciudad sin conocer todos los secretos.', 'Quedó un nombre sin explicar y una esquina en blanco en el mapa.', { lugar: 'ny_cuarto' }, 'Peach miró las luces desde la ventana.', p('Quizá algún día podamos regresar y descubrir lo que nos falta.'), 'Sacó el lápiz y escribió en la esquina vacía: «pendiente».'], final: { id: '3-9', t: 'Final 9. La ruta incompleta', tipo: 'esperanza' }, fin: true },
    c3_f10: { lugar: 'ruta_vieja', mus: 'sendero', quien: ['peach'], fx: (s) => { const k = ['finn', 'mimo', 'nox'].filter((q) => esta(s, q)).sort((a, c) => s[a] - s[c])[0] || 'finn'; s.f.solitario = k; }, t: [(s) => `${NOM[s.f.solitario]} decidió seguir por su cuenta.`, 'Peach negoció una semana, dos días, una cena.', 'Al final lo acompañó hasta la primera curva.', p('Supongo que no todos los caminos se recorren juntos.', 'pena'), 'El otro se detuvo, volvió tres pasos y le dejó una marca de tres rayas en el tronco.', 'Pasé por aquí y estoy bien.'], final: { id: '3-10', t: 'Final 10. El explorador solitario', tipo: 'esperanza' }, fin: true },
    c3_f11: { lugar: 'albergue', mus: 'albergue', quien: ['peach', 'oldo'], t: ['Volvieron al albergue a descansar. No todos podían reunirse todavía.', 'Oldo recibió una carta con una fotografía de los antiguos exploradores y una frase:', '«Lo importante nunca fue llegar primero. Fue encontrar un lugar al que valiera la pena regresar.»', 'Peach la copió en su cuaderno.', p('¿Se la mandamos a los otros? Aunque no contesten.'), 'La mandaron.', 'Dejaron la puerta sin llave.'], final: { id: '3-11', t: 'Final 11. La última carta', tipo: 'esperanza' }, fin: true },
    c3_f12: { lugar: 'oscuro', mus: 'triste', amb: null, quien: ['peach'], t: ['La expedición fracasó del todo.', 'Los amigos tomaron caminos distintos, las pistas desaparecieron y ya no quedaba forma de reconstruir la ruta.', 'Peach y tú regresaron al Albergue del Roble. Oldo abrió la puerta y no dijo nada.', 'Peach se sentó en el mismo lugar donde pasó aquella primera noche. Abrió el cuaderno.', 'En la primera página todavía estaba escrito: «Algún día quiero conocer el mundo».', 'Pasó las hojas una por una. Todos los lugares que había querido visitar. La torre torcida. El pez del tamaño de una casa. Tu cara dormida.', 'Cerró el cuaderno y le dio dos vueltas al hilo rojo.', p('¿Crees que algún día podremos intentarlo otra vez?', 'triste'), { negro: 1 }, 'La pantalla se oscurece antes de que puedas contestar.'], final: { id: '3-12', t: 'Final 12. El final que nadie quería', tipo: 'triste' }, fin: true },

    // ---------------- créditos: lo que el juego recordó de ti ----------------
    __creditos: [
      'Llegaste al bosque sin recordar cómo. Lo primero que escuchaste fue un lápiz.',
      (s) => (s.f.vio_cuaderno ? 'Fuiste la primera persona que le pidió a Peach ver su cuaderno.' : s.f.cuaderno_cerrado ? 'La hoja que Peach te regaló el primer día sigue doblada en tu mochila.' : 'Peach te dibujó dormido. Saliste chueco. Roncabas.'),
      (s) => ({ chueca: 'La torre de su cuaderno se quedó chueca, como a ti te gustaba.', derecha: 'La torre de su cuaderno quedó derecha. Casi.', alta: 'La torre de su cuaderno llegó hasta las nubes, con una hoja pegada con saliva.' }[s.f.torre] || null),
      (s) => (s.f.promesa ? 'Hubo una promesa de cola, en un techo, contando estrellas.' : null),
      (s) => (s.f.lo_dibujaste ? 'Y al final, tú lo dibujaste a él. Te salió un poco chueco.' : null),
      'Peach: Más allá del bosque.\nGracias por jugar.\nPeach te espera en su cuarto.',
    ],
  });
})();
