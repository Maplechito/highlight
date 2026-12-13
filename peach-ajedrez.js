// ♟️ Ajedrez con Peach: tablero en 3D (perspectiva, piezas torneadas con luz y sombra), Peach sentado del otro lado
// moviendo sus piezas con las manos, motor propio de nivel principiante (~800 de elo) y curiosidades de cada jugada.
(() => {
  'use strict';
  const al = (l) => l[Math.floor(Math.random() * l.length)];
  // ======================= MOTOR =======================
  // tablero de 64: índice = fila*8 + columna, fila 0 = octava (lado de Peach). Mayúsculas = blancas (tú).
  const NOM = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const blanca = (c) => c && c === c.toUpperCase(), lado = (c) => (!c ? null : blanca(c) ? 'w' : 'b');
  const casilla = (i) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  function inicial() {
    const f = 'rnbqkbnr', b = Array(64).fill('');
    for (let i = 0; i < 8; i++) { b[i] = f[i]; b[8 + i] = 'p'; b[48 + i] = 'P'; b[56 + i] = f[i].toUpperCase(); }
    return { b, t: 'w', c: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, n: 0 };
  }
  const DN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], DK = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const DB = [[-1, -1], [-1, 1], [1, -1], [1, 1]], DR = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function atacada(b, sq, por) {
    const r = Math.floor(sq / 8), f = sq % 8, en = (rr, ff) => (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 ? b[rr * 8 + ff] : null), es = (c, t) => c && lado(c) === por && c.toLowerCase() === t;
    const pd = por === 'w' ? 1 : -1; if (es(en(r + pd, f - 1), 'p') || es(en(r + pd, f + 1), 'p')) return true;
    for (const [a, c] of DN) if (es(en(r + a, f + c), 'n')) return true;
    for (const [a, c] of DK) if (es(en(r + a, f + c), 'k')) return true;
    for (const [D, t] of [[DB, 'b'], [DR, 'r']]) for (const [a, c] of D) { let rr = r + a, ff = f + c; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const x = b[rr * 8 + ff]; if (x) { if (lado(x) === por && (x.toLowerCase() === t || x.toLowerCase() === 'q')) return true; break; } rr += a; ff += c; } }
    return false;
  }
  function pseudo(s) {
    const b = s.b, yo = s.t, out = [], add = (fr, to, extra = {}) => out.push({ fr, to, pc: b[fr], cap: b[to], ...extra });
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p || lado(p) !== yo) continue; const t = p.toLowerCase(), r = Math.floor(i / 8), f = i % 8;
      if (t === 'p') {
        const d = yo === 'w' ? -1 : 1, ini = yo === 'w' ? 6 : 1, ult = yo === 'w' ? 0 : 7, uno = i + d * 8;
        const pro = (to, ex = {}) => add(i, to, Math.floor(to / 8) === ult ? { ...ex, pro: yo === 'w' ? 'Q' : 'q' } : ex);
        if (r + d >= 0 && r + d < 8 && !b[uno]) { pro(uno); if (r === ini && !b[uno + d * 8]) add(i, uno + d * 8, { doble: 1 }); }
        for (const c of [-1, 1]) { const ff = f + c; if (ff < 0 || ff > 7 || r + d < 0 || r + d > 7) continue; const to = (r + d) * 8 + ff; if (b[to] && lado(b[to]) !== yo) pro(to); else if (to === s.ep) add(i, to, { ep: 1, cap: yo === 'w' ? 'p' : 'P' }); }
      } else if (t === 'n' || t === 'k') {
        for (const [a, c] of t === 'n' ? DN : DK) { const rr = r + a, ff = f + c; if (rr < 0 || rr > 7 || ff < 0 || ff > 7) continue; const to = rr * 8 + ff; if (!b[to] || lado(b[to]) !== yo) add(i, to); }
        if (t === 'k') {
          const ene = yo === 'w' ? 'b' : 'w', base = yo === 'w' ? 60 : 4, [K, Q] = yo === 'w' ? ['K', 'Q'] : ['k', 'q'];
          if (i === base && !atacada(b, base, ene)) {
            if (s.c[K] && !b[base + 1] && !b[base + 2] && b[base + 3]?.toLowerCase() === 'r' && !atacada(b, base + 1, ene) && !atacada(b, base + 2, ene)) add(i, base + 2, { enroque: 'corto' });
            if (s.c[Q] && !b[base - 1] && !b[base - 2] && !b[base - 3] && b[base - 4]?.toLowerCase() === 'r' && !atacada(b, base - 1, ene) && !atacada(b, base - 2, ene)) add(i, base - 2, { enroque: 'largo' });
          }
        }
      } else {
        const D = t === 'b' ? DB : t === 'r' ? DR : [...DB, ...DR];
        for (const [a, c] of D) { let rr = r + a, ff = f + c; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const to = rr * 8 + ff; if (b[to]) { if (lado(b[to]) !== yo) add(i, to); break; } add(i, to); rr += a; ff += c; } }
      }
    }
    return out;
  }
  function mueve(s, m) {
    const b = s.b.slice(), c = { ...s.c }; b[m.to] = m.pro || b[m.fr]; b[m.fr] = '';
    if (m.ep) b[m.to + (s.t === 'w' ? 8 : -8)] = '';
    if (m.enroque) { const base = s.t === 'w' ? 60 : 4; if (m.enroque === 'corto') { b[base + 1] = b[base + 3]; b[base + 3] = ''; } else { b[base - 1] = b[base - 4]; b[base - 4] = ''; } }
    const quita = (sq) => { if (sq === 60) c.K = c.Q = 0; if (sq === 4) c.k = c.q = 0; if (sq === 63) c.K = 0; if (sq === 56) c.Q = 0; if (sq === 7) c.k = 0; if (sq === 0) c.q = 0; };
    quita(m.fr); quita(m.to);
    return { b, t: s.t === 'w' ? 'b' : 'w', c, ep: m.doble ? (m.fr + m.to) / 2 : -1, n: m.cap || m.pc.toLowerCase() === 'p' ? 0 : s.n + 1 };
  }
  const rey = (b, l) => b.indexOf(l === 'w' ? 'K' : 'k');
  const enJaque = (s) => atacada(s.b, rey(s.b, s.t), s.t === 'w' ? 'b' : 'w');
  const legales = (s) => pseudo(s).filter((m) => { const n = mueve(s, m); return !atacada(n.b, rey(n.b, s.t), n.t); });
  // evaluación sencilla: material + un poco de posición (centro, desarrollo, peones que avanzan)
  const CENTRO = [...Array(64)].map((_, i) => { const r = Math.floor(i / 8), f = i % 8; return 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(f - 3.5)); });
  function eval_(s) {
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const p = s.b[i]; if (!p) continue; const t = p.toLowerCase(), w = blanca(p), r = Math.floor(i / 8); let x = VAL[t];
      if (t === 'n' || t === 'b') x += CENTRO[i] * 8 - ((w ? r === 7 : r === 0) ? 12 : 0);
      if (t === 'p') x += (w ? 6 - r : r - 1) * 6 + CENTRO[i] * 3;
      if (t === 'q') x += CENTRO[i] * 2;
      if (t === 'k') x += (w ? r === 7 : r === 0) && (i % 8 !== 4 && i % 8 !== 3) ? 18 : 0;
      v += w ? x : -x;
    }
    return s.t === 'w' ? v : -v;
  }
  function negamax(s, d, a, be) {
    if (!d) return eval_(s);
    const ms = legales(s); if (!ms.length) return enJaque(s) ? -99999 - d : 0;
    ms.sort((x, y) => (VAL[(y.cap || ' ').toLowerCase()] || 0) - (VAL[(x.cap || ' ').toLowerCase()] || 0));
    let mejor = -1e9; for (const m of ms) { const v = -negamax(mueve(s, m), d - 1, -be, -a); if (v > mejor) mejor = v; if (v > a) a = v; if (a >= be) break; }
    return mejor;
  }
  // nivel 0 (~500 de elo): ve solo su jugada y se distrae seguido · nivel 1 (~800): ve 2 jugadas · nivel 2 (~1200): ve 3 jugadas y casi no se equivoca
  function piensaPeach(s, nivel = 1) {
    const ms = legales(s); if (!ms.length) return null;
    if (nivel === 0) {
      const notas = ms.map((m) => ({ m, v: -eval_(mueve(s, m)) + (Math.random() - 0.5) * 240 })).sort((a, b) => b.v - a.v), r = Math.random();
      if (r < 0.22) return { ...al(ms), distraido: true };
      if (r < 0.55) return al(notas.slice(0, 6)).m;
      return notas[0].m;
    }
    if (nivel === 2) {
      ms.sort((x, y) => (VAL[(y.cap || ' ').toLowerCase()] || 0) - (VAL[(x.cap || ' ').toLowerCase()] || 0));
      let mejor = -1e9; const notas = [];
      for (const m of ms) { const v = -negamax(mueve(s, m), 2, -1e9, -(mejor - 40)); notas.push({ m, v: v + (Math.random() - 0.5) * 24 }); if (v > mejor) mejor = v; }
      notas.sort((a, b) => b.v - a.v);
      if (Math.random() < 0.05) return al(notas.filter((n) => n.v > notas[0].v - 60).slice(0, 3)).m;
      return notas[0].m;
    }
    const notas = ms.map((m) => ({ m, v: -negamax(mueve(s, m), 1, -1e9, 1e9) + (Math.random() - 0.5) * 70 })).sort((a, b) => b.v - a.v);
    const r = Math.random();
    if (r < 0.07) return { ...al(ms), distraido: true };
    if (r < 0.2) { const cerca = notas.filter((n) => n.v > notas[0].v - 160).slice(0, 5); return al(cerca).m; }
    return notas[0].m;
  }

  // ======================= CURIOSIDADES =======================
  const APERTURAS = [
    ['e2e4 e7e5 g1f3 b8c6 f1c4', 'la Apertura Italiana', 'es de las más viejas: se juega desde el siglo XVI.'],
    ['e2e4 e7e5 g1f3 b8c6 f1b5', 'la Apertura Española', 'se llama así por Ruy López, un sacerdote español que la estudió en 1561.'],
    ['e2e4 e7e5 f2f4', 'el Gambito de Rey', 'regalas un peón para atacar. Era la favorita de los románticos del siglo XIX.'],
    ['e2e4 c7c5', 'la Defensa Siciliana', 'es la respuesta más popular contra e4 entre los grandes maestros.'],
    ['e2e4 e7e6', 'la Defensa Francesa', 'se llama así por una partida por correspondencia de París contra Londres en 1834.'],
    ['e2e4 c7c6', 'la Defensa Caro-Kann', 'se llama así por dos jugadores: Horatio Caro y Marcus Kann.'],
    ['e2e4 d7d5', 'la Defensa Escandinava', 'atacas el peón desde la primera jugada. Muy directa.'],
    ['d2d4 d7d5 c2c4', 'el Gambito de Dama', 'no es un regalo de verdad: el peón casi siempre se recupera.'],
    ['d2d4 g8f6', 'una Defensa India', 'el caballo controla el centro desde lejos.'],
    ['c2c4', 'la Apertura Inglesa', 'se llama así por Howard Staunton, un campeón inglés.'],
    ['g1f3', 'la Apertura Réti', 'controla el centro sin poner peones todavía.'],
    ['e2e4 e7e5 g1f3 g8f6', 'la Defensa Petrov', 'las negras copian la jugada del caballo.'],
  ];
  const DATOS = {
    n: ['El caballo es la única pieza que puede saltar por encima de las demás.', 'El caballo siempre cambia de color de casilla cuando salta.', 'Un caballo en la orilla vale menos: desde ahí ataca poquitas casillas.'],
    b: ['El alfil se queda toda la partida en casillas del mismo color.', 'Antes el alfil se llamaba «elefante»: en persa, «al-fil».'],
    r: ['La torre vale más o menos lo mismo que cinco peones.', 'Las torres son más fuertes en columnas abiertas, sin peones.'],
    q: ['La dama antes era la pieza más débil: solo avanzaba una casilla en diagonal. Hace unos 500 años se volvió la más poderosa.', 'La dama junta los movimientos de la torre y del alfil.'],
    k: ['El rey no se puede capturar: por eso existe el jaque mate.', '«Jaque mate» viene del persa «shah mat»: el rey está indefenso.'],
    p: ['Un peón que llega al final se puede convertir en cualquier pieza, casi siempre en dama.', 'Los peones son la única pieza que no puede retroceder.', 'Hay quien dice que los peones son el alma del ajedrez.'],
    gen: ['Hay más partidas de ajedrez posibles que átomos en el universo visible.', 'El tablero siempre va con una casilla blanca en la esquina derecha.', 'En 1997 una computadora le ganó por primera vez un match al campeón del mundo.', 'Los relojes de ajedrez se usan desde hace más de 150 años.', 'El ajedrez nació en la India hace unos 1500 años y se llamaba chaturanga.'],
  };

  // ======================= 💬 PLÁTICA DE AJEDREZ =======================
  // todo son frases fijas para que suenen con la voz grabada de Peach
  const CONSEJOS = [
    'Antes de mover, pregúntate: ¿qué amenaza mi rival con su última jugada?',
    'Revisa siempre jaques, capturas y amenazas. Primero las tuyas y luego las del rival.',
    'Resuelve problemas de táctica todos los días. Con diez minutos ya mejoras muchísimo.',
    'Juega partidas más lentas: con más tiempo aprendes a pensar mejor.',
    'Cuando pierdas, revisa la partida. El error que encuentres ya no lo vuelves a cometer.',
    'No saques la dama muy pronto: el rival la persigue y gana tiempo sacando sus piezas.',
    'Aprende los finales básicos: rey y dama contra rey, y rey y torre contra rey.',
    'Si vas ganando material, cambia piezas. Si vas perdiendo, evita los cambios.',
    'Una pieza que no se mueve no ayuda. Intenta que todas tus piezas trabajen.',
    'Antes de soltar la pieza, revisa que no la dejes sin defensa.',
    'Mira partidas de grandes maestros: se aprende mucho viendo cómo piensan.',
    'Juega contra gente un poquito mejor que tú. Así es como más se aprende.',
  ];
  const APERT_TIPS = [
    'En la apertura sigue tres reglas: controla el centro, saca caballos y alfiles, y enroca pronto.',
    'No muevas la misma pieza dos veces en la apertura si no hace falta.',
    'Para empezar prueba la Italiana: peón a e4, caballo a f3 y alfil a c4. Es sencilla y muy buena.',
    'Con negras contra e4, responder e5 es lo más clásico y fácil de aprender.',
    'Contra d4 prueba d5: así también peleas por el centro.',
    'El sistema Londres es muy popular: d4, alfil a f4 y e3. Se juega casi igual contra todo.',
    'Los caballos van mejor hacia el centro: f3 y c3 con blancas, f6 y c6 con negras.',
    'Al principio no muevas los peones de enfrente de tu rey: lo dejas sin protección.',
    'La Siciliana es la defensa favorita de muchos campeones, pero tiene mucha teoría.',
    'El Gambito de Dama es perfecto para aprender a jugar con el centro.',
  ];
  const APERT_INFO = [
    [/italiana|giuoco/, 'La Italiana busca atacar la casilla f7 con el alfil. Es de las más viejas y sigue siendo buenísima.'],
    [/espanola|ruy/, 'La Española presiona al caballo que defiende el peón de e5. Los campeones la juegan desde hace siglos.'],
    [/siciliana/, 'La Siciliana es muy peleadora: las negras atacan por el lado de la dama. La jugaban Fischer y Kasparov.'],
    [/francesa/, 'La Francesa es sólida: las negras aguantan y luego contraatacan el centro.'],
    [/caro/, 'La Caro-Kann es muy segura. Magnus Carlsen la ha jugado mucho.'],
    [/londres/, 'El Londres es fácil de aprender: casi siempre pones las piezas en las mismas casillas.'],
    [/gambito de dama|gambito dama/, 'En el Gambito de Dama ofreces un peón para ganar el centro. Casi siempre lo recuperas.'],
    [/gambito de rey|gambito rey/, 'El Gambito de Rey es puro ataque. Era la favorita de los jugadores románticos.'],
    [/escandinava/, 'La Escandinava ataca el peón desde la primera jugada. Es directa y fácil de recordar.'],
    [/inglesa/, 'La Inglesa empieza con c4 y controla el centro desde un costado. Es muy elegante.'],
  ];
  const PLAN = [
    'Plan sencillo: primero saca tus piezas, luego enroca, y después busca un plan.',
    'Busca la peor pieza que tengas y piensa cómo mejorarla.',
    'Pon tus torres en columnas abiertas: ahí son más fuertes.',
    'Si tu rival no ha enrocado, abre el centro y ataca a su rey.',
    'Si los reyes enrocan en lados diferentes, avanza tus peones hacia el rey rival.',
    'Busca casillas fuertes para tus caballos, donde ningún peón los pueda correr.',
    'En el final, el rey se vuelve una pieza de ataque. ¡Sácalo al centro!',
    'Un peón pasado, que ningún peón rival puede detener, vale oro en el final.',
    'Si no sabes qué hacer, mejora tu peor pieza o presiona un punto débil.',
    'Ataca por el lado donde tienes más piezas.',
  ];
  const HISTORIA = [
    'El ajedrez nació en la India hace unos mil quinientos años. Se llamaba chaturanga.',
    'De la India pasó a Persia, donde se llamó shatranj, y los árabes lo llevaron a Europa.',
    'Las reglas modernas, con la dama poderosa, aparecieron en España alrededor de 1475.',
    'El primer campeón mundial oficial fue Wilhelm Steinitz, en 1886.',
    'Paul Morphy fue un genio del siglo diecinueve. Ganaba casi siempre con ataques brillantes.',
    'José Raúl Capablanca, de Cuba, fue campeón del mundo en 1921. Jugaba fácil y claro.',
    'En 1972 Bobby Fischer le ganó a Boris Spassky en Islandia. Fue un match famosísimo.',
    'Garry Kasparov fue campeón del mundo desde 1985 y número uno casi veinte años.',
    'En 1997 la computadora Deep Blue le ganó un match a Kasparov.',
    'Judit Polgár es la mejor jugadora de la historia. Le ganó a varios campeones del mundo.',
    'Magnus Carlsen fue campeón del mundo de 2013 a 2023 y tiene el elo más alto de la historia.',
    'En 2024 Gukesh, de la India, fue el campeón del mundo más joven de la historia, con dieciocho años.',
    'Los relojes de ajedrez se empezaron a usar en el siglo diecinueve para que las partidas no duraran horas.',
  ];
  const JUGADORES = [
    [/magnus|carlsen/, '¡Magnus Carlsen! Tiene el elo más alto de la historia. Yo también lo admiro.'],
    [/hikaru|nakamura/, '¡Hikaru! Es rapidísimo en blitz, y sus streams son muy divertidos.'],
    [/kasparov/, '¡Kasparov! Fue número uno casi veinte años. Una leyenda.'],
    [/fischer|bobby/, 'Bobby Fischer era un genio. Ganó el campeonato del mundo en 1972.'],
    [/polgar|judit/, '¡Judit Polgár! La mejor jugadora de la historia. También es mi favorita.'],
    [/capablanca/, '¡Capablanca! El cubano que hacía ver el ajedrez facilísimo.'],
    [/morphy/, '¡Paul Morphy! Sus ataques eran pura magia.'],
    [/gukesh/, '¡Gukesh! Campeón del mundo con solo dieciocho años.'],
    [/ding|liren/, 'Ding Liren fue campeón del mundo en 2023. Muy tranquilo y muy fuerte.'],
    [/anand|vishy/, 'Vishy Anand, el tigre de Madrás. Cinco veces campeón del mundo.'],
    [/levy|gotham/, '¡GothamChess! Sus videos enseñan muchísimo.'],
    [/\btal\b/, 'Mikhail Tal, el mago de Riga. Sacrificaba piezas como si nada.'],
    [/alireza|firouzja/, 'Alireza Firouzja es de los jóvenes más talentosos del mundo.'],
    [/caruana|fabiano/, 'Fabiano Caruana es de los más fuertes del mundo. Siempre llega muy preparado.'],
    [/hou yifan|yifan/, 'Hou Yifan fue campeona del mundo. Es brillante.'],
    [/botez/, 'Las hermanas Botez hacen que el ajedrez sea muy divertido.'],
    [/peach|\btu\b|\bti\b/, '¿Yo? Aaaw, me sonrojé. Pero no te voy a dejar ganar, ¿eh?'],
  ];
  const PIEZAS = [
    [/caballo/, '¡El caballo! Salta sobre las demás piezas. Es la más tramposa.'],
    [/alfil/, 'El alfil corre por las diagonales. Dos alfiles juntos son muy fuertes.'],
    [/torre/, 'La torre es muy fuerte en el final. Me gusta tu elección.'],
    [/dama|reina/, 'La dama es la pieza más poderosa. ¡Cuídala mucho!'],
    [/rey/, 'El rey parece débil, pero en el final es un guerrero.'],
    [/peon/, '¡El peón! Pequeño, pero si llega al final se vuelve dama.'],
  ];
  const PREGUNTAS = [
    ['favorito', '¿Quién es tu jugador de ajedrez favorito?'],
    ['gusta', '¿Qué es lo que más te gusta del ajedrez?'],
    ['pieza', '¿Cuál es tu pieza favorita?'],
    ['aprendiste', '¿Quién te enseñó a jugar ajedrez?'],
    ['apertura', '¿Qué apertura te gusta jugar?'],
    ['online', '¿Juegas ajedrez en línea, o nada más conmigo?'],
    ['tiempo', '¿Te gustan más las partidas rápidas o las lentas?'],
    ['ganar', '¿Qué se siente ganarme? Di la verdad.'],
  ];
  const RESP = {
    gusta: ['¡A mí también! Además me encanta pensar mis jugadas comiendo un plátano.', 'Qué bonito. A mí me gusta que cada partida es diferente.'],
    aprendiste: ['¡Qué bonito! Enseñar ajedrez es un gran regalo.', 'Pues te enseñó muy bien. Se nota.'],
    ganar: ['Jajaja. Pues disfrútalo, porque la próxima te gano yo.', 'Ya veremos quién gana esta…'],
    favoritoNo: ['Te recomiendo ver partidas de Magnus Carlsen. Juega increíble.'],
    favoritoOtro: ['¡Buena elección! Me gusta que tengas un jugador favorito.'],
    aperturaNo: ['Te recomiendo la Italiana: es sencilla y muy buena para aprender.'],
    aperturaOtra: ['¡Buena apertura! Lo importante es que entiendas por qué haces cada jugada.'],
    piezaOtra: ['Todas las piezas son importantes. Hasta el peoncito.'],
    onlineSi: ['Qué bien. Jugar en línea es muy buena práctica. ¡Pero conmigo es más divertido!'],
    onlineNo: ['¡Entonces yo soy tu rival oficial!'],
    rapidas: ['Las rápidas son emocionantes. Pero las lentas enseñan más.'],
    lentas: ['Las lentas son las mejores para aprender a pensar.'],
    otro: ['Mmm, interesante. Me gusta platicar contigo mientras jugamos.', '¡Jaja! Oye, concéntrate, que te estoy ganando… creo.', 'Ajá, ajá. Te escucho mientras pienso mi jugada.'],
    hola: ['¡Hola! Aquí pensando mi jugada. ¿Cómo vas?', '¡Hola! Qué bueno que me platicas.'],
    estas: ['¡Bien! Concentrado en la partida. ¿Y tú cómo vas?'],
    gracias: ['¡De nada! Para eso son los amigos.'],
    quiero: ['Aaaw, yo también te quiero. Pero no te voy a dejar ganar, ¿eh?'],
    rindo: ['No te rindas. Hasta los grandes maestros se recuperan de posiciones malas.'],
    bueno: ['Gracias. Practico mucho… entre plátano y plátano.'],
    risa: ['¡Jajaja! Me haces reír.'],
    aburre: ['Si quieres prueba otro nivel. O te cuento un dato de historia.'],
    vasGanando: ['Creo que vas ganando tú. Me estás apretando.'],
    voyGanando: ['Creo que voy ganando yo. Pero todavía puedes remontar.'],
    parejo: ['Vamos muy parejos. Esto se pone bueno.'],
    miFav: ['Mi favorita es Judit Polgár, la mejor jugadora de la historia. ¿Y el tuyo?'],
    meGusta: ['Me encanta. Es como un rompecabezas que cambia en cada partida. ¿Y a ti qué te gusta?'],
    elo: ['En fácil juego como de quinientos de elo.', 'En medio juego como de ochocientos de elo.', 'En difícil juego como de mil doscientos de elo.'],
    ayuda: ['Si estás atorado, toca el foquito de pista y te digo una jugada.'],
  };
  const LLORA_AJ = ['Snif… eso me dolió. Ya no te voy a hablar un ratito.', '¡Buaaa! ¿Por qué me dices eso? Snif.'];
  const PERDONA_AJ = ['Bueno… te perdono. Pero no me digas así.', 'Snif… está bien. Sigamos jugando.'];
  const SEPASA_AJ = ['Ya… ya se me pasó. Sigamos jugando.'];
  const BIENV_AJ = ['¡Una partida! Juegas con blancas. Toca una pieza y luego a dónde va. Mientras jugamos, platícame.'];
  const FRASES_CHARLA = [...CONSEJOS, ...APERT_TIPS, ...APERT_INFO.map((x) => x[1]), ...PLAN, ...HISTORIA, ...JUGADORES.map((x) => x[1]), ...PIEZAS.map((x) => x[1]), ...PREGUNTAS.map((x) => x[1]), ...Object.values(RESP).flat(), ...LLORA_AJ, ...PERDONA_AJ, ...SEPASA_AJ, ...BIENV_AJ];
  // saca frases sin repetir hasta que se acaben
  const bolsa = (l) => { let q = []; return () => { if (!q.length) q = l.slice().sort(() => Math.random() - 0.5); return q.pop(); }; };
  const llanoAj = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // ======================= DIBUJO 3D =======================
  // perfiles torneados [altura, radio] en unidades de casilla
  const BASE = [[0, 0.36], [0.07, 0.36], [0.1, 0.3], [0.15, 0.26], [0.18, 0.2]];
  const PERFIL = {
    p: [...BASE, [0.42, 0.11], [0.45, 0.17], [0.49, 0.11]],
    r: [...BASE, [0.56, 0.19], [0.6, 0.26], [0.78, 0.26]],
    n: [...BASE, [0.32, 0.2]],
    b: [...BASE, [0.56, 0.12], [0.6, 0.19], [0.64, 0.12]],
    q: [...BASE, [0.66, 0.12], [0.7, 0.2], [0.75, 0.15], [0.9, 0.24]],
    k: [...BASE, [0.7, 0.13], [0.75, 0.22], [0.8, 0.16], [0.95, 0.21]],
  };
  const PAL = { w: ['#9c8b70', '#fff9ea', '#e6d6b8', '#7a6a52'], b: ['#0a0a0e', '#6a6a7a', '#33333d', '#050507'] };

  function abrir(cont, api) {
    cont.innerHTML = `<div style="display:flex;flex-direction:column;height:100%;gap:6px"><div class="ajEsc" style="flex:1;min-height:260px;position:relative"><canvas style="position:absolute;inset:0;width:100%;height:100%;touch-action:none;border-radius:12px"></canvas></div>
<div class="jCtl" style="margin:0"><button data-a="nueva">🔄 Nueva</button><button data-a="deshacer">↩️ Deshacer</button><button data-a="gira">🔁 Girar</button><button data-a="pista">💡 Pista</button><button data-a="menu">📋 Juegos</button></div>
<div class="ajCharla" style="display:flex;gap:5px;overflow-x:auto;padding:0 2px"><button data-c="consejo">🎓 Consejo</button><button data-c="apertura">📖 Aperturas</button><button data-c="plan">🧠 Plan</button><button data-c="historia">🏛️ Historia</button><button data-c="pregunta">💬 Pregúntame</button></div>
<form class="ajHabla" style="display:flex;gap:5px;margin:0"><input placeholder="Platica con Peach…" enterkeyhint="send" style="flex:1;min-width:0;font:600 14px system-ui;padding:8px 10px;border:3px solid #3b2314;border-radius:12px"><button>➤</button><button type="button" class="ajMic">🎤</button></form></div>
<style>.ajCharla button{flex:none;font:800 12px system-ui;padding:6px 9px;border:2px solid #3b2314;border-radius:10px;background:#fff6dc;color:#3b2314}.ajHabla button{font:800 15px system-ui;padding:0 12px;border:3px solid #3b2314;border-radius:12px;background:#ffe9a8}.ajHabla .ajMic.on{background:#ff6b7f;color:#fff}</style>`;
    const cv = cont.querySelector('canvas'), g = cv.getContext('2d');
    let s = inicial(), hist = [], jugadas = [], sel = -1, ops = [], ultima = null, fin = null, ocupado = false, pista = null;
    let ang = 0, angMeta = 0, W = 0, H = 0, dpr = 1, vivo = true, t0 = performance.now(), comidasP = [], comidasYo = [], ap = null;
    let mio = null, emo = 'feliz', hablaHasta = 0, mano = { d: null, i: null }, llevando = null;   // manos de Peach: {x,y,z} en el mundo o null (descansan)
    (async () => { try { mio = await window.peachGif?.(); } catch { /* sin gif */ } })();
    const NIVEL = api.nivel ?? 1; let enfado = 0, tema = null, ultimoHablo = performance.now(), turnoCharla = 0;
    // Peach termina cada frase antes de decir la siguiente (la que llega mientras habla espera su turno)
    let cola = null; const vozHasta = () => window.peachVozHasta?.() || 0;
    const dice = (t, e = 'feliz', voz, fuerte) => { if (!fuerte && enfado > performance.now()) return; ultimoHablo = performance.now(); if (!fuerte && performance.now() < vozHasta()) { cola = [t, e, voz]; return; } cola = null; habla(t, e, voz); };
    const turnoCola = setInterval(() => { if (!vivo) return clearInterval(turnoCola); if (cola && performance.now() >= vozHasta()) { const c = cola; cola = null; habla(...c); } }, 150);
    const habla = (t, e = 'feliz', voz) => { ultimoHablo = performance.now(); api.peach(t, e, true, voz); emo = { bien: 'feliz', mal: 'triste', piensa: 'curioso', gana: 'emocionado', susto: 'asustado' }[e] || e; hablaHasta = performance.now() + Math.min(3500, 300 + t.length * 45); };

    // ---------- cámara ----------
    let C, Fw, Rr, Up, F, cx, cy;
    function camara() {
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
      W = cv.width; H = cv.height; ang += (angMeta - ang) * 0.12;
      const dist = 10.5, alto = 8.2; C = [Math.sin(ang) * dist, alto, Math.cos(ang) * dist]; const T = [0, -0.4, -0.6];
      Fw = norm(sub(T, C)); Rr = norm(cruz(Fw, [0, 1, 0])); Up = cruz(Rr, Fw);
      F = Math.min(W * 1.16, H * 1.12); cx = W / 2; cy = H * 0.6;
    }
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    function pr(x, y, z) { const d = sub([x, y, z], C), zc = dot(d, Fw); return { x: cx + (F * dot(d, Rr)) / zc, y: cy - (F * dot(d, Up)) / zc, k: F / zc, z: zc }; }
    function alPiso(px, py) { const dir = [Fw[0] + (Rr[0] * (px - cx)) / F - (Up[0] * (py - cy)) / F, Fw[1] + (Rr[1] * (px - cx)) / F - (Up[1] * (py - cy)) / F, Fw[2] + (Rr[2] * (px - cx)) / F - (Up[2] * (py - cy)) / F]; const t = -C[1] / dir[1]; return [C[0] + dir[0] * t, C[2] + dir[2] * t]; }
    const xz = (i) => [-3.5 + (i % 8), -3.5 + Math.floor(i / 8)];
    const cuad = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); g.fill(); };

    // ---------- piezas ----------
    function pieza(p, x, z, y0 = 0, alfa = 1) {
      const t = p.toLowerCase(), col = PAL[blanca(p) ? 'w' : 'b'], perf = PERFIL[t], E = 1.25;
      const b0 = pr(x, y0, z), plano = Math.abs(pr(x, y0, z - 0.5).y - pr(x, y0, z + 0.5).y); g.globalAlpha = alfa;
      if (!y0) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(b0.x + b0.k * 0.05, b0.y + 1, b0.k * 0.42, plano * 0.42, 0, 0, 7); g.fill(); }
      const niv = perf.map(([h, r]) => { const q = pr(x, y0 + h * E, z); return { x: q.x, y: q.y, w: r * q.k, e: r * plano }; });
      const wm = Math.max(...niv.map((n) => n.w)), gr = g.createLinearGradient(b0.x - wm, 0, b0.x + wm, 0); gr.addColorStop(0, col[0]); gr.addColorStop(0.35, col[1]); gr.addColorStop(0.7, col[2]); gr.addColorStop(1, col[3]);
      g.fillStyle = gr; g.beginPath(); g.ellipse(niv[0].x, niv[0].y, niv[0].w, niv[0].e, 0, 0, Math.PI); g.fill();
      for (let i = 0; i < niv.length - 1; i++) { const a = niv[i], c = niv[i + 1]; g.beginPath(); g.moveTo(a.x - a.w, a.y); g.lineTo(c.x - c.w, c.y); g.lineTo(c.x + c.w, c.y); g.lineTo(a.x + a.w, a.y); g.ellipse(a.x, a.y, a.w, a.e, 0, 0, Math.PI); g.fill(); }
      const top = niv[niv.length - 1]; g.fillStyle = col[2]; g.beginPath(); g.ellipse(top.x, top.y, top.w, top.e, 0, 0, 7); g.fill();
      const k = top.w / (perf[perf.length - 1][1] || 0.2), bola = (hh, r) => { const q = pr(x, y0 + hh * E, z), rg = g.createRadialGradient(q.x - r * q.k * 0.35, q.y - r * q.k * 0.35, 1, q.x, q.y, r * q.k); rg.addColorStop(0, col[1]); rg.addColorStop(1, col[3]); g.fillStyle = rg; g.beginPath(); g.arc(q.x, q.y, r * q.k, 0, 7); g.fill(); };
      if (t === 'p') bola(0.6, 0.15);
      if (t === 'r') { g.fillStyle = col[3]; g.beginPath(); g.ellipse(top.x, top.y, top.w * 0.7, top.e * 0.7, 0, 0, 7); g.fill(); g.fillStyle = gr; for (const u of [-0.8, -0.27, 0.27, 0.8]) g.fillRect(top.x + u * top.w - top.w * 0.16, top.y - top.w * 0.32 + Math.abs(u) * top.e * 0.5, top.w * 0.32, top.w * 0.34); }
      if (t === 'b') { const q = pr(x, y0 + 0.8 * E, z); g.fillStyle = gr; g.beginPath(); g.ellipse(q.x, q.y, 0.15 * q.k, 0.24 * q.k, 0, 0, 7); g.fill(); g.strokeStyle = col[3]; g.lineWidth = Math.max(1, q.k * 0.03); g.beginPath(); g.moveTo(q.x - 0.06 * q.k, q.y - 0.12 * q.k); g.lineTo(q.x + 0.09 * q.k, q.y + 0.02 * q.k); g.stroke(); bola(1.08, 0.06); }
      if (t === 'q') { for (const u of [-0.85, -0.45, 0, 0.45, 0.85]) { const q = pr(x, y0 + 0.9 * E, z); g.fillStyle = col[1]; g.beginPath(); g.arc(top.x + u * top.w, top.y - 0.06 * q.k + Math.abs(u) * top.e * 0.4, 0.05 * q.k, 0, 7); g.fill(); } bola(1.02, 0.09); }
      if (t === 'k') { const q = pr(x, y0 + 1.12 * E, z); g.fillStyle = gr; g.fillRect(q.x - 0.04 * q.k, q.y - 0.16 * q.k, 0.08 * q.k, 0.3 * q.k); g.fillRect(q.x - 0.12 * q.k, q.y - 0.07 * q.k, 0.24 * q.k, 0.08 * q.k); }
      if (t === 'n') {
        const q = pr(x, y0 + 0.4 * E, z), u = q.k, dir = blanca(p) ? -1 : 1, P = [[0.2, 0], [0.22, 0.3], [0.12, 0.55], [-0.05, 0.72], [-0.12, 0.8], [-0.14, 0.68], [-0.3, 0.55], [-0.36, 0.42], [-0.26, 0.36], [-0.1, 0.4], [-0.18, 0.12], [-0.22, 0]];
        g.fillStyle = gr; g.beginPath(); P.forEach(([a, b], i) => { const X = q.x + a * u * dir, Y = q.y - b * u; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill();
        g.fillStyle = col[3]; g.beginPath(); g.arc(q.x - 0.1 * u * dir, q.y - 0.55 * u, Math.max(1, 0.035 * u), 0, 7); g.fill();
        g.strokeStyle = col[3]; g.lineWidth = Math.max(1, 0.03 * u); g.beginPath(); g.moveTo(q.x + 0.12 * u * dir, q.y - 0.5 * u); g.lineTo(q.x + 0.02 * u * dir, q.y - 0.7 * u); g.stroke();
      }
      g.globalAlpha = 1;
    }

    // ---------- Peach del otro lado de la mesa ----------
    let peachCaja = null; const capaP = document.createElement('canvas');
    function pintaPeach(tt) {
      peachCaja = null; if (!mio?.p) { const q = pr(0, 1.4, -6.2); g.font = `${q.k * 2.6}px serif`; g.textAlign = 'center'; g.fillText('🐵', q.x, q.y + q.k); return; }
      const fr = mio.p.frente, base = mio.p.sin?.id || fr.c; capaP.width = base.width; capaP.height = base.height; const d = capaP.getContext('2d'); d.clearRect(0, 0, capaP.width, capaP.height); d.drawImage(base, 0, 0);
      const abre = performance.now() < Math.max(hablaHasta, vozHasta()) ? (Math.floor(tt * 9) % 3 === 0 ? 0 : 1 + (Math.floor(tt * 9) % 2)) : 0; try { window.peachCara?.(d, fr, emo, 0, 0, abre); } catch { /* sin cara */ }
      const pie = pr(0, -1.7, -5.9), cab = pr(0, 3.3 + Math.sin(tt * 2) * 0.04, -5.9), h = pie.y - cab.y, w = (h * capaP.width) / capaP.height;
      peachCaja = { x: pie.x - w / 2, y: cab.y, w, h }; g.imageSmoothingEnabled = false; g.drawImage(capaP, peachCaja.x, peachCaja.y, w, h); g.imageSmoothingEnabled = true;
    }
    function brazo(ladoB, meta, tt) {
      if (!peachCaja || !mio?.p) return; const hb = mio.p.hombros, c0 = mio.p.frente.c, B = peachCaja;
      const sx = B.x + ((ladoB < 0 ? hb.izq : hb.der) / c0.width) * B.w, sy = B.y + (hb.y / c0.height) * B.h;
      let m = meta ? pr(meta[0], meta[1] + 0.25, meta[2]) : null;
      if (!m) { const pensando = ocupado && ladoB > 0 && !mano.d; m = pensando ? { x: B.x + B.w * 0.62, y: B.y + B.h * 0.52 + Math.sin(tt * 3) * 2 } : pr(ladoB * 1.6, 0.15, -4.35); }
      const ancho = Math.max(4, B.w * 0.11), [bo, pe, pi] = [mio.p.borde, mio.p.pelo, mio.p.piel].map((c) => `rgb(${c})`);
      g.lineCap = 'round'; g.strokeStyle = bo; g.lineWidth = ancho + 4; g.beginPath(); g.moveTo(sx, sy); g.lineTo(m.x, m.y); g.stroke(); g.strokeStyle = pe; g.lineWidth = ancho; g.beginPath(); g.moveTo(sx, sy); g.lineTo(m.x, m.y); g.stroke();
      g.fillStyle = bo; g.beginPath(); g.arc(m.x, m.y, ancho * 0.85, 0, 7); g.fill(); g.fillStyle = pi; g.beginPath(); g.arc(m.x, m.y, ancho * 0.85 - 2, 0, 7); g.fill();
    }

    // ---------- cuadro ----------
    function pinta() {
      if (!vivo) return; requestAnimationFrame(pinta); camara(); const tt = (performance.now() - t0) / 1000;
      const fondo = g.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, '#2a1d50'); fondo.addColorStop(1, '#120c24'); g.fillStyle = fondo; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) { const q = pr(-9 + i * 3.6, 6, -14); g.fillStyle = ['#ff4fd8', '#3ef0ff', '#ffe14d'][i % 3]; g.globalAlpha = 0.18 + 0.1 * Math.sin(tt * 2 + i); g.beginPath(); g.arc(q.x, q.y, q.k * 0.6, 0, 7); g.fill(); } g.globalAlpha = 1;
      pintaPeach(tt);
      // mesa y tablero
      const M2 = 5.2, esq = [[-M2, -M2], [M2, -M2], [M2, M2], [-M2, M2]].map(([x, z]) => pr(x, 0, z)); cuad(esq, '#6b4424');
      cuad([pr(-M2, 0, M2), pr(M2, 0, M2), pr(M2, -0.5, M2), pr(-M2, -0.5, M2)], '#4a2e16');
      cuad([[-4.3, -4.3], [4.3, -4.3], [4.3, 4.3], [-4.3, 4.3]].map(([x, z]) => pr(x, 0, z)), '#3a2412');
      for (let i = 0; i < 64; i++) {
        const [x, z] = xz(i), clara = (Math.floor(i / 8) + (i % 8)) % 2 === 0; let col = clara ? '#f0d9b5' : '#b58863';
        if (ultima && (i === ultima.fr || i === ultima.to)) col = clara ? '#f6eb72' : '#d9c24a'; if (i === sel) col = '#7fd3ff'; if (pista && (i === pista.fr || i === pista.to)) col = '#9be59b';
        cuad([pr(x - 0.5, 0, z - 0.5), pr(x + 0.5, 0, z - 0.5), pr(x + 0.5, 0, z + 0.5), pr(x - 0.5, 0, z + 0.5)], col);
      }
      g.fillStyle = 'rgba(255,240,210,.7)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < 8; i++) { const a = pr(-3.5 + i, 0, 4.0), b2 = pr(-4.0, 0, 3.5 - i); g.font = `bold ${Math.max(9, a.k * 0.26)}px system-ui`; g.fillText('abcdefgh'[i], a.x, a.y); g.font = `bold ${Math.max(9, b2.k * 0.26)}px system-ui`; g.fillText(i + 1, b2.x, b2.y); }
      if (enJaque(s)) { const [x, z] = xz(rey(s.b, s.t)), q = pr(x, 0, z), rg = g.createRadialGradient(q.x, q.y, 1, q.x, q.y, q.k * 0.6); rg.addColorStop(0, 'rgba(255,40,40,.8)'); rg.addColorStop(1, 'rgba(255,40,40,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(q.x, q.y, q.k * 0.6, q.k * 0.35, 0, 0, 7); g.fill(); }
      for (const m of ops) { const [x, z] = xz(m.to), q = pr(x, 0.01, z); g.fillStyle = m.cap ? 'rgba(255,80,80,.55)' : 'rgba(30,30,30,.35)'; g.beginPath(); g.ellipse(q.x, q.y, q.k * (m.cap ? 0.42 : 0.14), Math.abs(pr(x, 0, z - 0.5).y - pr(x, 0, z + 0.5).y) * (m.cap ? 0.42 : 0.14), 0, 0, 7); g.fill(); }
      // piezas comidas a los lados
      comidasYo.forEach((p, i) => pieza(p, 4.75 + (i % 2) * 0.45, 3.6 - Math.floor(i / 2) * 0.55));
      comidasP.forEach((p, i) => pieza(p, -4.75 - (i % 2) * 0.45, -3.6 + Math.floor(i / 2) * 0.55));
      // piezas, de atrás hacia adelante
      const lista = []; for (let i = 0; i < 64; i++) if (s.b[i] && !(llevando && llevando.de === i)) { const [x, z] = xz(i); lista.push([s.b[i], x, z, 0]); }
      if (llevando) lista.push([llevando.p, llevando.x, llevando.z, llevando.y]);
      lista.sort((a, b) => a[2] - b[2]).forEach(([p, x, z, y]) => pieza(p, x, z, y));
      // manos de Peach (encima de todo)
      brazo(-1, mano.i, tt); brazo(1, mano.d, tt);
      if (fin) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, H * 0.04, W, Math.max(40, H * 0.1)); g.fillStyle = '#ffe14d'; g.font = `900 ${Math.max(16, W * 0.045)}px system-ui`; g.fillText(fin, W / 2, H * 0.04 + Math.max(20, H * 0.05)); }
    }

    // ---------- animaciones ----------
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const anima = (dur, fn) => new Promise((ok) => { const a = performance.now(); const paso = () => { const u = Math.min(1, (performance.now() - a) / dur); fn(u * u * (3 - 2 * u)); if (u < 1 && vivo) requestAnimationFrame(paso); else ok(); }; paso(); });
    const lerp = (a, b, u) => a + (b - a) * u;
    async function manoA(ladoM, de, a, dur) { await anima(dur, (u) => { const p = [lerp(de[0], a[0], u), lerp(de[1], a[1], u) + Math.sin(u * Math.PI) * 0.6, lerp(de[2], a[2], u)]; if (ladoM > 0) mano.d = p; else mano.i = p; }); }
    const reposo = (l) => [l * 1.6, 0.15, -4.35];
    async function peachMueve(m) {
      const l = xz(m.fr)[0] + xz(m.to)[0] >= 0 ? 1 : -1, [fx, fz] = xz(m.fr), [tx, tz] = xz(m.to);
      if (m.cap) { // primero quita la pieza que se va a comer y la pone a un lado
        const ci = m.ep ? m.to + 8 : m.to, [kx, kz] = xz(ci), pila = [4.75 + (comidasYo.length % 2) * 0.45, 0, 3.6 - Math.floor(comidasYo.length / 2) * 0.55];
        await manoA(l, reposo(l), [kx, 0.6, kz], 832); const b = s.b.slice(); b[ci] = ''; const capP = s.b[ci]; s = { ...s, b }; llevando = { p: capP, x: kx, z: kz, y: 0, de: -1 };
        await anima(832, (u) => { llevando.x = lerp(kx, pila[0], u); llevando.z = lerp(kz, pila[2], u); llevando.y = Math.sin(u * Math.PI) * 1.1; const p = [llevando.x, llevando.y + 0.6, llevando.z]; if (l > 0) mano.d = p; else mano.i = p; });
        comidasYo.push(capP); llevando = null; api.tono?.('toc'); api.s('golpecito');
        await manoA(l, l > 0 ? mano.d : mano.i, [fx, 0.6, fz], 720);
      } else await manoA(l, reposo(l), [fx, 0.6, fz], 896);
      llevando = { p: s.b[m.fr], x: fx, z: fz, y: 0, de: m.fr }; api.s('whoosh', { vol: 0.4 });
      await anima(1040, (u) => { llevando.x = lerp(fx, tx, u); llevando.z = lerp(fz, tz, u); llevando.y = Math.sin(u * Math.PI) * 0.9; const p = [llevando.x, llevando.y + 0.6, llevando.z]; if (l > 0) mano.d = p; else mano.i = p; });
      if (m.enroque) { const [rf, rt] = m.enroque === 'corto' ? [7, 5] : [0, 3], [rx, rz] = xz(rf), [qx, qz] = xz(rt); llevando = { p: s.b[rf], x: rx, z: rz, y: 0, de: rf }; await anima(720, (u) => { llevando.x = lerp(rx, qx, u); llevando.y = Math.sin(u * Math.PI) * 0.6; const p = [llevando.x, llevando.y + 0.6, rz]; if (l > 0) mano.d = p; else mano.i = p; }); }
      llevando = null; api.tono?.('toc'); api.s('golpecito');
      const desde = l > 0 ? mano.d : mano.i; await manoA(l, desde, reposo(l), 672); if (l > 0) mano.d = null; else mano.i = null;
    }
    async function miAnim(m) {
      const [fx, fz] = xz(m.fr), [tx, tz] = xz(m.to); llevando = { p: s.b[m.fr], x: fx, z: fz, y: 0, de: m.fr };
      await anima(330, (u) => { llevando.x = lerp(fx, tx, u); llevando.z = lerp(fz, tz, u); llevando.y = Math.sin(u * Math.PI) * 0.5; }); llevando = null; api.tono?.('toc'); api.s(m.cap ? 'pop' : 'golpecito');
    }

    // ---------- comentarios ----------
    const uci = (m) => casilla(m.fr) + casilla(m.to);
    function comenta(m, quien, antes) {
      const t = m.pc.toLowerCase(), cap = m.cap ? NOM[m.cap.toLowerCase()] : null, yo = quien !== 'yo'; // yo = lo jugaste tú
      const sec = jugadas.join(' '), a = APERTURAS.filter(([k]) => sec === k).pop();
      if (a && a !== ap) { ap = a; return dice(`¡Esto es ${a[1]}! Dato: ${a[2]}`, 'gana'); }
      if (fin) return;
      if (enJaque(s)) { api.s('campanita'); } if (enJaque(s)) return dice(yo ? al(['¡Uy, jaque! Déjame pensar…', '¡Jaque! Me estás apretando.', 'Mi rey está en peligro…']) : al(['¡Jaque! 😎', '¡Jaque a tu rey!', 'Jaque. Cuidado con tu rey.']), yo ? 'susto' : 'gana');
      if (m.pro) return dice(yo ? '¡Coronaste! Un peón que llega al final se vuelve dama. ' : '¡Mi peón llegó al final y ahora es dama! 👑', yo ? 'susto' : 'gana');
      if (m.ep) return dice('¡Captura al paso! Es la regla más rara del ajedrez: solo se puede justo después de que el peón avanza dos.', 'gana');
      if (m.enroque) return dice(`${yo ? '¡Enrocaste!' : 'Me enroco.'} El enroque es la única jugada donde se mueven dos piezas a la vez.`, 'feliz');
      if (cap && VAL[m.cap.toLowerCase()] >= 300) return dice(yo ? al([`¡Nooo, mi ${cap}!`, `Te comiste mi ${cap}… no lo vi.`, `Adiós, ${cap}. Te voy a extrañar.`]) : al([`¡Me como tu ${cap}! Ñam.`, `Tu ${cap} se ve más rico en mi lado de la mesa.`, `¡Gracias por el ${cap}!`]), yo ? 'mal' : 'gana');
      if (!yo && m.distraido && antes != null && -eval_(s) < antes - 150) return dice(al(['Creo que me equivoqué… shhh.', 'Ups. Me distraje viendo una mosca.']), 'mal');
      if (Math.random() < 0.45) return dice(Math.random() < 0.6 ? al(DATOS[t]) : al(DATOS.gen), 'piensa');
      { const r = Math.random(); dice(!yo ? (r < 0.4 ? `Mi ${NOM[t]} a ${casilla(m.to)}.` : al(['Esta me gusta.', 'Tu turno.'])) : (r < 0.4 ? `Tu ${NOM[t]} a ${casilla(m.to)}… interesante.` : al(['Mmm, ¿qué estás tramando?', 'Buena jugada.'])), 'piensa', r < 0.4 ? (!yo ? `Muevo mi ${NOM[t]}.` : `Tu ${NOM[t]}… interesante.`) : undefined); }
    }
    function revisaFin() {
      const ms = legales(s); if (ms.length && s.n < 100) {
        const piezas = s.b.filter((x) => x && x.toLowerCase() !== 'k'); if (!piezas.length || (piezas.length === 1 && 'nb'.includes(piezas[0].toLowerCase()))) { fin = '🤝 Tablas'; dice('Tablas: ya nadie puede dar mate.', 'piensa'); return true; }
        return false;
      }
      if (!ms.length && enJaque(s)) { if (s.t === 'b') { fin = '🏆 ¡Jaque mate! Ganaste'; api.gane(); api.s('fanfarria'); dice('¡Jaque mate! Me ganaste… ¿la revancha?', 'mal'); } else { fin = '🐵 Jaque mate. Ganó Peach'; api.s('ooh'); api.tono?.('pierde'); dice('¡Jaque mate! Fue una buena partida.', 'gana'); } }
      else { fin = '🤝 Tablas'; dice(s.n >= 100 ? 'Tablas: 50 jugadas sin capturas.' : '¡Ahogado! El rey no se puede mover pero no está en jaque: son tablas.', 'piensa'); }
      return true;
    }
    async function turnoPeach() {
      ocupado = true; emo = 'curioso';
      for (let i = 0; i < 40 && vivo && (cola || performance.now() < vozHasta()); i++) await espera(200);   // deja que termine de hablar
      await espera(1000 + Math.random() * 1200 + NIVEL * 300);   // se queda pensando un ratito
      const antes = eval_(s), m = piensaPeach(s, NIVEL); if (!m || !vivo) { ocupado = false; return; }
      await peachMueve(m); if (!vivo) return;
      s = mueve(s, m); jugadas.push(uci(m)); ultima = m; ocupado = false;
      if (!revisaFin()) comenta(m, 'yo', antes);
    }
    async function juego(m) {
      ocupado = true; hist.push({ s, jugadas: jugadas.slice(), ultima, cp: comidasP.slice(), cy: comidasYo.slice() }); sel = -1; ops = []; pista = null;
      await miAnim(m); if (m.cap) comidasP.push(m.cap); s = mueve(s, m); jugadas.push(uci(m)); ultima = m;
      if (revisaFin()) { ocupado = false; return; } comenta(m, 'tú'); await espera(900); await turnoPeach();
    }

    // ---------- tocar ----------
    let arr = null;
    cv.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY, a: angMeta, mov: false }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!arr) return; const dx = e.clientX - arr.x; if (Math.abs(dx) > 12) arr.mov = true; if (arr.mov) angMeta = Math.max(-1.2, Math.min(1.2, arr.a - dx / 220)); });
    cv.addEventListener('pointerup', (e) => {
      const fue = arr; arr = null; if (!fue || fue.mov || ocupado || fin) return;
      const r = cv.getBoundingClientRect(), [x, z] = alPiso((e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr), f = Math.round(x + 3.5), rr = Math.round(z + 3.5); if (f < 0 || f > 7 || rr < 0 || rr > 7) { sel = -1; ops = []; return; }
      toca(rr * 8 + f);
    });
    function toca(i) {
      if (ocupado || fin) return; const m = ops.find((o) => o.to === i);
      if (m) return juego(m);
      if (s.b[i] && blanca(s.b[i])) { sel = i; ops = legales(s).filter((o) => o.fr === i); api.tono?.('bip'); if (!ops.length) dice(`Ese ${NOM[s.b[i].toLowerCase()]} no se puede mover ahorita.`, 'piensa'); }
      else { sel = -1; ops = []; }
    }
    window.AJEDREZ._prueba = { toca, pantalla: (i) => { const [x, z] = xz(i), q = pr(x, 0, z), r = cv.getBoundingClientRect(); return { x: r.left + q.x / dpr, y: r.top + q.y / dpr }; }, get estado() { return { turno: s.t, fin, ocupado, jugadas: jugadas.slice() }; } };
    cont.querySelectorAll('button[data-a]').forEach((b) => { b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'menu') return api.menu();
      if (a === 'gira') { angMeta = angMeta > 0.5 ? -0.9 : angMeta < -0.5 ? 0 : 0.9; return; }
      if (ocupado) return dice('Espérame, estoy moviendo…', 'piensa');
      if (a === 'nueva') { s = inicial(); hist = []; jugadas = []; sel = -1; ops = []; ultima = null; fin = null; comidasP = []; comidasYo = []; ap = null; pista = null; dice('¡Nueva partida! Tú juegas con blancas y empiezas.', 'feliz'); }
      if (a === 'deshacer') { const h = hist.pop(); if (!h) return dice('No hay nada que deshacer.', 'piensa'); ({ s, jugadas, ultima } = h); comidasP = h.cp; comidasYo = h.cy; fin = null; sel = -1; ops = []; pista = null; dice(al(['Va, te doy otra oportunidad.', 'Ok, como si no hubiera pasado nada.']), 'feliz'); }
      if (a === 'pista') { if (fin || s.t !== 'w') return; const ms = legales(s); pista = ms.map((m) => ({ m, v: -negamax(mueve(s, m), 1, -1e9, 1e9) })).sort((x, y) => y.v - x.v)[0]?.m; if (pista) dice(`Yo movería ${NOM[pista.pc.toLowerCase()]} de ${casilla(pista.fr)} a ${casilla(pista.to)}. Pero no le digas a nadie que te ayudé.`, 'piensa', 'Te doy una pista: mira la pieza que brilla.'); }
    }; });
    api.tecla((k, ab) => { if (ab && k === 'ArrowLeft') angMeta = Math.max(-1.2, angMeta - 0.3); if (ab && k === 'ArrowRight') angMeta = Math.min(1.2, angMeta + 0.3); });
    // ---------- 💬 platicar con Peach mientras juegan ----------
    const B = { consejo: bolsa(CONSEJOS), apertura: bolsa(APERT_TIPS), plan: bolsa(PLAN), historia: bolsa(HISTORIA), pregunta: bolsa(PREGUNTAS), dato: bolsa(DATOS.gen), otro: bolsa(RESP.otro) };
    const pregunta = () => { const [k, t] = B.pregunta(); tema = k; dice(t, 'piensa'); };
    const ANIMO = () => window.PEACH_ANIMO;
    function charla(frase) {
      const t = llanoAj(frase); if (!t || !vivo) return; const ahora = performance.now(), A = ANIMO();
      const preg = /\?/.test(frase) || /^(que|como|cuando|donde|quien|cual|por que|cuanto|sabes|me dices|dime)\b/.test(t);
      if (enfado > ahora) {
        if (A?.esPerdon?.(t) || preg) { enfado = 0; dice(al(PERDONA_AJ), 'bien', null, true); if (!preg) return; }
        else { api.tono?.('bop'); return; }
      }
      if (A?.esInsulto?.(t)) { enfado = ahora + 20000; tema = null; dice(al(LLORA_AJ), 'mal', null, true); api.s?.('ooh'); return; }
      if (/te quiero|te amo|eres (el mejor|lindo|bonito|tierno|mi mejor amigo)/.test(t)) { A?.carino?.(); return dice(RESP.quiero[0], 'bien'); }
      // ¿estaba contestando una pregunta de Peach?
      if (tema) {
        const k = tema; tema = null; const no = /\b(no se|ninguno|ninguna|nadie|no tengo|no juego|nada)\b/.test(t);
        if (k === 'favorito') { const j = JUGADORES.find(([re]) => re.test(t)); return dice(j ? j[1] : no ? RESP.favoritoNo[0] : RESP.favoritoOtro[0], 'gana'); }
        if (k === 'pieza') { const j = PIEZAS.find(([re]) => re.test(t)); return dice(j ? j[1] : RESP.piezaOtra[0], 'bien'); }
        if (k === 'apertura') { const j = APERT_INFO.find(([re]) => re.test(t)); return dice(j ? j[1] : no ? RESP.aperturaNo[0] : RESP.aperturaOtra[0], 'bien'); }
        if (k === 'online') return dice(/\b(no|nunca|nada mas contigo|solo contigo)\b/.test(t) ? RESP.onlineNo[0] : RESP.onlineSi[0], 'bien');
        if (k === 'tiempo') return dice(/lent|clasic/.test(t) ? RESP.lentas[0] : /rapid|blitz|bala|bullet/.test(t) ? RESP.rapidas[0] : al(RESP.otro), 'bien');
        if (RESP[k]) return dice(al(RESP[k]), 'bien');
      }
      if (/(tu|cual es tu) (jugador|jugadora)?\s?favorit|a quien admiras/.test(t)) { tema = 'favorito'; return dice(RESP.miFav[0], 'bien'); }
      if (/(te gusta|que te gusta)( el)? ajedrez/.test(t)) { tema = 'gusta'; return dice(RESP.meGusta[0], 'bien'); }
      if (/(que|cual) (muevo|hago|juego)|ayuda|no se que hacer|atorad/.test(t)) return dice(RESP.ayuda[0], 'piensa');
      const ap = APERT_INFO.find(([re]) => re.test(t)); if (ap) return dice(ap[1], 'piensa');
      if (/apertura|como (empiezo|abro|inicio)|empezar la partida/.test(t)) return dice(B.apertura(), 'piensa');
      if (/consejo|mejorar|tip|ensena|aprend|practic|como (gano|juego mejor|le gano)|ser mejor/.test(t)) return dice(B.consejo(), 'piensa');
      if (/plan|estrategia|medio juego|final/.test(t)) return dice(B.plan(), 'piensa');
      if (/histori|invento|origen|antigu|campeon|quien (creo|invento)|cuando (nacio|se invento)/.test(t)) return dice(B.historia(), 'piensa');
      if (/dato|curiosidad|sabias/.test(t)) return dice(B.dato(), 'piensa');
      if (/\belo\b|nivel|que tan (bueno|fuerte)/.test(t)) return dice(RESP.elo[NIVEL], 'piensa');
      if (/(quien|como) va(s|mos)? ganando|(estas|voy|vas) (perdiendo|ganando)/.test(t)) { const e = s.t === 'w' ? eval_(s) : -eval_(s); return dice(e > 150 ? RESP.vasGanando[0] : e < -150 ? RESP.voyGanando[0] : RESP.parejo[0], 'piensa'); }
      if (/\b(hola|que onda|buenas|hey|quiubo)\b/.test(t)) return dice(al(RESP.hola), 'bien');
      if (/como estas|que tal/.test(t)) { tema = 'estado'; return dice(RESP.estas[0], 'bien'); }
      if (/gracias/.test(t)) return dice(RESP.gracias[0], 'bien');
      if (/me rindo|ya perdi|no puedo/.test(t)) return dice(RESP.rindo[0], 'bien');
      if (/(eres|juegas) (muy )?(bueno|fuerte|bien)|que bien juegas/.test(t)) return dice(RESP.bueno[0], 'gana');
      if (/jaja|jeje|lol|xd/.test(t)) return dice(RESP.risa[0], 'gana');
      if (/aburr/.test(t)) return dice(RESP.aburre[0], 'piensa');
      if (Math.random() < 0.5) return pregunta();
      dice(B.otro(), 'bien');
    }
    cont.querySelectorAll('button[data-c]').forEach((b) => { b.onclick = () => { if (enfado > performance.now()) { api.tono?.('bop'); return; } const c = b.dataset.c; if (c === 'pregunta') return pregunta(); dice(B[c](), 'piensa'); }; });
    const forma = cont.querySelector('.ajHabla'), caja = forma.querySelector('input'), mic = forma.querySelector('.ajMic');
    forma.onsubmit = (e) => { e.preventDefault(); const v = caja.value.trim(); caja.value = ''; if (v) charla(v); };
    // 🎤 micrófono propio del ajedrez: tocas, hablas, y lo que dijiste se ve en la cajita y se le manda a Peach
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, habiaOido = window.pausaOido?.();
    let rec = null, oyendo = false;
    const aviso = (t) => { caja.placeholder = t; };
    mic.onclick = () => {
      if (oyendo) { try { rec?.stop(); } catch { /* nada */ } return; }
      if (!Rec) return aviso('Este navegador no puede oír. Abre Peach en Chrome.');
      try { window.callarPeach?.(); } catch { /* nada */ } cola = null;
      let final = ''; rec = new Rec(); rec.lang = 'es-MX'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
      rec.onresult = (e) => { let t = ''; final = ''; for (const r of e.results) { t += r[0].transcript; if (r.isFinal) final += r[0].transcript; } caja.value = t; };
      rec.onerror = (e) => { aviso(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? '🎤 Permite el micrófono en el candado de la barra' : e.error === 'no-speech' ? 'No te oí… toca 🎤 y habla' : e.error === 'network' ? 'Para oírte necesito internet' : e.error === 'audio-capture' ? 'No encuentro el micrófono' : 'No te pude oír, intenta otra vez'); };
      rec.onend = () => { oyendo = false; mic.classList.remove('on'); if (caja.placeholder.startsWith('🎙')) aviso('Platica con Peach…'); const t = (final || caja.value).trim(); caja.value = ''; if (t && vivo) charla(t); };
      try { rec.start(); oyendo = true; mic.classList.add('on'); caja.value = ''; aviso('🎙️ Te escucho… habla'); ultimoHablo = performance.now(); api.tono?.('bip'); } catch { aviso('No pude prender el micrófono'); }
    };
    const pintaMic = () => {};
    window.AJEDREZ.oir = charla;
    // si no platican, Peach saca tema solo (una pregunta, un consejo, un dato de historia…)
    const ciclo = ['pregunta', 'consejo', 'historia', 'plan', 'pregunta', 'apertura'];
    const reloj = setInterval(() => {
      if (!vivo) return clearInterval(reloj); pintaMic(); const ahora = performance.now();
      if (enfado && enfado < ahora) { enfado = 0; dice(al(SEPASA_AJ), 'bien', null, true); return; }
      if (enfado || fin || ocupado || jugadas.length < 2 || ahora - ultimoHablo < 32000) return;
      const c = ciclo[turnoCharla++ % ciclo.length]; if (c === 'pregunta') pregunta(); else dice(B[c](), 'piensa');
    }, 3000);
    dice(BIENV_AJ[0], 'feliz');
    pinta();
    return () => { vivo = false; clearInterval(reloj); clearInterval(turnoCola); try { rec?.abort(); } catch { /* nada */ } if (window.AJEDREZ.oir === charla) window.AJEDREZ.oir = null; if (habiaOido) window.sigueOido?.(); };
  }
  const FRASES = [...APERTURAS.map((a) => `¡Esto es ${a[1]}! Dato: ${a[2]}`), ...Object.values(DATOS).flat(), ...Object.values(NOM).flatMap((n) => [`¡Nooo, mi ${n}!`, `Te comiste mi ${n}… no lo vi.`, `Adiós, ${n}. Te voy a extrañar.`, `¡Me como tu ${n}! Ñam.`, `Tu ${n} se ve más rico en mi lado de la mesa.`, `¡Gracias por el ${n}!`, `Ese ${n} no se puede mover ahorita.`, `Muevo mi ${n}.`, `Tu ${n}… interesante.`]), ...['¡Enrocaste!', 'Me enroco.'].map((x) => `${x} El enroque es la única jugada donde se mueven dos piezas a la vez.`)];
  window.AJEDREZ = { FRASES: [...FRASES, ...FRASES_CHARLA], abrir, _motor: { inicial, legales, mueve, enJaque, piensaPeach, casilla } };
})();
