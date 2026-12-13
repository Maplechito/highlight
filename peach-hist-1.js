// 📖 Capítulo 1: El lugar donde comienzan los sueños (10 misiones, misiones secundarias y finales A, B y C)
(() => {
  'use strict';
  const E = window.HIST_ESC = window.HIST_ESC || {};
  const p = (t, e) => ['peach', t, e], f = (t, e) => ['finn', t, e], m = (t, e) => ['mimo', t, e], x = (t, e) => ['nox', t, e], o = (t, e) => ['oldo', t, e], y = (t) => ['yo', t];
  const Q = (...q) => ({ quien: q }), V = (...l) => ({ varias: l });
  const conf = (s, k) => (s[k] >= 3 ? 'alta' : s[k] >= 0 ? 'media' : 'baja');

  Object.assign(E, {
    c1_cap: { cap: { n: 1, t: 'El lugar donde comienzan los sueños' }, lugar: 'arroyo', t: ['Este capítulo se lee como un árbol. La historia avanza y, en ciertos puntos, se abre en ramas. Cada rama deja una huella y después las ramas vuelven a encontrarse.'], ir: 'c1m1' },

    // ---------------- Misión 1 ----------------
    c1m1: {
      mision: 'Misión 1. El mono del cuaderno', lugar: 'arroyo', mus: 'sendero', amb: 'jardin', quien: [],
      t: [
        'Lo primero que escuchaste fue un lápiz. Raspaba despacio, se detenía, volvía a raspar.',
        'Después llegaron el agua de un arroyo, un pájaro que repetía dos notas y el roce de las hojas sobre tu cabeza.',
        'Abriste los ojos poco a poco. La luz caía entre las ramas en tiras brillantes y el polen flotaba dentro de ellas, como si no tuviera prisa por llegar al suelo.',
        Q('peach'),
        'Sobre una raíz gruesa, a tres pasos de ti, había un mono pequeño. Pelaje café claro, una bufanda amarilla demasiado larga y una mochila verde con tantos remiendos que ya era difícil saber cuál había sido la tela original.',
        'Sostenía un cuaderno atado con un hilo rojo. Sacaba la punta de la lengua mientras dibujaba.',
        p('No te muevas. Ya casi.'),
        'Obedeciste, más por sorpresa que por educación. El mono entrecerró un ojo, midió algo en el aire con el pulgar y trazó una última línea.',
        p('¡Listo! Te dibujé dormido. Saliste un poco chueco, pero es porque roncabas.', 'feliz'),
      ],
      pregunta: '¿Qué le dices?',
      op: [
        { t: '«¿Puedo verlo?»', fx: { peach: 2, vio_cuaderno: 1 }, dice: [
          'El mono se quedó quieto un segundo, como si la pregunta estuviera en otro idioma.',
          p('Claro.', 'sorpresa'), p('Nadie me había preguntado eso.', 'amor'),
          'Se sentó a tu lado y abrió el cuaderno. Estabas tú, con la boca abierta y una hoja en la frente.',
          'En las páginas anteriores había barcos con demasiadas velas, montañas con caras, un pez del tamaño de una casa y una torre tan alta que tuvo que dibujarla girando el cuaderno.',
          p('Son lugares que quiero conocer. Todavía no sé si existen así. A lo mejor la torre es más chaparra.'),
        ] },
        { t: '«Yo no ronco.»', fx: { peach: 1, risa_inicio: 1 }, dice: [
          p('Claro que roncas. Así.', 'risa'),
          'Cerró los ojos, infló los cachetes e hizo un ruido que empezó como gruñido y terminó como flauta.',
          y('Eso fue un silbido.'),
          p('Entonces silbas roncando. Es un talento. No lo desperdicies.', 'risa'),
          'Se rio tanto que casi se cayó de la raíz, y sin querer tú también.',
        ] },
        { t: '«¿Quién te dio permiso de dibujarme?»', fx: { peach: -1, cuaderno_cerrado: 1 }, dice: [
          'La sonrisa se le borró.',
          p('Ah. Perdón. No pensé.', 'pena'),
          'Arrancó la hoja con muchísimo cuidado, para que no se rompiera ni una esquina, y te la ofreció.',
          'Después cerró el cuaderno, le dio dos vueltas al hilo rojo y lo metió hasta el fondo de la mochila.',
          'No volverá a enseñártelo hasta que tú se lo pidas.',
        ] },
        { t: 'No decir nada y mirarlo.', fx: { peach: 1, juego_miradas: 1 }, dice: [
          'Lo miraste. Él te miró.',
          'Pasó el pájaro de las dos notas, pasó una mariposa, pasó tanto tiempo que el mono empezó a ponerse bizco.',
          p('¿Estamos jugando? Porque voy ganando.', 'orgullo'),
        ] },
      ],
      ir: 'c1m1_nombre',
    },
    c1m1_nombre: {
      t: ['Sea cual fuera tu respuesta, al final se puso de pie y se sacudió las hojas de la cola.', p('Me llamo Peach. ¿Y tú?', 'feliz')],
      pregunta: 'Dile tu nombre:', pide: 'nombre', ir: 'c1m1_nombre2',
    },
    c1m1_nombre2: {
      t: [p('{n}…'), p('{n}.'), 'Lo repitió dos veces, para acostumbrarse, y lo escribió debajo del dibujo con letras torcidas.', (s) => (s.f.cuaderno_cerrado ? 'En la hoja que te regaló. Para que el nombre se quedara contigo, aunque el dibujo ya no fuera suyo.' : null), p('Listo. Ya no se me olvida.', 'feliz')],
      ir: 'c1m2',
    },

    // ---------------- Misión 2 ----------------
    c1m2: {
      mision: 'Misión 2. ¿Quieres venir conmigo?', lugar: 'cruce', quien: ['peach'],
      t: [
        'Caminaron juntos hasta un cruce. Un letrero de madera estaba tirado entre las flores moradas. Tenía tallado un roble y una flecha que ya no señalaba a ningún lado.',
        'Peach lo levantó, lo giró hacia la izquierda, lo pensó mejor y lo giró hacia la derecha.',
        p('Hay un albergue al final del sendero.'),
        'Trataba de sonar tranquilo, pero la cola no paraba.',
        p('¿Quieres venir conmigo?', 'duda'),
      ],
      op: [
        { t: '«¡Claro!»', fx: { peach: 1, m2: 'claro' }, ir: 'c1m2a' },
        { t: '«No, prefiero quedarme aquí.»', fx: { m2: 'no' }, ir: 'c1m2b' },
        { t: '«¿Por qué quieres ir tanto?»', fx: { m2: 'porque' }, ir: 'c1m2c' },
      ],
    },
    c1m2a: {
      t: [p('¡¿De verdad?! ¡Genial! ¡Tengo muchísimas ganas de enseñártelo!', 'feliz'), { sfx: 'salto' }, 'Salió disparado por el sendero.', p('¡Vamos, vamos!', 'risa'), 'A los veinte pasos volteó para comprobar que venías.'],
      op: [
        { t: 'Seguirlo corriendo.', fx: { peach: 1 }, dice: [p('¡Sabía que vendrías!', 'risa')], ir: 'c1m2_tarde' },
        { t: 'Detenerte.', ir: 'c1m2a_det' },
      ],
    },
    c1m2a_det: {
      t: ['Peach regresó con las orejas levantadas.', p('¿Eh? ¿Qué ocurre?', 'sorpresa')],
      op: [
        { t: '«¿Y si exploramos un poco?»', fx: { pistas: 1, estrella_roca: 1, peach: 1 }, dice: [{ lugar: 'roca' }, 'Treparon una roca enorme, cubierta de musgo. En la punta encontraron algo tallado.', 'Una estrella. Vieja y casi borrada.', p('¿Quién subiría hasta aquí solo para tallar una estrella?', 'duda'), 'Era la primera pista, aunque todavía no lo sabían.'] },
        { t: '«Creo que olvidé algo.»', fx: { cuerda: 1 }, dice: ['Volvieron sobre sus pasos. Bajo un arbusto apareció tu mochila.', 'Adentro, enrollada con cuidado, había una cuerda.', p('¡Una cuerda! Las cuerdas siempre sirven. Eso dicen los que saben de aventuras. Bueno, eso digo yo.', 'feliz')] },
        { t: '«La verdad, no conozco este lugar.»', fx: { peach: 2 }, dice: ['Peach bajó la voz.', p('No te preocupes. Yo tampoco conozco todo.'), p('Podemos descubrirlo juntos.', 'amor')] },
      ],
      ir: 'c1m2_tarde',
    },
    c1m2b: {
      t: ['Peach dejó de sonreír por un instante.', p('Ah… Está bien.', 'triste'), 'Se quedó mirando el sendero, con el letrero todavía en las manos.', p('Pensé que sería divertido ir juntos.', 'pena')],
      pregunta: 'Puedes explicarte:',
      op: [
        { t: '«Estoy cansado.»', fx: { peach: 1 }, dice: ['Su cara cambió enseguida.', p('¡Ah! Entonces podemos descansar un poquito. No tenemos que hacer todo hoy.', 'feliz'), { lugar: 'descanso' }, 'Se sentó tan cerca que su bufanda quedó sobre tu pierna.'] },
        { t: '«El albergue no me interesa.»', fx: { pistas: 1, cascada: 1 }, dice: [p('Supongo que no a todos les gustan los albergues.', 'duda'), 'Encogió los hombros y te llevó a una cascada.', { lugar: 'cascada', sfx: 'agua' }, 'Detrás del agua había una estrella pintada.', p('Esa no la había visto nunca… y vengo aquí siempre.', 'sorpresa')] },
        { t: '«Quiero conocer primero el bosque.»', fx: { ardilla: 1 }, dice: [{ lugar: 'red' }, 'Caminaron entre los árboles hasta que algo chilló arriba.', 'Una ardilla mensajera estaba atrapada en una red. Peach te sostuvo mientras desatabas los nudos.', ['ardilla', '¡Gracias, gracias! Si algún día necesitan llevar un aviso, búsquenme. Soy la más rápida del bosque.', 'feliz'], 'Te habías hecho una amiga que más adelante llevará avisos.'] },
        { t: '«Quizá después.»', fx: { quiza_despues: 1 }, dice: ['Peach sacó el cuaderno y anotó algo.', p('Entonces lo dejamos para otro día.'), 'No te lo reprochará nunca, pero tampoco lo olvidará.'] },
      ],
      ir: 'c1m2_tarde',
    },
    c1m2c: {
      t: ['Peach se sentó sobre el letrero y pensó de verdad.', p('Porque allí llegan viajeros. Personas que han conocido lugares que yo solamente he visto en dibujos. Quiero escuchar sus historias.'), 'Arrancó un pétalo y lo partió en dos.', p('Y quizá algún día tener una historia que contarles yo también.')],
      op: [
        { t: '«¿Y cuál sería tu historia?»', fx: { peach: 1 }, dice: [p('Una donde no me dé miedo nada.'), p('O donde sí me dé, y vaya igual.', 'orgullo')] },
        { t: '«Ya estás empezando una.»', fx: { peach: 2, empezando: 1 }, dice: ['Se quedó inmóvil.', p('¿Tú crees?', 'llora'), 'Nadie le había dicho nada parecido.'] },
        { t: '«La gente exagera sus aventuras.»', fx: { peach: 0 }, dice: ['Asintió muy serio.', p('Entonces tendré que ir a comprobarlo.', 'orgullo')] },
      ],
      ir: 'c1m2_tarde',
    },
    c1m2_tarde: {
      lugar: 'albergue_fuera', mus: 'albergue', quien: ['peach'],
      t: [(s) => (s.f.m2 === 'no' ? 'Al final, sin que nadie lo decidiera en voz alta, el sendero los fue llevando de todas formas.' : null), 'Las ramas se juntaron al caer la tarde. El sendero hizo una curva y apareció, por fin, una luz naranja entre los troncos.', p('Ahí está. El Albergue del Roble.', 'feliz')],
      ir: 'c1m3',
    },

    // ---------------- Misión 3 ----------------
    c1m3: {
      mision: 'Misión 3. El Albergue del Roble', lugar: 'albergue', mus: 'albergue', amb: null, quien: ['peach', 'oldo'],
      t: [
        'No habían construido el albergue junto al roble. Lo habían construido alrededor.',
        'El tronco atravesaba el comedor y subía por un hueco del techo, y las habitaciones colgaban de las ramas gruesas como nidos cuadrados.',
        'Junto a la puerta se amontonaban mochilas que nadie había reclamado. Una pared entera estaba cubierta de mapas clavados unos sobre otros.',
        'Una tortuga anciana, de lentes redondos, servía sopa sin levantar la vista.',
        o('Quien entra con lodo, limpia. Quien entra con hambre, come. Quien entra con preguntas, espera.'),
        p('Yo tengo las tres.', 'orgullo'),
        o('Lo sé. Siempre las tienes.'),
        'Entonces Oldo te miró por encima de los lentes.',
        o('¿Y tu acompañante qué trae?'),
      ],
      op: [
        { t: '«Lodo.»', fx: { oldo: 1 }, dice: ['Oldo te entregó una escoba y algo parecido a una sonrisa.', { sfx: 'arena' }, 'Barriste hasta que la entrada brilló. Peach te ayudó a su manera: moviendo el lodo de un lado a otro con mucho entusiasmo.'] },
        { t: '«Hambre.»', fx: { oldo: 1, sopa_llena: 1 }, dice: [{ sfx: 'comer' }, 'Oldo llenó tu plato hasta el borde. La sopa olía a hierbas y a casa.', p('Te sirvió más que a mí. Eso nunca pasa.', 'sorpresa')] },
        { t: '«Preguntas.»', fx: { oldo: 1, pistas: 1, ruta_vieja: 1 }, dice: ['Oldo se quedó mirándote un rato.', o('Entonces comerás despacio.'), 'Y dejó caer, como sin querer, que hacía muchos años nadie preguntaba por la ruta vieja.'] },
      ],
      ir: 'c1m3_cena',
    },
    c1m3_cena: {
      lugar: 'albergue_noche', quien: ['peach'],
      t: ['Después de cenar había tiempo para una sola cosa.'],
      pregunta: '¿Qué haces esta noche?',
      op: [
        { t: 'Sentarte a escuchar a Oldo.', fx: { oldo: 1, pistas: 1, siete: 1 }, dice: [Q('peach', 'oldo'), 'Oldo contó, sin mirar a nadie, de un grupo que salió a buscar una ciudad.', o('Salieron siete.'), 'Peach dejó la cuchara.', p('¿Y cuántos volvieron?', 'duda'), 'Oldo recogió los platos.', o('Buenas noches.')] },
        { t: 'Curiosear la puerta cerrada.', fx: { oldo: -1, pistas: 1, retrato: 1 }, dice: [{ lugar: 'retrato', mus: 'rio' }, 'Encontraste un cuarto con olor a papel húmedo y un retrato: tres exploradores con una estrella cosida en el abrigo.', 'Uno era una garza alta que sostenía un tubo de mapas.', Q('oldo'), o('Las puertas cerradas también dicen algo.'), 'Oldo estaba detrás de ti. No estaba enojado. Era peor: estaba triste.', { mus: 'albergue' }] },
        { t: 'Ayudar en la cocina.', fx: { mimo: 1, conoce_mimo: 1 }, dice: [{ lugar: 'cocina' }, Q('mimo'), 'En la cocina conociste a Mimo, un mapache con goggles que intentaba que una cuchara revolviera sola.', m('Tres, dos, uno.'), { sfx: 'boing' }, 'La sopa salió volando hasta el techo.', m('Era de prueba.', 'pena'), 'Lo explicó goteando.'] },
        { t: 'Quedarte con Peach en la ventana.', fx: { peach: 2, ventana_risas: 1 }, dice: [{ lugar: 'ventana' }, Q('peach'), 'Peach imitó a cada huésped: el topo que roncaba sentado, la garceta que se quejaba del pan y hasta el propio Oldo.', p('«Quien entra con risa… ¡se calla!»', 'risa'), { sfx: 'risa' }, 'Rieron hasta que les pidieron silencio dos veces.'] },
        { t: 'Salir a ver quién corre afuera.', fx: { finn: 1, conoce_finn: 1 }, dice: [{ lugar: 'afuera_noche' }, Q('finn'), { sfx: 'whoosh' }, 'Un zorro joven de chaleco azul frenó frente a ti.', f('¿Te perdiste o estás mirando?'), 'Y siguió corriendo sin esperar respuesta. Más tarde supiste que se llamaba Finn.'] },
      ],
      ir: 'c1m4',
    },

    // ---------------- Misión 4 ----------------
    c1m4: {
      mision: 'Misión 4. La pieza que falta', lugar: 'albergue', mus: 'sendero', quien: ['peach'],
      t: [
        (s) => ({ alta: p('¡Buenos días! ¡Te guardé la orilla de la manta! Bueno, un pedacito.', 'feliz'), media: p('Buenos días. ¿Vamos a desayunar?'), baja: p('Ah. Ya despertaste. Yo ya comí.') }[conf(s, 'peach')]),
        { lugar: 'cobertizo', quien: ['peach', 'mimo'] },
        'A la mañana siguiente, Mimo tenía el cobertizo entero de cabeza.',
        (s) => (s.f.conoce_mimo ? m('¡Tú! El de la sopa voladora. Necesito ayuda.', 'sorpresa') : 'Era un mapache con goggles. Se presentó sin mirarte: Mimo, inventor.'),
        m('No está. La rueda dentada chiquita. Las conté: había una. Ahora hay cero. Sin ella esto es solo una caja muy segura de sí misma.', 'pena'),
        'La caja tenía cuatro ruedas de tamaños distintos, una vela hecha con un mantel y un timón que había sido tapa de olla.',
        { lugar: 'urraca_arbol', quien: ['peach', 'mimo', 'urraca'] },
        'Un rastro de aceite cruzaba el patio hasta un árbol. Y en el árbol, sobre su nido lleno de cosas brillantes, una urraca abrazaba la rueda dentada.',
        ['urraca', 'Lo que brilla es mío.', 'orgullo'],
      ],
      op: [
        { t: 'Cambiársela por un botón.', fx: { mimo: 2, boton: 1 }, dice: ['Sacaste un botón dorado de tu bolsillo. La urraca lo miró de un lado, del otro, y lo mordió para probar.', ['urraca', 'Trato justo.'], { sfx: 'acierto' }, 'Mimo te miró como si hubieras resuelto un teorema.', m('Un botón. Un botón. ¿Por qué no se me ocurrió un botón?', 'sorpresa')] },
        { t: 'Arrebatársela.', fx: { urraca: 1, mimo: 0 }, dice: [{ sfx: 'whoosh' }, 'Trepaste rápido y le quitaste la rueda de las patas.', ['urraca', '¡LADRÓN! ¡ME ACORDARÉ DE TU CARA!', 'enojo'], 'Lo gritó tres veces, cada vez más fuerte. Lo cumplirá.'] },
        { t: 'Esperar a que se vaya.', fx: { peach: 1, rio_pendiente: 1 }, dice: ['Se sentaron bajo el árbol a esperar. Mientras tanto, Peach te contó algo.', p('Una vez, muy chico, me perdí buscando dónde terminaba el río.'), p('Volví de noche. Me regañaron. Pero no lo encontré, así que sigue pendiente.', 'orgullo'), 'Cuando la urraca se fue a buscar más cosas brillantes, Peach trepó y bajó la rueda sin hacer ruido.'] },
        { t: 'Quedarte en el cobertizo a preguntar cómo funciona el invento.', ir: 'c1m4_motor' },
        { t: 'Clavar una tapa de frasco donde iba la rueda.', fx: { pieza_falsa: 1 }, dice: [{ lugar: 'cobertizo' }, { sfx: 'golpecito' }, 'Tres clavos y listo. La caja avanzó dos metros sin quejarse.', m('Funciona.'), m('Me inquieta lo fácil que funciona.', 'duda')] },
        { t: 'Decirle que luego.', fx: { luego: 1, mimo: -1 }, dice: [m('Claro. Luego.', 'pena'), 'Esa noche la luz del cobertizo no se apagó.'] },
      ],
      ir: 'c1m5',
    },
    c1m4_motor: {
      lugar: 'cobertizo', quien: ['peach', 'mimo'],
      t: ['Mimo se ajustó los goggles y habló seis minutos sin respirar: el engrane grande mueve al chico, el chico mueve la vela, la vela no debería moverse pero se mueve, y eso es lo emocionante.', p('Yo ya me perdí.', 'duda')],
      op: [
        { t: 'Aguantar hasta el final.', fx: { motor: 1, mimo: 2 }, dice: ['Aguantaste. Y al final, de verdad, entendiste el motor.', m('Nadie había llegado hasta la parte de las poleas.', 'llora'), 'Eso te servirá muy lejos de aquí.', 'Mientras tanto, la urraca se aburrió de la rueda y la dejó caer en el patio. Mimo la recogió como quien recoge un tesoro.'] },
        { t: 'Interrumpirlo.', fx: { mimo: -1 }, dice: ['Mimo se quedó con la palabra en la boca.', m('Cierto. La gente tiene cosas.', 'pena'), 'Más tarde la urraca se aburrió de la rueda y la dejó caer en el patio. Mimo la recogió solo.'] },
      ],
      ir: 'c1m5',
    },

    // ---------------- Misión 5 ----------------
    c1m5: {
      mision: 'Misión 5. La brújula', lugar: 'rio', mus: 'rio', amb: 'h_rio', quien: ['peach'],
      t: [
        'El cielo se nubló por la tarde.',
        'En la orilla del río, donde la corriente golpeaba más fuerte, algo de latón brilló bajo una piedra hundida. Tuviste que meter el brazo hasta el hombro.',
        { sfx: 'agua' },
        'Era una brújula pesada, con una estrella grabada en la espalda. La aguja giraba, dudaba y se detenía señalando cualquier cosa menos el norte.',
        p('¡Un tesoro! ¿Es un tesoro? Dime que es un tesoro.', 'sorpresa'),
      ],
      pregunta: '¿Qué haces con la brújula?',
      op: [
        { t: 'Enseñársela a Finn.', fx: { finn: 1, pistas: 1, brujula: 1 }, dice: [Q('peach', 'finn'), 'Cuando se la enseñaste a Finn, el zorro dejó de sonreír.', 'La tomó con las dos patas, la volteó, pasó la uña por la estrella.', f('¿De dónde sacaste esto?'), 'No explicó más. Y esa noche lo viste dibujar la estrella en la tierra y borrarla.'] },
        { t: 'Guardarla sin decir nada.', fx: { brujula: 1, oculta_brujula: 1 }, ir: 'c1m5_guarda' },
        { t: 'Preguntarle a Oldo.', fx: { oldo: 1, brujula: 1 }, dice: [{ lugar: 'albergue' }, Q('peach', 'oldo'), 'Oldo no quiso tocarla. Ni siquiera acercó la mano.', o('Guárdenla donde no presuman de ella.'), 'Y volvió a su sopa como si no hubiera visto nada.'] },
        { t: 'Dársela a Peach.', fx: { peach: 1, brujula: 1, brujula_peach: 1 }, dice: ['Se la colgaste a Peach del cuello.', 'Él la dibujó por los dos lados antes de hacer cualquier otra cosa.', p('La voy a cuidar más que a mi cola.', 'amor')] },
        { t: 'Devolverla a su escondite.', fx: { brujula_nox: 1 }, dice: ['La regresaste bajo la piedra hundida.', 'Al día siguiente ya no estaba. Alrededor de la piedra había huellas pequeñas y redondas. De gato.', p('¿Quién se lleva un tesoro mojado?', 'duda')] },
      ],
      ir: 'c1_libre',
    },
    c1m5_guarda: {
      t: ['Te la quedaste en el bolsillo. Y descubriste algo raro: la aguja se movía cada vez que Finn andaba cerca.'],
      op: [
        { t: 'Enseñársela a Finn antes de dormir.', fx: { finn: 1, pistas: 1, oculta_brujula: 0 }, dice: [Q('finn'), 'Se la enseñaste antes de dormir. La miró mucho rato.', f('Gracias por decírmelo.')] },
        { t: 'Seguir escondiéndola.', fx: { finn: -2 }, dice: [Q('finn'), 'Un día Finn la vio asomar de tu bolsillo.', f('Pensé que me lo dirías.', 'pena'), 'Era una frase corta y pesó toda la semana.'] },
      ],
      ir: 'c1_libre',
    },

    // ---------------- Misiones secundarias (tiempo libre) ----------------
    c1_libre: {
      lugar: 'albergue', mus: 'albergue', amb: null, quien: ['peach'],
      t: [(s) => (!s.f.libre_visto ? V({ fx: { libre_visto: 1 } }, 'Los días siguientes fueron tranquilos. En el albergue siempre había algo que hacer.', p('¿Qué hacemos hoy?', 'feliz')) : p('¿Y ahora qué hacemos?'))],
      pregunta: 'Misiones secundarias (opcionales). Cada una deja algo útil.',
      op: [
        { t: '✉️ La carta sin dueño', si: (s) => !s.f.sec_carta, ir: 'c1s_carta' },
        { t: '🐸 Concierto de ranas', si: (s) => !s.f.sec_ranas, ir: 'c1s_ranas' },
        { t: '🍽️ El plato de más', si: (s) => !s.f.sec_plato, ir: 'c1s_plato' },
        { t: '🪁 La cometa del tejado', si: (s) => !s.f.sec_cometa, ir: 'c1s_cometa' },
        { t: '🍲 La receta perdida', si: (s) => !s.f.sec_receta, ir: 'c1s_receta' },
        { t: '✏️ El dibujo de la torre', si: (s) => !s.f.sec_torre, ir: 'c1s_torre' },
        { t: '🔑 Ayudar al topo con sus llaves', si: (s) => !s.f.sec_llave, ir: 'c1x_llave' },
        { t: '🍞 El pan duro de la garceta', si: (s) => !s.f.sec_pan, ir: 'c1x_pan' },
        { t: '🪵 La cerca de Finn', si: (s) => !s.f.sec_cerca, ir: 'c1x_cerca' },
        { t: '➡️ Seguir con la historia', ir: 'c1m6' },
      ],
    },
    c1s_carta: {
      fx: { sec_carta: 1 }, lugar: 'albergue', quien: ['peach'],
      t: ['En la pila de mochilas sin dueño, entre una bota y un paraguas roto, había un sobre que nunca se entregó.', 'Estaba dirigido a alguien de un puerto lejano. La tinta se había corrido con los años.', p('¿Una carta perdida? Eso es casi tan bueno como un tesoro.', 'sorpresa')],
      op: [
        { t: 'Guardarla cerrada para entregarla algún día.', fx: { carta_cerrada: 1 }, dice: ['La guardaste en tu mochila, cerrada. Si algún día encuentras al destinatario, sabrá que alguien la cuidó.'] },
        { t: 'Abrirla.', fx: { carta_abierta: 1, pistas: 1 }, dice: ['La abriste con cuidado. Hablaba de un barco, de una estrella cosida en un abrigo y de alguien que «no volvió por su propio pie».', p('Eso suena a algo que no deberíamos haber leído.', 'miedo')] },
        { t: 'Dejarla donde estaba.', dice: ['La dejaste en su lugar. Hay cosas que esperan a su dueño.'] },
      ],
      ir: 'c1_libre',
    },
    c1s_ranas: {
      fx: { sec_ranas: 1 }, lugar: 'arroyo2', mus: 'estrellas', amb: 'noche', quien: ['peach', 'mimo'],
      t: ['Al anochecer, Peach te jaló hacia el arroyo.', p('Shhh. Las ranas cantan, pero si te mueves se callan. Quiero oírlas sin asustarlas.'), 'Mimo llegó detrás con una caja llena de tubos.', m('Si se quedan quietos, puedo guardar el canto aquí adentro.')],
      op: [
        { t: 'Quedarte totalmente quieto.', fx: { caja_ranas: 1, peach: 1, mimo: 1 }, dice: [{ sfx: 'grillos' }, 'No moviste ni las pestañas. Primero cantó una rana, luego diez, luego el arroyo entero.', 'Mimo cerró la caja con un clic.', m('Lo tengo. Un concierto completo. Más adelante esto puede servir para algo.', 'feliz')] },
        { t: 'Rascarte la nariz.', fx: { peach: 0 }, dice: [{ sfx: 'chapuzon' }, 'Te picó la nariz. Te rascaste. Cuarenta ranas saltaron al agua al mismo tiempo.', p('Bueno. Fue un concierto cortito.', 'risa')] },
      ],
      ir: 'c1_libre',
    },
    c1s_plato: {
      fx: { sec_plato: 1 }, lugar: 'albergue_noche', mus: 'albergue', quien: ['peach', 'oldo'],
      t: ['En la cena notaste algo: Oldo ponía un plato de más. Cada noche. Nadie se sentaba ahí.'],
      op: [
        { t: 'Preguntarle con respeto.', fx: { oldo: 2, pistas: 1, plato_respeto: 1 }, dice: ['Oldo tardó en contestar.', o('Es para alguien que no volvió.'), 'Sirvió la sopa en ese plato también, como siempre, y se quedó viéndolo un momento.'] },
        { t: 'Hacer una broma.', fx: { oldo: -2 }, dice: [y('¿Es para el fantasma del albergue?'), 'Oldo no contestó. Al día siguiente tampoco te habló.', p('Creo que eso no le gustó nada.', 'pena')] },
      ],
      ir: 'c1_libre',
    },
    c1s_cometa: {
      fx: { sec_cometa: 1 }, lugar: 'albergue_fuera', quien: ['peach'],
      t: ['Una cometa vieja había quedado atorada en las ramas altas del roble.', 'Para bajarla había que subir, o esperar a que el viento ayudara.'],
      op: [
        { t: 'Subir con Finn.', fx: { finn: 1, pistas: 1, cometa: 1 }, dice: [Q('peach', 'finn'), f('A ver quién llega primero.'), { sfx: 'salto' }, 'Treparon rama por rama. Finn llegó primero, pero te esperó para bajarla juntos.', 'La cometa tenía pintada una estrella.'] },
        { t: 'Esperar el viento con Peach.', fx: { peach: 1, pistas: 1, cometa: 1 }, dice: [{ sfx: 'viento' }, 'Se acostaron en el pasto a esperar. Peach contaba nubes. Al rato sopló el viento y la cometa cayó solita en sus brazos.', 'Tenía pintada una estrella.', p('Otra estrella. ¿Por qué todo aquí tiene estrellas?', 'duda')] },
      ],
      ir: 'c1_libre',
    },
    c1s_receta: {
      fx: { sec_receta: 1 }, lugar: 'cocina', quien: ['peach', 'topoc'],
      t: ['El topo cocinero estaba desesperado.', ['topoc', 'Olvidé el ingrediente secreto de la sopa. ¡El secreto! Solo me acuerdo de que olía a bosque mojado y a menta.', 'pena']],
      ir: 'c1s_receta2',
    },
    c1s_receta2: {
      lugar: 'arroyo', quien: ['peach'],
      t: [(s) => (!s.f.receta_intento ? 'Salieron a buscarlo por todo el sendero. Conociste rincones que no sabías que existían.' : p('Intentemos otra cosa.'))],
      pregunta: '¿Qué llevas a la cocina?',
      op: [
        { t: 'Hierbabuena de la orilla del arroyo.', fx: { sopa_animo: 1, peach: 1 }, dice: [{ lugar: 'cocina' }, Q('peach', 'topoc'), ['topoc', '¡ESA! ¡Esa es!', 'feliz'], { sfx: 'comer' }, 'Esa noche la sopa supo a algo que te dio ganas de quedarte. Comida que levanta el ánimo.'], ir: 'c1_libre' },
        { t: 'Moras del cruce.', fx: { receta_intento: 1 }, dice: [p('Huelen rico, pero no a bosque mojado.', 'duda')], ir: 'c1s_receta2' },
        { t: 'Un hongo de la roca grande.', fx: { receta_intento: 1 }, dice: [p('¡No! Ese hongo hace que la sopa sepa a calcetín.', 'risa')], ir: 'c1s_receta2' },
      ],
    },
    c1s_torre: {
      fx: { sec_torre: 1 }, lugar: 'ventana', quien: ['peach'],
      t: ['Peach te enseñó otra vez el dibujo de la torre. La había borrado tantas veces que el papel estaba delgadito.', p('¿Me ayudas a dibujarla derecha? Siempre me sale chueca.', 'pena')],
      pregunta: 'No hay forma correcta. ¿Qué le dices?',
      op: [
        { t: '«Así como está, chueca, me gusta más.»', fx: { torre: 'chueca', peach: 2 }, dice: [p('¿De verdad? Entonces la dejo así. Es mi torre chueca.', 'amor')] },
        { t: '«Vamos a enderezarla juntos.»', fx: { torre: 'derecha', peach: 1 }, dice: ['Sostuviste la regla mientras él trazaba. Quedó derecha. Casi.', p('¡Mira! Ahora parece de verdad.', 'feliz')] },
        { t: '«Hazla más alta todavía.»', fx: { torre: 'alta', peach: 1 }, dice: [p('¿Más? ¡Ya no cabe!', 'risa'), 'Pegó otra hoja arriba con saliva. La torre llegó hasta las nubes.'] },
      ],
      ir: 'c1_libre',
    },

    // ---------------- Misión 6 ----------------
    c1m6: {
      mision: 'Misión 6. Carrera al mirador', lugar: 'mirador', mus: 'aventura', amb: 'jardin', quien: ['peach', 'finn'],
      t: [(s) => (!s.f.conoce_finn ? 'Un zorro joven de chaleco azul te estaba esperando en la puerta. Se llamaba Finn.' : null), 'Al amanecer, mientras la neblina todavía tapaba el pasto, Finn te soltó:', f('Dicen que encuentras cosas. A ver si encuentras el mirador antes que yo.', 'orgullo')],
      op: [
        { t: 'Competir en serio.', ir: 'c1m6_serio' },
        { t: 'Dejarlo ganar.', fx: { finn: -1 }, dice: ['Corriste despacito. Finn llegó primero, se dio la vuelta y te miró con los ojos entrecerrados.', f('No me hagas favores.', 'enojo')], ir: 'c1m6_cima' },
        { t: 'Correr junto a Peach.', fx: { peach: 1, cueva: 1, pistas: 1 }, dice: ['Corriste al ritmo de Peach. A la mitad, él se detuvo de golpe y señaló abajo.', { lugar: 'cueva_mirador' }, p('¡Mira! ¡Una cueva! Nadie la ha visto porque nadie mira hacia abajo.', 'sorpresa'), 'Adentro brillaban piedritas en la pared. Peach la dibujó en un segundo.', { lugar: 'mirador' }], ir: 'c1m6_cima' },
        { t: 'Proponer llegar todos juntos.', fx: { mimo: 1, finn: 0 }, dice: [Q('peach', 'finn', 'mimo'), f('Eso no es una carrera.', 'enojo'), 'Lo dijo con un bufido, pero terminó ajustando su paso.', 'Mimo aprovechó para estrenar un catalejo hecho con dos frascos.', m('Veo… un pájaro. Ah, no. Es mi dedo.')], ir: 'c1m6_cima' },
        { t: 'Negarte.', ir: 'c1m6_no' },
      ],
    },
    c1m6_serio: {
      t: ['Hay dos caminos: el atajo de grava, rápido y resbaloso, o el sendero largo, seguro.'],
      op: [
        { t: 'El atajo de grava.', fx: { finn: 1, gano_carrera: 1 }, dice: [{ sfx: 'arena' }, 'Resbalaste dos veces, pero llegaste primero.', f('Otra vez mañana.', 'orgullo'), 'Finn sonrió apenas. Eso, en él, era mucho.'] },
        { t: 'El sendero largo.', fx: { finn: 1 }, dice: ['Llegaste segundo, sin aire.', f('No te rendiste.'), 'Y te dio una palmada en el hombro.'] },
      ],
      ir: 'c1m6_cima',
    },
    c1m6_no: {
      t: [p('¡Entonces corro yo por los dos!', 'orgullo'), { sfx: 'paso' }, 'Peach salió corriendo en tu lugar, tropezó con una raíz y se raspó la rodilla.', p('Auch…', 'llora')],
      op: [
        { t: 'Curarlo.', fx: { peach: 2 }, dice: ['Le limpiaste la rodilla con agua y le amarraste un pedazo de su propia bufanda.', p('Ya no duele. Bueno, un poquito. Pero menos.', 'amor')] },
        { t: '«Te lo dije.»', fx: { peach: -1 }, dice: [p('…', 'pena'), 'No se sintió igual.'] },
      ],
      ir: 'c1m6_cima',
    },
    c1m6_cima: {
      lugar: 'mirador', quien: ['peach', 'finn'],
      t: ['Desde arriba se veía humo lejano, una cadena de montañas azules y, al fondo, una línea delgada que brillaba.', f('Mi papá decía que allá hay un puerto.', 'pena'), 'Lo murmuró sin mirar a nadie.', 'Peach no habló durante un buen rato, y eso en él era rarísimo.', p('Es más grande de lo que dibujé.', 'sorpresa'), 'Abrazaba el cuaderno contra el pecho.'],
      ir: 'c1m7',
    },

    // ---------------- Misión 7 ----------------
    c1m7: {
      mision: 'Misión 7. La noche de las estrellas', lugar: 'techo', mus: 'estrellas', amb: 'noche', quien: ['peach'],
      t: ['Esa noche subieron al techo del albergue, entre las ramas. Abajo alguien lavaba una olla.', 'Peach, acostado boca arriba, contaba estrellas en voz alta.', p('Treinta, treinta y uno, treinta y dos… ya me perdí.', 'risa'), 'Se quedó callado.', p('Si algún día me voy lejos, ¿las estrellas van a ser las mismas?', 'duda')],
      op: [
        { t: '«Casi las mismas.»', fx: { peach: 1 }, dice: [p('Casi.'), 'Le gustó el casi, porque dejaba espacio para ver otras.', p('Me gusta el casi.', 'feliz')], ir: 'c1m7_miedo' },
        { t: '«Las mismas. Por eso no vas a estar solo.»', fx: { peach: 1 }, dice: [p('Entonces cuando las vea, me voy a acordar de este techo.', 'amor')], ir: 'c1m7_miedo' },
        { t: '«Algún día lo comprobamos juntos.»', ir: 'c1m7_promesa' },
      ],
    },
    c1m7_promesa: {
      t: ['Peach se incorporó de golpe.', p('¿Es una promesa?', 'sorpresa')],
      op: [
        { t: '«Sí.»', fx: { promesa: 1, peach: 2 }, dice: ['Muy solemne, enrolló la punta de la cola en tu muñeca.', p('Entonces es una promesa de cola. Esas no se rompen.', 'amor')] },
        { t: '«Lo intentaremos.»', fx: { promesa: 1, intento: 1, peach: 1 }, dice: ['Asintió.', p('Intentar también cuenta.', 'feliz')] },
        { t: '«Prefiero no prometer.»', fx: { promesa_peach: 1 }, dice: [p('Está bien.'), p('Yo sí prometo intentarlo.', 'orgullo')] },
      ],
      ir: 'c1m7_miedo',
    },
    c1m7_miedo: {
      t: ['Después de un rato, Peach preguntó bajito:', p('¿A ti algo te da miedo?')],
      op: [
        { t: '«Perderme.»', fx: { conto_miedo: 1, miedo: 'perderte', peach: 1 }, dice: ['Lo anotó chiquito en una esquina del cuaderno.', p('Para acordarme de ayudarte.')] },
        { t: '«Fallarle a alguien.»', fx: { conto_miedo: 1, miedo: 'fallarle a alguien', peach: 1 }, dice: ['Lo anotó chiquito en una esquina del cuaderno.', p('Para acordarme de ayudarte.')] },
        { t: '«Quedarme atrás.»', fx: { conto_miedo: 1, miedo: 'quedarte atrás', peach: 1 }, dice: ['Lo anotó chiquito en una esquina del cuaderno.', p('Para acordarme de ayudarte.')] },
        { t: '«Nada.»', fx: { miedo_peach: 1 }, dice: ['Entonces fue él quien confesó.', p('A mí sí.'), p('Que un día ya no quiera ir a ningún lado.', 'pena')] },
      ],
      ir: 'c1m8',
    },

    // ---------------- Misión 8 ----------------
    c1m8: {
      mision: 'Misión 8. El mapa desaparecido', lugar: 'albergue_noche', mus: 'tension', amb: null, quien: ['peach', 'mimo', 'finn'], fx: { gris: 1 },
      t: [{ sfx: 'denegado' }, 'El grito de Mimo despertó a todos.', 'En la pared de mapas había un rectángulo más claro, con cuatro agujeros en las esquinas.', m('¡El mapa grande! ¡El viejo! ¡No está!', 'miedo'), 'Finn ya estaba revisando el suelo.', f('Huellas. Van al río.'),
        { lugar: 'juncos', mus: 'nox', amb: 'h_rio', quien: ['peach', 'finn', 'nox'] },
        'Encontraron a Nox entre los juncos: un gato negro de ojos color ámbar, envuelto en una capa gris. Caminaba sin prisa.',
        p('¡Nox!'), 'Siguió caminando.', p('¡Espera!'), 'Se detuvo sin voltear.', x('¿Qué quieren?'), p('Hablar contigo.'), x('¿Sobre qué?'), p('Sobre el mapa.'),
        'Hubo una pausa en la que solo se oyó el agua.', x('Ya veo.'), 'Peach tragó saliva.', p('¿Lo tomaste tú?', 'miedo'), 'Nox miró la corriente.', x('¿Y si te dijera que sí?')],
      pregunta: 'La gran decisión del capítulo:',
      op: [
        { t: '«Quiero escuchar tu versión.»', fx: { nox_escuchado: 1, nox: 1, pistas: 1 }, ir: 'c1m8_escuchar' },
        { t: '«Devuélvelo.»', fx: { acuso: 1, nox: -2 }, ir: 'c1m8_exigir' },
        { t: '«No confío en ti.»', fx: { acuso: 1, nox: -3 }, ir: 'c1m8_noconfio' },
        { t: '«El mapa no me importa.»', fx: { nox_pieza: 1 }, dice: ['Nox se marchó sin que nadie lo detuviera.', 'Parecía el final del problema. No lo era: en la capa llevaba además una pieza del equipo.'], ir: 'c1m9' },
        { t: 'Quedarte callado y esperar.', oculta: true, si: (s) => s.peach >= 3, fx: { nox_escuchado: 1, mapa_vuelve: 1, nox: 2, pistas: 1 }, dice: ['No dijiste nada. Peach tampoco: había aprendido de ti a esperar.', 'Nox los miró, primero a uno y luego al otro.', x('Ustedes son raros. Otros ya estarían gritando.'), 'Y habló solo. Del mapa, de una expedición antigua, de alguien de su familia que nunca volvió.', 'Al final sacó el mapa de la capa y se lo dio a Peach.'], ir: 'c1m9' },
        { t: 'Contarle tu miedo a cambio del suyo.', oculta: true, si: (s) => s.f.conto_miedo, fx: { nox_escuchado: 1, mapa_vuelve: 1, nox: 2, nox_miedo: 1, pistas: 1 }, dice: [y('A mí me da miedo {miedo}. ¿Y a ti?'), 'Nox se quedó muy quieto.', x('Que nunca sepa qué les pasó.'), x('A los míos. Se fueron en una expedición y nadie me quiere contar nada.'), 'Te dio el mapa como quien devuelve un secreto.'], ir: 'c1m9' },
        { t: 'Mostrarle la brújula.', oculta: true, si: (s) => s.f.brujula && !s.f.brujula_nox, fx: { nox_escuchado: 1, mapa_vuelve: 1, nox: 1, pistas: 2 }, dice: ['Sacaste la brújula. La estrella de la espalda brilló con la luz del río.', 'A Nox le tembló la voz.', x('Eso era de alguien que viajó con los míos.', 'sorpresa'), 'Se sentó en una piedra y les contó todo lo que sabía. Después devolvió el mapa.'], ir: 'c1m9' },
        { t: 'Mentirle: «Ya sabemos todo.»', oculta: true, fx: { mintio_nox: 1, nox_escuchado: 1, mapa_vuelve: 1, pistas: 3 }, dice: [y('Ya sabemos todo, Nox.'), 'Nox abrió los ojos.', x('Entonces saben que mi familia no se perdió sola.'), 'Era un secreto enorme. Y lo soltó porque creyó que ya lo sabían.', 'Devolvió el mapa. La mentira se quedó esperando su turno.'], ir: 'c1m9' },
      ],
    },
    c1m8_escuchar: {
      quien: ['peach', 'finn', 'nox'],
      t: [x('No lo entenderían.'), p('¡Inténtalo!'), 'Entonces el gato suspiró.', x('Ese mapa pertenece a una expedición antigua. Estoy buscando a alguien que participó en ella. A alguien de mi familia.'), x('Desaparecieron hace muchos años. Nunca supe qué pasó.'), p('Podrías habernos pedido ayuda.'), x('No estoy acostumbrado a pedirla.')],
      op: [
        { t: 'Ofrecerle ayuda.', fx: { nox: 2, finn: -1, mapa_vuelve: 1, ofrecio_ayuda: 1 }, dice: [x('No prometas rápido.'), f('¿Ahora robar se premia?', 'enojo'), 'Pero Nox, despacio, sacó el mapa de la capa.'] },
        { t: '«Debiste confiar en nosotros.»', fx: { nox: 1, mapa_vuelve: 1 }, dice: ['Tardó en admitirlo.', x('Sí.'), x('Debí.'), 'Y devolvió el mapa.'] },
        { t: 'Exigir primero el mapa.', fx: { mapa_vuelve: 1, nox: 0 }, dice: ['Lo entregó. Pero se calló la mitad de lo que iba a decir.'] },
      ],
      ir: 'c1m9',
    },
    c1m8_exigir: {
      mus: 'nox',
      t: [p('No tenías derecho.', 'enojo'), x('Lo necesitaba.'), p('¡Eso no significa que puedas tomarlo!', 'enojo'), 'Nox apretó las patas.', x('No sabes nada de mí.', 'enojo'), { quien: ['peach', 'finn'] }, 'Y se fue.'],
      pregunta: 'Todavía queda árbol:',
      op: [
        { t: 'Seguirlo hasta su refugio.', ir: 'c1m8_refugio' },
        { t: 'Dejarlo marchar.', dice: ['Lo dejaron ir. El mapa se fue con él.'] },
        { t: 'Pedirle a Finn una búsqueda.', fx: { finn: 1, nox: -2, mapa_vuelve: 1, cazado: 1 }, dice: ['Finn rastreó a Nox como si fuera una presa. Lo encontraron al amanecer, acorralado contra el río.', 'Nox soltó el mapa sin decir nada. Se sintió cazado. Y no lo olvidará.'] },
        { t: 'Ir con Oldo.', fx: { oldo: 1, pistas: 1 }, dice: [{ lugar: 'albergue_noche' }, Q('peach', 'oldo'), 'Oldo estaba despierto, como si los esperara.', o('Preguntó tres veces por esa expedición. Nadie le contestó.'), o('Yo tampoco.', 'pena')] },
      ],
      ir: 'c1m9',
    },
    c1m8_refugio: {
      lugar: 'refugio_nox', quien: ['peach'],
      t: ['Lo siguieron hasta un refugio escondido entre los juncos. Nox entró. Por la rendija se veía una caja llena de cartas sin enviar.'],
      op: [
        { t: 'Leer las cartas mientras él no ve.', fx: { pistas: 2, leyo_cartas: 1, nox: -1 }, dice: ['Todas empezaban igual: «Querida…». Todas eran para alguien que se fue con una estrella cosida en el abrigo.', 'Nox te descubrió. No gritó. Solo cerró la caja.'] },
        { t: 'Esperar afuera.', fx: { nox: 2, espero_afuera: 1, mapa_vuelve: 1 }, dice: ['Esperaste afuera, sin tocar nada. Pasó una hora.', Q('peach', 'nox'), 'Nox salió, te miró largo rato y dejó el mapa en tus manos.', x('Esperaste. Casi nadie espera.')] },
      ],
      ir: 'c1m9',
    },
    c1m8_noconfio: {
      t: ['Nox te miró directo.', x('Entonces no tenemos nada más que hablar.'), { quien: ['peach'] }, 'Se fue. Peach se quedó quieto mucho rato.', p('¿Crees que hicimos bien?', 'duda')],
      op: [
        { t: '«Sí.»', dice: [p('Bueno…'), 'No sonó convencido.'] },
        { t: '«No lo sé.»', fx: { peach: 1 }, dice: [p('Yo tampoco.', 'pena')] },
      ],
      ir: 'c1m9',
    },

    // ---------------- Misión 9 ----------------
    c1m9: {
      mision: 'Misión 9. Consejo junto al fuego', lugar: 'fogata', mus: 'albergue', amb: 'h_fuego', quien: ['finn', 'mimo', 'peach', 'oldo'],
      t: ['La llovizna terminó justo cuando encendieron la fogata.', (s) => (s.f.sopa_animo ? 'El topo sirvió la sopa con el ingrediente secreto. Todos se sentaron un poco más cerca.' : null),
        f('Si hoy no pasa nada, mañana cualquiera toma lo que quiera.'), m('¿Podemos decidirlo cenando?'), p('Por favor, no se peleen.', 'pena'), o('Yo solo pongo la sopa.'), 'Te tocaba.'],
      op: [
        { t: 'Defender a Nox.', ir: (s) => (s.pistas >= (s.f.oculta_brujula ? 3 : 2) - (s.f.sopa_animo ? 1 : 0) ? 'c1m9_def_si' : 'c1m9_def_no') },
        { t: 'Pedir una disculpa a Nox.', fx: { finn: 1 }, dice: [(s) => (s.f.nox_pieza && !s.f.nox_escuchado ? 'Mandaron a la ardilla del albergue a buscarlo. Volvió con un papel de Nox: «Perdón.» Una sola palabra, seca.' : 'Nox la dio seca, sin mirar a nadie.'), x('Perdón.'), f('Algo es algo.')] },
        { t: 'Proponer un periodo de prueba.', ir: 'c1m9_prueba' },
        { t: 'Callarte.', fx: { crece: 1 }, dice: ['No dijiste nada. Entonces decidió Peach, imitando lo que había aprendido de ti.', (s) => (s.f.nox_escuchado ? p('Yo digo que lo escuchemos. Una vez escuché a alguien y salió bien.', 'orgullo') : p('Yo digo… que primero esperemos. A veces esperar también es decidir.')), f('Hm. El mono tiene razón.')] },
        { t: 'Preguntarle a Oldo.', fx: { oldo: 1, pistas: 1, oldo_plato: 1 }, dice: ['La tortuga removió las brasas un largo rato.', o('Yo expulsé a alguien una vez.'), o('Todavía pongo su plato.', 'pena')] },
      ],
      ir: 'c1m10',
    },
    c1m9_def_si: { t: ['Pusiste las pistas sobre la mesa, una por una. Finn las miró todas.', f('Está bien.'), f('Pero lo vigilo.', 'orgullo')], fx: { nox: 1, defendio: 1 }, ir: 'c1m10' },
    c1m9_def_no: { t: [(s) => (s.f.oculta_brujula ? f('¿Tú? ¿Que escondiste la brújula? No sé si creerte.', 'enojo') : null), f('Eso es un sentimiento, no una razón.')], fx: { finn: -1 }, ir: 'c1m10' },
    c1m9_prueba: {
      t: [f('Un periodo de prueba… ¿y quién carga el mapa mientras tanto?')],
      op: [
        { t: 'Finn.', fx: { finn: 1 }, dice: [f('Bien. Así sí.', 'orgullo')] },
        { t: 'Peach.', fx: { peach: 1, crece: 1 }, dice: [p('¡No lo suelto ni para dormir! Lo juro.', 'orgullo')] },
        { t: 'El propio Nox.', fx: { nox: 3, mapa_nox: 1 }, dice: ['Todos se quedaron con la boca abierta. Sobre todo Nox, que estaba escuchando escondido detrás del roble.', x('¿…Yo?', 'sorpresa')] },
      ],
      ir: 'c1m10',
    },

    // ---------------- Misión 10 ----------------
    c1m10: {
      mision: 'Misión 10. Antes del amanecer', lugar: (s) => (s.f.mapa_vuelve ? 'amanecer' : 'amanecer_gris'), mus: 'albergue', amb: null, quien: ['peach'], multi: 2,
      t: [(s) => (!s.f['_c1m10'] ? V('Los faroles casi se habían consumido. Las mochilas esperaban junto a la puerta.', 'Alcanzaba el tiempo para dos cosas y ni una más. Todo lo que no eligieras se iba a notar después.') : null)],
      pregunta: 'Elige dos cosas:',
      op: [
        { t: 'Revisar el equipo.', fx: { cuerda: 1, equipo: 1 }, dice: ['Revisaste correas, botellas y mochilas. Al fondo encontraste una cuerda fuerte y la guardaste.'] },
        { t: 'Despedirte de Oldo.', fx: { oldo: 2, oldo_despedida: 1 }, dice: [Q('peach', 'oldo'), o('Viajen mejor que yo.'), 'Fue todo lo que dijo. Pero te apretó la mano un rato largo.'] },
        { t: 'Sentarte con Nox.', si: (s) => s.f.mapa_vuelve || s.f.nox_escuchado, fx: { nox: 1, sento_nox: 1 }, dice: [Q('nox'), 'Nox estaba en el techo. Te sentaste a su lado. Ninguno habló.', x('…Gracias por no preguntar.')] },
        { t: 'Ayudar a Mimo a contar sus tuercas.', fx: { mimo: 2, luego: -1 }, dice: [Q('mimo'), m('Ciento doce. Ciento trece. ¿Sabías que nadie me había ayudado a contarlas?', 'llora')] },
        { t: 'Entrenar con Finn.', fx: { finn: 1, entreno: 1 }, dice: [Q('finn'), 'Finn te hizo correr tres vueltas al roble.', f('No estás tan mal. Para ser tú.')] },
        { t: 'Dibujar con Peach.', fx: { peach: 2, dibujo_juntos: 1 }, dice: [Q('peach'), 'Dibujaron el albergue juntos. Tu roble quedó torcido y el de él también, y eso les pareció perfecto.', p('Es nuestro primer dibujo de los dos.', 'amor')] },
      ],
      ir: (s) => (s.pistas <= 1 && s.f.acuso && !s.f.nox_escuchado ? 'c1_finC' : s.f.nox_escuchado && s.f.mapa_vuelve ? 'c1_finA' : 'c1_finB'),
    },
    c1_finA: {
      lugar: 'amanecer', mus: 'aventura', quien: ['finn', 'peach', 'mimo', 'nox'], fx: { nox_grupo: 1, final1: 'A' },
      t: ['Escucharon a Nox y el mapa volvió.', 'Salieron con la primera luz. Finn marchaba al frente; Nox iba atrás, pero iba.', 'Peach corría de uno a otro contando con los dedos.', p('¡Somos cinco! ¡Cinco es un montón para una primera aventura!', 'feliz'), x('Cuatro y medio.'), x('Yo todavía lo estoy pensando.')],
      final: { id: '1A', cap: 1, t: 'Final A: El camino de la confianza', tipo: 'bueno' }, ir: 'c2_cap',
    },
    c1_finB: {
      lugar: 'amanecer_gris', mus: 'triste', quien: ['finn', 'peach', 'mimo'], fx: { nox_grupo: 0, final1: 'B' },
      t: [(s) => (s.f.mapa_vuelve ? 'El mapa volvió a la pared, pero Nox no volvió con él.' : 'El hueco siguió en la pared. Mimo dibujó una copia de memoria, con dos ríos que quizá no existían.'), 'Caminaron un buen tramo sin hablar.', p('¿Crees que Nox esté comiendo algo?', 'pena'), f('Creo que está usando nuestro mapa.')],
      final: { id: '1B', cap: 1, t: 'Final B: El mapa robado', tipo: 'esperanza' }, ir: 'c2_cap',
    },
    c1_finC: {
      lugar: 'amanecer_gris', mus: 'triste', quien: ['oldo'], fx: { nox_grupo: 0, final1: 'C', retrato_cerrado: 1 },
      t: ['Acusaron sin escuchar y pasaron de largo las señales.', 'Al verlos salir, Oldo cerró con llave el cuarto del retrato. Nadie lo notó.', 'Dentro estaba la única lista completa de la ruta.', o('Buen viaje.'), o('De verdad.')],
      final: { id: '1C', cap: 1, t: 'Final C: El error que no se puede deshacer', tipo: 'con consecuencias' }, ir: 'c2_cap',
    },
  });
})();
