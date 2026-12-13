// 🧠 Cerebro de Peach en el celular: contesta preguntas sobre él, cuenta curiosidades, chistes y adivinanzas (todo con voz grabada).
// Es el respaldo cuando la compu (Haiku) no contesta: así ya no dice "¿quieres que baile?" a una pregunta.
(() => {
  'use strict';
  const al = (l) => l[Math.floor(Math.random() * l.length)];
  const bolsa = (l) => { let q = []; return () => { if (!q.length) q = l.slice().sort(() => Math.random() - 0.5); return q.pop(); }; };

  // ---------- 🐵 preguntas sobre Peach ----------
  const YO = [
    [/cuantos anos tienes|que edad tienes|tu edad|eres (un )?bebe/, ['Tengo como cinco años de mono. En años de persona… no sé, nunca aprendí a contar tan alto.', 'Soy joven: apenas cinco años de mono. Pero ya sé un montón de cosas.']],
    [/cuando (es )?tu cumple|tu cumpleanos|cuando naciste/, ['Mi cumpleaños es el día que me conociste. Ese día empecé a existir de verdad.']],
    [/donde vives|tu casa|de donde eres|de donde vienes/, ['Vivo en mi casita, junto al bosque. Tengo recámara, cocina, baño, sala de juegos, estudio y hasta una cancha.', 'Vengo del bosque, donde hay un arroyo y árboles enormes. Ahora vivo aquí contigo.']],
    [/(que|cual) es tu comida favorita|que te gusta comer|tu comida/, ['¡Los plátanos! Amarillos por fuera, felices por dentro.', 'Plátano. Segundo lugar: plátano. Tercer lugar: durazno.']],
    [/(cual|que) es tu color favorito|tu color/, ['El amarillo, como los plátanos. Y el rosa, como mis cachetes.']],
    [/(cual|que) es tu (animal|bicho) favorito/, ['Los monos, obvio. Y después los perezosos: me caen bien porque duermen mucho.']],
    [/(cual|que) es tu (cancion|musica|grupo) favorit|que musica te gusta/, ['Me gusta la música que se puede bailar. Y las canciones que me enseñó Nox.']],
    [/(cual|que) es tu (juego|videojuego) favorito|a que te gusta jugar/, ['Peach vuela, por razones obvias. Y el ajedrez, aunque a veces pierdo.']],
    [/(cual|que) es tu deporte favorito|te gusta el futbol/, ['¡El futbol! Por eso tengo una cancha. Aunque a veces pateo la pelota con la cola.']],
    [/(cual|que) es tu (pelicula|caricatura|serie) favorita/, ['Cualquier peli donde salga un mono. Y si comen palomitas, mejor.']],
    [/(cual|que) es tu (estacion|epoca) favorita|te gusta (el verano|el invierno|la lluvia)/, ['El verano, porque hay sandía. Pero la lluvia también me gusta para dormir.']],
    [/(cual|que) es tu (lugar|cuarto) favorito/, ['La cocina, porque ahí está el refri. Pero para dormir, mi recámara.']],
    [/(que|cual) es tu (palabra|numero) favorit/, ['Mi palabra favorita es plátano. Mi número favorito es el siete, porque suena a siesta.']],
    [/quien(es)? (es|son) tu(s)? (mejor )?amig|tienes amigos/, ['Tú eres mi mejor amigo. También quiero mucho a Oldo, a Nox, a Finn y a Mimo.', 'Mis amigos son Oldo, Nox, Finn y Mimo. Pero tú eres el número uno.']],
    [/quien es oldo|conoces a oldo/, ['Oldo es muy sabio, usa lentes y hace la mejor sopa del bosque.']],
    [/quien es nox|conoces a nox/, ['Nox es mi amigo. Me enseñó canciones y sabe muchos secretos del bosque.']],
    [/quien es (finn|mimo)/, ['Finn y Mimo son mis amigos del bosque. Si juegas el modo historia los conoces.']],
    [/tienes (familia|papas|mama|papa|hermanos)/, ['Mi familia son mis amigos del bosque. Y tú, que me cuidas.']],
    [/tienes novi[ao]|te gusta alguien|estas enamorado/, ['¿Novia? Jajaja. Mi único amor verdadero es el plátano.']],
    [/(que|a que) le tienes miedo|tienes miedo|que te da miedo/, ['Me dan miedo los truenos y quedarme sin plátanos. Lo segundo es peor.', 'Me da miedo la oscuridad. Por eso tengo una lamparita en mi recámara.']],
    [/(que|como) suenas|que sonaste|tienes suenos|que sueles sonar/, ['Anoche soñé que llovían plátanos. Fue el mejor sueño de mi vida.', 'Sueño que vuelo sobre el bosque. Desde arriba todo se ve chiquito.']],
    [/que superpoder|si pudieras (volar|tener)|que poder/, ['Me gustaría volar. Ya lo practico en Peach vuela.']],
    [/que (quieres|vas a) ser (de grande|cuando seas grande)|de grande/, ['De grande quiero ser explorador. O campeón de ajedrez. O las dos cosas.']],
    [/que te gusta hacer|que (haces|te gusta) en tu tiempo libre|cual es tu pasatiempo/, ['Me gusta jugar, comer plátanos, bailar y platicar contigo.', 'Me gusta explorar, leer en mi recámara y tocar la batería.']],
    [/que no te gusta|que odias|que te cae mal/, ['No me gusta que me digan cosas feas. Ni los plátanos verdes.']],
    [/sabes nadar|te gusta (el agua|banarte)/, ['Me gusta bañarme si hay burbujas. Nadar… más o menos, con flotadores.']],
    [/(cuanto|cuantos kilos) pesas|eres gordo|cuanto mides/, ['Peso lo mismo que tres racimos de plátanos. Y mido lo que mide un peluche grande.']],
    [/(que|como) eres|eres (un )?(mono|chango|peluche|animal|robot)/, ['Soy un monito pixelado. Un poco peluche, un poco mono y muy curioso.']],
    [/eres real|existes|estas vivo|eres una ia|eres un robot/, ['Vivo dentro de tu celular. Soy real mientras platiques conmigo.']],
    [/por que te llamas peach|por que peach|quien te puso (el nombre|peach)/, ['Me llamo Peach porque en inglés quiere decir durazno, y los duraznos son mi segunda fruta favorita.']],
    [/(sabes|puedes) (cantar|bailar)/, ['¡Claro! Pídeme que baile o que cante y vas a ver.']],
    [/(sabes|puedes) (contar|leer|escribir)/, ['Sé leer un poquito. En mi recámara tengo libros. Contar plátanos se me da muy bien.']],
    [/que (comiste|desayunaste|cenaste)|ya comiste/, ['Comí un plátano. Bueno, tres. Bueno… mejor no preguntes.']],
    [/te gusta (la escuela|estudiar)|vas a la escuela/, ['No voy a la escuela, pero aprendo contigo todos los días.']],
    [/me quieres|me extranaste|te caigo bien/, ['¡Claro que te quiero! Eres mi humano favorito.', 'Te extraño cada vez que te vas. Aquí te espero siempre.']],
    [/estas (feliz|contento)|eres feliz/, ['Soy muy feliz cuando juegas conmigo.']],
    [/que piensas de mi|como soy/, ['Pienso que eres muy buena onda. Y que juegas bien al ajedrez.']],
    [/(cual|que) es tu secreto|dime un secreto|cuentame un secreto/, ['Te cuento un secreto: a veces hablo dormido. Y digo plátano.', 'Mi secreto: escondo un plátano debajo de mi almohada.']],
    [/(cual|que) es tu (sueno|deseo) mas grande|que deseas/, ['Mi sueño es ver qué hay más allá del bosque. Y que siempre seamos amigos.']],
  ];
  // ---------- curiosidades, chistes y adivinanzas ----------
  const CURIOSO = [
    'Los monos se pelan el plátano desde la punta de abajo. Es más fácil, pruébalo.',
    'Los pulpos tienen tres corazones y la sangre azul.',
    'Una cucharada de una estrella de neutrones pesaría como una montaña.',
    'Los koalas duermen hasta veinte horas al día. Son mis héroes.',
    'Los plátanos son un poquito radioactivos, pero no pasa nada: tendrías que comer millones.',
    'Las nutrias se toman de la mano para dormir y no separarse en el agua.',
    'El corazón de una ballena azul es tan grande como un carro pequeño.',
    'En Venus un día dura más que un año.',
    'Los caracoles pueden dormir hasta tres años.',
    'La miel nunca se echa a perder. Encontraron miel de miles de años que todavía se podía comer.',
    'Los flamencos son rosas por lo que comen: camarones y algas.',
    'Un rayo está más caliente que la superficie del Sol.',
    'Los delfines se ponen nombres: cada uno tiene su propio silbido.',
    'Las vacas tienen mejores amigas y se estresan si las separan.',
    'Hay más estrellas en el universo que granos de arena en todas las playas de la Tierra.',
    'Los gatos no pueden saborear lo dulce.',
    'Las jirafas solo duermen como media hora al día.',
    'Los chimpancés pueden aprender a usar herramientas, como palitos para sacar hormigas.',
  ];
  const CHISTES = [
    '¿Qué le dijo un plátano a otro? Nada, los plátanos no hablan. Bueno, yo sí.',
    '¿Por qué el mono no usa celular? Porque se le resbala por la cáscara.',
    '¿Qué hace una abeja en el gimnasio? ¡Zum-ba!',
    '¿Cuál es el animal más antiguo? La cebra, porque está en blanco y negro.',
    '¿Qué le dijo el uno al diez? Para ser como yo, tienes que ser sincero.',
    '¿Por qué el libro de mate estaba triste? Porque tenía muchos problemas.',
    '¿Qué le dice una iguana a su hermana gemela? Somos iguanitas.',
    '¿Cómo se despiden los químicos? Ácido un placer.',
  ];
  const ADIVINANZAS = [
    'Adivinanza: soy amarillo por fuera, blanco por dentro, y los monos me adoran. ¿Qué soy? ¡El plátano!',
    'Adivinanza: tiene dientes y no come, tiene cabeza y no es hombre. ¿Qué es? ¡El ajo!',
    'Adivinanza: vuela sin alas, silba sin boca. ¿Qué es? ¡El viento!',
    'Adivinanza: cuanto más le quitas, más grande se hace. ¿Qué es? ¡Un hoyo!',
  ];
  const NOSE = ['Mmm, esa no me la sé. ¿Me preguntas algo de mí?', 'Esa pregunta está difícil. Déjame pensarla y pregúntame otra cosa.'];
  const ESPERA = ['Mi cerebro se cansó tantito. Pregúntamela otra vez en un ratito y te la contesto.'];
  const CHARLA = [
    [/^(estoy|me siento) (muy )?(feliz|contento|bien)/, ['¡Qué bueno! Cuando tú estás feliz, yo también.']],
    [/^(estoy|me siento) (muy )?(triste|mal|deprimido)/, ['Aww. Ven, te doy un abrazo. ¿Quieres contarme qué pasó?']],
    [/^(estoy|me siento) (muy )?(aburrido)/, ['¡Juguemos algo! Vamos a la sala de juegos, o pídeme un baile.']],
    [/^(estoy|me siento) (muy )?(cansado)/, ['Descansa un ratito. Yo te cuido.']],
    [/^(hoy|ayer) (fui|me fue|tuve|hice)/, ['¡Cuéntame más! Me encanta saber de tu día.']],
    [/^(tengo hambre)/, ['¡Yo también! Vamos por un plátano.']],
  ];
  const FRASES = [...YO.flatMap((x) => x[1]), ...CURIOSO, ...CHISTES, ...ADIVINANZAS, ...NOSE, ...CHARLA.flatMap((x) => x[1])];
  const sacaCurioso = bolsa(CURIOSO), sacaChiste = bolsa(CHISTES), sacaAdivina = bolsa(ADIVINANZAS);

  // 🙋 algo personal: «Oye, Pedro, ¿sabes qué? …» (el nombre lo pone monito.html con su voz)
  const personal = () => { const d = sacaCurioso(); return { texto: 'Oye, {nombre}, ¿sabes qué? ' + d, voz: ['#nombre', '#f:¿Sabes qué?', d] }; };
  // ➕ cuentas: «22 más 5», «cuánto es 3 por 4», «10 entre 2», «7-9»
  const U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ');
  const DEC = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
  const CEN = { 1: 'ciento', 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos', 6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos' };
  function cientos(n, corto) {
    if (n === 100) return ['cien'];
    const o = [], c = Math.floor(n / 100), r = n % 100; if (c) o.push(CEN[c]);
    if (r && r < 30) o.push(corto && r === 1 ? 'un' : corto && r === 21 ? 'veintiún' : U[r]);
    else if (r) { o.push(DEC[Math.floor(r / 10)]); if (r % 10) o.push('y', corto && r % 10 === 1 ? 'un' : U[r % 10]); }
    return o;
  }
  function enPalabras(n) {
    if (n === 0) return ['cero'];
    const mi = Math.floor(n / 1e6), ml = Math.floor((n % 1e6) / 1000), r = n % 1000, o = [];
    if (mi) o.push(...(mi === 1 ? ['un', 'millón'] : [...cientos(mi, true), 'millones']));
    if (ml) o.push(...(ml === 1 ? ['mil'] : [...cientos(ml, true), 'mil']));
    if (r) o.push(...cientos(r, false));
    return o;
  }
  function decir(x) {
    const o = x < 0 ? ['menos'] : []; x = Math.abs(x);
    const [e, d] = String(Math.round(x * 100) / 100).split('.');
    o.push(...enPalabras(+e)); if (d) { o.push('punto'); if (d[0] === '0') o.push('cero'); o.push(...enPalabras(+d)); }
    return o;
  }
  function cuenta(frase) {
    let s = String(frase).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!/\d/.test(s)) return null;
    s = s.replace(/(\d),(\d{3})\b/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2')
      .replace(/dividido (entre|por|en)|\bentre\b|÷|\//g, ' / ').replace(/multiplicado por|\bpor\b|\bx\b|×|\*/g, ' * ')
      .replace(/\bmas\b|\+/g, ' + ').replace(/\bmenos\b|−|–/g, ' - ');
    const tk = s.match(/\d+(\.\d+)?|[-+*/]/g) || [];
    if (tk[0] === '-' && /^\d/.test(tk[1] || '')) tk.splice(0, 2, '-' + tk[1]);
    if (tk.length < 3 || tk.length % 2 === 0) return null;
    for (let i = 0; i < tk.length; i++) if ((i % 2 === 0) !== /^-?\d/.test(tk[i])) return null;
    const v = [+tk[0]], op = [];   // primero por y entre, luego más y menos
    for (let i = 1; i < tk.length; i += 2) { const b = +tk[i + 1]; if (tk[i] === '*') v.push(v.pop() * b); else if (tk[i] === '/') { const a = v.pop(); v.push(b === 0 ? NaN : a / b); } else { op.push(tk[i]); v.push(b); } }
    let r = v[0]; op.forEach((o, i) => { r = o === '+' ? r + v[i + 1] : r - v[i + 1]; });
    const muestra = tk.join(' ').replace(/\*/g, '×').replace(/\//g, '÷');
    if (!isFinite(r)) return { texto: '¡No se puede dividir entre cero! Hasta yo lo sé.', voz: '#f:¡No se puede dividir entre cero! Hasta yo lo sé.' };
    if (Math.abs(r) >= 1e9) return { texto: 'Uy, ese número es gigante. Ni con todos mis dedos lo cuento.', voz: '#f:Uy, ese número es gigante. Ni con todos mis dedos lo cuento.' };
    const bonito = String(Math.round(r * 100) / 100), uno = Math.abs(r) === 1;
    const intro = uno ? 'La respuesta es' : al(['¡Fácil! Son', 'Mmm… da', 'La respuesta es']);
    return { texto: `${intro} ${bonito}. (${muestra} = ${bonito})`, voz: ['#f:' + intro, ...decir(r).map((w) => '#n:' + w)] };
  }

  // respuesta local (con voz grabada) o null
  function responde(t) {
    if (/(cuentame|dime|sabes) (un |una |algo )?(dato|curiosidad|cosa curiosa|algo curioso|algo interesante)|algo curioso|dato curioso/.test(t)) return personal();
    if (/chiste|algo (chistoso|gracioso)|hazme reir/.test(t)) return sacaChiste();
    if (/adivinanza|adivina/.test(t)) return sacaAdivina();
    for (const [re, l] of YO) if (re.test(t)) return al(l);
    for (const [re, l] of CHARLA) if (re.test(t)) return al(l);
    return null;
  }
  // solo para preguntas de "qué es / quién es" sirve buscar en Wikipedia
  const enciclopedia = (t) => /\b(que es|que son|quien es|quien fue|quienes son|que significa|donde (esta|queda)|que fue)\b/.test(t);
  window.PEACH_CEREBRO = { responde, cuenta, personal, enciclopedia, nose: () => al(NOSE), espera: () => ESPERA[0], FRASES: [...FRASES, ...ESPERA, 'Mmm, déjame pensar…', 'Déjame buscarlo, un momentito.', 'Buena pregunta… déjame pensar.'] };
})();
