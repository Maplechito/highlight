// ✨ Todo lo que Peach sabe hacer en cada lugar (más de 50 cosas por lugar, además de sus órdenes de siempre).
// Lo usan la página (botones, voz y escritura) y la compu (para que la IA elija códigos). Cada función:
// [id, emoji, etiqueta, cómo se pide (regex), guion]. Guion = pasos separados por "|":
//   ir:cosa|ir:0.5      caminar        p:pose:seg     hacer una pose (las de abajo o las de siempre)
//   i:cosa              agarrar algo   fx:tipo:n:dónde   partículas     o:cosa:valor   cambiar una cosa (!, +, -)
//   an:cosa:anim:seg    animar algo    s:sonido[:veces:cada]            d:frase/otra   decir (una al azar)
//   cam:efecto:seg      clima/cámara   m:música       e:seg  esperar    h:orden  orden de siempre
//   b:balón             x:especial     (un paso que termina en & no se espera)
(() => {
  const S = Math.sin, A = Math.abs, PI = Math.PI, mn = Math.min;
  const onda = (t, v) => S(t * v), bote = (t, v, h) => A(S(t * v)) * h, ida = (u) => S(mn(1, u) * PI);
  const entra = (u, k = 5) => mn(1, u * k, (1 - u) * k);
  const lerp = (a, b, u) => a + (b - a) * Math.max(0, mn(1, u));

  // ---------- poses nuevas (q: i/d mira de lado, e de espaldas · a/b brazos · o ojos · m boca) ----------
  const POSES = {
    sostener: () => ({ b: -100 }),
    cometa: (t) => ({ b: 150 + Math.sin(t * 3) * 12, a: 30, q: 'd' }),
    de_espaldas: (t) => ({ q: 'e', a: Math.sin(t * 2) > 0.6 ? 20 : 0 }),
    alzar: (t) => ({ b: 152 + onda(t, 6) * 8, y: bote(t, 6, 1.5) }),
    comer: (t) => ({ b: -128 + onda(t, 8) * 10, m: Math.floor(t * 6) % 2 ? 2 : 0 }),
    beber: () => ({ b: -146, r: -6, m: 1, o: 1 }),
    leer: (t) => ({ a: -72, b: -72, r: onda(t, 0.8) * 2 }),
    escribir: (t) => ({ b: -58 + onda(t, 14) * 9, a: -38, cara: 'curioso' }),
    pintar: (t) => ({ b: 110 + onda(t, 5) * 35, x: onda(t, 2.5) * 2 }),
    regar: (t) => ({ b: 72, r: 5 + onda(t, 3) * 2, x: onda(t, 1.5) * 3 }),
    barrer: (t) => ({ a: -30, b: -52, x: onda(t, 5) * 4, r: onda(t, 5) * 4 }),
    palear: (t) => ({ a: -40 + onda(t, 7) * 25, b: -40 + onda(t, 7) * 25, sy: 0.92 + bote(t, 7, 0.06), r: onda(t, 7) * 3 }),
    jalar: (t, u) => ({ a: -40, b: -40, r: -9 * ida(u), sy: 0.9, x: -3 * ida(u), cara: 'enojado' }),
    empujar: (t) => ({ a: -50, b: -50, x: onda(t, 18) * 1.5, r: 6, cara: 'enojado' }),
    telefono: (t) => ({ b: -160, m: Math.floor(t * 4) % 3 }),
    selfie: () => ({ b: 155, a: 40, o: 2, m: 2 }),
    cantar: (t) => ({ b: -125, a: 60 + onda(t, 3) * 30, m: 1 + (Math.floor(t * 5) % 3) }),
    abrazar: () => ({ a: -80, b: -80, o: 1, rubor: 1 }),
    lanzar: (t, u) => ({ b: u < 0.45 ? 175 : 80, r: u < 0.45 ? -6 : 8 }),
    patada: (t, u) => ({ r: -16 * ida(u), a: 80, b: 90, x: ida(u) * 3 }),
    taquito: (t, u) => ({ q: 'e', r: 12 * ida(u), a: 40, b: 40 }),
    rabona: (t, u) => ({ r: -24 * ida(u), sx: 0.92, a: 110, b: 60 }),
    bici: (t) => ({ r: onda(t, 10) * 8, x: onda(t, 10) * 3, a: 60, b: 60 }),
    portero: (t) => ({ a: 120, b: 120, sx: 1.1, sy: 0.88, x: onda(t, 6) * 3 }),
    estirada: (t, u) => ({ r: -80 * entra(u, 6), y: 12 * ida(u), x: -20 * mn(1, u * 3), a: 170, b: 170 }),
    chilena: (t, u) => ({ r: -360 * mn(1, u * 1.3), y: ida(u) * 34, a: 120, b: 120 }),
    rodillas: (t, u) => ({ sy: 0.82, x: 26 * mn(1, u * 2), r: -10, a: 160, b: 160, cara: 'feliz' }),
    avion: (t) => ({ a: 90, b: 90, r: onda(t, 3) * 12, y: bote(t, 6, 1) }),
    copa: (t) => ({ a: 168, b: 168, y: bote(t, 5, 8), cara: 'feliz' }),
    saque: (t, u) => ({ a: u < 0.5 ? 175 : 100, b: u < 0.5 ? 175 : 100, r: u < 0.5 ? -8 : 10 }),
    tarjeta: () => ({ b: 172, cara: 'enojado' }),
    silbar: (t) => ({ b: -145, m: 1, sx: 1 + bote(t, 10, 0.03) }),
    var: (t) => ({ a: 120 + onda(t, 3) * 40, b: 120 - onda(t, 3) * 40, cara: 'curioso' }),
    trepar: (t) => ({ a: 165 + onda(t, 8) * 15, b: 165 - onda(t, 8) * 15 }),
    colgado: (t) => ({ a: 178, b: 178, r: onda(t, 2) * 6 }),
    acostado: () => ({ r: -90, y: -10, o: 1 }),
    surf: (t) => ({ a: 95, b: 85, r: onda(t, 1.6) * 10, sy: 0.92 }),
    meditar: (t) => ({ a: 60, b: 60, sy: 0.85, o: 1, y: 4 + onda(t, 2) * 2 }),
    lagartijas: (t) => ({ r: -80, y: -12 + bote(t, 4, 5), a: 180, b: 180 }),
    yoga: (t) => ({ a: 175, b: 175, o: 1, r: onda(t, 1) * 3 }),
    tocar_teclas: (t) => ({ a: -30 + onda(t, 12) * 18, b: -30 - onda(t, 12) * 18 }),
    maracas: (t) => ({ a: 120 + onda(t, 14) * 35, b: 120 - onda(t, 14) * 35, y: bote(t, 7, 2) }),
    trompeta: (t) => ({ b: -120, a: -100, m: 1, r: -6 + onda(t, 3) * 3 }),
    manivela: (t) => ({ b: -60 + onda(t, 9) * 25 }),
    asustado: (t, u) => ({ y: ida(u) * 16, a: 150, b: 150, cara: 'asustado' }),
    pensar: (t) => ({ b: -150, cara: 'curioso', r: onda(t, 1) * 3 }),
    buscar: (t) => ({ sy: 0.82, sx: 1.08, q: Math.floor(t * 1.5) % 2 ? 'i' : 'd' }),
    oler: () => ({ r: 10, o: 1, rubor: 1, sy: 0.95 }),
    soplar: () => ({ b: -110, cara: 'sorpresa' }),
    cepillar: (t) => ({ b: -150 + onda(t, 16) * 10, m: 1 }),
    bostezo: () => ({ b: -150, a: 170, m: 3, o: 1 }),
    mirar_lejos: (t) => ({ b: -165, q: Math.floor(t * 0.8) % 2 ? 'i' : 'd' }),
    saludar_lejos: (t) => ({ b: 160 + onda(t, 9) * 18, y: bote(t, 4.5, 4) }),
    sentado: () => ({ sy: 0.74, sx: 1.08, a: -25, b: -25 }),
    sentado_tele: () => ({ sy: 0.74, sx: 1.08, q: 'e' }),
    temblar: (t) => ({ x: onda(t, 40) * 1.5, cara: 'asustado', a: -60, b: -60 }),
    mojado: (t) => ({ x: onda(t, 30) * 2, sy: 0.96, cara: 'sorpresa', a: 30, b: 30 }),
    chapoteo: (t) => ({ y: bote(t, 7, 6), a: 140, b: 140 }),
    saltar_aqui: (t, u) => ({ y: ida(u) * 22, a: 150, b: 150 }),
    agacharse: (t, u) => ({ sy: 1 - 0.3 * entra(u, 6), sx: 1 + 0.1 * entra(u, 6), b: -20 }),
    aplaudir: (t) => { const v = -40 - A(S(t * 11)) * 48; return { a: v, b: v, cara: 'feliz' }; },
    presumir: () => ({ a: -60, b: -60, cara: 'orgulloso' }),
    hula: (t) => ({ x: onda(t, 14) * 3, r: onda(t, 14) * 4, a: 110, b: 110 }),
    cuerda: (t) => ({ y: bote(t, 9, 8), a: 40, b: 40 }),
    caballito: (t) => ({ y: bote(t, 8, 4), r: onda(t, 8) * 4, b: -70, a: 30 }),
    mecer: (t) => ({ r: onda(t, 2.5) * 9, y: bote(t, 2.5, 2), o: 1 }),
    contar: (t) => ({ b: 120 + (Math.floor(t * 1.5) % 2) * 20, cara: 'curioso' }),
    apuntar: () => ({ b: 95, cara: 'curioso' }),
    lupa: (t) => ({ b: -40, sy: 0.88, x: onda(t, 1.4) * 6, cara: 'curioso' }),
    estatua: () => ({ a: 150, b: -40, r: 8, sx: 1.02 }),
    quieto: () => ({ cara: 'curioso', o: 0 }),
    zombi: (t) => ({ a: 95, b: 95, x: onda(t, 1.5) * 4, o: 1, r: onda(t, 3) * 4 }),
  };

  // ---------- los 5 lugares ----------
  const LUGARES = {
    habitacion: { nombre: 'tu habitación', corto: 'Habitación', emoji: '🛏️', re: '(tu|su|mi) (cuarto|recamara|habitacion)(?! de juguetes)|recamara|habitacion|a tu cama',
      hola: ['¡Bienvenido a mi cuarto, humano! Aquí duermo yo.', 'Mi habitación. Perdón por el tiradero.'], ocio: ['leer_libro', 'bostezar', 'cuadro_acomodar', 'diario', 'ventana_mirar', 'abrazar_peluche'] },
    jardin: { nombre: 'el jardín', corto: 'Jardín', emoji: '🌳', re: 'jardin|al patio|al pasto',
      hola: ['¡Al jardín! Aquí está mi trampolín.', 'Qué rico huele el pasto, humano.'], ocio: ['flores_oler', 'mariposas', 'silbar', 'lupa_bichos', 'pajaros_comer', 'diente_leon'] },
    playa: { nombre: 'la playa', corto: 'Playa', emoji: '🏖️', re: 'playa|al mar\\b|a la costa',
      hola: ['¡Llegamos a la playa! Huele a mar.', '¡Playa! Sol, arena y olas para mí.'], ocio: ['conchas', 'castillo_hacer', 'helado', 'cangrejo_perseguir', 'oir_mar', 'peces_ver'] },
    futbol: { nombre: 'el estadio de fútbol', corto: 'Estadio', emoji: '⚽', re: 'estadio|cancha|campo de futbol|jugar futbol|partido de futbol|\\bfutbol\\b',
      hola: ['¡Bienvenido al estadio! La afición nos espera.', '¡Al campo de fútbol! Hoy meto muchos goles.'], ocio: ['dominadas_futbol', 'tiro_gol', 'calentar', 'bandera_equipo', 'agua_deportiva'] },
    juguetes: { nombre: 'el cuarto de juguetes', corto: 'Juguetes', emoji: '🧸', re: 'cuarto de juguetes|juguetes|jugueteria|sala de juegos|ludoteca',
      hola: ['¡El cuarto de juguetes! Mi lugar favorito.', '¡Cuántos juguetes! ¿Con cuál jugamos?'], ocio: ['torre_bloques', 'xilofono_tocar', 'pizarron_dibujar', 'yoyo', 'tren_prender', 'osito_abrazar'] },
  };
  const ORDEN = ['habitacion', 'jardin', 'playa', 'futbol', 'juguetes'];

  // ---------- 🛏️ habitación ----------
  const habitacion = [
    ['despertar', '⏰', 'Despertar', 'despierta|levantate|ya amanecio|buenos dias|arriba peach', 'o:luz:1|o:cortinas:1|p:estirate:2.5|fx:estrellas:5|d:¡Buenos días, humano! Dormí rebién./¡Ya desperté! ¿Qué hacemos hoy?'],
    ['cama_dormir', '😴', 'Dormir en su cama', 'duerm|a dormir|a la cama|acuestate|metete a la cama|siesta|buenas noches|tengo sueno|vete a dormir', 'x:cama'],
    ['saltar_cama', '🤸', 'Brincar en la cama', '(brinca|salta|brincar|saltar) (en|sobre) la cama', 'x:saltar_cama'],
    ['tender_cama', '🛏️', 'Tender la cama', 'tiende (la )?cama|tender la cama|arregla (la |tu )?cama|haz (la|tu) cama', 'ir:cama|p:barrer:2|o:cama:1|fx:chispas:8:cama|s:acierto|d:¡Cama tendida! Mi mamá estaría orgullosa.'],
    ['luz_apagar', '🌑', 'Apagar la luz', 'apaga (la )?(luz|lampara)|sin luz|a oscuras', 'ir:lampara|p:apuntar:0.6|o:luz:0|s:luz|d:¡Clic! Qué oscurito./Uy, ya no veo nada, humano.'],
    ['luz_prender', '💡', 'Prender la luz', '(prende|enciende) (la )?(luz|lampara)|luz por favor', 'ir:lampara|p:apuntar:0.6|o:luz:1|s:luz|d:¡Hágase la luz!/¡Clic! Ya se ve todo.'],
    ['luz_cambiar', '💡', 'Prender o apagar la lámpara', 'lampara', 'ir:lampara|p:apuntar:0.6|o:luz:!|s:luz|d:¡Clic!'],
    ['cortinas_abrir', '🪟', 'Abrir las cortinas', 'abre (las )?cortinas|abre la ventana|que entre (el sol|la luz)', 'ir:ventana|p:alzar:1&|an:cortinas:abre:0.8|o:cortinas:1|s:whoosh|e:0.8|d:¡Que entre el sol, humano!/Mira qué bonito se ve afuera.'],
    ['cortinas_cerrar', '🌘', 'Cerrar las cortinas', 'cierra (las )?cortinas|cierra la ventana', 'ir:ventana|p:alzar:1&|an:cortinas:cierra:0.8|o:cortinas:0|s:whoosh|e:0.8|d:Listo, cerré las cortinas.'],
    ['cortinas_cambiar', '🪟', 'Abrir o cerrar las cortinas', 'cortina', 'ir:ventana|p:alzar:1&|an:cortinas:mueve:0.8|o:cortinas:!|s:whoosh|e:0.8|d:¡Zas!'],
    ['ventana_mirar', '👀', 'Mirar por la ventana', 'mira por la ventana|asomate|que hay afuera|como esta el clima|que tiempo hace', 'x:ventana'],
    ['tele_apagar', '📴', 'Apagar la tele', 'apaga la tele|quita la tele|ya no veas tele', 'ir:tele|p:apuntar:0.6|o:tele:0|s:luz|d:Bueno, ya apagué la tele.'],
    ['tele_canal', '📡', 'Cambiar de canal', 'cambia(le)? (de |el )?canal|otro canal|siguiente canal', 'i:control|ir:tele|p:apuntar:0.8|o:tele:1|o:canal:+|an:tele:canal:0.6|s:tele|x:canal'],
    ['videojuegos', '🎮', 'Jugar videojuegos', 'videojuego|nintendo|play ?station|xbox|consola|maquinita', 'i:control|ir:tele|o:tele:1|o:canal:5|s:tele|p:tocar_teclas:4&|s:tecla:10:0.35|fx:estrellas:6|d:¡Gané otro nivel, humano!/¡Soy el mejor jugador del mundo!'],
    ['tele_prender', '📺', 'Ver la tele', 'tele|television|caricaturas|programa', 'ir:tele|p:apuntar:0.6|o:tele:1|an:tele:prende:1|s:tele|e:0.4|d:¡A ver qué hay en la tele!/¡Me encanta esta caricatura!|p:sentado_tele:4'],
    ['peli_palomitas', '🍿', 'Ver una película con palomitas', 'pelicula|palomitas|cine', 'i:palomitas|ir:alfombra|o:tele:1|o:canal:0|o:luz:0|d:¡Función de cine, humano! Shhh.|p:sentado_tele:5&|s:comer:3:1.2|fx:migajas:6:mano'],
    ['leer_libro', '📖', 'Leer un libro', '\\blee\\b|leer|libro|lectura', 'ir:repisa|p:alzar:0.7|i:libro|ir:alfombra|d:Me encanta este libro de aventuras./Shhh, estoy en la mejor parte.|p:leer:4'],
    ['cuento', '📚', 'Leer un cuento en voz alta', 'cuento|habia una vez', 'i:libro|ir:alfombra|p:leer:0.5|d:Había una vez un monito que vivía en un celular. ¡Y ese soy yo!/Había una vez un durazno muy valiente llamado Peach.|p:leer:4|fx:estrellas:5'],
    ['tarea', '✏️', 'Hacer la tarea', 'tarea|deberes|estudia', 'i:cuaderno|ir:alfombra|d:Dos más dos son... ¡cuatro! Soy un genio./Estudiando para ser el monito más listo.|p:escribir:4&|s:escribir:4:0.8|fx:signo:1'],
    ['dibujar', '🖍️', 'Dibujar', 'dibuja|colorea', 'i:lapiz|ir:alfombra|p:escribir:3.5&|s:pintar:3:0.9|e:3|fx:estrellas:5|d:¡Mira, te dibujé a ti, humano!/Es un plátano con alas. Arte moderno.'],
    ['diario', '📔', 'Escribir en su diario', 'diario', 'i:diario|d:Querido diario: hoy jugué con mi humano favorito.|p:escribir:3.5&|s:escribir:3:0.9|fx:corazones:4'],
    ['carta', '💌', 'Escribirte una carta', 'carta|escribeme', 'i:lapiz|p:escribir:3&|s:escribir:3:0.8|e:3|fx:corazones:10|d:Te escribí una carta, humano. Dice que te quiero mucho.'],
    ['que_hora', '🕐', '¿Qué hora es?', 'que hora|la hora|hora es', 'x:hora'],
    ['despertador', '⏰', 'Sonar el despertador', 'despertador|alarma', 'an:reloj:suena:2|s:despertador|p:asustado:1|fx:exclama:1|d:¡Ay! ¡Qué susto me dio el despertador!'],
    ['almohadas', '🪶', 'Guerra de almohadas', 'guerra de almohadas|almohadazo|almohada', 'i:almohada|d:¡Toma, humano! ¡Guerra de almohadas!|p:lanzar:0.8|s:whoosh|fx:plumas:16:mano|s:golpecito|cam:tiembla:0.3|p:lanzar:0.8|fx:plumas:16:mano|s:golpecito'],
    ['dientes', '🪥', 'Lavarse los dientes', '(lava|cepilla)(te)? (los )?dientes|cepillo de dientes', 'i:cepillo|p:cepillar:3&|fx:burbujas:10:cabeza|s:burbujas|d:¡Dientes limpios y brillantes, humano!|e:3|fx:chispas:6:cabeza'],
    ['peinarse', '💇', 'Peinarse', 'peinate|peinarse|peine', 'p:rascar_cabeza:2|fx:chispas:6:cabeza|d:¡Listo! Bien peinadito para ti.'],
    ['bostezar', '🥱', 'Bostezar', 'bosteza|bostezo', 'p:bostezo:2&|s:ronquido|d:Aaaah... qué sueñito.'],
    ['ejercicio', '💪', 'Hacer ejercicio', 'ejercicio|lagartijas|abdominales|entrena|ponte en forma', 'ir:alfombra|p:lagartijas:3|fx:sudor:4:cabeza|p:sentadillas:2.5|d:¡Uno, dos, uno, dos! ¡Puro músculo!'],
    ['yoga', '🧘', 'Hacer yoga', 'yoga|medita|relajate|respira hondo', 'ir:alfombra|cam:foco:6|d:Ommm... me siento en paz, humano.|p:meditar:4&|s:campanita|e:4|p:yoga:2'],
    ['fiesta_cuarto', '🪩', 'Fiesta en el cuarto', 'fiesta|disco|reventon', 'o:luz:0|cam:disco:9|m:baile|fx:confeti:20|d:¡Fiesta en mi cuarto! ¡Todos a bailar!|p:disco:3|p:floss:3|p:salsa:3'],
    ['miedo', '👻', 'Historia de miedo', 'historia de miedo|cuento de terror|de miedo|fantasma', 'o:luz:0|cam:noche:9|i:linterna|p:temblar:1.5|d:Era una noche oscura... y alguien se comió mi último plátano. ¡Buuu!|e:3|cam:tiembla:0.4|s:boom|p:asustado:1|fx:exclama:1:cabeza'],
    ['linterna', '🔦', 'Prender la linterna', 'linterna', 'o:luz:0|cam:noche:6|i:linterna|d:Con mi linterna no me da miedo nada.|p:apuntar:4'],
    ['sombras', '🐰', 'Sombras chinescas', 'sombra', 'x:sombras'],
    ['abrazar_peluche', '🧸', 'Abrazar su peluche', 'peluche|osito', 'i:osito|p:abrazar:3&|fx:corazones:8|d:Mi osito y yo somos mejores amigos.'],
    ['selfie', '🤳', 'Tomarse una selfie', 'selfie|autofoto|tomate una foto', 'i:celular|p:selfie:1.2|cam:flash:0.3|s:tic|p:foto:1.2|cam:flash:0.3|s:tic|d:¡Salí guapísimo, humano!'],
    ['telefono', '📞', 'Hablar por teléfono', 'telefono|llama a alguien|celular', 'i:celular|d:¿Bueno? ¿Abuelita? Sí, aquí estoy con mi humano favorito.|p:telefono:3.5'],
    ['audifonos', '🎧', 'Escuchar música', 'audifonos|escucha musica|pon musica', 'i:audifonos|m:baile|d:Esta canción está buenísima, humano.|p:mecer:6&|fx:notas:10|e:6|m:-'],
    ['karaoke', '🎤', 'Cantar karaoke', 'karaoke|microfono|canta(r)? (una cancion|algo)', 'i:microfono|cam:foco:5|p:cantar:4&|fx:notas:12|e:4|s:aplauso|d:¡Gracias, gracias! Soy una estrella.'],
    ['guitarra_cuarto', '🎸', 'Tocar la guitarra', 'guitarra|rasguea', 'i:guitarra|d:Esta canción la compuse para ti, humano.|p:guitarra:4&|s:rasgueo:5:0.8|fx:notas:10'],
    ['chocolate', '☕', 'Tomar chocolate caliente', 'chocolate|leche|cafe|taza', 'i:taza|fx:vapor:6:mano|p:beber:2.5&|s:beber|d:Ahh, chocolatito caliente. Qué rico.'],
    ['galletas', '🍪', 'Comer galletas', 'galleta', 'i:galleta|p:comer:2.5&|s:comer:2:1|fx:migajas:8:mano|d:Ñam, galletas de chispas. Mis favoritas.'],
    ['pastel', '🎂', 'Pastel de cumpleaños', 'cumple|pastel|velitas', 'i:pastel|fx:confeti:20|s:fanfarria|d:¡Feliz cumpleaños! ¿Soplamos las velitas?|p:alzar:2|p:soplar:1|fx:humo:4:mano'],
    ['regalo_abrir', '🎁', 'Abrir un regalo', 'regalo', 'i:regalo|p:alzar:1.2|s:reventar|fx:confeti:16:mano|x:regalo'],
    ['regar_planta', '🪴', 'Regar la plantita', 'riega|regar|cactus|plantita', 'i:regadera|ir:ventana|p:regar:2.5&|fx:gotas:12:mano|s:agua|d:Toma agüita, plantita.'],
    ['barrer', '🧹', 'Barrer el cuarto', 'barre|limpia (el|tu) cuarto|escoba|ordena (el|tu) cuarto|recoge', 'i:escoba|ir:0.4|p:barrer:2&|fx:polvo:6:pies|ir:0.75|p:barrer:2|fx:polvo:6:pies|fx:chispas:8|d:¡Cuarto limpiecito, humano!'],
    ['ovejas', '🐑', 'Contar ovejitas', 'oveja|no puedo dormir', 'x:ovejas'],
    ['deseo', '🌠', 'Pedir un deseo', 'deseo|estrella fugaz', 'ir:ventana|o:cortinas:1|cam:noche:7|cam:fugaz:3|p:rezar:2.5|fx:estrellas:6|d:Deseo que mi humano sea muy feliz siempre.'],
    ['debajo_cama', '🔍', 'Buscar debajo de la cama', '(debajo|abajo|bajo) de la cama|busca algo', 'x:debajo_cama'],
    ['pintar_pared', '🎨', 'Pintar la pared', 'pinta (la|las) pared|color de la pared|cambia la pared|pinta (el|tu) cuarto', 'i:pincel|p:pintar:2.5&|s:pintar:3:0.6|fx:petalos:10|e:2.5|x:pared'],
    ['cuadro_acomodar', '🖼️', 'Acomodar el cuadro', 'cuadro|endereza', 'ir:cuadro|p:alzar:1&|an:cuadro:mueve:0.8|o:cuadro:!|e:0.8|d:Ahí está. Bueno, más o menos derecho.'],
    ['pijamada', '🌙', 'Noche de pijamada', 'pijama', 'o:luz:0|cam:noche:8|i:linterna|d:¡Pijamada! Hay que contar chistes hasta tarde.|p:temblar:1|h:risa|fx:estrellas:8'],
    ['arrullo', '🎶', 'Canción de cuna', 'cancion de cuna|arrullo|canta para dormir', 'o:luz:0|cam:noche:7|s:cajita|d:A la roro niño, a la roro ya...|p:mecer:5&|fx:notas:8'],
    ['tocan_puerta', '🚪', 'Tocan la puerta', 'tocan la puerta|toc toc|quien es', 's:tocar_puerta|fx:signo:1:cabeza|p:mirar_lejos:1.5|d:¿Quién es? ¡Ah, eres tú, humano!'],
    ['adivinanza', '❓', 'Decir una adivinanza', 'adivinanza', 'p:pensar:2|d:Oro parece, plata no es. ¿Qué es? ¡El plátano!/Blanco por dentro, verde por fuera. Si quieres que te lo diga, espera. ¡La pera!'],
    ['chiste_cuarto', '😂', 'Contar un chiste', 'chiste', 'p:pensar:1|d:¿Qué le dijo un plátano a otro? ¡Nada, los plátanos no hablan! Bueno, yo sí.|e:3.5|h:risa'],
    ['sonambulo', '🧟', 'Caminar sonámbulo', 'sonambulo', 'o:luz:0|cam:noche:8|d:Zzz... plátanos... zzz...|p:zombi:3&|ir:0.8|ir:0.25'],
    ['alfombra_rodar', '🌀', 'Rodar en la alfombra', 'alfombra|tirate al suelo', 'ir:alfombra|h:rodar|d:¡Wiii, qué suavecita alfombra!'],
    ['pelota_cama', '🧶', 'Lanzar la pelota a la cama', 'pelota a la cama|encesta', 'b:aqui|b:agarra|p:lanzar:0.8|b:a:cama|e:0.8|d:¡Encestó en la cama!'],
  ];

  // ---------- 🌳 jardín ----------
  const jardin = [
    ['arbol_sacudir', '🌳', 'Sacudir el árbol', 'sacude el arbol|mueve el arbol|tira (la )?fruta', 'x:sacudir_arbol'],
    ['durazno_comer', '🍑', 'Comer un durazno', 'durazno|fruta', 'i:durazno|p:comer:2.5&|s:comer:2:1|d:¡Mmm, durazno! Como yo, pero más jugoso.'],
    ['columpiarse', '🎠', 'Columpiarse', 'columpi|hamaca', 'x:columpio'],
    ['trepar_arbol', '🐒', 'Trepar el árbol', 'trepa|sube(te)? al arbol|escala', 'x:trepar'],
    ['colgarse', '🙃', 'Colgarse de la rama', 'cuelga(te)?|colgado|de la rama', 'x:colgarse'],
    ['esconderse_arbol', '🙈', 'Esconderse detrás del árbol', 'escond|escondidas', 'x:esconder_arbol'],
    ['trampolin_mortal', '🤸', 'Mortal en el trampolín', 'mortal|truco en el trampolin', 'x:trampolin_mortal'],
    ['regar_humano', '🚿', 'Mojar al humano', 'mojame|echame agua', 'i:manguera|p:regar:2&|fx:gotas:30:mano:chorro|s:agua|e:2|d:¡Te mojé, humano! ¡Ja ja!'],
    ['flores_regar', '🌷', 'Regar las flores', 'riega|regar|agua a las (flores|plantas)', 'i:regadera|ir:flores|p:regar:2.5&|fx:gotas:16:mano|s:agua|e:2.5|ir:flores2|p:regar:2&|fx:gotas:12:mano|o:flores:+|fx:petalos:8:flores2|d:¡Crezcan, florecitas, crezcan!'],
    ['flores_oler', '🌸', 'Oler las flores', 'huele|oler|olor', 'ir:flores|p:oler:2.5&|fx:petalos:8|fx:corazones:3|d:Mmm, huelen a primavera, humano.'],
    ['ramo', '💐', 'Hacer un ramo de flores', 'ramo|cortar flores|regalame (una )?flor', 'ir:flores|p:agacharse:1.2|i:ramo|ir:0.5|p:alzar:2&|fx:corazones:8|d:Este ramo es para ti, humano. ¡Te lo ganaste!'],
    ['corona_flores', '👑', 'Corona de flores', 'corona', 'ir:flores2|p:agacharse:1|i:corona_flores|p:presumir:2.5&|fx:petalos:10|d:Soy el rey del jardín. Bueno, el monito del jardín.'],
    ['plantar', '🌱', 'Plantar una semilla', 'planta|siembra|semilla', 'ir:huerto|p:agacharse:1|fx:semillas:6:pies|p:palear:1.5&|fx:tierra:8:pies|e:1.5|o:brotes:+|fx:chispas:6:huerto|d:Con agüita y amor, va a crecer muy grande.'],
    ['zanahoria_sacar', '🥕', 'Sacar una zanahoria', 'zanahoria|cosecha|huerto|verdura', 'ir:huerto|p:agacharse:1|p:jalar:1.2&|e:1|o:zanahorias:-|fx:tierra:10:huerto|i:zanahoria|p:alzar:1.5&|d:¡Una zanahoria gigante! Bueno, mediana.'],
    ['mariposas', '🦋', 'Atrapar mariposas', 'mariposa|atrapa', 'i:red|x:mariposas'],
    ['pajaros_comer', '🐦', 'Darle de comer a los pájaros', 'alpiste|de comer a los pajaros|casita', 'ir:casita|p:alzar:1.2&|fx:semillas:8:casita|s:pajaro|x:pajarito|d:Pío pío. ¡Vengan, pajaritos, hay comida!'],
    ['pajaro_cabeza', '🐤', 'Un pajarito en la cabeza', 'pajarito|pajaro', 'x:pajarito|d:Shhh, no se mueva nadie. Tengo un pajarito en la cabeza.|p:quieto:5'],
    ['burbujas', '🫧', 'Hacer burbujas de jabón', 'burbuja|pompas|jabon', 'i:burbujero|p:soplar:1&|fx:burbujas:14:mano|s:burbujas|e:1.2|p:soplar:1&|fx:burbujas:14:mano|d:¡Mira cuántas burbujas, humano!'],
    ['papalote', '🪁', 'Volar el papalote', 'papalote|cometa', 'cam:viento:9|x:papalote'],
    ['acostarse_pasto', '🌾', 'Acostarse a ver las nubes', 'nubes|acuestate en el pasto|pasto', 'ir:0.5|d:Esa nube parece un plátano. Y esa otra, un monito como yo.|p:acostado:5&|fx:petalos:6'],
    ['rodar_pasto', '🌀', 'Rodar por el pasto', 'rueda por el pasto|rodar por el pasto|rueda en el pasto', 'h:rodar|fx:hojas:10:pies|d:¡Wiii, estoy todo lleno de pasto!'],
    ['manguera', '💦', 'Arcoíris con la manguera', 'manguera', 'i:manguera|p:regar:3&|fx:gotas:34:mano:chorro|s:agua|cam:arcoiris:7|e:1|d:¡Hice un arcoíris con la manguera!'],
    ['lluvia', '🌧️', 'Que llueva', 'lluvia|llueve|que llueva|paraguas', 'cam:lluvia:11|i:paraguas|p:alzar:1|d:¡Qué bueno que traje mi paraguas!|e:5|o:charcos:1'],
    ['bailar_lluvia', '💃', 'Bailar bajo la lluvia', 'baila(r)? (bajo|en) la lluvia', 'cam:lluvia:10|m:baile|o:charcos:1|d:¡Bailando bajo la lluvia, humano!|p:salsa:3&|fx:salpica:10:pies|e:3|p:ballet:3|m:-'],
    ['charcos', '🦶', 'Brincar en los charcos', 'charco', 'o:charcos:1|p:chapoteo:3&|fx:salpica:10:pies|s:chapuzon|e:0.8|fx:salpica:10:pies|s:chapuzon|d:¡Splash! ¡Me mojé hasta las orejas!'],
    ['arcoiris', '🌈', 'Hacer salir un arcoíris', 'arcoiris|arco iris', 'cam:arcoiris:9|p:senala_arriba:2&|fx:estrellas:6|s:magia|d:¡Un arcoíris! Al final hay un tesoro de plátanos.'],
    ['atardecer_jardin', '🌇', 'Ver el atardecer', 'atardecer|puesta de sol', 'cam:atardecer:11|d:Qué bonito atardecer, humano. Me gusta verlo contigo.|p:sentado:5'],
    ['luciernagas', '✨', 'Noche de luciérnagas', 'luciernaga', 'cam:noche:11|fx:luciernagas:18:todo|d:¡Mira, humano, luciérnagas! Parecen estrellitas.|p:mirar_lejos:4'],
    ['frasco', '🫙', 'Luciérnagas en un frasco', 'frasco', 'cam:noche:10|fx:luciernagas:12:todo|i:frasco|p:alzar:3&|d:Las voy a soltar ahorita. Solo quería verlas de cerquita.'],
    ['nieve', '❄️', 'Que caiga nieve', 'nieve|nieva|que nieve|invierno', 'cam:nieve:15|p:temblar:2&|d:¡Brrr! ¡Está nevando en mi jardín!|e:4|o:nieve:1'],
    ['muneco_nieve', '⛄', 'Hacer un muñeco de nieve', 'muneco de nieve|hombre de nieve', 'cam:nieve:12|o:nieve:1|p:palear:2.5&|fx:copos:10:pies|e:2.5|o:muneco:1|fx:estrellas:8|s:acierto|d:¡Mira mi muñeco de nieve! Se parece a mí.'],
    ['bolas_nieve', '☃️', 'Guerra de bolas de nieve', 'bola(s)? de nieve|guerra de nieve', 'cam:nieve:9|o:nieve:1|d:¡Guerra de nieve! ¡Toma esta!|p:lanzar:0.8|fx:copos:12:mano|s:whoosh|p:lanzar:0.8|fx:copos:12:mano|s:golpecito'],
    ['viento', '🍃', 'Que sople el viento', 'viento|ventarron|sopla', 'cam:viento:9|p:temblar:2&|fx:hojas:14:cielo|s:viento|d:¡Uy, qué ventarrón! Que no se me vuele el pelo.'],
    ['hojas', '🍂', 'Juntar hojas y brincar', 'rastrill|hojas secas|junta las hojas', 'fx:hojas:20:cielo|i:rastrillo|p:barrer:3&|fx:hojas:8:pies|e:3|d:Un montón de hojas... ¡y ahora a brincar en él!|i:-|p:saltar_aqui:0.8|fx:hojas:16:pies'],
    ['tesoro', '💰', 'Buscar un tesoro', 'tesoro|excava|escarba|enterrado', 'i:pala|ir:0.56|p:palear:3&|fx:tierra:14:pies|s:arena:5:0.6|e:3|o:hoyo:1|x:tesoro'],
    ['lupa_bichos', '🔎', 'Buscar bichitos con lupa', 'lupa|bicho|insecto|catarina|hormiga', 'i:lupa|p:lupa:4&|fx:signo:1:cabeza|d:Encontré una catarina. Tiene siete puntitos.'],
    ['caracol', '🐌', 'Saludar al caracol', 'caracol', 'x:caracol'],
    ['picnic', '🧺', 'Hacer un picnic', 'picnic|dia de campo|merienda', 'i:sandwich|ir:0.5|d:¡Día de campo! Hice sándwiches para los dos.|p:sentado:3&|s:comer:2:1.2|fx:corazones:4'],
    ['limonada', '🍋', 'Tomar limonada', 'limonada|agua fresca|refresco', 'i:vaso|p:beber:2.5&|s:beber|d:Ahh, limonada fresquecita. Perfecta para el calor.'],
    ['sandia', '🍉', 'Comer sandía', 'sandia', 'i:sandia|p:comer:2.5&|s:comer:2:1|fx:semillas:6:mano|d:¡Pfft, pfft! Concurso de escupir semillas.'],
    ['sol_jardin', '😎', 'Tomar el sol', 'toma(r)? el sol|asoleate|broncea', 'cam:dia:6|i:lentes|d:Ahhh. Un monito bronceado es un monito feliz.|p:acostado:4'],
    ['avion_papel', '✈️', 'Lanzar un avión de papel', 'avion', 'i:avion|p:lanzar:0.8|x:avion_vuela'],
    ['silbar', '🎶', 'Silbar con los pájaros', 'silba|chifla|canta con los pajaros', 'p:soplar:3&|fx:notas:10|s:pajaro:3:0.8|d:Fiu fiu fiu. ¡Los pajaritos me contestan!'],
    ['yoga_jardin', '🧘', 'Yoga en el pasto', 'yoga|estiramiento', 'p:yoga:3|p:meditar:3&|fx:petalos:6|d:Respira... huele a pasto recién cortado.'],
    ['hula', '⭕', 'Bailar hula hula', 'hula|ula ula|\\baro\\b', 'i:aro|d:¡Mira mis caderas, humano! No se cae el aro.|p:hula:4'],
    ['saltar_cuerda', '🪢', 'Saltar la cuerda', 'cuerda|reata', 'i:cuerda|p:cuerda:4&|s:paso:10:0.35|d:Uno, dos, tres... ¡ya perdí la cuenta!'],
    ['diente_leon', '🌼', 'Soplar un diente de león', 'diente de leon|soplale', 'i:flor|p:soplar:1.5&|fx:dientes:20:mano|d:Pedí un deseo. Es secreto, humano.'],
    ['farol_cambiar', '🏮', 'Prender el farolito', 'farol', 'ir:farol|p:alzar:1|o:farol:!|s:luz|d:¡Listo! Ya tenemos luz en el jardín.'],
    ['abrazar_arbol', '🤗', 'Abrazar el árbol', 'abraza el arbol', 'ir:arbol|p:abrazar:3&|fx:corazones:6|d:Gracias, arbolito, por tu sombra y tus duraznos.'],
    ['estatua', '🗿', 'Jugar a las estatuas', 'estatua|congelate', 'p:victoria:0.6|d:No me muevo... ni aunque me hagas cosquillas.|p:estatua:4'],
    ['trampolin_jardin', '🔴', 'Brincar en el trampolín', 'brinca(r)? en el trampolin|trampolin', 'h:trampolin'],
  ];

  // ---------- 🏖️ playa ----------
  const playa = [
    ['nadar_mar', '🏊', 'Nadar en el mar', 'nada|nadar|metete al (mar|agua)|al agua|banarse|chapuzon', 'x:nadar'],
    ['flotar', '🛟', 'Flotar con la dona', 'flota|dona|flotador', 'x:nadar:flotar'],
    ['bucear', '🤿', 'Bucear', 'bucea|buceo|snorkel|bajo el agua', 'x:nadar:bucear'],
    ['clavado', '🤽', 'Echarse un clavado', 'clavado|tirate al agua', 'x:nadar:clavado'],
    ['burbujas_mar', '🫧', 'Burbujas en el agua', 'burbujas', 'x:nadar:burbujas'],
    ['surfear', '🏄', 'Surfear', 'surf|tabla', 'x:surf'],
    ['saltar_olas', '🌊', 'Saltar las olas', 'salta las olas|brinca las olas', 'x:saltar_olas'],
    ['ola_gigante', '🌊', 'Ola gigante', 'ola gigante|tsunami|ola enorme', 'cam:olagigante:3.5|s:ola|e:0.9|fx:salpica:30:pies|p:mojado:2&|cam:tiembla:0.4|d:¡Glup! ¡Esa ola casi me lleva!'],
    ['castillo_tumbar', '💥', 'Tumbar el castillo', '(tumba|destruye|patea|derrumba) el castillo', 'ir:castillo|p:patada:0.6|an:castillo:cae:1.2|fx:arena:24:castillo|s:patada|o:castillo:0|d:¡Godzilla Peach ataca! Ups...'],
    ['castillo_hacer', '🏰', 'Hacer un castillo de arena', 'castillo|arena', 'i:pala|ir:castillo|p:palear:2&|fx:arena:10:castillo|s:arena:3:0.5|e:2|o:castillo:+|p:palear:1.5&|fx:arena:8:castillo|e:1.5|o:castillo:+|fx:estrellas:6:castillo|d:¡Mi castillo! Aquí viven el rey Peach y la reina Plátano.'],
    ['enterrarse', '⏳', 'Enterrarse en la arena', 'enterr|entierr', 'x:enterrar'],
    ['tomar_sol', '😎', 'Tomar el sol', 'toma(r)? el sol|asolea|broncea|toalla', 'i:lentes|ir:sombrilla|cam:dia:6|d:Ahh, la vida en la playa. Despiértame en cinco minutos.|p:acostado:5'],
    ['bloqueador', '🧴', 'Ponerse bloqueador', 'bloqueador|protector solar|crema', 'i:bloqueador|p:rascar_panza:2&|fx:chispas:6|d:Bloqueador primero. Un monito responsable no se quema.'],
    ['helado', '🍦', 'Comer un helado', 'helado|cono', 'i:helado|p:comer:3&|s:comer:2:1.2|d:¡Helado de fresa y menta! Se derrite rapidito, ñam.'],
    ['paleta', '🍭', 'Comer una paleta helada', 'paleta', 'i:paleta|p:comer:2.5&|fx:gotas:4:mano|d:Una paleta de dos sabores. Brr, se me congeló el cerebro.'],
    ['coco_agua', '🥥', 'Tomar agua de coco', 'agua de coco|coco', 'i:coco|p:beber:2.5&|s:beber|d:Agua de coco bien fría. Así se vive en la playa.'],
    ['palmera_sacudir', '🌴', 'Sacudir la palmera', 'palmera', 'x:palmera'],
    ['oir_mar', '🐚', 'Escuchar el mar en una concha', 'escucha el mar|oir el mar', 'i:concha|p:telefono:3&|s:ola|d:Shhh... se oye el mar adentro de la concha.'],
    ['conchas', '🐚', 'Buscar conchitas', 'concha|caracola', 'ir:0.3|p:buscar:2|p:agacharse:1|i:concha|p:alzar:1.5&|d:¡Mira esta conchita! Está bien bonita.'],
    ['estrella_mar', '⭐', 'Encontrar una estrella de mar', 'estrella de mar', 'ir:0.45|p:agacharse:1|i:estrellamar|p:alzar:2&|fx:estrellas:6|d:¡Una estrella de mar! La voy a regresar al agua.'],
    ['cangrejo_pellizco', '🦀', 'El cangrejo lo pellizca', 'pellizc|pinza', 'x:pellizco'],
    ['cangrejo_perseguir', '🦀', 'Perseguir al cangrejo', 'cangrejo|jaiba', 'x:cangrejo'],
    ['pescar', '🎣', 'Pescar', 'pesca|cana de pescar|pescado', 'x:pescar'],
    ['peces_ver', '🐟', 'Ver los peces saltar', 'peces|pececitos', 'fx:peces:5:mar|p:apuntar:2&|d:¡Mira, humano, peces voladores!'],
    ['botella', '🍾', 'Mensaje en una botella', 'botella|mensaje', 'ir:0.5|p:agacharse:1|i:mensaje|p:leer:1.5|x:botella'],
    ['delfin', '🐬', 'Ver un delfín', 'delfin', 'x:delfin'],
    ['ballena', '🐳', 'Ver una ballena', 'ballena', 'x:ballena'],
    ['barco_saludar', '⛵', 'Saludar al barco', 'barco|velero|lancha', 'p:saludar_lejos:3&|s:tren|d:¡Adiós, barquito! ¡Buen viaje!'],
    ['gaviota_roba', '🐦', 'La gaviota roba comida', 'gaviota', 'i:sandwich|x:gaviota_roba'],
    ['tortugas', '🐢', 'Rescatar tortuguitas', 'tortuga', 'x:tortugas'],
    ['atardecer_playa', '🌅', 'Ver el atardecer', 'atardecer|puesta de sol|ocaso', 'cam:atardecer:13|d:El sol se está metiendo en el mar. Qué bonito, humano.|p:sentado:6'],
    ['fogata', '🔥', 'Hacer una fogata', 'fogata|fuego|lumbre|hoguera', 'cam:noche:15|o:fogata:1|s:magia|d:Una fogata en la playa. Cuéntame algo, humano.|p:sentado:4'],
    ['malvaviscos', '🍡', 'Asar malvaviscos', 'malvavisco|bombon', 'cam:noche:13|o:fogata:1|i:malvavisco|p:apuntar:2.5|i:tostado|p:comer:2&|d:Doradito por fuera, suavecito por dentro.'],
    ['estrellas_playa', '🌌', 'Ver las estrellas', 'estrellas|luna', 'cam:noche:11|cam:fugaz:4|d:Hay muchísimas estrellas, humano. Y la más bonita eres tú.|p:acostado:5'],
    ['voleibol', '🏐', 'Jugar voleibol', 'voleibol|voley', 'b:aqui|b:arriba|p:saltar_aqui:0.8|b:arriba|p:saltar_aqui:0.8|b:arriba|d:¡Remate! Punto para Peach.'],
    ['pelota_playa', '⛱️', 'Lanzar la pelota de playa', 'pelota de playa', 'b:aqui|b:agarra|p:lanzar:0.8|b:lanza|d:¡Ahí te va la pelota, humano!'],
    ['ukulele', '🎶', 'Tocar el ukulele', 'ukulele', 'i:ukulele|m:playa|d:Una cancioncita hawaiana para ti, humano.|p:guitarra:5&|fx:notas:10|e:5|m:-'],
    ['hula_playa', '🌺', 'Bailar hula', 'hula|hawai|aloha', 'm:playa|d:¡Aloha, humano! Así se baila en Hawái.|p:hula:5&|fx:petalos:10|e:5|m:-'],
    ['escribir_arena', '✍️', 'Escribir en la arena', 'escribe|letras en la arena', 'x:escribir_arena'],
    ['hoyo', '🕳️', 'Hacer un hoyo', 'hoyo|excava|escarba', 'i:pala|ir:0.5|p:palear:3&|fx:arena:16:pies|s:arena:4:0.6|e:3|o:hoyo:1|d:¡Ya casi llego a China, humano!'],
    ['detector', '📡', 'Buscar con detector de metales', 'detector|metales|tesoro', 'i:detector|ir:0.3|s:tic:4:0.5|ir:0.7|s:ding|p:agacharse:1|fx:monedas:8:pies|d:¡Encontré una moneda! Ahora sí soy rico.'],
    ['sombrilla_cambiar', '⛱️', 'Abrir o cerrar la sombrilla', 'sombrilla|parasol', 'ir:sombrilla|p:alzar:1|o:sombrilla:!|s:whoosh|d:¡Listo!'],
    ['secarse', '🧻', 'Secarse con la toalla', 'secate|secarse', 'i:toalla|p:sacudete:2&|fx:gotas:12:cabeza|d:Ya quedé sequecito.'],
    ['lentes_sol', '🕶️', 'Ponerse lentes de sol', 'lentes|gafas|anteojos', 'i:lentes|p:presumir:3&|fx:chispas:6:cabeza|d:Con estos lentes me veo bien cool, ¿o no?'],
    ['sombrero', '👒', 'Ponerse sombrero', 'sombrero', 'i:sombrero|p:presumir:3&|d:Un sombrero para el sol. Muy elegante.'],
    ['salvavidas', '🛟', 'Ser salvavidas', 'salvavidas|rescate|socorro', 'i:silbato|p:silbar:1.2&|s:silbato|e:1.2|p:superheroe:2&|d:¡Yo te salvo, humano! Soy el salvavidas de la playa.'],
    ['tormenta', '⛈️', 'Tormenta en la playa', 'tormenta|rayo|trueno', 'cam:tormenta:13|i:paraguas|p:temblar:3&|d:¡Ay, qué tormenta! Vámonos debajo de la sombrilla.|e:3|ir:sombrilla'],
    ['marea', '🌊', 'Subir la marea', 'marea', 'cam:olagigante:6|s:ola|p:mojado:1.5&|d:La marea está subiendo, humano.'],
    ['carrera_playa', '🏃', 'Carrera por la orilla', 'carrera|corre en la orilla|correr en la playa|huellas', 'd:¡Corriendo en la orilla, como en las películas!|ir:0.15|ir:0.85|ir:0.5'],
    ['foto_playa', '📸', 'Tomar fotos de la playa', 'foto', 'i:camara|p:selfie:1.2|cam:flash:0.3|s:tic|e:0.6|cam:flash:0.3|s:tic|d:Una foto del mar para el recuerdo.'],
    ['meditar_playa', '🧘', 'Meditar con las olas', 'medita|relaja', 'cam:atardecer:9|d:Ommm... las olas me relajan mucho.|p:meditar:5&|s:ola'],
    ['angel_arena', '😇', 'Hacer un ángel de arena', 'angel', 'p:aleteo:2.5&|fx:arena:12:pies|d:Un ángel de arena. Bueno, un monito ángel.'],
  ];

  // ---------- ⚽ estadio ----------
  const futbol = [
    ['tiro_gol', '⚽', 'Tirar a gol', 'tira a gol|tiro a gol|mete (un )?gol|anota|dispara|chuta|patea a la porteria|tira\\b', 'x:tiro'],
    ['penal', '🥅', 'Tirar un penal', 'penal', 'x:penal'],
    ['chilena', '🦶', 'Gol de chilena', 'chilena|tijera', 'x:chilena'],
    ['cabezazo_gol', '🗣️', 'Gol de cabeza', 'cabezazo|gol de cabeza|remate de cabeza', 'x:cabezazo'],
    ['tiro_esquina', '🚩', 'Tiro de esquina', 'tiro de esquina|corner|saque de esquina', 'x:esquina'],
    ['tiro_libre', '🎯', 'Tiro libre con efecto', 'tiro libre|efecto|comba', 'x:tiro:libre'],
    ['media_cancha', '🚀', 'Gol de media cancha', 'media cancha|desde lejos|de lejos', 'x:tiro:lejos'],
    ['taquito', '👟', 'Gol de taquito', 'taquito|de taco', 'x:tiro:taquito'],
    ['rabona', '🌀', 'Gol de rabona', 'rabona', 'x:tiro:rabona'],
    ['travesano', '😬', 'Pegarle al travesaño', 'travesano|poste|palo', 'x:tiro:travesano'],
    ['autogol', '🙈', 'Meter un autogol', 'autogol', 'x:tiro:autogol'],
    ['hat_trick', '🎩', 'Meter tres goles', 'tres goles|hat ?trick|triplete', 'x:hat_trick'],
    ['portero', '🧤', 'Ser portero', 'portero|ataja|guardameta|arquero', 'x:portero'],
    ['tiro_humano', '🫵', 'Te tira a ti (atájala)', 'tirame|yo soy (el )?portero|yo tapo|yo atajo', 'x:tiro_humano'],
    ['dominadas_futbol', '🔁', 'Hacer dominadas', 'dominadas|domina el balon|jueguitos', 'h:cabecear'],
    ['driblar', '🌪️', 'Driblar entre conos', 'dribla|regatea|conos|zigzag|gambeta', 'x:conos'],
    ['bicicleta', '🚲', 'Hacer bicicletas', 'bicicleta', 'b:aqui|d:Bicicleta, bicicleta... ¡y se va!|p:bici:3|p:patada:0.4|b:patea'],
    ['sombrerito', '🎩', 'Hacer un sombrerito', 'sombrerito', 'b:aqui|p:patada:0.5|b:arriba|e:0.9|d:¡Sombrerito! Y por encima de la cabeza.|h:cabeza'],
    ['pase_humano', '🤝', 'Pasarle el balón al humano', 'pasamela|pase|dame el balon', 'b:aqui|p:patada:0.5|b:pase|d:¡Tuya, humano! Ahora tú.'],
    ['pase_largo', '📏', 'Pase largo', 'pase largo|centro|centra', 'b:aqui|p:patada:0.5|b:largo|d:¡Pase largo al otro lado!'],
    ['despeje', '🦵', 'Despejar el balón', 'despeja|reventala', 'b:aqui|p:patada:0.5|b:despeje|d:¡Fuera de aquí, balón!'],
    ['saque_banda', '🙌', 'Saque de banda', 'saque de banda|lateral|saca con las manos', 'b:aqui|b:agarra|p:saque:1|b:lanza|d:Saque de banda, bien hecho.'],
    ['festejo_rodillas', '🧎', 'Festejo de rodillas', 'de rodillas|deslizate|barrida', 'p:rodillas:1.5&|fx:hojas:10:pies|x:grito|d:¡Golazo y me deslizo!'],
    ['festejo_avion', '✈️', 'Festejo del avioncito', 'avioncito', 'p:avion:3&|ir:0.25|ir:0.6|d:¡Avioncito de gol!'],
    ['festejo_baile', '🕺', 'Bailar con la afición', 'baila con la aficion|festeja bailando', 'x:grito|m:baile|d:¡Esto es para mi afición!|p:floss:3|p:disco:3|m:-'],
    ['gritar_gol', '📢', 'Gritar gol', 'grita gol|gooo|gritalo', 'x:grito|s:gol|d:¡Gooooooool! ¡Golazo!|p:victoria:3'],
    ['copa', '🏆', 'Levantar la copa', 'copa|trofeo|campeon', 'i:trofeo|x:grito|cam:fiesta:5|s:fanfarria|d:¡Somos campeones, humano! ¡Campeones!|p:copa:3&|fx:confeti:30'],
    ['vuelta_olimpica', '🏅', 'Vuelta olímpica', 'vuelta olimpica', 'i:trofeo|x:grito|fx:confeti:20|d:¡Vuelta olímpica! Gracias, afición.|h:vueltas'],
    ['ola_aficion', '🙋', 'La ola de la afición', 'la ola|haz la ola|aficion', 'x:ola|d:¡La ola! ¡Todos juntos!|p:manos_arriba:3'],
    ['porra', '📣', 'Cantar con la porra', 'porra|barra|cantico|vamos peach', 'x:grito|i:tambor|d:¡Pe-ach! ¡Pe-ach! ¡Pe-ach!|p:tambor:3&|s:tambor:6:0.45'],
    ['bandera_equipo', '🚩', 'Ondear la bandera', 'bandera', 'i:bandera|x:grito|d:¡Arriba el Peach FC!|p:alzar:4'],
    ['trompeta', '🎺', 'Tocar la trompeta', 'trompeta|vuvuzela|corneta', 'i:trompeta|p:trompeta:3&|s:fanfarria|d:¡Tururú! Que empiece el partido.'],
    ['silbatazo', '🏁', 'Silbatazo inicial', 'silbatazo|que empiece|inicia el partido|arranca el partido', 'i:silbato|p:silbar:1.5&|s:silbato|x:grito|d:¡Que empiece el partido!'],
    ['final_partido', '🔚', 'Silbatazo final', 'final del partido|termina el partido|se acabo el partido', 'i:silbato|p:silbar:1.5&|s:silbato:3:0.45|e:1.5|x:final'],
    ['tarjeta_amarilla', '🟨', 'Sacar tarjeta amarilla', 'amarilla', 'i:amarilla|p:tarjeta:2&|s:silbato|d:¡Tarjeta amarilla por portarse mal!'],
    ['tarjeta_roja', '🟥', 'Sacar tarjeta roja', 'roja|expulsa', 'i:roja|p:tarjeta:2&|s:silbato|s:ooh|d:¡Roja directa! A las regaderas.'],
    ['volado', '🪙', 'Echar un volado', 'volado|aguila o sol|cara o cruz', 'i:moneda|p:lanzar:0.8|fx:monedas:1:mano|e:0.8|x:volado'],
    ['var', '📺', 'Revisar el VAR', '\\bvar\\b|revisa la jugada|repeticion', 'an:marcador:brilla:2|d:Momento, momento... vamos a revisar el VAR.|p:var:2.5|x:var'],
    ['fuera_lugar', '🚩', 'Fuera de lugar', 'fuera de lugar|offside', 'i:bandera|p:alzar:2&|s:silbato|d:¡Fuera de lugar! Estaba adelantado.'],
    ['fue_mano', '✋', 'Marcar mano', 'fue mano|marca mano|mano en el area', 'i:silbato|p:silbar:1|s:silbato|d:¡Fue mano! Eso es penal.|p:apuntar:1.5'],
    ['lesion', '🤕', 'Fingir una lesión', 'finge|lesion|teatro|tirate', 'p:estirada:0.8|d:¡Ay, ay, mi patita! Árbitro, ¿no vio?|p:acostado:2.5&|fx:sudor:4:cabeza|e:2.5|p:saltar_aqui:0.6|d:Ya, ya, ya estoy bien.'],
    ['calentar', '🔥', 'Calentar antes del partido', 'calienta|calentamiento', 'd:Hay que calentar para no lastimarse.|p:sentadillas:2|p:estirate:2|p:marcha:2'],
    ['agua_deportiva', '🥤', 'Tomar agua', 'agua|hidratate|sed', 'i:botella|p:beber:2&|s:beber|d:Hay que hidratarse, humano. Agüita.'],
    ['entrevista', '🎙️', 'Entrevista después del partido', 'entrevista|declaraciones|prensa', 'i:microfono|cam:flash:0.2|d:Fue un partido difícil, pero el equipo dio todo. Gracias a mi humano.|p:sostener:3'],
    ['autografos', '✍️', 'Firmar autógrafos', 'autografo|firma', 'i:pluma|p:escribir:2.5&|s:escribir:3:0.6|cam:flash:0.2|d:Para mi humano favorito, con cariño, Peach.'],
    ['luces_estadio', '💡', 'Prender las luces del estadio', 'luces|reflector|partido de noche', 'cam:noche:15|o:luces:1|s:luz|d:¡Partido nocturno! Qué ambiente.'],
    ['fuegos_estadio', '🎆', 'Fuegos artificiales', 'fuegos artificiales|cohetes|pirotecnia', 'cam:noche:10|fx:fuegos:6:cielo|x:grito|d:¡Fuegos artificiales! ¡Qué fiesta!|p:senala_arriba:3'],
    ['marcador_ver', '🔢', '¿Cómo va el marcador?', 'marcador|como vamos|quien va ganando|cuanto van', 'x:marcador'],
    ['marcador_cero', '0️⃣', 'Reiniciar el marcador', 'reinicia|empezar de nuevo|marcador a cero|borra el marcador', 'o:peach:0|o:humano:0|an:marcador:brilla:1|s:ding|d:Marcador a cero. ¡Empezamos de nuevo!'],
    ['himno', '🎵', 'Cantar el himno', 'himno', 's:fanfarria|d:La la la... me sé la tonada, no la letra.|p:saludo_militar:4'],
    ['mascota_equipo', '🦁', 'Ser la mascota del equipo', 'mascota', 'p:musculos:2|x:grito|d:¡Soy la mascota oficial del Peach FC!|p:victoria:2'],
  ];

  // ---------- 🧸 cuarto de juguetes ----------
  const juguetes = [
    ['torre_tumbar', '💥', 'Tumbar la torre', 'tumba|derrumba|tira la torre', 'x:tumbar'],
    ['casita_bloques', '🏠', 'Casita de bloques', 'casita|casa de bloques', 'x:torre:casita'],
    ['torre_bloques', '🧱', 'Construir una torre', 'torre|bloque|construye|cubitos|apila', 'x:torre'],
    ['tren_prender', '🚂', 'Prender el trencito', 'tren|chu chu', 'ir:0.5|p:apuntar:0.6|o:tren:!|s:tren|d:¡Chu chu! ¡Todos a bordo!'],
    ['estrellita', '⭐', 'Tocar "Estrellita"', 'estrellita|donde estas', 'x:xilofono:estrellita'],
    ['xilofono_tocar', '🎹', 'Tocar el xilófono', 'xilofono|marimba|toca una cancion', 'x:xilofono'],
    ['caja_sorpresa', '🤡', 'Caja sorpresa', 'caja sorpresa|caja de sorpresa|payaso|resorte', 'x:caja'],
    ['resbaladilla', '🛝', 'Bajar por la resbaladilla', 'resbaladilla|tobogan|resbal', 'x:resbaladilla'],
    ['escondidas', '🙈', 'Esconderse en las pelotas', 'escond', 'x:alberca:esconder'],
    ['alberca_saltar', '🟦', 'Brincar a la alberca de pelotas', 'alberca|piscina', 'x:alberca'],
    ['guerra_pelotas', '🔴', 'Guerra de pelotitas', 'guerra de pelotas|lanza pelotitas|avienta pelotas', 'ir:alberca|d:¡Toma, toma! ¡Guerra de pelotitas!|p:lanzar:0.6|fx:pelotitas:12:alberca|s:pop|p:lanzar:0.6|fx:pelotitas:12:alberca|s:pop'],
    ['osito_abrazar', '🧸', 'Abrazar al osito', 'osito|\\boso\\b|peluche', 'ir:oso|an:oso:abrazo:1|i:osito|p:abrazar:3&|fx:corazones:8|d:¡Señor Osito! Te extrañé.'],
    ['te_osito', '🫖', 'Fiesta de té con el osito', 'fiesta de te|tomar el te|\\bte\\b', 'i:taza|ir:oso|d:¿Más té, señor Osito? Con dos terrones, claro.|p:beber:2|p:reverencia:1.5'],
    ['doctor', '🩺', 'Jugar al doctor', 'doctor|medico|enfermer|curar', 'i:estetoscopio|ir:oso|d:A ver, señor Osito, diga aaah. Usted está muy sano.|p:sostener:3'],
    ['robot_bailar', '🤖', 'Bailar con el robot', 'robot', 'o:robot:1|s:robot|d:Bip bup. ¡El robot y yo somos un equipo!|p:baila_robot:4|o:robot:0'],
    ['robot_armar', '🦾', 'Construir un robot', 'construye un robot|arma un robot', 'p:tocar_teclas:2.5&|fx:bloques:8:pies|s:tic:6:0.3|e:2.5|o:robot:1|s:robot|d:¡Construí un robot! Se llama Bip.|e:2|o:robot:0'],
    ['dino_rugir', '🦖', 'El dinosaurio ruge', 'dinosaurio|dino|rugido|rawr', 'an:dino:ruge:1.2|s:rugido|p:asustado:1|d:¡Ay! Ese dinosaurio sí da miedo.'],
    ['dino_jugar', '🦕', 'Jugar a los dinosaurios', 'juega con el dino|monitosaurio', 'ir:dino|s:rugido|d:¡Rawr! Soy un monitosaurio.|p:zombi:2'],
    ['cohete_lanzar', '🚀', 'Lanzar el cohete', 'cohete|despega|espacio|cuenta regresiva', 'd:Tres, dos, uno... ¡despegue!|p:contar:2|an:cohete:vuela:4|s:cohete|cam:tiembla:0.5|e:1.5|fx:fuegos:3:cielo'],
    ['trompo', '🌀', 'Bailar el trompo', 'trompo|peonza', 'p:lanzar:0.7|x:trompo'],
    ['yoyo', '🪀', 'Jugar con el yoyo', 'yoyo|yo yo', 'i:yoyo|d:Arriba, abajo, arriba, abajo. ¡Soy campeón del yoyo!|p:sostener:4'],
    ['carrito', '🏎️', 'Carrito de control remoto', 'carrito|carro|control remoto|carreras', 'i:control|p:tocar_teclas:4&|x:carrito'],
    ['pizarron_borrar', '🧽', 'Borrar el pizarrón', 'borra', 'ir:pizarron|p:barrer:1.5&|an:pizarron:borra:1|e:1|o:dibujo:0|fx:polvo:6:pizarron|d:Pizarrón limpio para dibujar otra cosa.'],
    ['nombre_pizarron', '🔤', 'Escribir su nombre', 'tu nombre|escribe peach', 'ir:pizarron|p:pintar:2&|o:dibujo:4|an:pizarron:dibuja:1.5|s:escribir:3:0.5|d:P, E, A, C, H. ¡Peach!'],
    ['pizarron_dibujar', '🖍️', 'Dibujar en el pizarrón', 'pizarron|dibuja|gis|pinta algo', 'x:pizarron'],
    ['globo', '🎈', 'Inflar un globo', 'globo|infla', 'x:globo'],
    ['reventar_globos', '💥', 'Reventar globos', 'revienta|reventar', 'fx:globos:8:todo|e:1.2|s:reventar|fx:confeti:20:cielo|s:reventar|p:asustado:0.8|d:¡Pum! ¡Pum! Qué divertido.'],
    ['burbujas_maquina', '🫧', 'Máquina de burbujas', 'burbuja', 'fx:burbujas:30:todo|s:burbujas|d:¡Cuántas burbujas! Hay que reventarlas todas.|p:aplaudir:2'],
    ['mago', '🎩', 'Truco de magia', 'magia|mago|truco|abracadabra|conejo', 'i:gorro_mago|p:alzar:1|fx:magia:20:cabeza|s:magia|x:conejo'],
    ['pirata', '🏴‍☠️', 'Disfrazarse de pirata', 'pirata', 'i:pirata|d:¡Arrr! Soy el capitán Peach, terror de los siete mares.|p:presumir:2|p:boxeo:2'],
    ['rey', '👑', 'Ser el rey de los juguetes', 'rey|corona|principe|reina', 'i:corona|s:fanfarria|d:Yo, el rey Peach, declaro este cuarto lleno de diversión.|p:presumir:3&|fx:estrellas:8'],
    ['caballito', '🐴', 'Montar el caballito', 'caballito|caballo|arre', 'i:caballito|d:¡Arre, caballito! ¡Yija!|p:caballito:3&|ir:0.2|ir:0.8|s:paso:6:0.25'],
    ['tambor', '🥁', 'Tocar el tambor', 'tambor|bateria', 'i:tambor|p:tambor:3&|s:tambor:8:0.35|d:¡Pum, pum, pum! Soy el baterista.'],
    ['maracas', '🪇', 'Tocar las maracas', 'maraca', 'i:maracas|p:maracas:3&|s:maraca:8:0.3|fx:notas:8|d:¡Chiqui chiqui chiqui! ¡A bailar!'],
    ['banda', '🎺', 'Hacer una banda', 'banda|orquesta|concierto', 'm:juguetes|i:tambor|p:tambor:2&|s:tambor:5:0.4|e:2|i:maracas|p:maracas:2&|s:maraca:5:0.4|e:2|i:trompeta|p:trompeta:2&|s:fanfarria|e:2|m:-|s:aplauso|fx:confeti:16|d:¡Gracias, gracias! La banda de un solo monito.'],
    ['cajita_musical', '🎶', 'Cajita musical', 'cajita musical|caja de musica|bailarina', 's:cajita|d:Mi cajita musical. Bailo como bailarina.|p:ballet:4&|fx:notas:8'],
    ['domino', '🁢', 'Efecto dominó', 'domino|fichas', 'x:domino'],
    ['cubo', '🧩', 'Armar el cubo de colores', 'rubik|cubo', 'i:cubo|p:tocar_teclas:3&|s:tic:8:0.3|e:3|fx:estrellas:6:mano|d:¡Listo! Lo armé en tres segundos. Récord mundial.'],
    ['rompecabezas', '🧩', 'Armar un rompecabezas', 'rompecabezas|puzzle', 'p:agacharse:1|p:tocar_teclas:2.5&|fx:bloques:6:pies|s:tic:5:0.4|e:2.5|fx:estrellas:8|d:¡La última pieza! Es un dibujo de un plátano.'],
    ['plastilina', '🟣', 'Jugar con plastilina', 'plastilina|moldea', 'i:plastilina|p:tocar_teclas:3&|d:Hice una víbora. Bueno, es lo único que me sale.'],
    ['canicas', '🔵', 'Jugar canicas', 'canica', 'p:agacharse:1|fx:pelotitas:10:pies|s:tic:5:0.2|d:¡Le di a la canica azul!'],
    ['avion_juguete', '✈️', 'Avión de papel', 'avion', 'i:avion|p:lanzar:0.8|x:avion_vuela'],
    ['telescopio', '🔭', 'Mirar por el telescopio', 'telescopio|planeta', 'i:telescopio|cam:noche:8|d:Veo la luna, veo Saturno... ¡y un plátano espacial!|p:mirar_lejos:3&|fx:estrellas:8:cielo'],
    ['proyector', '🌌', 'Proyector de estrellas', 'proyector|lamparita|luz de noche', 'cam:noche:12|fx:estrellas:6|d:Mi lamparita de estrellas. Qué bonito se ve todo.'],
    ['movil_girar', '🪐', 'Girar el móvil del techo', 'movil|carrusel', 'an:movil:gira:3|s:cajita|d:¡Mira cómo giran los planetas!|p:senala_arriba:2'],
    ['ordenar', '🧺', 'Ordenar los juguetes', 'ordena|recoge|guarda los juguetes|limpia', 'o:torre:0|o:caja:0|o:tren:0|o:dibujo:0|p:barrer:2&|fx:chispas:12|ir:0.3|ir:0.7|d:¡Todo en su lugar! Un monito ordenado.'],
    ['contar', '🔢', 'Contar juguetes', 'cuenta|contar|numeros', 'd:Uno, dos, tres, cuatro, cinco. ¡Cinco juguetes favoritos!|p:contar:4&|s:xilofono:5:0.6'],
    ['fiesta_juguetes', '🎉', 'Fiesta de juguetes', 'fiesta', 'cam:disco:8|m:baile|o:robot:1|o:tren:1|fx:confeti:20|d:¡Fiesta en el cuarto de juguetes!|p:disco:3|p:floss:3|o:robot:0|m:-'],
    ['titeres', '🎭', 'Teatro de títeres', 'titere|marioneta|teatro', 'i:osito|cam:foco:6|d:Hola, soy el señor Osito, y hoy les contaré un cuento.|p:sostener:3|p:reverencia:1.5|s:aplauso'],
    ['pelota_saltarina', '🔴', 'Pelota saltarina', 'pelota saltarina|super pelota|rebota', 'b:aqui|b:agarra|p:lanzar:0.6|b:rebota|d:¡Boing, boing! ¡Esta pelota no se detiene!'],
  ];

  const FUNCIONES = { habitacion, jardin, playa, futbol, juguetes };

  // ---------- frases de las funciones especiales (también se graban con su voz) ----------
  const DICE = {
    yaEstamos: ['¡Pero si ya estamos aquí, humano!', 'Ya estamos aquí, ji, ji.', '¡Aquí mismo estamos!'],
    golTuyo: ['¡Gol tuyo! Ni la vi venir.', '¡Hum! Me metiste gol, humano.', '¡Qué golazo! Pero te voy a ganar.'],
    cama: ['Buenas noches, humano. Que sueñes bonito.', 'Me voy a mi camita. Zzz...'], despierto: ['¡Ya desperté! Qué rico dormí.'],
    ventana: { dia: '¡Hace un día precioso, humano! Ideal para jugar.', atardecer: 'El cielo está naranja. Ya se está metiendo el sol.', noche: 'Ya salió la luna. Mira cuántas estrellitas.', amanecer: 'Está amaneciendo. ¡Buenos días, mundo!' },
    canal: ['¡Caricaturas! Mis favoritas.', 'Uy, pura estática.', 'Barras de colores. Qué programa tan raro.', '¡Fútbol! Vamos, vamos.', '¡Mira, humano, salgo yo en la tele!', '¡Un videojuego! Pásame el control.', 'Las noticias... qué aburrido.'],
    cama_brinca: ['¡Wiii! ¡La cama es un trampolín!'],
    ovejas: ['Una ovejita...', 'Dos ovejitas...', 'Tres ovejitas... zzz...'],
    debajo: [['platano', '¡Un plátano! Lo había perdido hace una semana.'], ['galleta', 'Una galleta... todavía se ve comestible.'], ['moneda', '¡Una moneda! Soy rico.'], ['osito', '¡Mi osito! Aquí estabas.'], ['bota', 'Una bota vieja. ¿De quién será?'], ['libro', 'Mi libro de cuentos favorito.']],
    pared: ['¡Ahora mi cuarto es color durazno, como yo!', '¡Azul cielo! Se ve bien tranquilo.', '¡Verde menta! Fresquecito.', '¡Morado lila! Muy elegante.', '¡Amarillo sol! Qué alegre.'],
    sombras: ['¡Mira, humano, un conejito de sombra!'],
    regalo: [['platano', '¡Un plátano dorado! El mejor regalo del mundo.'], ['yoyo', '¡Un yoyo nuevo! Gracias, humano.'], ['osito', '¡Otro osito de peluche! Ya tengo dos.'], ['corona', '¡Una corona! Ahora soy el rey Peach.'], ['cubo', '¡Un cubo de colores! A ver si lo armo.']],
    arbol: ['¡Lluvia de duraznos!', 'Ya no quedan duraznos. Hay que esperar a que crezcan.'], durazno: ['¡Mmm, durazno! Como yo, pero más jugoso.'],
    columpio: ['¡Más alto, más alto!', '¡Wiii! ¡Me encanta columpiarme!'], trepar: ['¡Soy un monito de verdad! Desde aquí veo todo el jardín.'], bajar: ['¡Ahí voy para abajo!'],
    colgado: ['¡Mira, humano, colgado como mono!'], esconde: ['¿Dónde está Peach? ¡No me ves, no me ves!', '¡Aquí estoy! Me encontraste.'],
    mariposa: ['¡La atrapé! Ahora la suelto. ¡Vuela, mariposita!'], papalote: ['¡Más alto, papalote, más alto!'], mortal: ['¡Triple mortal! ¿Viste eso, humano?'],
    tesoro: ['¡Un tesoro! Monedas de oro para comprar plátanos.'], caracol: ['Hola, señor Caracol. ¿A dónde va tan despacito?'], avion: ['¡Vuela, avioncito, vuela!'],
    nadar: ['¡Al agua, patos! ¡Qué fresquita está!', '¡Mírame nadar, humano!'], flotar: ['Ahh, flotando como un patito.'], bucear: ['Voy a ver qué hay bajo el agua...', '¡Vi un pez payaso! Y me saludó.'],
    clavado: ['¡Clavado de campeonato!'], burbujas_mar: ['Blub, blub, blub. Hago burbujitas.'], salir_mar: ['Ya salí. Qué rico estuvo el mar.'],
    surf: ['¡Mira, humano, estoy surfeando!', '¡Agarré la ola perfecta!'], olas: ['¡Ahí viene una! ¡Salta!', '¡Wiii!', '¡Otra más!'],
    enterrado: ['Solo se me ve la cabeza. ¡Soy una cabeza de arena!', '¡Ya salí! Tengo arena hasta en las orejas.'],
    cangrejo: ['¡Ven acá, cangrejito!', '¡Es muy rápido!'], pellizco: ['¡Auch! ¡Me pellizcó la colita!'],
    palmera: ['¡Auch! Un coco me cayó en la cabeza.', '...pero ahora tengo agua de coco.', 'Ya no quedan cocos.'],
    pesca: [['pez', '¡Un pez! Lo voy a regresar al agua.'], ['bota', '¡Una bota vieja! Qué mala suerte.'], ['alga', 'Puras algas... otra vez.'], ['estrellamar', '¡Una estrella de mar!']], pesca0: ['Shhh, que no se espanten los peces.'],
    botella: ['Dice: el tesoro está debajo de la palmera.', 'Dice: hola, soy otro monito, ¿quieres ser mi amigo?', 'Dice: cómete tus verduras. Qué mensaje tan raro.', 'Dice: eres increíble, quien sea que lea esto.'],
    delfin: ['¡Un delfín, humano! ¡Mira cómo salta!'], ballena: ['¡Una ballena! Está echando agua por la cabeza.'], gaviota: ['¡Oye! ¡Esa gaviota se llevó mi sándwich!'],
    tortugas: ['¡Corran, tortuguitas, al mar!'], arena: [['PEACH', '¡Escribí mi nombre en la arena!'], ['HOLA', '¡Escribí hola en la arena!'], ['TE QUIERO', 'Te escribí algo en la arena, humano.'], ['@', 'Un corazón en la arena para ti.']],
    tiro: ['¡Ahí va el tiro!', '¡Chuta, Peach, chuta!'], gol: ['¡Gooool! ¡Golazo, humano!', '¡Gol de Peach! ¡Qué belleza!', '¡Adentro! ¡Gooool!'], fallo: ['¡Uy! Casi.', '¡Noooo! Pasó rozando.'],
    poste: ['¡Uyyy! ¡Al travesaño!'], autogol: ['¡Ups! Autogol. Ese cuenta para ti, humano.'], penal: ['Penal. Concentración total...', '¡Noooo! La mandé a las nubes.'],
    chilena: ['¡De chilena! ¿Viste eso?'], cabezazo: ['¡Con la cabeza! ¡Gol!'], esquina: ['Tiro de esquina... ¡centro!'], hattrick: ['¡Tres goles! ¡Hat-trick, humano!'],
    portero: ['¡Ahí viene el tiro! ¡Lo tapo!', '¡Atajadón! Nadie me mete gol.', '¡Me la metieron! Ni modo.'], humano: ['¡Atájala, humano!', '¡Qué buena atajada, humano!', '¡Gol de Peach! Te gané.'],
    conos: ['¡Uno, dos, tres conos! ¡Qué control!'], ola: ['¡La ola! ¡Todos juntos!'],
    final: ['¡Ganamos, humano! ¡Qué partidazo!', '¡Empate! Fue un partido muy parejo.', '¡Perdimos! Pero jugamos con el corazón.'], volado: ['¡Salió águila!', '¡Salió sol!'],
    var: ['El VAR dice que... ¡sí fue gol!', 'El VAR dice que no fue nada. Sigan jugando.'],
    torre: ['¡Mira qué torre tan alta, humano!', '¡Una casita de bloques! Bueno, se parece a una torre.'], tumbar: ['¡Cataplum! Se cayó todo.', 'No hay torre que tumbar. Primero hay que construirla.'],
    xilofono: ['Una cancioncita para ti, humano.', '¡Estrellita, dónde estás!'], caja: ['¡Aaah! ¡Siempre me asusta ese payaso!', 'Adentro, payasito. A dormir.'],
    resbaladilla: ['¡Wiii! ¡Otra vez, otra vez!'], alberca: ['¡Estoy nadando en pelotas!', '¿Dónde estoy? ¡No me encuentras!', '¡Aquí estoy!'],
    pizarron: { sol: '¡Un sol bien brillante!', casa: 'Esta es mi casa. Bueno, una casa.', corazon: 'Un corazón para ti, humano.', PEACH: 'Escribí mi nombre. P, E, A, C, H.', platano: '¡Un plátano! Mi fruta favorita.', flor: 'Una florecita para el pizarrón.', carita: 'Una carita feliz como tú.', estrella: 'Una estrella fugaz.', gato: 'Un gatito. Miau.', cohete: 'Un cohete espacial. ¡Fiuuu!', arcoiris: 'Un arcoíris de colores.', mono: '¡Un autorretrato! Soy yo.', pez: 'Un pececito que nada.', nube: 'Una nube que llueve.', arbol: 'Un árbol con duraznos.' },
    globo: ['¡Pum! Lo inflé demasiado.'], trompo: ['¡Mira cómo gira mi trompo!'], carrito: ['¡Rum, rum! ¡Ese carrito es rapidísimo!'], domino: ['¡Mira cómo se caen todas en cadena!'], conejo: ['¡Tarán! Saqué un conejo del sombrero.'],
  };

  // ---------- funciones especiales: lógica propia (A = lo que Peach puede hacer, lo pone monito.html) ----------
  const al = (l) => l[Math.floor(Math.random() * l.length)];
  const DOODLE_RE = { sol: 'sol', casa: 'casa', corazon: 'corazon', PEACH: 'nombre|peach', platano: 'platano', flor: 'flor', carita: 'carita|cara', estrella: 'estrella', gato: 'gato', cohete: 'cohete', arcoiris: 'arcoiris', mono: 'mono|ti mismo|autorretrato', pez: 'pez|pescado', nube: 'nube', arbol: 'arbol' };
  const X = {
    // 🛏️
    async cama(A) {
      await A.irA('cama'); if (!A.vivo()) return;
      A.o('luz', 0); A.s('luz'); A.estado('enCama', true); A.di(al(DICE.cama));
      A.poseYa(() => ({ r: -90, y: 10, o: 1 }), 14);
      for (let i = 0; i < 4 && A.vivo(); i++) { await A.espera(3); if (!A.vivo()) return; A.fx('zzz', 1, 'cabeza'); if (i % 2) A.s('ronquido'); }
      await A.espera(1.5); if (!A.vivo()) return;
      A.estado('enCama', false); A.o('luz', 1); A.s('despertador'); await A.pose('estirate', 2); A.di(al(DICE.despierto));
    },
    async ventana(A) { await A.irA('ventana'); A.o('cortinas', 1); A.poseYa('de_espaldas', 3.5); A.di(DICE.ventana[A.fase()] || DICE.ventana.dia); await A.espera(3.5); },
    async canal(A) { A.di(DICE.canal[A.est.canal % DICE.canal.length]); await A.pose('sentado_tele', 3); },
    async hora(A) {
      const d = new Date(), h = d.getHours(), m = d.getMinutes(), h12 = h % 12 || 12, parte = h < 12 ? 'de la mañana' : h < 19 ? 'de la tarde' : 'de la noche';
      const txt = `${h12 === 1 ? 'Es la una' : `Son las ${h12}`}${m === 0 ? ' en punto' : m === 30 ? ' y media' : ` y ${m}`} ${parte}, humano.`;
      A.an('reloj', 'mira', 0.6); A.poseYa('apuntar', 2); A.di(txt, window.PEACH_HORA?.()); await A.espera(2);
    },
    async saltar_cama(A) {
      await A.irA('cama'); if (!A.vivo()) return; A.o('cama', 0); A.di(al(DICE.cama_brinca));
      for (let i = 0; i < 5 && A.vivo(); i++) { A.s('boing'); await A.pose((t, u) => ({ y: 12 + Math.sin(u * Math.PI) * 24, a: 150, b: 150, cara: i > 2 ? 'feliz' : undefined }), 0.55); }
      A.fx('plumas', 10, 'cama');
    },
    async ovejas(A) {
      A.o('luz', 0); A.cam('noche', 11); const S = A.S, sx = A.W * 0.5;
      A.dibuja((g, M) => { for (let i = -6; i <= 6; i += 3) M.R(g, sx + i, S - 6, 1, 8, '#e8d6b4'); M.R(g, sx - 7, S - 4, 15, 1, '#e8d6b4'); }, 9);
      for (let i = 0; i < 3 && A.vivo(); i++) { A.bicho('oveja', { y: S + 2, salto: sx }); A.di(DICE.ovejas[i]); await A.espera(2.6); }
      if (!A.vivo()) return; A.fx('zzz', 2, 'cabeza'); A.s('ronquido'); await A.pose('acostado', 3);
    },
    async debajo_cama(A) {
      await A.irA('cama'); await A.pose('buscar', 2.2); if (!A.vivo()) return; const [it, frase] = al(DICE.debajo);
      A.item(it); A.fx('polvo', 6, 'pies'); A.di(frase); await A.pose('alzar', 2);
    },
    async pared(A) {
      const t = A.texto, idx = /azul|celeste|cielo/.test(t) ? 1 : /verde|menta/.test(t) ? 2 : /morad|lila|violeta/.test(t) ? 3 : /amarill/.test(t) ? 4 : /durazno|naranja|rosa/.test(t) ? 0 : (A.est.pared + 1) % 5;
      A.cam('flash', 0.4); A.s('magia'); A.o('pared', idx); A.di(DICE.pared[idx]); await A.pose('presumir', 2);
    },
    async sombras(A) {
      await A.irA('lampara'); A.o('luz', 1); A.cam('noche', 8); A.di(al(DICE.sombras)); const x0 = A.cosa('lampara').x + 16, y0 = A.S - 70;
      A.dibuja((g, M, t) => { const c = 'rgba(30,20,40,.55)', ore = Math.sin(t * 5) > 0 ? 1 : 0; M.E(g, x0, y0 + 8, 7, 5, c); M.E(g, x0 + 6, y0 + 4, 4, 3.5, c); M.R(g, x0 + 4, y0 - 6 + ore, 2, 8, c); M.R(g, x0 + 7, y0 - 5 - ore, 2, 7, c); M.R(g, x0 - 2, y0 + 12, 2, 6, c); M.R(g, x0 + 3, y0 + 12, 2, 6, c); }, 7);
      await A.pose((t) => ({ a: 150, b: 150 + Math.sin(t * 5) * 10 }), 6);
    },
    async regalo(A) { const [it, frase] = al(DICE.regalo); A.item(it); A.di(frase); await A.pose('alzar', 2.2); },
    // 🌳
    async sacudir_arbol(A) {
      const arbol = A.cosa('arbol'); await A.ir(arbol.x - 12); if (!A.vivo()) return;
      A.an('arbol', 'sacude', 1.3); A.s('viento'); A.fx('hojas', 12, { x: arbol.x - 6, y: arbol.y + 12 }, { ancho: 40 });
      await A.pose('empujar', 1.2); if (!A.vivo()) return;
      if (A.est.frutas <= 0) { A.di(DICE.arbol[1]); await A.pose('encogerse_hombros', 1.5); return; }
      A.o('frutas', '-'); const yf = arbol.y + 18, xf = A.mono.x;
      A.dibuja((g, M, t, u) => M.pon(g, M.ITEMS.durazno, xf - 3 + 6, yf + (A.manoY() - yf) * u * u), 0.7); A.s('golpecito'); A.di(DICE.arbol[0]);
      await A.espera(0.7); A.item('durazno'); A.s('pop'); await A.pose('comer', 2.2); A.s('comer');
    },
    async columpio(A) {
      const c = A.cosa('columpio'), piv = { x: c.x, y: c.y }, largo = A.S - 20 - piv.y; await A.ir(c.x); if (!A.vivo()) return;
      A.di(al(DICE.columpio)); let ultimo = 0;
      A.estado('columpio', { x: c.x, y: A.S - 20 });
      await A.pose((t, u) => {
        const amp = 0.75 * Math.min(1, u * 3) * Math.min(1, (1 - u) * 4), th = Math.sin(t * 2.4) * amp, sx = piv.x + Math.sin(th) * largo, sy = piv.y + Math.cos(th) * largo;
        A.mono.columpio = { x: sx, y: sy }; if (Math.sign(Math.cos(t * 2.4)) !== ultimo) { ultimo = Math.sign(Math.cos(t * 2.4)); if (amp > 0.2) A.s('columpio', { vol: 0.6 }); }
        return { x: sx - A.mono.x, y: A.S + 3 - sy, r: th * 57, a: 165, b: 165, cara: amp > 0.5 ? 'feliz' : undefined };
      }, 8);
    },
    async trepar(A) {
      const ar = A.cosa('arbol'), tronco = ar.x + 4, rama = A.Y.rama, sube = A.S - rama + 4; await A.ir(tronco - 6); if (!A.vivo()) return;
      await A.pose((t, u) => ({ y: u * sube, x: 6 * u, a: 165 + Math.sin(t * 8) * 15, b: 165 - Math.sin(t * 8) * 15 }), 2.4); if (!A.vivo()) return;
      A.di(al(DICE.trepar)); A.fx('hojas', 6, 'cabeza');
      await A.pose((t) => ({ y: sube, x: 6 - 10, sy: 0.8, a: -20, b: 150 + Math.sin(t * 4) * 15, cara: 'feliz' }), 5); if (!A.vivo()) return;
      A.di(al(DICE.bajar)); A.s('salto'); await A.pose((t, u) => ({ y: sube * (1 - u * u), x: -4 * (1 - u), a: 160, b: 160 }), 0.7); A.fx('polvo', 8, 'pies'); A.s('paso');
    },
    async colgarse(A) {
      const ar = A.cosa('arbol'), rama = A.Y.rama, x = Math.max(28, ar.x - 26); await A.ir(x); if (!A.vivo()) return;
      const alto = A.S - rama - 50; A.s('salto'); await A.pose((t, u) => ({ y: alto * u, a: 178, b: 178 }), 0.5); if (!A.vivo()) return;
      A.di(al(DICE.colgado)); await A.pose((t) => ({ y: alto, a: 178, b: 178, r: Math.sin(t * 2.2) * 9, x: Math.sin(t * 2.2) * 3 }), 4.5); if (!A.vivo()) return;
      await A.pose((t, u) => ({ y: alto * (1 - u * u), a: 150, b: 150 }), 0.5); A.fx('polvo', 6, 'pies'); A.s('paso');
    },
    async esconder_arbol(A) {
      const ar = A.cosa('arbol'); await A.ir(ar.x + 4); if (!A.vivo()) return;
      A.estado('trasArbol', true); A.di(DICE.esconde[0]); await A.pose((t) => ({ sx: 0.9, q: Math.floor(t * 0.7) % 2 ? 'i' : 'd' }), 4); if (!A.vivo()) return;
      A.estado('trasArbol', false); A.s('sorpresa'); A.di(DICE.esconde[1]); await A.pose('saltar_aqui', 0.7);
    },
    async mariposas(A) {
      const mp = A.bichos('mariposa')[0]; if (mp) await A.ir(mp.x); if (!A.vivo()) return;
      A.s('whoosh'); await A.pose('lanzar', 0.8); A.fx('estrellas', 8, 'mano'); A.di(DICE.mariposa[0]); await A.pose('alzar', 2);
    },
    async pajarito(A) { A.bicho('pajarito', { quedate: 5 }); await A.espera(0.5); },
    async papalote(A) {
      A.item('cometa'); A.di(al(DICE.papalote)); const k = { x: A.mono.x, y: A.S - 30 }; A.estado('cometa', k);
      const t0 = A.t; let fin = false; A.alCuadro(() => { if (fin) return; const u = Math.min(1, (A.t - t0) / 2.5); k.x = A.manoX() + 34 * u + Math.sin(A.t * 0.9) * 8; k.y = A.S - 30 - (A.S - 50) * 0.7 * u + Math.sin(A.t * 1.7) * 6; });
      A.poseYa('cometa', 9); await A.ir(0.35); await A.ir(0.65); await A.espera(2); fin = true;
    },
    async trampolin_mortal(A) { A.mono.mortales = 4; A.di(DICE.mortal[0]); await A.h('trampolin'); },
    async tesoro(A) { A.fx('monedas', 16, 'pies'); A.s('acierto'); A.item('moneda'); A.di(DICE.tesoro[0]); await A.pose('copa', 2); },
    async caracol(A) {
      let b = A.bichos('caracol')[0]; if (!b) b = A.bicho('caracol', { x: Math.min(A.W - 10, A.mono.x + 26), vx: 1.5 }); await A.ir(b.x - 16); if (!A.vivo()) return;
      A.di(DICE.caracol[0]); await A.pose('agacharse', 2.5);
    },
    async avion_vuela(A) { A.item(null); const ax = A.manoX(), ay = A.manoY(), ad = A.mono.dir || 1; A.dibuja((g, M, t, u) => M.pintaItem(g, 'avion', { dir: ad, mano: { x: ax + ad * u * A.W, y: ay - 34 * Math.sin(u * Math.PI) - u * 8 } }, t), 2.6); A.s('whoosh'); A.di(DICE.avion[0]); await A.pose('saludar_lejos', 2.5); },
    // 🏖️
    async nadar(A, modo) {
      const Y = A.Y, S = A.S, pies = Y.orilla - 3, alto = S + 3 - pies, agua = pies - (modo === 'bucear' ? 64 : modo === 'flotar' ? 14 : 24);
      if (modo === 'flotar') A.item('flotador'); if (modo === 'bucear') A.item('visor');
      if (modo === 'clavado') { A.s('salto'); await A.pose((t, u) => ({ y: alto * u + Math.sin(u * Math.PI) * 26, r: -200 * u, sx: 1 - 0.15 * u, sy: 1 - 0.15 * u, a: 175, b: 175 }), 1); A.s('chapuzon'); A.fx('salpica', 26, { x: A.mono.x, y: pies - 10 }); A.di(DICE.clavado[0]); }
      else { A.s('paso'); await A.pose((t, u) => ({ y: alto * u, sx: 1 - 0.15 * u, sy: 1 - 0.15 * u }), 0.9); A.s('chapuzon'); A.fx('salpica', 14, { x: A.mono.x, y: pies - 18 }); A.di(modo === 'flotar' ? DICE.flotar[0] : modo === 'bucear' ? DICE.bucear[0] : modo === 'burbujas' ? DICE.burbujas_mar[0] : al(DICE.nadar)); }
      if (!A.vivo()) return;
      const nivel = { y: pies - (modo === 'flotar' ? 14 : 24) }; A.recorte(nivel); A.estado('enMar', nivel);
      const dur = modo === 'bucear' ? 6 : 6.5, x0 = A.mono.x;
      await A.pose((t, u) => {
        if (modo === 'bucear') nivel.y = pies - 24 - 46 * Math.max(0, Math.min(1, (u - 0.15) * 5, (0.85 - u) * 5));
        if (modo === 'bucear' && Math.random() < 0.15) A.fx('burbujas', 1, { x: A.mono.x + Math.sin(t) * 4, y: nivel.y - 2 });
        if (modo === 'burbujas' && Math.random() < 0.3) A.fx('burbujas', 1, { x: A.mono.x, y: nivel.y - 10 });
        const nada = modo !== 'flotar' && modo !== 'burbujas';
        return { y: alto + Math.sin(t * 3) * 1.2, x: nada ? Math.sin(t * 0.8) * 18 : 0, sx: 0.85, sy: 0.85, a: nada ? 90 + Math.sin(t * 6) * 80 : 100, b: nada ? 90 - Math.sin(t * 6) * 80 : 100, o: modo === 'flotar' ? 1 : 0, cara: modo === 'burbujas' ? 'sorpresa' : undefined };
      }, dur);
      if (modo === 'bucear') A.di(DICE.bucear[1]);
      if (!A.vivo()) return; A.recorte(null); A.estado('enMar', null);
      await A.pose((t, u) => ({ y: alto * (1 - u), sx: 0.85 + 0.15 * u, sy: 0.85 + 0.15 * u }), 0.9); A.fx('gotas', 10, 'cabeza'); A.di(DICE.salir_mar[0]); A.mono.x = x0;
    },
    async surf(A) {
      const Y = A.Y, S = A.S, pies = Y.orilla - 5, alto = S + 3 - pies; A.o('tabla', 0); A.item('surf');
      await A.ir(0.2); if (!A.vivo()) return; A.cam('olagigante', 6); A.s('ola');
      await A.pose((t, u) => ({ y: alto * u, sx: 1 - 0.1 * u, sy: 1 - 0.1 * u, a: 95, b: 85 }), 0.8); if (!A.vivo()) return;
      A.di(al(DICE.surf)); const x0 = A.mono.x, dist = A.W * 0.6, nivel = { y: pies + 1 }; A.recorte(nivel); A.estado('enMar', nivel);
      await A.pose((t, u) => { if (Math.random() < 0.35) A.fx('salpica', 1, { x: A.mono.x + dist * u - 8, y: pies }); A.mono.inclina = Math.sin(t * 1.6) * 0.2; return { y: alto + Math.sin(t * 2.4) * 3, x: dist * u, sx: 0.9, sy: 0.9, a: 95, b: 85, r: Math.sin(t * 1.6) * 10 }; }, 5);
      if (!A.vivo()) return; A.recorte(null); A.estado('enMar', null); A.mono.x = Math.min(A.W - 24, x0 + dist);
      await A.pose((t, u) => ({ y: alto * (1 - u) }), 0.7); A.item(null); A.o('tabla', 1); A.fx('gotas', 10, 'cabeza'); A.s('aplauso');
    },
    async saltar_olas(A) {
      await A.ir(0.5); for (let i = 0; i < 3 && A.vivo(); i++) { A.cam('olagigante', 1.6); A.s('ola', { vol: 0.6 }); A.di(DICE.olas[i]); await A.espera(0.7); A.s('salto'); await A.pose('saltar_aqui', 0.7); A.fx('salpica', 10, 'pies'); A.s('chapuzon', { vol: 0.5 }); }
    },
    async enterrar(A) {
      await A.ir(0.5); if (!A.vivo()) return; A.s('arena'); await A.pose('agacharse', 0.8); A.fx('arena', 16, 'pies'); A.estado('enterrado', true);
      A.di(DICE.enterrado[0]); await A.pose(() => ({ sy: 0.96, o: 1, cara: 'feliz' }), 5); if (!A.vivo()) return;
      A.estado('enterrado', false); A.fx('arena', 26, 'pies'); A.s('reventar'); A.di(DICE.enterrado[1]); await A.pose('saltar_aqui', 0.7);
    },
    async cangrejo(A) {
      const b = A.bichos('cangrejo')[0]; if (!b) return; A.di(DICE.cangrejo[0]); b.asusta = true;
      await A.ir(b.x); await A.ir(b.x); if (!A.vivo()) return; A.di(DICE.cangrejo[1]); await A.pose('encogerse_hombros', 1.5);
    },
    async pellizco(A) {
      const b = A.bichos('cangrejo')[0] || A.bicho('cangrejo', { x: A.W * 0.8, min: A.W * 0.52, max: A.W - 8 }); b.estado = 'pasea'; b.sigue = A.mono;
      await A.hasta(() => Math.abs(b.x - A.mono.x) < 4, 6); b.sigue = null; if (!A.vivo()) return;
      A.s('golpecito'); A.di(DICE.pellizco[0]); A.fx('estrellas', 6, 'pies'); b.asusta = true; await A.pose('asustado', 1.2);
    },
    async palmera(A) {
      const p = A.cosa('palmera'); await A.ir(p.x); if (!A.vivo()) return; A.an('palmera', 'sacude', 1.2); await A.pose('empujar', 1);
      if (A.est.cocos <= 0) { A.di(DICE.palmera[2]); return; }
      A.o('cocos', '-'); const x = A.mono.x, y0 = A.Y.ptop + 4;
      A.dibuja((g, M, t, u) => { M.E(g, x + 2, y0 + (A.cabezaY() - y0) * u * u, 2.5, 2.5, '#6b4226'); }, 0.5); await A.espera(0.5); if (!A.vivo()) return;
      A.s('golpecito'); A.cam('tiembla', 0.3); A.fx('estrellas', 8, 'cabeza'); A.di(DICE.palmera[0]);
      await A.pose(() => ({ cara: 'mareado', x: 0, sy: 0.94 }), 2.2); if (!A.vivo()) return; A.item('coco'); A.di(DICE.palmera[1]); await A.pose('beber', 2); A.s('beber');
    },
    async pescar(A) {
      await A.ir(0.5); if (!A.vivo()) return; A.item('cana'); const boya = { x: 0, y: 0 }; A.estado('boya', boya);
      const t0 = A.t; let pica = false; A.alCuadro(() => { boya.x = A.manoX() + 22 * (A.mono.dir || 1); boya.y = A.Y.orilla - 8 + Math.sin(A.t * 2) * 0.8 + (pica ? 2 : 0); });
      A.di(DICE.pesca0[0]); await A.pose('sentado', 3.5); if (!A.vivo()) return;
      pica = true; A.s('ding'); A.fx('salpica', 6, boya); await A.pose('jalar', 1); if (!A.vivo()) return;
      const [it, frase] = al(DICE.pesca); A.estado('boya', null); A.item(it); A.fx('salpica', 8, 'mano'); A.di(frase); await A.pose('alzar', 2.2);
    },
    async botella(A) { A.di(al(DICE.botella)); await A.pose('leer', 3.5); },
    async delfin(A) {
      const x = A.W * (0.3 + Math.random() * 0.3); A.bicho('delfin', { x, y: A.Y.hz + 10, dir: 1 }); A.di(DICE.delfin[0]); A.poseYa('apuntar', 3);
      await A.espera(1.6); A.bicho('delfin', { x: x + 10, y: A.Y.hz + 12, dir: 1 }); await A.espera(1.5);
    },
    async ballena(A) { A.bicho('ballena', { x: A.W * 0.6, y: A.Y.hz + 6 }); A.di(DICE.ballena[0]); await A.pose('mirar_lejos', 3.5); },
    async gaviota_roba(A) {
      await A.pose('sostener', 0.8); const b = A.bicho('gaviota', { dir: 1, y: A.manoY() - 4 }); b.vx = 46; A.s('gaviota');
      await A.hasta(() => b.x > A.manoX() - 2, 6); if (!A.vivo()) return;
      A.item(null); A.dibuja((g, M) => M.pon(g, M.ITEMS.sandwich, b.x - 3, b.y + 2), 3); A.s('gaviota'); A.di(DICE.gaviota[0]); await A.pose(() => ({ b: 150, cara: 'enojado', y: 0 }), 2.5);
    },
    async tortugas(A) { for (let i = 0; i < 4; i++) A.bicho('tortuga', { x: A.W * (0.25 + i * 0.15), y: A.S + 7, ty: A.Y.orilla }); A.di(DICE.tortugas[0]); await A.pose('aplaudir', 3); },
    async escribir_arena(A) {
      const [txt, frase] = al(DICE.arena); A.o('letrero', ''); await A.ir(0.3); A.poseYa('escribir', 3); await A.ir(0.7); if (!A.vivo()) return;
      A.o('letrero', txt); A.fx('arena', 8, 'pies'); A.di(frase); await A.pose('presumir', 1.8);
    },
    // ⚽
    async tiro(A, tipo) {
      const P = A.porteria(); if (tipo === 'lejos') { await A.ir(0.2); } await A.alBalon(); if (!A.vivo()) return;
      A.di(tipo === 'autogol' ? DICE.tiro[1] : al(DICE.tiro)); if (tipo === 'lejos' || tipo === 'libre') A.cam('lento', 1.6);
      await A.pose(tipo === 'taquito' ? 'taquito' : tipo === 'rabona' ? 'rabona' : 'patada', 0.45); A.s('patada');
      const ty = tipo === 'travesano' ? P.travesano + 1 : P.y + 8 + Math.random() * 12;
      A.tiro(P.x + 10, ty, tipo === 'lejos' || tipo === 'libre' ? 1.1 : 0.6, tipo === 'autogol' ? 'humano' : 'peach');
      const r = await A.esperaGol(2.6); if (!A.vivo()) return;
      if (r === 'gol') { if (tipo === 'autogol') { A.di(DICE.autogol[0]); await A.pose('encogerse_hombros', 1.6); } else await A.festejo(); }
      else if (r === 'poste') { A.s('ooh'); A.di(DICE.poste[0]); await A.pose(() => ({ b: -150, a: -150, cara: 'sorpresa' }), 1.6); }
      else { A.s('ooh'); A.di(al(DICE.fallo)); await A.pose('encogerse_hombros', 1.4); }
    },
    async penal(A) {
      const P = A.porteria(); A.balon(P.penal, A.S - 6, 0, 0); await A.ir(P.penal - 26); if (!A.vivo()) return;
      A.di(DICE.penal[0]); A.cam('zoom', 2.6, { cuanto: 0.8 }); await A.pose('respira', 1.6); if (!A.vivo()) return;
      await A.ir(P.penal - 9); await A.pose('patada', 0.4); A.s('patada');
      const mete = Math.random() < 0.78; A.tiro(P.x + 10, mete ? P.y + 10 + Math.random() * 12 : P.travesano - 30, 0.55, 'peach');
      const r = await A.esperaGol(2.4); if (!A.vivo()) return;
      if (r === 'gol') await A.festejo(); else { A.s('ooh'); A.di(DICE.penal[1]); await A.pose(() => ({ b: -150, a: -150, cara: 'triste' }), 1.6); }
    },
    async chilena(A) {
      await A.alBalon(); if (!A.vivo()) return; A.balon(A.mono.x + 4, A.cabezaY() - 30, 0, -120); await A.espera(0.35);
      A.di(DICE.chilena[0]); A.cam('lento', 1.2); A.poseYa('chilena', 0.9); await A.espera(0.45); A.s('patada');
      const P = A.porteria(); A.tiro(P.x + 10, P.y + 12, 0.5, 'peach'); const r = await A.esperaGol(2.4); if (!A.vivo()) return;
      if (r === 'gol') await A.festejo(); else { A.s('ooh'); A.di(al(DICE.fallo)); }
    },
    async cabezazo(A) {
      const P = A.porteria(); await A.ir(P.x - 34); if (!A.vivo()) return; A.balon(8, A.S - 40, 0, 0);
      A.tiro(A.mono.x - 2, A.cabezaY() - 6, 0.9, 'peach'); A.s('patada'); await A.espera(0.55); A.poseYa('saltar_aqui', 0.6); await A.espera(0.3); if (!A.vivo()) return;
      A.s('rebote'); A.tiro(P.x + 10, P.y + 8, 0.45, 'peach'); A.di(DICE.cabezazo[0]); const r = await A.esperaGol(2.2); if (r === 'gol') await A.festejo(); else A.di(al(DICE.fallo));
    },
    async esquina(A) {
      const P = A.porteria(); await A.ir(0); A.balon(A.mono.x + 10, A.S - 6, 0, 0); A.di(DICE.esquina[0]); await A.pose('patada', 0.45); A.s('patada');
      A.tiro(P.x - 24, A.S - 52, 1.1, 'peach'); A.poseYa('saltar_aqui', 0.6); await A.ir(P.x - 34); await A.espera(0.2); if (!A.vivo()) return;
      A.poseYa('saltar_aqui', 0.6); A.s('rebote'); A.tiro(P.x + 10, P.y + 8, 0.45, 'peach'); const r = await A.esperaGol(2.2); if (r === 'gol') await A.festejo(); else A.di(al(DICE.fallo));
    },
    async hat_trick(A) { for (let i = 0; i < 3 && A.vivo(); i++) await X.tiro(A, i === 2 ? 'libre' : ''); if (A.vivo()) { A.item('trofeo'); A.di(DICE.hattrick[0]); A.grito(5); await A.pose('copa', 3); } },
    async portero(A) {
      const P = A.porteria(); await A.ir(P.x - 14); if (!A.vivo()) return; A.di(DICE.portero[0]); await A.pose('portero', 1.4); if (!A.vivo()) return;
      A.balon(10, A.S - 10, 0, 0); A.tiro(P.x + 10, P.y + 6 + Math.random() * 14, 0.8, 'humano'); A.s('patada');
      const tapa = Math.random() < 0.72; await A.espera(0.45); if (!A.vivo()) return;
      A.poseYa(tapa ? 'estirada' : (t, u) => ({ r: 60 * u, y: 6, a: 170, b: 170 }), 0.9);
      if (tapa) { await A.hasta(() => Math.abs(A.pelota.x - A.mono.x) < 20 || A.pelota.x > P.x, 1.5); A.agarra(); A.s('acierto'); A.di(DICE.portero[1]); A.grito(3); await A.espera(1.2); A.soltarBalon(-80, -60); }
      else { const r = await A.esperaGol(2); if (r === 'gol') A.di(DICE.portero[2]); }
    },
    async tiro_humano(A) {
      await A.alBalon(); if (!A.vivo()) return; A.di(DICE.humano[0]); await A.pose('patada', 0.45); A.s('patada');
      A.balon(A.pelota.x, A.pelota.y, -150, -90, 'peach');
      const r = await A.hasta(() => A.pelota.estado === 'mano' || A.pelota.x < A.pelota.r + 3, 3); if (!A.vivo()) return;
      if (A.pelota.estado === 'mano') { A.di(DICE.humano[1]); A.grito(2); await A.pose('aplaudir', 2); } else { A.marcar('peach'); A.di(DICE.humano[2]); await A.festejo(true); }
    },
    async conos(A) {
      A.o('conos', 1); await A.alBalon(); if (!A.vivo()) return; A.pegada(true);
      for (const k of [0.25, 0.4, 0.55, 0.7]) { await A.ir(k); A.s('patada', { vol: 0.35 }); }
      A.pegada(false); A.di(DICE.conos[0]); A.grito(2); await A.pose('presumir', 1.6); A.o('conos', 0);
    },
    async grito(A) { A.grito(4); A.s('gol', { vol: 0.8 }); },
    async ola(A) { A.ola(6); A.s('aplauso'); },
    async final(A) { const p = A.est.peach, h = A.est.humano; A.di(p > h ? DICE.final[0] : p === h ? DICE.final[1] : DICE.final[2]); A.grito(3); await A.pose(p >= h ? 'copa' : 'encogerse_hombros', 2.5); },
    async volado(A) { A.di(al(DICE.volado)); await A.pose('apuntar', 1.5); },
    async var(A) { A.di(al(DICE.var)); await A.pose('apuntar', 1.5); },
    async marcador(A) { const p = A.est.peach, h = A.est.humano; A.an('marcador', 'brilla', 1.5); A.di(p === h ? `Vamos empatados ${p} a ${h}, humano.` : p > h ? `Voy ganando ${p} a ${h}. ¡Uy, qué miedo!` : `Vas ganando ${h} a ${p}. ¡Ahorita te alcanzo!`); await A.pose('apuntar', 1.8); },
    // 🧸
    async torre(A, modo) {
      const c = A.cosa('bloques'); await A.ir(c.x - 14); if (!A.vivo()) return; if (A.est.torre >= 7) A.o('torre', 2);
      while (A.est.torre < (modo === 'casita' ? 5 : 7) && A.vivo()) { A.o('torre', '+'); A.an('bloques', 'pon', 0.3); A.s('xilofono', { nota: A.est.torre }); await A.pose((t, u) => ({ b: 120 + A.est.torre * 6, y: A.est.torre > 4 ? 4 * Math.sin(u * Math.PI) : 0 }), 0.42); }
      if (!A.vivo()) return; A.fx('estrellas', 8, { x: c.x, y: A.S - 6 - A.est.torre * 6 }); A.s('acierto'); A.di(DICE.torre[modo === 'casita' ? 1 : 0]); await A.pose('presumir', 1.6);
    },
    async tumbar(A) {
      if (A.est.torre <= 0) { A.di(DICE.tumbar[1]); await A.pose('encogerse_hombros', 1.4); return; }
      const c = A.cosa('bloques'); await A.ir(c.x - 14); if (!A.vivo()) return; A.an('bloques', 'tiembla', 0.5); await A.pose('patada', 0.5);
      for (let i = 0; i < A.est.torre; i++) A.fx('bloques', 1, { x: c.x, y: A.S - 6 - i * 6 }, { vx: 30 });
      A.an('bloques', 'cae', 0.2); A.o('torre', 0); A.s('reventar'); A.s('golpecito'); A.cam('tiembla', 0.4); A.di(DICE.tumbar[0]); await A.pose('asustado', 1);
    },
    async xilofono(A, cancion) {
      const c = A.cosa('xilofono'); await A.ir(c.x - 16); if (!A.vivo()) return;
      const NOTAS = cancion === 'estrellita' ? [0, 0, 7, 7, 9, 9, 7, -1, 5, 5, 4, 4, 2, 2, 0] : Array.from({ length: 12 }, () => [0, 2, 4, 7, 9, 12][Math.floor(Math.random() * 6)]);
      const TECLA = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6, 12: 6 };
      A.di(DICE.xilofono[cancion === 'estrellita' ? 1 : 0]); A.poseYa('tocar_teclas', NOTAS.length * 0.32 + 0.3);
      for (const n of NOTAS) { if (!A.vivo()) return; if (n >= 0) { A.s('xilofono', { semi: n }); A.tecla(TECLA[n] ?? 0); if (Math.random() < 0.5) A.fx('notas', 1, 'cabeza'); } await A.espera(n < 0 ? 0.4 : 0.32); }
    },
    async caja(A) {
      const c = A.cosa('caja'); await A.ir(c.x - 14); if (!A.vivo()) return;
      if (A.est.caja) { A.o('caja', 0); A.s('cerrar'); A.di(DICE.caja[1]); await A.pose('agacharse', 1); return; }
      A.an('caja', 'manivela', 2.2); A.s('cajita'); await A.pose('manivela', 2.2); if (!A.vivo()) return;
      A.o('caja', 1); A.an('caja', 'salta', 2); A.s('boing'); A.s('sorpresa'); A.fx('confeti', 10, { x: c.x, y: A.S - 16 }); A.di(DICE.caja[0]); await A.pose('asustado', 1.2);
    },
    async resbaladilla(A) {
      const c = A.cosa('resbaladilla'), arriba = c.x - 7, abajo = c.x + 17; await A.ir(Math.max(24, c.x + 8)); if (!A.vivo()) return; const m0 = A.mono.x;
      await A.pose((t, u) => ({ x: (arriba - m0) * u, y: 30 * u, a: 165 + Math.sin(t * 8) * 15, b: 165 - Math.sin(t * 8) * 15 }), 1.6); if (!A.vivo()) return;
      A.s('whoosh'); A.di(DICE.resbaladilla[0]);
      await A.pose((t, u) => ({ x: arriba - m0 + (abajo - arriba) * u, y: 30 * (1 - u), r: 30 * (1 - u * u), a: 150, b: 150, cara: 'feliz' }), 0.9);
      A.mono.x = Math.max(24, abajo); A.s('boing'); A.fx('polvo', 6, 'pies'); await A.pose('saltar_aqui', 0.5);
    },
    async alberca(A, modo) {
      const c = A.cosa('alberca'); await A.ir(c.x); if (!A.vivo()) return; A.s('salto');
      await A.pose((t, u) => ({ y: Math.sin(u * Math.PI) * 20 - 8 * u, a: 160, b: 160 }), 0.6); if (!A.vivo()) return;
      A.s('reventar'); A.fx('pelotitas', 16, { x: c.x, y: A.S - 10 }); const nivel = { y: A.S - 15 }; A.recorte(nivel); A.estado('enAlberca', true);
      if (modo === 'esconder') { A.di(DICE.alberca[1]); await A.pose((t, u) => ({ y: -8 - 52 * Math.min(1, u * 4) * Math.min(1, (1 - u) * 4) }), 4.5); A.s('sorpresa'); A.di(DICE.alberca[2]); }
      else { A.di(DICE.alberca[0]); await A.pose((t) => ({ y: -8 + Math.sin(t * 6) * 2, a: 100 + Math.sin(t * 7) * 60, b: 100 - Math.sin(t * 7) * 60 }), 3.5); }
      if (!A.vivo()) return; A.recorte(null); A.estado('enAlberca', false); A.fx('pelotitas', 10, { x: c.x, y: A.S - 12 }); A.s('salto'); await A.pose('saltar_aqui', 0.6);
    },
    async pizarron(A) {
      const c = A.cosa('pizarron'); await A.ir(c.x - 16); if (!A.vivo()) return; const lista = Object.keys(DICE.pizarron), D = window.DIBUJOS || ['', ...lista];
      const pedido = Object.keys(DOODLE_RE).find((k) => new RegExp(DOODLE_RE[k]).test(A.texto)); let nom = pedido || al(lista.filter((k) => D.indexOf(k) !== A.est.dibujo));
      A.an('pizarron', 'dibuja', 1.8); A.o('dibujo', Math.max(0, D.indexOf(nom))); A.s('escribir'); A.poseYa('pintar', 1.8); await A.espera(1.8); A.fx('estrellas', 5, { x: c.x, y: c.y + 6 }); A.di(DICE.pizarron[nom]); await A.pose('presumir', 1.3);
    },
    async globo(A) {
      const g = { k: 0 }; A.item('globo'); A.estado('globo', g); A.s('inflar');
      await A.pose((t, u) => { g.k = 0.2 + u * 1.15; return { b: 150, m: 1, cara: u > 0.7 ? 'asustado' : undefined, y: 0 }; }, 2.6); if (!A.vivo()) return;
      A.item(null); A.s('reventar'); A.fx('confeti', 18, 'mano'); A.cam('tiembla', 0.25); A.di(DICE.globo[0]); await A.pose('asustado', 1);
    },
    async trompo(A) { A.bicho('trompo', { x: A.mono.x + 16 * (A.mono.dir || 1), vida: 6 }); A.s('whoosh'); A.di(DICE.trompo[0]); await A.pose('aplaudir', 2.5); },
    async carrito(A) { A.bicho('carrito', { x: 6, vx: 80, vueltas: 3 }); A.s('cohete', { vol: 0.4 }); A.di(DICE.carrito[0]); await A.espera(3.2); },
    async domino(A) {
      const x0 = A.W * 0.2, n = 11, paso = (A.W * 0.6) / n, t0 = A.t + 0.8; A.di(DICE.domino[0]);
      A.dibuja((g, M, t) => { for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (t - t0 - i * 0.16) / 0.18)); M.ponGirado(g, { f: ['kkk', 'kwk', 'knk', 'kwk', 'knk', 'kwk', 'kkk'], p: { k: '#3b2314', w: '#ffffff', n: '#1d1d24' }, ax: 1, ay: 7 }, x0 + i * paso, A.S + 6, k * 1.35); } }, 4.8);
      await A.pose('apuntar', 0.8); for (let i = 0; i < n && A.vivo(); i++) { A.s('tic', { vol: 0.6 }); await A.espera(0.16); } A.s('acierto'); await A.pose('aplaudir', 1.6);
    },
    async conejo(A) { A.cam('flash', 0.2); A.fx('humo', 10, 'mano'); A.item('conejo'); A.s('sorpresa'); A.di(DICE.conejo[0]); await A.pose('alzar', 2); },
  };

  // todas las frases fijas (para grabarlas con su voz de verdad)
  function frasesFijas() {
    const out = new Set();
    for (const lista of Object.values(FUNCIONES)) for (const f of lista) for (const paso of f[4].split('|')) if (paso.startsWith('d:')) for (const fr of paso.slice(2).split('/')) out.add(fr.trim());
    const mete = (v) => { if (typeof v === 'string') { if (!/^[A-Z@ ]+$/.test(v) && !['pez', 'bota', 'alga', 'estrellamar', 'platano', 'galleta', 'moneda', 'osito', 'libro', 'yoyo', 'corona', 'cubo'].includes(v)) out.add(v); } else if (Array.isArray(v)) v.forEach(mete); else if (v && typeof v === 'object') Object.values(v).forEach(mete); };
    mete(DICE); for (const l of Object.values(LUGARES)) l.hola.forEach((h) => out.add(h));
    return [...out].filter(Boolean);
  }
  const API = { POSES, LUGARES, ORDEN, FUNCIONES, ESPECIALES: X, DICE, frasesFijas };
  if (typeof module !== 'undefined') module.exports = API; else window.PEACH = API;
})();
