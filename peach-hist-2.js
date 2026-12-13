// 📖 Capítulo 2: Los caminos que no aparecen en los mapas (10 misiones, escenas entre misiones y 6 finales)
(() => {
  'use strict';
  const E = window.HIST_ESC = window.HIST_ESC || {};
  const H = window.HIST = window.HIST || {};
  const p = (t, e) => ['peach', t, e], f = (t, e) => ['finn', t, e], m = (t, e) => ['mimo', t, e], x = (t, e) => ['nox', t, e], o = (t, e) => ['oldo', t, e], l = (t, e) => ['lumo', t, e], y = (t) => ['yo', t];
  const Q = (...q) => ({ quien: q }), V = (...a) => ({ varias: a });
  const conf = (s, k) => (s[k] >= 3 ? 'alta' : s[k] >= 0 ? 'media' : 'baja');
  // quién va en el grupo ahora mismo
  const grupo = (s, extra = []) => ['peach', ...(!s.f.finn_fuera ? ['finn'] : []), ...(!s.f.mimo_fuera && !s.f.mimo_puente_aun ? ['mimo'] : []), ...(s.f.nox_grupo ? ['nox'] : []), ...(s.f.lumo_grupo ? ['lumo'] : []), ...extra].slice(0, 5);
  const G = (...extra) => ({ quien: (s) => grupo(s, extra) });
  const NOM = { finn: 'Finn', mimo: 'Mimo', nox: 'Nox', lumo: 'Lumo' };
  const T = (s) => s.f.traidor || 'lumo';
  const sacar = (s, k) => { if (k === 'finn') s.f.finn_fuera = 1; else if (k === 'mimo') s.f.mimo_fuera = 1; else if (k === 'nox') s.f.nox_grupo = 0; else if (k === 'lumo') s.f.lumo_grupo = 0; s.separados = (s.separados || 0) + 1; };
  H.sacar = sacar;

  Object.assign(E, {
    c2_cap: { cap: { n: 2, t: 'Los caminos que no aparecen en los mapas' }, lugar: 'albergue', t: ['La historia continúa a la mañana siguiente. Lo que hiciste en el bosque viene contigo: quién camina a tu lado, qué sabes, qué prometiste.'], ir: 'c2m1' },

    // ---------------- Misión 1 ----------------
    c2m1: {
      mision: 'Misión 1. Un nuevo amanecer', lugar: 'albergue', mus: 'sendero', amb: null, quien: (s) => grupo(s),
      t: ['La historia continuó a la mañana siguiente. Lo que hiciste en el bosque venía contigo: quién caminaba a tu lado, qué sabías, qué prometiste.',
        'El sol trepó por el roble y entró por todas las ventanas al mismo tiempo.',
        'Peach llevaba despierto desde antes. Había hecho y deshecho su mochila cuatro veces, y en la última olvidó adentro un cucharón.',
        p('¡Hoy comienza nuestra primera gran aventura! ¿Te imaginas todo lo que vamos a descubrir?', 'feliz'),
        'Finn revisaba la brújula sin contestar. Mimo envolvía herramientas en trapos.',
        m('Espero que esta vez nadie pierda las piezas de mi invento.'), f('Espero que esta vez alguien sepa leer un mapa.'),
        'Peach se rio.', p('¡Vamos! No podemos quedarnos aquí para siempre.', 'risa'),
        (s) => (s.f.nox_grupo ? V('Nox, que había salido contigo del bosque, levantó apenas una oreja.', x('Podemos. Solo que no queremos.')) : V('Peach contó a los presentes, volvió a contar y preguntó en voz baja:', p('Falta uno, ¿verdad?', 'pena')))],
      op: [
        { t: 'Animar a Peach.', fx: { peach: 1 }, dice: [y('¡Vamos, Peach! ¡Tú primero!'), { sfx: 'salto' }, 'Salió corriendo y tropezó con su propia bufanda.', p('¡Estoy bien! ¡Fue a propósito!', 'risa')] },
        { t: 'Revisar el equipo.', fx: { correa: 1 }, dice: ['Revisaste las mochilas una por una. La correa de la de Mimo estaba a punto de romperse. La cambiaste antes de salir.', m('Eso se iba a romper justo en el peor lugar. Siempre pasa en el peor lugar.')] },
        { t: 'Preguntarle a Finn si está seguro de la ruta.', ir: 'c2m1_ruta' },
        { t: 'Dejar que Peach dé la señal de salida.', fx: { crece: 1, peach: 1 }, dice: ['Peach tragó saliva, se paró en una silla y levantó la mano.', p('En marcha…'), p('¿Así suena bien?', 'duda'), 'Sonó perfecto.'] },
      ],
      ir: 'c2m1_oldo',
    },
    c2m1_ruta: {
      t: [f('Seguro, no. Es la mejor que hay.')],
      op: [
        { t: '«¿Me enseñas a leerla?»', fx: { marcas: 1, finn: 1 }, dice: ['Finn sacó una navaja y talló en la cerca.', f('Tres rayas: camino bueno. Dos: cuidado. Apréndetelo.')] },
        { t: '«Confío en ti.»', fx: { finn: 1 }, dice: [f('…Bueno.'), 'Se le pusieron las orejas un poco rojas.'] },
      ],
      ir: 'c2m1_oldo',
    },
    c2m1_oldo: {
      lugar: 'amanecer', quien: (s) => [...grupo(s).slice(0, 3), 'oldo'],
      t: ['Oldo esperaba junto a la puerta.', o('Los viajeros siempre creen que lo importante es llegar a su destino. Con el tiempo descubren que también importa a quiénes conocen durante el camino.'),
        p('¡Volveremos con muchísimas historias!', 'feliz'), 'Entonces la tortuga sacó una insignia pequeña, con una estrella.', o('Quizá algún día comprendan por qué tantos exploradores llevaron esto consigo.')],
      op: [
        { t: 'Aceptarla.', fx: { insignia: 1, oldo: 1 }, dice: [o('Cuídala más que al mapa.')] },
        { t: '«¿Qué significa?»', ir: 'c2m1_signif' },
        { t: 'Rechazarla.', fx: { insignia: 1, insignia_peach: 1 }, dice: ['Oldo no insistió. Pero cuando nadie veía, la metió a escondidas en la mochila de Peach.'] },
        { t: '«¿Por qué no vienes con nosotros?»', fx: { oldo: 1, insignia: 1 }, dice: ['Negó con la cabeza.', o('Ya fui una vez.'), 'Y te puso la insignia en la mano.'] },
        { t: 'Pedir que la lleve Peach.', fx: { insignia: 1, insignia_peach: 1, peach: 1 }, dice: ['Peach se la prendió chueca y no dejó que nadie la enderezara.', p('Así se ve más de explorador.', 'orgullo')] },
      ],
      ir: 'c2_noche1',
    },
    c2m1_signif: {
      fx: { insignia: 1, pistas: 1 },
      t: [o('Era de una organización. Su regla era no abandonar a nadie.'), o('No todos cumplieron.')],
      op: [
        { t: '«¿Y tú cumpliste?»', fx: { oldo: 1, pregunto_oldo: 1 }, dice: ['El silencio duró tanto que un caracol cruzó el umbral.', o('Todavía estoy en eso.')] },
        { t: 'No preguntar más.', dice: ['Guardaste la insignia. Oldo asintió, agradecido.'] },
      ],
      ir: 'c2_noche1',
    },

    // ---------------- Escena: la primera noche fuera ----------------
    c2_noche1: {
      lugar: 'nocturno_camino', mus: 'estrellas', amb: 'noche', quien: (s) => grupo(s),
      t: ['Escena: la primera noche fuera.', 'Nadie podía dormir. Sin el roble arriba, el cielo parecía demasiado grande.', 'Mimo contaba tuercas, Finn fingía dormir y Peach susurraba tu nombre cada dos minutos.', p('¿Estás despierto?'), p('¿Y ahora?')],
      op: [
        { t: 'Seguirle la plática.', fx: { peach: 1 }, dice: [p('Pensaba que afuera todo iba a oler distinto.'), p('Y huele a lo mismo, pero más lejos.', 'feliz')] },
        { t: 'Pedirle que se duerma.', dice: [p('Sí, sí. Ya me duermo.'), 'Al rato se oyó el lápiz.', { sfx: 'escribir' }] },
        { t: 'Proponer una historia entre todos.', fx: { finn: 1, mimo: 1 }, dice: ['Cada uno añadió una frase. Un dragón, un barco, una sopa gigante.', (s) => (s.f.nox_grupo ? V(x('Y se perdieron.'), 'Nadie se rio la primera vez. La segunda tampoco.', 'A la tercera, Nox mismo cambió el final.', x('…Y se perdieron. Pero se encontraron.'), { fx: { nox: 1 } }) : p('¡Y al final todos llegaron a casa y comieron pastel!', 'risa'))] },
      ],
      ir: 'c2m2',
    },

    // ---------------- Misión 2 ----------------
    c2m2: {
      mision: 'Misión 2. Tres caminos', lugar: 'camino_rayo', mus: 'aventura', amb: 'jardin', quien: (s) => grupo(s),
      t: [(s) => (!s.f.finn_fuera ? V('Antes de salir a caminar, Finn se acomodó la mochila.', ({ alta: f('Tú ve adelante. Si te equivocas, te aviso bajito.', 'calma'), media: f('No te quedes atrás.'), baja: f('Yo abro camino. Tú haz lo que quieras.', 'serio') })[conf(s, 'finn')]) : null),
        'Al mediodía llegaron a un árbol partido por un rayo.', 'A la izquierda, un sendero cubierto de flores. Al frente, piedras que subían hacia las montañas. A la derecha, una ruta vieja que la maleza casi se había tragado.', p('¡Tú decides!', 'feliz')],
      op: [
        { t: '🌼 El sendero de las flores.', ir: 'c2m2_flores' },
        { t: '🪨 Las piedras hacia las montañas.', ir: 'c2m2_piedras' },
        { t: '🌿 La ruta antigua.', ir: 'c2m2_ruta' },
        { t: 'Pedir que voten.', ir: 'c2m2_voto' },
      ],
    },
    c2m2_voto: {
      t: [p('¡Flores!', 'feliz'), f('Piedras.'), m('El que tenga menos subidas.'), 'Tu voto desempataba.'],
      op: [
        { t: 'Votar por las flores.', fx: { finn: -1, voto_perdio: 'finn' }, dice: [f('Hm.'), 'Finn lo sacará a relucir dos días después.'], ir: 'c2m2_flores' },
        { t: 'Votar por las piedras.', fx: { peach: -1, voto_perdio: 'peach' }, dice: [p('Bueno…', 'pena'), 'Peach lo sacará a relucir dos días después.'], ir: 'c2m2_piedras' },
        { t: 'Votar por la ruta antigua.', fx: { mimo: -1, voto_perdio: 'mimo' }, dice: [m('Esa tiene más subidas. Lo anoto.'), 'Y lo anotó, de verdad.'], ir: 'c2m2_ruta' },
      ],
    },
    c2m2_flores: {
      lugar: 'puente', mus: 'sendero', amb: 'h_rio', quien: (s) => grupo(s, ['tejona']),
      t: ['Un río ancho y un puente partido.', 'Del otro lado, una tejona con tres crías miraba las canastas vacías.', ['tejona', 'Si cruzan nadando, les deseo suerte. Si ayudan, les deseo sopa.']],
      op: [
        { t: 'Ayudar a reparar el puente.', ir: 'c2m2_troncos' },
        { t: 'Seguir de largo.', ir: 'c2m2_largo' },
      ],
    },
    c2m2_troncos: {
      t: [(s) => (!s.f.troncos_mal ? 'Primero había que elegir troncos.' : p('Probemos con otros.'))],
      pregunta: '¿Qué troncos usan?',
      op: [
        { t: 'Los gruesos y secos de la orilla.', ir: 'c2m2_nudo' },
        { t: 'Los delgaditos, que pesan menos.', fx: { troncos_mal: 1 }, dice: [{ sfx: 'reventar' }, 'Al primer paso, ¡crac!', p('¡Esos son palitos de paleta!', 'risa')], ir: 'c2m2_troncos' },
      ],
    },
    c2m2_nudo: {
      t: ['Ahora había que amarrarlos.'],
      op: [
        { t: 'Nudo doble, bien apretado.', ir: 'c2m2_peso' },
        { t: 'Un moño bonito.', dice: [p('Se ve precioso…', 'feliz'), { sfx: 'chapuzon' }, 'El moño se deshizo y un tronco se fue río abajo.', p('…pero no sirve.', 'pena')], ir: 'c2m2_nudo' },
      ],
    },
    c2m2_peso: {
      t: ['Faltaba probar el peso sin caerse.'],
      op: [
        { t: 'Que pase Peach primero, que pesa poco.', fx: { crece: 1 }, dice: [p('¡Yo! ¡Yo!', 'orgullo'), 'Cruzó de puntitas y brincó del otro lado.'] },
        { t: 'Pasar tú primero.', dice: ['El puente crujió, pero aguantó.'] },
      ],
      ir: 'c2m2_puente_ok',
    },
    c2m2_puente_ok: {
      fx: { tejona: 1, pistas: 1, tejona_amiga: 1, peach: 1 }, quien: (s) => grupo(s, ['tejona', 'crias']),
      t: [{ sfx: 'acierto' }, 'Al terminar, las crías corrieron sobre las tablas.', 'Mientras tanto, la tejona recordó algo.', ['tejona', 'Hace unas semanas pasó por aquí una garza con esa misma estrella. Preguntaba si alguien más la había preguntado.'], p('¿Una garza? ¿Como la del retrato?', 'sorpresa'), ['tejona', 'Les debo una sopa. Y un favor. Las tejonas no olvidamos.']],
      ir: 'c2_marcas',
    },
    c2m2_largo: {
      t: ['Siguieron de largo. Peach caminaba volteando.', p('¿Hicimos bien en ignorarlos?', 'pena')],
      op: [
        { t: '«Había prisa.»', fx: { peach: -1 }, dice: ['Asintió sin ganas.'] },
        { t: '«No lo sé.»', dice: [p('¿Y si volvemos otro día?'), 'Lo anotó en el cuaderno: «puente de la tejona — pendiente».'] },
        { t: 'Regresar ahora mismo.', fx: { peach: 2 }, dice: [p('¡Sí!', 'feliz')], ir: 'c2m2_troncos' },
        { t: 'Dejar a Mimo trabajando en el puente.', fx: { mimo_puente: 1, mimo_puente_aun: 1, tejona: 1, pistas: 1 }, dice: [m('Un puente. Me encantan los puentes. Los alcanzo después de la selva.', 'feliz'), 'Mimo se quedó. Más tarde, la tejona les mandó decir que una garza con estrella había pasado por ahí.'] },
      ],
      ir: 'c2_marcas',
    },
    c2m2_piedras: {
      lugar: 'piedras', mus: 'sendero', amb: null, quien: (s) => grupo(s),
      t: ['Finn se detuvo frente a una roca. Tres rayas paralelas.', 'Puso la pata encima, como para sentir si todavía estaban tibias.', f('Mi papá marcaba así. Tres rayas: pasé por aquí y estoy bien.', 'pena')],
      op: [
        { t: 'Seguir las marcas.', fx: { pistas: 1, finn: 1, marcas_padre: 1 }, dice: ['Encontraron cinco marcas más. La última tenía solo dos.', 'Finn no explicó nada.', (s) => (s.f.marcas ? 'Y no tenías que preguntar: ya te había enseñado. Dos rayas: cuidado.' : 'Y no tenías que preguntar: lo entendiste por su cara.')] },
        { t: 'Ignorarlas y seguir.', fx: { finn: -1 }, dice: ['La marcha siguió. Finn se quedó atrás un buen rato.'] },
        { t: 'Tallar una marca tuya junto a la de su padre.', fx: { finn: 2, marca_tuya: 1 }, dice: [{ sfx: 'golpecito' }, 'Tallaste tres rayas al lado de las otras.', 'Finn las miró mucho tiempo.', f('Ahora son tuyas también.', 'llora')] },
      ],
      ir: 'c2_marcas',
    },
    c2m2_ruta: {
      lugar: 'ruta_vieja', mus: 'rio', amb: null, quien: (s) => grupo(s),
      t: [(s) => (s.f.nox_grupo ? V('Nox saltó de una rama y los llevó hasta un hueco bajo una roca.', { lugar: 'hueco_roca' }, 'En la pared había una raya por cada noche que alguien durmió ahí. Contó veintidós.', x('Alguien de mi casa.', 'pena'), { fx: { pistas: 1, nox: 1, hueco: 1 } }) : V('Encontraron una nota clavada con una espina. Tenía una estrella dibujada.', '«No sigan de noche.»'))],
      op: [
        { t: 'Leerla en voz alta.', si: (s) => !s.f.nox_grupo, fx: { pistas: 1, finn: 1 }, dice: ['Finn se acercó.', f('Esa tinta… yo conozco ese color.', 'sorpresa')] },
        { t: 'Guardarla sin decir nada.', si: (s) => !s.f.nox_grupo, fx: { oculta_nota: 1 }, dice: ['La guardaste en tu bolsillo. Un secreto que pesará después.'] },
        { t: 'Hablarle al bosque: «Nox, si nos escuchas, puedes volver.»', si: (s) => !s.f.nox_grupo, ir: (s) => (!s.f.acuso ? 'c2m2_noxvuelve' : 'c2m2_noxno') },
        { t: 'Seguir adelante.', si: (s) => s.f.nox_grupo },
      ],
      ir: 'c2_marcas',
    },
    c2m2_noxvuelve: { quien: (s) => grupo(s, ['nox']), fx: { nox_grupo: 1, nox: 1 }, t: [{ sfx: 'viento' }, 'Las hojas se movieron.', x('Gritan muy fuerte.'), 'Y ya no se fue.', p('¡NOX!', 'feliz')], ir: 'c2_marcas' },
    c2m2_noxno: { t: ['Solo contestó el viento.', 'Peach esperó un rato más, por si acaso.', p('A lo mejor no nos oyó.', 'pena')], ir: 'c2_marcas' },

    // ---------------- Escena: la lección de las marcas ----------------
    c2_marcas: {
      lugar: 'arroyo2', mus: 'sendero', amb: 'h_rio', quien: (s) => grupo(s), multi: 2,
      t: [(s) => (!s.f['_c2_marcas'] ? V('Escena: la lección de las marcas.', 'A la orilla de un arroyo, Finn tallaba sin darse cuenta.') : null)],
      op: [
        { t: 'Pedirle que te enseñe.', si: (s) => !s.f.finn_fuera, fx: { marcas: 1, finn: 1 }, dice: ['Finn te tapó los ojos, dio vueltas contigo y tuviste que encontrar el camino de regreso.', f('Mal.'), 'Otra vez.', f('Mal.'), 'Una tercera vez. Llegaste.', 'Finn se quedó callado. En él, eso era un elogio.'] },
        { t: 'Pedirle que le enseñe a Peach también.', si: (s) => !s.f.finn_fuera, fx: { marcas_peach: 1, crece: 1, peach: 1 }, dice: ['Finn refunfuñó, pero le enseñó la marca más importante, la de tres rayas, y se aseguró de que le saliera derecha.', p('¡Mira! ¡Tres rayas! Pasé por aquí y estoy bien.', 'orgullo')] },
        { t: 'Seguir caminando.', ir: 'c2m3' },
      ],
      ir: 'c2m3',
    },

    // ---------------- Misión 3 ----------------
    c2m3: {
      mision: 'Misión 3. La selva y las ruinas', lugar: 'selva', mus: 'tension', amb: 'jardin', quien: (s) => grupo(s),
      t: ['La selva cerraba el cielo. Todo goteaba.', 'A media tarde Peach se detuvo junto a una huella en la que cabía sentado.', p('¿Crees que sea de un jaguar?', 'miedo'), f('Probablemente. No deberíamos acercarnos sin pensar.'),
        (s) => (s.f.mimo_puente_aun ? 'Si Mimo estuviera aquí, ya habría señalado algo. Peach lo hizo por él: un sendero que parecía llevar a unas ruinas.' : m('Ese sendero parece llevar a unas ruinas.'))],
      op: [
        { t: 'Ir a las ruinas de inmediato.', fx: { finn_herido: 1, pistas: 1, inscripcion: 1 }, dice: ['Llegaron de noche, con la inscripción completa. Pero Finn se lastimó una pata en una raíz.', f('No es nada.', 'enojo'), 'Sí era algo.'] },
        { t: 'Seguir las huellas desde lejos.', ir: 'c2m3_jaguar' },
        { t: 'Buscar un lugar para descansar.', fx: { peach: 1, finn: 1, mimo: 1, nox: 1 }, dice: [{ lugar: 'cueva', amb: 'h_lluvia' }, 'Se refugiaron bajo una roca. Cada uno contó su peor susto.', 'El de Peach fue el día que creyó que nunca iba a salir del bosque.', p('Me senté en el cruce y no me atreví. Ni un paso.', 'pena'), p('Y mírame ahora.', 'orgullo')] },
        { t: 'Preguntarle a Finn qué hacer.', fx: { finn: 1 }, dice: [f('Rodeamos. Es más lento, pero seguro.'), 'Tardaron el doble. Nadie se lastimó.'] },
        { t: 'Hacer ruido para espantar a la fiera.', fx: { aviso_perseguidor: 1 }, dice: [{ sfx: 'tambor' }, 'Golpearon ollas y gritaron. Algo grande se alejó entre los árboles.', 'Pero el ruido también avisó a quien los venía siguiendo.'] },
      ],
      ir: 'c2m3_ruinas',
    },
    c2m3_jaguar: {
      quien: (s) => grupo(s, ['jaguar']),
      t: ['Siguieron las huellas en silencio. Y vieron lo que nadie esperaba.', 'El jaguar daba vueltas bajo un árbol, desesperado. Arriba, atorada entre dos ramas, estaba su cría.'],
      op: [
        { t: 'Ayudar a bajar a la cría.', ir: 'c2x_cria' },
        { t: 'Alejarse despacio.', dice: ['Se fueron sin hacer ruido. Peach volteó varias veces.', p('Ojalá alguien la ayude.', 'pena')] },
      ],
      ir: 'c2m3_ruinas',
    },
    c2m3_ruinas: {
      lugar: 'ruinas', mus: 'rio', amb: null, quien: (s) => grupo(s), fx: { pistas: 1, apellidos: 1 },
      t: ['Las ruinas eran tres paredes y media. En la mayor, la estrella aparecía rodeada por tres círculos.', 'Peach abrió el cuaderno.', p('Es la misma que vimos en el albergue.', 'sorpresa'),
        (s) => (s.f.mimo_puente_aun ? 'Peach frotó el musgo y leyó tres apellidos.' : 'Mimo frotó el musgo y leyó tres apellidos.'), 'Finn no se movió.', f('Ese era el apellido de mi padre.')],
      op: [
        { t: 'Preguntarle qué sabe.', ir: (s) => (s.finn >= 2 ? 'c2m3_finn_abre' : 'c2m3_finn_cierra') },
        { t: 'Animarlo a investigar.', ir: 'c2m3_animar' },
        { t: 'Sugerir seguir adelante.', fx: { finn_solo_noche: 1 }, dice: ['Finn obedeció sin decir nada.', 'En la noche regresó solo a las ruinas. Lo oíste irse y lo oíste volver.'] },
        { t: 'Sentarte a su lado sin decir nada.', fx: { finn: 2, finn_quedaste: 1 }, dice: ['Pasó mucho rato antes de que hablara.', f('Corría conmigo en la espalda.'), f('Eso es casi todo lo que me acuerdo.', 'pena')] },
      ],
      ir: 'c2m4',
    },
    c2m3_finn_abre: { t: ['Se sentó en un bloque caído.', f('Desapareció en una expedición. Siempre creí que nos dejó por su sueño.'), f('Luego pensé que hasta el sueño dejó.', 'pena')], fx: { finn: 1, finn_conto: 1 }, ir: 'c2m4' },
    c2m3_finn_cierra: { t: [f('No es asunto tuyo.', 'enojo'), 'La puerta se cerró. Por ahora.'], ir: 'c2m4' },
    c2m3_animar: {
      t: [f('¿Y si no me gusta lo que hay?', 'miedo')],
      op: [
        { t: '«Lo vemos juntos.»', fx: { finn: 2, finn_juntos: 1 }, dice: [f('…Juntos.'), 'Lo repitió como si probara la palabra.'] },
        { t: '«La verdad siempre es mejor.»', fx: { finn: -1 }, dice: [f('Eso lo dice alguien que no tiene que oírla.', 'enojo')] },
      ],
      ir: 'c2m4',
    },

    // ---------------- Misión 4 ----------------
    c2m4: {
      mision: 'Misión 4. El invento de Mimo', lugar: 'deposito', mus: 'aventura', amb: null, fx: { mimo_puente_aun: 0 }, quien: (s) => grupo(s),
      t: [(s) => (s.f.mimo_puente ? 'Mimo los alcanzó detrás de las ruinas, con aserrín hasta las orejas. El puente de la tejona había quedado precioso.' : null),
        'Detrás de las ruinas había un depósito de la antigua expedición: cajas oxidadas, lonas, ruedas con plantas creciendo entre los rayos.', 'Mimo se quedó sin aire.',
        (s) => ({ alta: m('¡Justo te estaba esperando! Sostén aquí y no respires fuerte.', 'feliz'), media: m('Va avanzando. Creo.'), baja: m('Nada. Cosas mías.') }[conf(s, 'mimo')]),
        m('¡Esto es perfecto! Con estos materiales podría terminar mi invento. Me faltan tres cosas. Cuatro. No, tres.', 'sorpresa')],
      op: [
        { t: 'Ayudarle a conseguirlas.', ir: 'c2m4_rueda' },
        { t: '«¿Cómo funciona?»', ir: 'c2m4_como' },
        { t: '«No hay tiempo.»', fx: { mimo: -1, luego: 1, mimo_solo: 1 }, ir: 'c2m4_notiempo' },
        { t: 'Mandar a Finn a ayudarlo.', si: (s) => !s.f.finn_fuera, fx: { finn: 1, mimo: 1, vehiculo: 1 }, dice: ['Discutieron una hora entera sobre si la rueda iba adelante o atrás.', 'Al final acabaron chocando las patas.', f('No está tan mal tu caja.'), m('No es una caja. Es un vehículo.', 'orgullo')] },
      ],
      ir: 'c2_mapa_disc',
    },
    c2m4_rueda: { t: ['Lo primero: una rueda atorada en lo alto de una pila de cajas. Trepaste, la jalaste y cayó rebotando.', { sfx: 'rebote' }, m('¡Una! Ahora una correa. Hay un topo aquí que guarda correas.')], ir: 'c2m4_topo' },
    c2m4_topo: {
      quien: (s) => grupo(s, ['topo']),
      t: ['El topo no quería monedas.', ['topo', 'Quiero una historia. O algo que valga lo mismo.']],
      op: [
        { t: 'Que Peach cuente una historia.', fx: { peach: 1 }, dice: ['Peach contó la del día que te encontró, exagerando tus ronquidos.', p('…y roncaba TAN fuerte que se cayeron tres hojas. Cuatro. ¡Cinco!', 'risa'), ['topo', 'Ja. Trato hecho.', 'risa']] },
        { t: 'Darle la cuerda.', si: (s) => s.f.cuerda, fx: { cuerda: 0, sin_cuerda: 1 }, dice: ['Le diste la cuerda. El topo la enrolló feliz. La vas a extrañar más adelante.'] },
        { t: 'Darle la insignia.', si: (s) => s.f.insignia, fx: { insignia: 0, insignia_topo: 1 }, dice: ['El topo tomó la insignia con mucho cuidado.', ['topo', 'Una estrella. Esto vale más que una historia.'], 'Tenía razón. Lo notarás después.'] },
      ],
      ir: 'c2m4_poza',
    },
    c2m4_poza: { lugar: 'poza', t: ['Lo último: un pedernal en el fondo de una poza.', { sfx: 'chapuzon' }, 'Buceaste hasta el fondo y saliste con la piedra en la mano.', { lugar: 'deposito', sfx: 'acierto' }, m('¡Las tres! ¡Las tres cosas! ¡Bueno, cuatro, pero la cuarta era yo!', 'feliz')], fx: { vehiculo: 1, mimo: 2 }, ir: 'c2_mapa_disc' },
    c2m4_como: {
      t: ['Mimo dejó la llave en el suelo.', m('Te voy a confesar algo. Mi primer modelo se quemó delante de todos.'), m('Se rieron un mes.', 'pena')],
      op: [
        { t: '«Este no se va a quemar.»', fx: { mimo: 2, vehiculo: 1 }, dice: [m('Eso es estadísticamente dudoso.'), m('Y gracias.', 'amor'), 'Esa tarde trabajaron juntos y el vehículo quedó listo.'] },
        { t: 'Reírte.', fx: { mimo: -3, mimo_burla: 1 }, dice: [{ sfx: 'risa' }, 'Mimo no dijo nada.', 'No volvió a explicarte nada. Nunca.'] },
      ],
      ir: 'c2_mapa_disc',
    },
    c2m4_notiempo: {
      t: [m('Nunca lo hay.', 'pena'), 'Murmuró eso y se puso a trabajar solo.', (s) => (s.f.motor ? V('Entonces te acordaste del motor que te explicó en el bosque. Le dejaste tus notas junto a la lona.', { fx: { vehiculo: 1 } }, 'A la mañana siguiente, el vehículo estaba terminado.') : 'No lo terminó.')],
      ir: 'c2_mapa_disc',
    },

    // ---------------- Escena: la discusión del mapa ----------------
    c2_mapa_disc: {
      lugar: 'camino_rayo', mus: 'sendero', amb: 'jardin', quien: (s) => grupo(s),
      t: ['Escena: la discusión del mapa.', 'A la mitad del viaje, Finn y Mimo sostenían el mapa de lados opuestos.', f('Es por el río.'), m('Es por el puente.'), f('No hay puente.'), m('Habrá, si lo construyo.', 'orgullo'), 'Peach te miró pidiendo ayuda.'],
      op: [
        { t: 'Darle la razón a Finn.', fx: { finn: 1, mimo: -1 }, dice: ['Mimo caminó callado toda la tarde.'] },
        { t: 'Darle la razón a Mimo.', fx: { mimo: 1, finn: -1 }, dice: ['Finn caminó callado toda la tarde.'] },
        { t: 'Probar los dos caminos un tramo.', fx: { finn: 1, mimo: 1 }, dice: ['Perdieron horas. Ganaron respeto.'] },
        { t: 'Dejar que Peach lo resuelva.', fx: { crece: 1, peach: 1 }, dice: ['Peach puso el mapa en el suelo y lo giró.', p('¿Y si lo tienen al revés?', 'duda'), 'Lo tenían al revés.', f('…'), m('…', 'sorpresa'), p('¡Ja!', 'risa')] },
      ],
      ir: 'c2m5',
    },

    // ---------------- Misión 5 ----------------
    c2m5: {
      mision: 'Misión 5. El pueblo de las montañas', lugar: 'pueblo', mus: 'albergue', amb: 'h_lluvia', quien: (s) => grupo(s, ['tejedor']),
      t: [(s) => (s.voto_perdio || s.f.voto_perdio ? ({ finn: f('Te dije que era por las piedras.'), peach: p('Las flores eran más bonitas, por cierto.'), mimo: m('Llevamos ocho subidas. Las conté.') }[s.f.voto_perdio] || null) : null),
        'El pueblo colgaba entre dos cumbres nevadas, con techos rojos y humo en todas las chimeneas.',
        (s) => (s.f.brujula || s.f.brujula_nox ? 'Un tejedor anciano dejó caer el hilo al ver la brújula.' : s.f.insignia ? 'Un tejedor anciano dejó caer el hilo al ver la insignia.' : 'Un tejedor anciano dejó caer el hilo al ver la cara de Finn.'),
        ['tejedor', 'Hace muchos años conocí a alguien que llevaba una igual.'], f('¿Conoció a mi padre?', 'sorpresa'), 'La voz le salió finita.', ['tejedor', 'Sí. Pero una historia así no se cuenta de pie.']],
      op: [
        { t: 'Pedirle que cuente todo de golpe.', fx: { finn: -1 }, dice: [{ lugar: 'casa_tejedor' }, 'El tejedor empezó. Finn se levantó antes del final y salió a la nieve.'] },
        { t: 'Dejarlos solos.', fx: { finn: 1 }, dice: ['Esperaste afuera con los demás.', (s) => (s.finn >= 2 ? 'Finn regresó con los ojos rojos y te lo contó todo. Todo.' : 'Finn regresó con los ojos rojos. Te contó un poco.')] },
        { t: 'Preguntar por la expedición.', fx: { pistas: 1, sabe_bruna: 1, finn: -1 }, dice: [['tejedor', 'La guiaba una garza. Bruna. La mejor cartógrafa que he conocido.'], 'Aprendiste el nombre. Pero Finn sintió que cambiaste de tema.'] },
        { t: 'Fijarte en la gotera del techo y arreglarla primero.', ir: 'c2x_gotera' },
      ],
      ir: 'c2m5b',
    },
    c2m5b: {
      lugar: 'casa_tejedor', fx: { pistas: 1, finn_sabe_regreso: 1 }, quien: (s) => grupo(s, ['tejedor']),
      t: ['El anciano tomó aire.', ['tejedor', 'Tu padre no siguió hacia la ciudad. Regresó.'], f('¿Regresó a dónde?'), ['tejedor', 'A buscar a los que faltaban.'],
        'En el pueblo también conocieron a Lumo, un conejo de sombrero de paja que ofreció acompañarlos hasta el otro lado de las montañas.', { fx: { lumo_grupo: 1, lumo: 1 } }, l('¡Conozco todos los atajos! Bueno, casi todos.', 'feliz')],
      ir: 'c2m5_ventana',
    },
    c2m5_ventana: {
      lugar: 'ventana', mus: 'estrellas', amb: null, quien: ['peach'],
      t: ['Esa noche Peach abrió una ventana redonda.', p('A veces pienso en todos los lugares que todavía no conocemos.'), p('¿Crees que algún día podremos viajar tan lejos como queramos?', 'duda')],
      op: [
        { t: '«Queda muchísimo por descubrir.»', fx: { ventana: 'descubrir', peach: 1 }, dice: [p('Entonces necesito un cuaderno más gordo.', 'risa')] },
        { t: '«Mientras sigamos juntos, podemos intentarlo.»', fx: { ventana: 'juntos', peach: 2 }, dice: ['Escribió «juntos» en grande, en toda la página.', p('Para que no se me olvide.', 'amor')] },
        { t: '«No sé, pero disfrutemos el camino.»', fx: { ventana: 'camino' }, dice: [p('Sí…'), p('Pero igual quiero llegar.', 'orgullo')] },
        { t: '«Primero hay que terminar la expedición.»', fx: { ventana: 'terminar', peach: -1 }, dice: ['Cerró la ventana despacio.', p('Tienes razón.', 'pena')] },
        { t: '«¿A dónde irías tú primero?»', fx: { ventana: 'luces', peach: 1 }, dice: ['Se quedó pensando.', p('A donde haya luces que no se apagan.', 'amor')] },
      ],
      ir: 'c2_cumple',
    },

    // ---------------- Escena: el cumpleaños que nadie sabía ----------------
    c2_cumple: {
      lugar: 'nieve', mus: 'sendero', amb: null, quien: (s) => grupo(s),
      t: [(s) => (s.f.mimo_fuera ? null : V('Escena: el cumpleaños que nadie sabía.', 'Una mañana, Mimo murmuró algo mientras guardaba sus herramientas.', m('Hoy cumplo años.'), 'Nadie lo había celebrado desde el incendio de su primer invento.'))],
      op: [
        { t: 'Hacer un pastel de frutas con Peach.', si: (s) => !s.f.mimo_fuera, fx: { mimo: 2, fiesta: 1, peach: 1 }, dice: ['Peach y tú juntaron moras, nueces y un poco de miel. El pastel quedó chueco y delicioso.', { sfx: 'fanfarria' }] },
        { t: 'Pedirle a Nox que silbe algo.', si: (s) => !s.f.mimo_fuera && s.f.nox_grupo, fx: { mimo: 2, fiesta: 1, nox: 1 }, dice: ['Nox lo pensó. Y silbó. Una canción lenta y bonita que nadie conocía.', { sfx: 'campanita' }] },
        { t: 'Fabricar con Finn una tuerca de madera.', si: (s) => !s.f.mimo_fuera && !s.f.finn_fuera, fx: { mimo: 2, fiesta: 1, finn: 1, tuerca_madera: 1 }, dice: ['Finn talló y tú lijaste. Quedó una tuerca de madera, redonda y perfecta.'] },
        { t: 'Dejarlo pasar: van retrasados.', si: (s) => !s.f.mimo_fuera, fx: { mimo: -2, sin_cumple: 1 }, dice: ['Siguieron caminando.', 'Mimo no reclamó. Y eso fue peor.'] },
        { t: 'Seguir.', si: (s) => s.f.mimo_fuera },
      ],
      ir: (s) => (s.f.fiesta ? 'c2_cumple_fiesta' : 'c2m6'),
    },
    c2_cumple_fiesta: { t: ['Mimo no dijo gracias.', m('Bueno.'), m('Bueno.'), m('Bueno.', 'llora'), (s) => (s.f.tuerca_madera ? 'Y guardó la tuerca de madera en el bolsillo de la camisa, junto al corazón.' : 'Y se comió tres pedazos.')], ir: 'c2m6' },

    // ---------------- Misión 6 ----------------
    c2m6: {
      mision: 'Misión 6. La fotografía', lugar: (s) => (s.f.nox_grupo ? 'nieve' : 'cabana'), mus: 'nox', amb: null, quien: (s) => (s.f.nox_grupo ? ['peach', 'nox'] : ['peach']),
      t: [(s) => (s.f.nox_grupo ? V('La nieve cayó de madrugada. Nox estaba sentado en una piedra mirando una foto color café: dos exploradores frente a una construcción con la estrella.', p('¿Quiénes son?'), 'La foto desapareció bajo la capa.', x('Personas que ya no están.'), (s2) => (s2.f.mintio_nox ? V('Y entonces Nox te miró a ti.', x('Dijiste que sabían todo. No sabían nada.', 'enojo'), { fx: { nox: -3, mentira_descubierta: 1 } }) : null))
        : V('Nox no viajaba con ustedes. Pero en una cabaña abandonada, bajo una tabla floja, encontraron una foto color café.', 'Dos exploradores frente a una construcción con la estrella. Al reverso, un nombre y tres palabras:', '«Vuelvo en primavera.»', { fx: { pistas: 1, foto_cabana: 1 } }, p('¿Crees que haya vuelto?', 'pena')))],
      op: [
        { t: 'Preguntarle con calma.', si: (s) => s.f.nox_grupo, fx: { nox: 1 }, dice: [x('La de la izquierda me enseñó a silbar.')], ir: 'c2m6_habla' },
        { t: 'Exigirle que la enseñe.', si: (s) => s.f.nox_grupo, fx: { nox: -1 }, dice: [x('Enséñame tus bolsillos primero.', 'enojo')], ir: 'c2m6_habla' },
        { t: 'Esperar a que hable.', si: (s) => s.f.nox_grupo, fx: { nox: 1 }, dice: ['Te sentaste en la nieve. Esperaste. Nox suspiró.'], ir: 'c2m6_habla' },
        { t: 'Ignorarlo.', si: (s) => s.f.nox_grupo, fx: { nox: -1 }, dice: ['Seguiste tu camino. Nox guardó la foto.'], ir: 'c2m6_habla' },
        { t: 'Contarle algo tuyo primero.', si: (s) => s.f.nox_grupo, fx: { nox: 2, pistas: 1 }, dice: [(s) => (s.f.conto_miedo ? y('A mí me da miedo {miedo}. Nunca se lo había dicho a nadie más que a Peach.') : y('Yo no recuerdo cómo llegué al bosque. A veces me da miedo no saberlo nunca.')), 'Nox volteó la foto para que leyeras la fecha.'], ir: 'c2m6_habla' },
        { t: 'Guardar la foto y seguir.', si: (s) => !s.f.nox_grupo, ir: 'c2_dibujo' },
      ],
    },
    c2m6_habla: {
      fx: { pistas: 1, nox_verdad: 1 },
      t: ['Al fin habló.', x('Uno de mis familiares participó en la antigua expedición. Creo que los registros dicen qué le pasó.'), x('No vine aquí por diversión. Llevo años buscando respuestas.')],
      op: [
        { t: 'Ofrecerle ayuda.', fx: { nox: 2 }, dice: [x('¿Aunque no encontremos nada bueno?'), y('Aunque no.'), 'Nox asintió despacio.'] },
        { t: 'Reprocharle que no lo contara antes.', fx: { nox: -1 }, dice: [x('¿A quién? ¿Al que me gritó en el río?', 'enojo')] },
        { t: 'Pedirle que lo diga ante todos.', ir: (s) => (s.finn >= 1 && !s.f.finn_fuera ? 'c2m6_todos_bien' : 'c2m6_todos_mal') },
      ],
      ir: 'c2_dibujo',
    },
    c2m6_todos_bien: { quien: (s) => grupo(s), fx: { nox: 1, finn: 1, finn_nox: 1 }, t: ['Nox lo dijo frente a todos. Hubo un silencio largo.', 'Y entonces Finn respondió algo que nadie esperaba.', f('Yo también busco a alguien.'), 'Se miraron. Algo cambió entre los dos.'], ir: 'c2_dibujo' },
    c2m6_todos_mal: { quien: (s) => grupo(s), fx: { nox: -1 }, t: ['Nox lo dijo frente a todos. Alguien murmuró «ladrón». Nox se cerró como una puerta.'], ir: 'c2_dibujo' },

    // ---------------- Escena: lo que dibuja Peach ----------------
    c2_dibujo: {
      lugar: 'arroyo2', mus: 'sendero', quien: ['peach'],
      fx: (s) => { const c = ['finn', 'mimo', 'nox', 'lumo'].filter((k) => (k === 'finn' ? !s.f.finn_fuera : k === 'mimo' ? !s.f.mimo_fuera : s.f[k + '_grupo'])); c.sort((a, b) => s[a] - s[b]); s.f.falta_dibujo = c[0] && s[c[0]] <= 0 ? c[0] : null; },
      t: ['Escena: lo que dibuja Peach.', 'En un descanso, Peach te enseñó la última página. Había dibujado al grupo caminando en fila.', (s) => (s.f.falta_dibujo ? `Faltaba alguien: ${NOM[s.f.falta_dibujo]}. Esa semana no le caía bien.` : 'Estaban todos.')],
      op: [
        { t: 'Señalárselo.', si: (s) => s.f.falta_dibujo, fx: { peach: 1, crece: 1, falta_dibujo: null }, dice: ['Lo pensó. Y lo añadió chiquito, al final de la fila.', p('Está atrasado, no afuera.')] },
        { t: 'No decir nada.', si: (s) => s.f.falta_dibujo, dice: ['La página se quedó así.'] },
        { t: '«Nos dibujaste a todos.»', si: (s) => !s.f.falta_dibujo, fx: { peach: 1 }, dice: [p('Claro. Si falta uno, el dibujo no sirve.', 'feliz')] },
      ],
      ir: 'c2m7',
    },

    // ---------------- Misión 7 ----------------
    c2m7: {
      mision: 'Misión 7. El campamento', lugar: 'campamento', mus: 'tension', amb: 'h_fuego', quien: (s) => grupo(s),
      t: ['Sin luna. Brasas. Una rama rota.', m('¿Escucharon eso?', 'miedo'), m('Yo escuché eso.', 'miedo'), 'Faltaba una pieza de la expedición.',
        (s) => (s.f.tejona ? V({ quien: grupo(s, ['tejona']) }, 'Llegó un recado de la tejona, a través de sus crías.', ['crias', '¡Dice mamá que alguien pregunta por ustedes!']) : null),
        (s) => (s.f.urraca ? V({ quien: grupo(s, ['urraca']) }, 'En una rama, la urraca del albergue graznaba señalando tu tienda.', ['urraca', '¡ESE! ¡ESE ES EL LADRÓN!', 'enojo']) : null)],
      op: [
        { t: 'Revisar las huellas.', ir: (s) => (s.f.marcas ? 'c2m7_huellas_si' : 'c2m7_huellas_no') },
        { t: 'Preguntar a todos dónde estaban.', fx: { lumo_sospecha: 1 }, dice: ['Todos tenían algo que decir.', l('Yo dormía como piedra.'), 'Lumo lo dijo con lodo fresco en las patas.'] },
        { t: 'Seguir la sombra.', fx: { pistas: 2, vio_espia: 1 }, dice: [{ lugar: 'ruta_vieja', quien: ['bruna'] }, 'Seguiste la sombra entre los árboles. Llegó a un claro y entregó una hoja a una garza de abrigo largo.', ['bruna', 'Gracias. Ya casi terminas tu parte.'], 'No alcanzaste a ver quién era la sombra.'] },
        { t: 'No investigar.', fx: { bruna_pieza: 1 }, dice: ['Se volvieron a dormir. La pieza quedó en manos de alguien más.'] },
        { t: 'Armar una trampa con Mimo.', si: (s) => !s.f.mimo_fuera, fx: { mimo: 1, peach: 1 }, dice: [{ sfx: 'reventar' }, 'La trampa funcionó a la primera noche. Atrapó a Peach, que iba por galletas.', p('¡Eran de emergencia!', 'risa'), m('Funciona. Funciona demasiado bien.')] },
        { t: 'Hacer guardia con Peach.', fx: { peach: 2 }, dice: ['Se sentaron espalda con espalda junto a las brasas.', p('¿Sabes qué me da miedo?'), p('Que el grupo se rompa.', 'pena')] },
      ],
      ir: 'c2m8',
    },
    c2m7_huellas_si: { fx: { pistas: 1, dos_huellas: 1 }, t: ['Gracias a lo que te enseñó Finn, distinguiste dos tamaños de huellas. Uno ligero. Otro con marcas de bastón.', p('Alguien del grupo… y alguien de afuera.', 'miedo')], ir: 'c2m8' },
    c2m7_huellas_no: { t: ['Viste muchas huellas revueltas. No supiste leerlas.'], ir: 'c2m8' },

    // ---------------- Misión 8 ----------------
    c2m8: {
      mision: 'Misión 8. El traidor', lugar: 'cueva', mus: 'nox', amb: 'h_lluvia',
      fx: (s) => { let t; if (s.f.nox_grupo && s.nox <= -1) t = 'nox'; else if (!s.f.mimo_fuera && ((s.mimo <= 0 && !s.f.fiesta) || s.f.sin_cumple || s.f.mimo_solo || s.luego >= 2 || s.f.mimo_burla)) t = 'mimo'; else if (!s.f.finn_fuera && s.finn <= 0) t = 'finn'; else t = 'lumo'; s.f.traidor = t; },
      quien: (s) => grupo(s),
      t: ['Una tormenta los metió en una cueva.', { sfx: 'boom' }, 'Al sacudir una mochila cayó una hoja doblada. Era la ruta del día, copiada con cuidado.',
        (s) => `La mochila era de ${NOM[T(s)]}.`, p('¿Por qué?', 'triste'),
        (s) => ({ nox: x('Ella dijo que sabía dónde está mi familiar. Ustedes solo decían que ayudarían.'), mimo: m('Me dio las piezas. Nadie más me preguntó qué me faltaba.', 'pena'), finn: f('Quería llegar antes. Era mi padre, no la aventura de ustedes.', 'enojo'), lumo: l('Le debo la vida. Le prometí avisarle. No quería que les pasara nada.', 'llora') }[T(s)])],
      op: [
        { t: 'Escuchar antes de juzgar.', fx: (s) => { s[T(s)] = Math.min(5, s[T(s)] + 2); s.f.perdono = 1; s.pistas = Math.min(10, s.pistas + 1); }, dice: [(s) => [T(s), 'Ella no quería lastimarlos. Quería que dieran la vuelta. Dice que la ruta solo trae desgracias.'], 'La garza de abrigo largo. Bruna.'] },
        { t: 'Exigir explicaciones.', dice: [(s) => [T(s), 'Les debía algo. Es todo lo que voy a decir.'], 'Te dijo la mitad.'] },
        { t: 'Expulsarlo del grupo.', fx: (s) => { s[T(s)] = Math.max(-5, s[T(s)] - 3); s.f.expulsado = 1; }, dice: [(s) => `${NOM[T(s)]} salió a la tormenta sin mochila.`, 'Peach agarró la mochila y corrió bajo la lluvia para dejársela.', p('¡Al menos que lleve su mochila!', 'llora')] },
        { t: 'Callarte y guardar el secreto.', fx: { complice: 1 }, dice: ['No dijiste nada. Te daba ventaja… y si se descubría, te convertía en cómplice.'] },
        { t: 'Darle información falsa para Bruna.', fx: (s) => { s.f.bruna_retrasada = 1; s[T(s)] = Math.max(-5, s[T(s)] - 2); }, dice: ['Le diste una ruta falsa para que se la llevara a Bruna. Bruna perdió dos días.', (s) => [T(s), 'Me usaste igual que ella.', 'enojo']] },
        { t: 'Dejar que decida el grupo.', ir: (s) => (s.crece >= 2 || s.peach >= 3 ? 'c2m8_peach' : 'c2m8_grupo_no') },
      ],
      ir: 'c2m9',
    },
    c2m8_peach: { fx: (s) => { s.f.perdono = 1; s[T(s)] = Math.min(5, s[T(s)] + 2); s.crece += 1; }, t: ['Peach se puso de pie. Había aprendido contigo a escuchar.', p('Yo digo que se quede.', 'orgullo'), 'Nadie le llevó la contraria.'], ir: 'c2m9' },
    c2m8_grupo_no: { fx: (s) => { s.f.expulsado = 1; s[T(s)] = Math.max(-5, s[T(s)] - 2); }, t: ['El grupo votó. Ganó la desconfianza.', (s) => `${NOM[T(s)]} se fue bajo la lluvia.`, p('…', 'llora')], ir: 'c2m9' },

    // ---------------- Misión 9 ----------------
    c2m9: {
      mision: 'Misión 9. El acantilado', lugar: 'acantilado', mus: 'tension', amb: 'h_lluvia', quien: (s) => grupo(s, [T(s)]),
      t: ['El paso era angosto y la roca seguía mojada.', (s) => (s.f.expulsado ? `${NOM[T(s)]} los venía siguiendo de lejos. Y entonces…` : null),
        { sfx: 'boom' }, (s) => `El suelo cedió bajo los pies de ${NOM[T(s)]}. Quedó colgado de una raíz.`, 'Peach ya estaba de panza en el borde.', p('¡Aguanta! ¡No te voy a dejar!', 'miedo')],
      pregunta: '¿Cómo lo rescatan?',
      op: [
        { t: 'Organizar el rescate con la cuerda.', si: (s) => s.f.cuerda, ir: 'c2m9_ok', dice: ['Amarraste la cuerda a un tronco y la lanzaste. Funcionó.'] },
        { t: 'Hacer una cadena de brazos.', ir: (s) => (grupo(s).length >= 4 ? 'c2m9_ok' : 'c2m9_mal'), dice: ['Se tomaron de las muñecas, uno detrás de otro.'] },
        { t: 'Buscar otra ruta para bajar.', ir: (s) => (s.f.marcas ? 'c2m9_ok' : 'c2m9_mal'), dice: [(s) => (s.f.marcas ? V('Gracias a las marcas encontraste una repisa escondida para bajar.', y('Tú me enseñaste a mirar las rayas.'), f('…Y aprendiste.', 'orgullo')) : 'Buscaste por dónde bajar, pero no supiste leer la roca.')] },
        { t: 'Pedir ayuda a gritos.', ir: (s) => (s.f.jaguar || (!s.f.complice && s.finn >= 1 && s.mimo >= 1) ? 'c2m9_ok' : 'c2m9_mal'), dice: [(s) => (s.f.jaguar ? V({ quien: grupo(s, ['jaguar']) }, 'Algo enorme salió de la selva. El jaguar. Mordió la cuerda de la mochila y jaló. La deuda estaba pagada.') : s.f.complice ? 'Gritaste. Pero había dudas en el grupo, y las dudas hacen lentos a todos.' : 'Gritaste, y nadie dudó ni un segundo.')] },
        { t: 'Retroceder y acercarte seguro.', ir: 'c2m9_mira' },
        { t: 'Usar el vehículo de Mimo.', si: (s) => s.f.vehiculo && !s.f.mimo_fuera && T(s) !== 'mimo', ir: (s) => (s.f.pieza_falsa ? 'c2m9_mal' : 'c2m9_ok'), dice: [(s) => (s.f.pieza_falsa ? V({ sfx: 'reventar' }, 'Mimo encendió el vehículo para jalar la cuerda. Y entonces la tapa de frasco salió volando.', m('La tapa… sabía que la tapa…', 'llora')) : V({ sfx: 'robot' }, 'El vehículo tosió, arrancó y jaló como un caballo.'))] },
        { t: 'Dejar que Peach tome el mando.', oculta: true, si: (s) => s.crece >= 2, ir: 'c2m9_ok', dice: [p('¡Tú la cuerda! ¡Tú, sostén al de la cuerda! ¡Yo bajo, que peso poco!', 'orgullo'), 'Nadie discutió. Peach bajó.'] },
      ],
    },
    c2m9_mira: {
      t: ['Te acercaste despacio, pegado a la roca, hasta quedar frente a frente.'],
      op: [
        { t: '«Mírame a mí.»', ir: 'c2m9_ok', dice: ['Te miró. No miró nada más. Le diste la mano.'] },
        { t: '«No mires abajo.»', ir: 'c2m9_mal', dice: ['Miró abajo.'] },
      ],
    },
    c2m9_ok: {
      mus: 'albergue', fx: (s) => { s.f.salvado = 1; s[T(s)] = Math.min(5, s[T(s)] + 2); if (s.f.expulsado) { s.f.expulsado = 0; if (T(s) === 'nox') s.f.nox_grupo = 1; if (T(s) === 'lumo') s.f.lumo_grupo = 1; } },
      t: [{ sfx: 'acierto' }, 'Lograron subirlo. Se quedaron todos tirados, respirando.', (s) => [T(s), 'No tenían que hacerlo.'], p('Sí teníamos.', 'llora')],
      ir: 'c2m10',
    },
    c2m9_mal: {
      mus: 'triste', fx: (s) => { s.f.no_salvado = 1; sacar(s, T(s)); },
      t: ['No lo lograron a tiempo. La raíz se rompió.', 'Lo encontraron abajo, vivo, con la pierna rota.', (s) => `${NOM[T(s)]} decidió no seguir.`, p('…', 'llora')],
      ir: 'c2m10',
    },

    // ---------------- Misión 10 ----------------
    c2m10: {
      mision: 'Misión 10. La última página', lugar: 'albergue', mus: 'albergue', amb: null, quien: (s) => [...grupo(s).slice(0, 4), 'oldo'], multi: 2,
      t: [(s) => (!s.f['_c2m10'] ? V('Regresaron al albergue a curarse.', (s2) => ({ alta: o('Te conté poco la otra noche. Pregunta otra vez.'), media: o('Come antes de que se enfríe.'), baja: o('La sopa está en la olla.') }[conf(s2, 'oldo')]), o('Ahora comprenden por qué nunca deben confundir una expedición con un simple paseo.'), 'Peach miraba a sus amigos uno por uno.', p('No quiero que terminemos separados.', 'pena'), 'Antes de dormir alcanzaba para hablar con dos.') : null)],
      pregunta: 'Elige dos:',
      op: [
        { t: 'Reconocer un error ante Finn.', si: (s) => !s.f.finn_fuera, fx: { finn: 2 }, dice: [f('Yo tengo tres.'), f('Empiezo por uno.'), 'Y te lo contó.'] },
        { t: 'Reparar el vehículo con Mimo.', si: (s) => !s.f.mimo_fuera, fx: { mimo: 2, vehiculo: 1, pieza_falsa: 0 }, dice: ['Trabajaron toda la noche. Cambiaron la tapa de frasco por un engrane de verdad.', m('Ahora sí. Ahora sí, sí.', 'feliz')] },
        { t: 'Devolverle a Nox algo que guardaste.', si: (s) => s.f.nox_grupo && (s.f.oculta_nota || s.f.brujula_nox || s.f.leyo_cartas || s.f.brujula), fx: { nox: 2, oculta_nota: 0 }, dice: [(s) => (s.f.oculta_nota ? 'Le diste la nota de la estrella. «No sigan de noche.» Nox reconoció la letra y no pudo hablar.' : 'Le diste la brújula para que la sostuviera un rato. Nox la apretó contra el pecho.'), x('Gracias.')] },
        { t: 'Sentarte con Peach.', fx: { peach: 2 }, dice: [p('Creí que las aventuras eran puro reír.', 'pena'), p('Pero también me gustan las partes difíciles. Un poquito.')] },
        { t: 'Hablar con Oldo.', fx: { oldo: 2, pistas: 1, sabe_bruna: 1, oldo_confeso: 1 }, dice: ['Oldo se quitó los lentes. Por fin soltó el nombre.', o('Yo dejé a alguien en la montaña.'), o('Se llamaba Bruna.', 'pena')] },
      ],
      ir: 'c2m10_ny',
    },
    c2m10_ny: {
      lugar: 'amanecer', mus: 'estrellas', quien: (s) => [...grupo(s).slice(0, 4), 'oldo'],
      t: ['Al amanecer, Mimo terminó de pegar con cera un documento viejo que encontraron en el depósito.', 'Apareció una ciudad enorme y, en letras extrañas: NEW YORK.', p('¿Qué será ese lugar?', 'sorpresa'), o('Una ciudad muy lejana. Algunos viajeros soñaban con llegar hasta allí.'), 'Peach guardó el dibujo.', p('Algún día quiero conocerla.', 'amor')],
      ir: (s) => {
        const g = grupo(s).length - 1 - (s.f.lumo_grupo ? 1 : 0); // amigos del bosque que siguen
        if (s.peach <= -2) return 'c2_finUltima';
        if (s.pistas <= 3) return 'c2_finPerdida';
        if (s.separados >= 2 || g <= 1) return 'c2_finSeparados';
        if (s.f.nox_grupo && s.f.nox_verdad && s.nox < 3) return 'c2_finPrecio';
        if (s.f.salvado && s.f.perdono) return 'c2_finRescate';
        if (g >= 3 && s.pistas >= 6) return 'c2_finFamilia';
        return s.f.salvado ? 'c2_finRescate' : 'c2_finSeparados';
      },
    },
    c2_finFamilia: { lugar: 'albergue', mus: 'albergue', quien: (s) => grupo(s), fx: { final2: 'familia' }, t: ['Con muchas pistas y el grupo entero, desayunaron apretados alrededor de la mesa.', 'Peach escribió en su cuaderno:', p('«Hoy descubrí que una aventura es mucho mejor cuando tienes amigos con quienes compartirla.»', 'amor')], final: { id: '2-familia', cap: 2, t: 'Una familia de exploradores', tipo: 'muy bueno' }, ir: 'c3_cap' },
    c2_finPrecio: { lugar: 'amanecer', mus: 'nox', quien: ['peach', 'nox'], fx: (s) => { s.f.final2 = 'precio'; sacar(s, 'nox'); s.f.nox_se_fue_bien = 1; }, t: ['Nox consiguió lo que buscaba: un nombre, una dirección, un rumbo.', 'Se acomodó la capa en la puerta.', x('Cuida de tus amigos.'), x('No todos los caminos terminan como uno espera.'), 'Y se marchó.'], final: { id: '2-precio', cap: 2, t: 'El precio de la verdad', tipo: 'bueno' }, ir: 'c3_cap' },
    c2_finRescate: { lugar: 'albergue', mus: 'albergue', quien: (s) => grupo(s), fx: { final2: 'rescate' }, t: ['Se quedaron una semana más en el albergue, curándose.', p('Hoy hicimos algo importante.', 'orgullo'), p('No dejamos atrás a nadie.', 'amor')], final: { id: '2-rescate', cap: 2, t: 'El rescate', tipo: 'bueno' }, ir: 'c3_cap' },
    c2_finSeparados: {
      lugar: 'amanecer_gris', mus: 'triste', quien: (s) => grupo(s),
      fx: (s) => { s.f.final2 = 'separados'; for (const k of ['finn', 'mimo', 'nox']) { const dentro = k === 'nox' ? s.f.nox_grupo : !s.f[k + '_fuera']; if (dentro && s[k] <= 0) sacar(s, k); } },
      t: [(s) => { const n = ['finn', 'mimo', 'nox'].filter((k) => (k === 'nox' ? !s.f.nox_grupo : s.f[k + '_fuera'])).length; return n >= 2 ? 'Faltaban dos mochilas junto a la puerta.' : n === 1 ? 'Faltaba una mochila junto a la puerta.' : 'Las mochilas seguían ahí, pero alguien ya no quería cargarlas.'; }, 'El viaje siguió con menos compañeros.', p('¿Volverán?', 'triste')],
      final: { id: '2-separados', cap: 2, t: 'Caminos separados', tipo: 'esperanza' }, ir: 'c3_cap',
    },
    c2_finPerdida: { lugar: 'valle_vacio', mus: 'triste', quien: (s) => grupo(s), fx: { final2: 'perdida', mapa_roto: 1 }, t: ['El mapa los llevó a un valle vacío. No había nada. Ni marcas, ni estrellas, ni nadie.', p('Tal vez todavía no estamos preparados.', 'pena')], final: { id: '2-perdida', cap: 2, t: 'La expedición perdida', tipo: 'esperanza' }, ir: 'c3_cap' },
    c2_finUltima: { lugar: 'albergue_noche', mus: 'triste', quien: ['peach'], fx: { final2: 'ultima' }, t: ['El vehículo quedó bajo una lona, en el patio.', p('Yo quería conocer el mundo. Pensé que podríamos hacerlo juntos.', 'triste'), 'Por primera vez, Peach dudó.', 'Pero no cerró el cuaderno.'], final: { id: '2-ultima', cap: 2, t: 'La última oportunidad', tipo: 'esperanza' }, ir: 'c3_cap' },
  });
})();
