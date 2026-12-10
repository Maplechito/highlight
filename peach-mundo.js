// 🌍 Motor del mundo de Peach: pinceles de pixel art, letras chiquitas, cielos, partículas, clima, luces, animalitos y cosas en la mano.
// Lo usan los 5 lugares (peach-cuartos.js) y las funciones (peach-funciones.js). El monito NO se dibuja aquí: es su GIF de siempre.
(() => {
  'use strict';
  const { PI, sin, cos, abs, min, max, round, floor, random, hypot, sqrt, atan2 } = Math;
  const al = (l) => l[floor(random() * l.length)];
  const rr = (a) => (random() - 0.5) * a;

  // ---------- pinceles ----------
  const R = (d, x, y, w, h, c) => { d.fillStyle = c; d.fillRect(round(x), round(y), round(w), round(h)); };
  function E(d, x, y, rx, ry, c) {
    d.fillStyle = c; const X = round(x), Y = round(y);
    for (let j = -Math.ceil(ry); j <= ry; j++) { const k = 1 - (j * j) / (ry * ry || 1); if (k < 0) continue; const a = round(rx * sqrt(k)); d.fillRect(X - a, Y + j, a * 2 + 1, 1); }
  }
  function O(d, x, y, rx, ry, c) {   // solo el borde de un óvalo
    d.fillStyle = c; const X = round(x), Y = round(y), n = max(8, round((rx + ry) * 3));
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; d.fillRect(round(X + cos(a) * rx), round(Y + sin(a) * ry), 1, 1); }
  }
  function L(d, x0, y0, x1, y1, c, g = 1) {
    d.fillStyle = c; x0 = round(x0); y0 = round(y0); x1 = round(x1); y1 = round(y1);
    const dx = abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -abs(y1 - y0), sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0;
    for (;;) { d.fillRect(x0, y0, g, g); if ((x0 === x1 && y0 === y1) || ++n > 2000) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function T(d, x, y, w, h, c, fase = 0) {   // trama de cuadritos: sombras y brillos suaves
    d.fillStyle = c; x = round(x); y = round(y);
    for (let j = 0; j < h; j++) for (let i = (j + fase) & 1; i < w; i += 2) d.fillRect(x + i, y + j, 1, 1);
  }
  function lienzo(w, h) { const c = document.createElement('canvas'); c.width = max(1, round(w)); c.height = max(1, round(h)); return c; }
  // dibujitos de cuadritos: filas de letras y una paleta. Se arman una vez y después se pegan rápido.
  function hacer(s, flip) {
    const k = flip ? '_f' : '_c'; if (s[k]) return s[k];
    const f = s.f, w = max(...f.map((r) => r.length)), h = f.length, c = lienzo(w, h), d = c.getContext('2d');
    for (let j = 0; j < h; j++) for (let i = 0; i < f[j].length; i++) { const col = s.p[f[j][i]]; if (col) { d.fillStyle = col; d.fillRect(flip ? w - 1 - i : i, j, 1, 1); } }
    s.w = w; s.h = h; return (s[k] = c);
  }
  function pon(d, s, x, y, flip) { d.drawImage(hacer(s, flip), round(x), round(y)); }
  function ponGirado(d, s, x, y, ang, flip, esc = 1) {
    const c = hacer(s, flip); d.save(); d.translate(round(x), round(y)); if (ang) d.rotate(ang); if (esc !== 1) d.scale(esc, esc);
    d.drawImage(c, -round(flip ? s.w - (s.ax ?? s.w / 2) : s.ax ?? s.w / 2), -round(s.ay ?? s.h)); d.restore();
  }
  const mascara = (filas) => { const o = []; filas.forEach((f, j) => [...f].forEach((ch, i) => { if (ch !== '.') o.push(i, j); })); o.w = filas[0].length; o.h = filas.length; return o; };
  function marca(d, m, x, y, c, esc = 1) { d.fillStyle = c; const X = round(x - (m.w * esc) / 2), Y = round(y - (m.h * esc) / 2); for (let i = 0; i < m.length; i += 2) d.fillRect(X + m[i] * esc, Y + m[i + 1] * esc, esc, esc); }

  // azar con semilla: el mismo dibujo siempre que se rehace el fondo
  let sem = 7;
  const semilla = (s) => { sem = (s >>> 0) % 2147483646 || 1; };
  const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const azI = (n) => floor(az() * n);

  // ---------- letras de 3×5 (marcador, pizarrón, anuncios, arena) ----------
  const FUENTE = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011',
    H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101',
    O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111',
    V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', Ñ: '111000110101101',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110',
    6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', '-': '000000111000000', '!': '010010010000010',
    '*': '000010111010000', ':': '000010000010000', '@': '101111111010000', '?': '110001010000010', '.': '000000000000010', ' ': '000000000000000',
  };
  function letras(d, txt, x, y, c, esc = 1) {
    let cx = round(x);
    for (const ch of String(txt).toUpperCase().normalize('NFD').replace(/[̀-̂̄-ͯ]/g, '')) {
      const m = FUENTE[ch] || FUENTE[' ']; d.fillStyle = c;
      for (let i = 0; i < 15; i++) if (m[i] === '1') d.fillRect(cx + (i % 3) * esc, round(y) + floor(i / 3) * esc, esc, esc);
      cx += 4 * esc;
    }
    return cx - x;
  }
  const anchoLetras = (txt, esc = 1) => String(txt).length * 4 * esc - esc;

  // ---------- reloj y efectos (clima, cámara, luces) ----------
  let ahora = 0;
  const EF = {};
  function efecto(tipo, dur = 4, op = {}) { EF[tipo] = { t0: ahora, hasta: ahora + dur, op }; return EF[tipo]; }
  function quitar(tipo) { const e = EF[tipo]; if (e && e.hasta > ahora + 0.6) { e.hasta = ahora + 0.6; e.t0 = min(e.t0, ahora - 0.4); } }
  function fuerza(tipo, ent = 0.5, sal = 0.7) { const e = EF[tipo]; if (!e) return 0; if (ahora >= e.hasta) { delete EF[tipo]; return 0; } return max(0, min(1, (ahora - e.t0) / ent, (e.hasta - ahora) / sal)); }
  const activo = (tipo) => fuerza(tipo) > 0;
  function mantener(tipo, dur) { const e = EF[tipo]; if (e && ahora < e.hasta) { e.hasta = max(e.hasta, ahora + dur); return e; } return efecto(tipo, dur); }   // el clima real: sin reiniciar la entrada suave
  function limpiarEfectos() { for (const k of Object.keys(EF)) delete EF[k]; parts.length = 0; }

  // ---------- cielos según la hora real (o el efecto que pidan) ----------
  const CIELOS = {
    dia: ['#4aa6ef', '#5fb4f3', '#76c3f7', '#8fd0fa', '#aadcfb', '#c6ebfd'],
    amanecer: ['#5b6cb6', '#8b84c7', '#c597c4', '#eeaab3', '#ffc6a6', '#ffe0bb'],
    atardecer: ['#2b2b6b', '#583c88', '#984d90', '#d66389', '#f4896c', '#ffb769'],
    noche: ['#070b24', '#0b1232', '#111a43', '#172352', '#1e2c61', '#273872'],
  };
  const OSCURO = { dia: [0, '#ffffff'], amanecer: [0.2, '#ffc4d4'], atardecer: [0.3, '#ffa983'], noche: [0.5, '#5664ae'] };
  function faseReal() { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h >= 19.5 || h < 6 ? 'noche' : h < 7.5 ? 'amanecer' : h >= 18 ? 'atardecer' : 'dia'; }
  function fase() { for (const f of ['noche', 'atardecer', 'amanecer', 'dia']) if (fuerza(f) > 0.5) return f; return faseReal(); }
  // cuánto se oscurece todo (y de qué color) afuera; los efectos lo mezclan suave
  function oscuridad(f0) {
    let [a, tono] = OSCURO[f0 || faseReal()];
    for (const f of ['noche', 'atardecer', 'amanecer', 'dia']) { const k = fuerza(f); if (k > 0) { const [b, t2] = OSCURO[f]; a += (b - a) * k; if (k > 0.5) tono = t2; } }
    const tor = max(fuerza('tormenta'), fuerza('lluvia') * 0.6); if (tor > 0) { a = max(a, 0.32 * tor); if (tono === '#ffffff') tono = '#8b97b0'; }
    return [a, tono];
  }
  function degradado(d, x, y, w, h, cols) {
    const n = cols.length, bh = h / n;
    for (let i = 0; i < n; i++) {
      const y0 = round(y + i * bh), y1 = round(y + (i + 1) * bh); R(d, x, y0, w, y1 - y0, cols[i]);
      if (i < n - 1) { T(d, x, y1 - 1, w, 1, cols[i + 1], y1); T(d, x, y1, w, 1, cols[i], y1 + 1); }
    }
  }
  const NUBE = {};
  function nubeDe(f, v) {   // nubes ya dibujadas (con sombra abajo y brillo arriba), una por color de cielo
    const k = f + v; if (NUBE[k]) return NUBE[k];
    const tono = { dia: ['#ffffff', '#e3f1fb', '#cfe2f2'], amanecer: ['#fff1f3', '#ffd6dd', '#e9b6c6'], atardecer: ['#ffd0b8', '#f4a497', '#c9779a'], noche: ['#3d4c7c', '#33416d', '#2a365e'] }[f];
    const w = [34, 26, 42][v], h = [14, 11, 16][v], c = lienzo(w + 2, h + 2), d = c.getContext('2d');
    semilla(11 + v * 7);
    const bolas = [[w * 0.3, h * 0.62, w * 0.22, h * 0.36], [w * 0.52, h * 0.42, w * 0.25, h * 0.42], [w * 0.74, h * 0.62, w * 0.2, h * 0.32], [w * 0.5, h * 0.72, w * 0.42, h * 0.26]];
    for (const [x, y, a, b] of bolas) E(d, x + 1, y + 1, a, b, tono[2]);
    for (const [x, y, a, b] of bolas) E(d, x + 1, y, a, b * 0.92, tono[1]);
    for (const [x, y, a, b] of bolas.slice(0, 3)) E(d, x, y - 1, a * 0.85, b * 0.7, tono[0]);
    return (NUBE[k] = c);
  }
  function sol(d, x, y, r, t) {
    for (let i = 3; i >= 1; i--) E(d, x, y, r + i * 3, r + i * 3, `rgba(255,236,140,${0.07 * (4 - i)})`);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + t * 0.12, l = i % 2 ? 3 : 5; L(d, x + cos(a) * (r + 3), y + sin(a) * (r + 3), x + cos(a) * (r + 3 + l), y + sin(a) * (r + 3 + l), 'rgba(255,226,92,.75)'); }
    E(d, x, y, r, r, '#ffcf33'); E(d, x - 1, y - 1, r - 2, r - 2, '#ffe066'); E(d, x - 3, y - 3, r * 0.35, r * 0.35, '#fff6c0');
  }
  function solBajo(d, x, y, r, tonos) {
    for (let i = 3; i >= 1; i--) E(d, x, y, r + i * 4, r + i * 3, `rgba(255,170,110,${0.08 * (4 - i)})`);
    E(d, x, y, r, r, tonos[0]); E(d, x, y + 2, r - 1, r - 3, tonos[1]); for (let j = 2; j < r; j += 3) R(d, x - r, y + j, r * 2 + 1, 1, tonos[2]);
  }
  function luna(d, x, y, r, cieloC) {
    for (let i = 2; i >= 1; i--) E(d, x, y, r + i * 3, r + i * 3, `rgba(220,230,255,${0.06 * (3 - i)})`);
    E(d, x, y, r, r, '#f3f0d8'); E(d, x - 2, y - 1, 1.5, 1.5, '#d8d3b4'); E(d, x + 1, y + 2, 1, 1, '#d8d3b4'); E(d, x + r * 0.6, y - r * 0.35, r * 0.85, r * 0.85, cieloC);
  }
  // el cielo dentro de un rectángulo (todo el cielo afuera, o lo que se ve por una ventana)
  function pintaCielo(d, x, y, w, h, f, t, op = {}) {
    degradado(d, x, y, w, h, CIELOS[f]);
    if (f === 'noche' || f === 'atardecer' || f === 'amanecer') {
      semilla(op.semilla || 99); const n = floor((w * h) / (f === 'noche' ? 70 : 260));
      for (let i = 0; i < n; i++) {
        const sx = x + azI(w), sy = y + azI(max(1, h * (f === 'noche' ? 0.85 : 0.4))), b = sin(t * (0.8 + az() * 2.2) + i * 1.7);
        R(d, sx, sy, 1, 1, b > 0.75 ? '#ffffff' : b > 0 ? '#c9d3ff' : f === 'noche' ? '#6170a6' : CIELOS[f][1]);
        if (b > 0.93 && f === 'noche') { R(d, sx - 1, sy, 3, 1, 'rgba(255,255,255,.55)'); R(d, sx, sy - 1, 1, 3, 'rgba(255,255,255,.55)'); }
      }
    }
    if (op.astro !== false) {
      if (f === 'dia') sol(d, op.solX ?? x + w * 0.8, y + min(h * 0.24, 30), 8, t);
      if (f === 'atardecer') solBajo(d, op.solX ?? x + w * 0.7, y + h - (op.bajo ?? 4), 12, ['#ffc35a', '#ff9a4a', '#ff7e5a']);
      if (f === 'amanecer') solBajo(d, op.solX ?? x + w * 0.25, y + h - (op.bajo ?? 2), 10, ['#ffe08a', '#ffbb7a', '#ff9f8a']);
      if (f === 'noche') luna(d, op.lunaX ?? x + w * 0.78, y + min(h * 0.22, 26), 6, CIELOS.noche[1]);
    }
    if (op.nubes !== false) {
      const vel = 1 + fuerza('viento') * 6;
      for (let i = 0; i < (op.cuantas ?? 3); i++) {
        const c = nubeDe(f, i % 3), span = w + c.width + 10, xx = x + (((i * 71 + t * (1.4 + i * 0.7) * vel) % span) + span) % span - c.width;
        d.drawImage(c, round(xx), round(y + min(h - c.height - 2, (op.nubesY ?? 0.14) * h + i * h * 0.16)));
      }
    }
  }

  // ---------- partículas ----------
  const parts = [];
  const CORAZON = mascara(['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..']), CORAZONC = mascara(['x.x', 'xxx', '.x.']);
  const ESTRELLA = mascara(['..x..', '.xxx.', 'xxxxx', '.xxx.', '.x.x.']), ESTRELLITA = mascara(['.x.', 'xxx', '.x.']);
  const NOTA = mascara(['..xx.', '..x.x', '..x..', 'xxx..', 'xx...']), NOTA2 = mascara(['.xxxx', '.x..x', '.x..x', 'xx.xx', 'xx.xx']);
  const ZETA = mascara(['xxxx', '..x.', '.x..', 'xxxx']), SIGNO = mascara(['xxx', '..x', '.xx', '...', '.x.']), EXCLAMA = mascara(['x', 'x', 'x', '.', 'x']);
  const GOTA = mascara(['.x.', 'xxx', 'xxx', '.x.']), HOJA = mascara(['xx.', 'xxx', '.xx']), PLUMA = mascara(['x...', 'xxx.', '.xxx', '...x']);
  const MONEDA = [mascara(['.xx.', 'xxxx', 'xxxx', '.xx.']), mascara(['.x.', 'xxx', 'xxx', '.x.']), mascara(['x', 'x', 'x', 'x'])];
  const PEZ = { f: ['..kk...k', '.kook.kk', 'kooooook', '.kook.kk', '..kk...k'], p: { k: '#a3471c', o: '#ff9f43' } };
  const COLORES = ['#ff5d73', '#ffd23f', '#3ec1ff', '#7cff6b', '#c77dff', '#ff9f40', '#ffffff'];
  const TP = {
    corazones: { n: (x, y) => ({ x: x + rr(16), y: y - random() * 8, vx: rr(12), vy: -14 - random() * 16, vida: 1.6 + random(), c: al(['#ff3b5c', '#ff5d8f', '#ff86ab']), m: random() < 0.6 ? CORAZON : CORAZONC }), d: (g, p) => marca(g, p.m, p.x + sin(p.t * 4 + p.id) * 2, p.y, p.c) },
    estrellas: { n: (x, y) => { const a = random() * PI * 2, v = 30 + random() * 40; return { x, y, vx: cos(a) * v, vy: sin(a) * v - 20, g: 40, vida: 0.9 + random() * 0.6, c: al(['#ffe14d', '#fff3a3', '#ffd23f']), m: random() < 0.4 ? ESTRELLA : ESTRELLITA }; }, d: (g, p) => marca(g, p.m, p.x, p.y, sin(p.t * 20 + p.id) > 0 ? p.c : '#ffffff') },
    magia: { n: (x, y) => { const a = random() * PI * 2, v = 14 + random() * 30; return { x: x + rr(10), y: y + rr(10), vx: cos(a) * v, vy: sin(a) * v - 10, vida: 0.8 + random() * 0.8, c: al(COLORES), m: random() < 0.3 ? ESTRELLA : ESTRELLITA }; }, d: (g, p) => marca(g, p.m, p.x, p.y, sin(p.t * 24 + p.id) > 0 ? p.c : '#ffffff') },
    chispas: { n: (x, y, i, n, o) => { const a = random() * PI * 2, v = 30 + random() * (o.fuerza || 70); return { x, y, vx: cos(a) * v, vy: sin(a) * v, g: 60, vida: 0.5 + random() * 0.6, c: o.c ? al([].concat(o.c)) : al(COLORES) }; }, d: (g, p) => { R(g, p.x, p.y, 1, 1, p.c); if (p.t < 0.25) R(g, p.x - p.vx * 0.02, p.y - p.vy * 0.02, 1, 1, p.c); } },
    confeti: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 24), y: y - random() * 6, vx: rr(70), vy: -60 - random() * 70, g: 90, arrastre: 2.2, vida: 2.4 + random(), c: al(COLORES.slice(0, 6)) }), d: (g, p) => { const k = sin(p.t * 12 + p.id); R(g, p.x + sin(p.t * 5 + p.id) * 2, p.y, abs(k) > 0.5 ? 2 : 1, abs(k) > 0.5 ? 1 : 2, p.c); } },
    burbujas: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 10), y, vx: rr(16) + (o.vx || 0), vy: -10 - random() * 16, vida: 2 + random() * 1.6, r: 1 + floor(random() * 3), c: al(['#bfe9ff', '#ffd6f5', '#d6fff1']) }), d: (g, p) => { const x = p.x + sin(p.t * 3 + p.id) * 3; O(g, x, p.y, p.r, p.r, p.c); R(g, x - p.r * 0.5, p.y - p.r * 0.5, 1, 1, '#ffffff'); } , fin: (p) => lanzar('chispas', 3, p.x, p.y, { c: '#dff4ff', fuerza: 20 }) },
    notas: { n: (x, y) => ({ x: x + rr(14), y: y - random() * 6, vx: rr(10) + 6, vy: -16 - random() * 10, vida: 1.6 + random(), c: al(['#ff5d73', '#3ec1ff', '#ffd23f', '#7cff6b', '#c77dff']), m: random() < 0.5 ? NOTA : NOTA2 }), d: (g, p) => marca(g, p.m, p.x + sin(p.t * 3 + p.id) * 3, p.y, p.c) },
    zzz: { n: (x, y, i) => ({ x: x + 4, y: y - 4, vx: 6 + random() * 4, vy: -9, vida: 2.4, c: '#ffffff', retraso: i * 0.7 }), d: (g, p) => marca(g, ZETA, p.x + sin(p.t * 2) * 2, p.y, p.c, p.t > 1 ? 2 : 1) },
    gotas: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 4), y, vx: (o.vx ?? 0) + rr(o.abre ?? 30), vy: (o.vy ?? -40) + rr(20), g: 220, vida: 1.2, c: o.c || al(['#5ec8ff', '#9fe0ff', '#3fa9f5']), suelo: o.suelo ?? 2 }), d: (g, p) => R(g, p.x, p.y, 1, 2, p.c), toca: (p) => { if (random() < 0.3) lanzar('salpica', 2, p.x, p.y, { fuerza: 0.3 }); return true; } },
    salpica: { n: (x, y, i, n, o) => { const a = -PI / 2 + rr(1.8), v = (40 + random() * 50) * (o.fuerza || 1); return { x: x + rr(o.ancho || 10), y, vx: cos(a) * v, vy: sin(a) * v, g: 200, vida: 0.9, c: al(['#ffffff', '#bfe9ff', '#7fd0ff']) }; }, d: (g, p) => R(g, p.x, p.y, 1, 1, p.c) },
    arena: { n: (x, y, i, n, o) => { const a = -PI / 2 + rr(2.2), v = 30 + random() * 50; return { x: x + rr(8), y, vx: cos(a) * v + (o.vx || 0), vy: sin(a) * v, g: 200, vida: 0.9, c: o.c ? al([].concat(o.c)) : al(['#e8c77d', '#d9b267', '#f5dea0']), suelo: 3 }; }, d: (g, p) => R(g, p.x, p.y, 1, 1, p.c) },
    polvo: { n: (x, y) => ({ x: x + rr(12), y: y - random() * 3, vx: rr(30), vy: -6 - random() * 8, vida: 0.8 + random() * 0.5, r: 1 + random() * 2, c: al(['rgba(210,190,160,.7)', 'rgba(235,220,195,.6)']) }), d: (g, p) => E(g, p.x, p.y, p.r * (1 + p.t), p.r * (1 + p.t), p.c) },
    humo: { n: (x, y, i, n, o) => ({ x: x + rr(4), y, vx: rr(6) + (o.vx || 0), vy: -10 - random() * 8, vida: 1.6 + random(), r: 1.5, c: o.c || al(['rgba(220,220,225,.75)', 'rgba(190,190,200,.7)']) }), d: (g, p) => E(g, p.x + sin(p.t * 2 + p.id) * 2, p.y, p.r + p.t * 2.2, p.r + p.t * 2.2, p.c) },
    vapor: { n: (x, y) => ({ x: x + rr(3), y, vx: rr(3), vy: -7 - random() * 4, vida: 1.4, c: 'rgba(255,255,255,.6)' }), d: (g, p) => R(g, p.x + sin(p.t * 5 + p.id) * 1.5, p.y, 1, 2, p.c) },
    fuego: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 8), y, vx: rr(6), vy: -14 - random() * 16, vida: 0.5 + random() * 0.5, c: al(['#ffd23f', '#ff9f1c', '#ff6b1a', '#fff3a3']) }), d: (g, p) => { const s = p.t < 0.25 ? 2 : 1; R(g, p.x + sin(p.t * 9 + p.id), p.y, s, s, p.c); } },
    hojas: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 30), y: y + rr(10), vx: rr(20) + (o.vx || 0), vy: 6 + random() * 10, vida: 3 + random() * 2, c: o.c ? al([].concat(o.c)) : al(['#4caf50', '#7cc94a', '#e0b13c', '#e07b3c']), suelo: 4 }), d: (g, p) => marca(g, HOJA, p.x + sin(p.t * 2 + p.id) * 5, p.y, p.c) },
    petalos: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 20), y: y + rr(6), vx: rr(18) + (o.vx || 0), vy: -6 + random() * 14, g: 8, vida: 2.6 + random(), c: al(['#ff9ec7', '#ffc2dc', '#ffffff', '#ffd6e8']), suelo: 4 }), d: (g, p) => R(g, p.x + sin(p.t * 3 + p.id) * 4, p.y, sin(p.t * 6 + p.id) > 0 ? 2 : 1, 1, p.c) },
    plumas: { n: (x, y) => ({ x: x + rr(20), y: y + rr(10), vx: rr(30), vy: -20 - random() * 20, g: 14, arrastre: 1.4, vida: 3 + random(), c: al(['#ffffff', '#f2f2f2']), suelo: 4 }), d: (g, p) => marca(g, PLUMA, p.x + sin(p.t * 2.5 + p.id) * 5, p.y, p.c) },
    nieve: { n: (x, y, i, n, o) => ({ x: o.cielo ? random() * o.cielo : x + rr(30), y: o.cielo ? -4 : y, vx: rr(8) - fuerza('viento') * 30, vy: 9 + random() * 10, vida: 30, c: random() < 0.7 ? '#ffffff' : '#e3efff', s: random() < 0.25 ? 2 : 1, suelo: 3 + random() * 6 }), d: (g, p) => R(g, p.x + sin(p.t * 1.6 + p.id) * 3, p.y, p.s, p.s, p.c), toca: () => true },
    lluvia: { n: (x, y, i, n, o) => ({ x: random() * (o.cielo || 120) + 10, y: -6 - random() * 20, vx: -14 - fuerza('viento') * 40, vy: 150 + random() * 40, vida: 4, c: 'rgba(170,200,255,.8)', suelo: 2 + random() * 8 }), d: (g, p) => L(g, p.x, p.y, p.x + p.vx * 0.02, p.y + 3, p.c), toca: (p) => { if (random() < 0.4) lanzar('salpica', 1, p.x, p.y, { fuerza: 0.25 }); return true; } },
    globos: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 26), y: y + rr(6), vx: rr(8), vy: -14 - random() * 10, vida: 6, c: al(['#ff5d73', '#ffd23f', '#3ec1ff', '#7cff6b', '#c77dff']) }), d: (g, p) => { const x = p.x + sin(p.t * 1.5 + p.id) * 3; E(g, x, p.y, 2.5, 3.2, p.c); R(g, x - 1, p.y - 2, 1, 1, '#ffffff'); L(g, x, p.y + 4, x + sin(p.t * 3) * 1.5, p.y + 9, 'rgba(255,255,255,.7)'); } },
    fuegos: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 60), y, vx: rr(14), vy: -100 - random() * 50, g: 60, vida: 0.7 + random() * 0.5, retraso: i * 0.35, c: al(COLORES.slice(0, 5)) }), d: (g, p) => { R(g, p.x, p.y, 1, 2, '#fff6c0'); R(g, p.x, p.y + 2, 1, 2, 'rgba(255,170,80,.6)'); }, fin: (p) => { lanzar('chispas', 26, p.x, p.y, { c: [p.c, '#ffffff', p.c], fuerza: 55 }); luzRapida(p.x, p.y, 26, p.c); try { window.SFX?.play('reventar', { vol: 0.5 }); } catch { /* sin sonido */ } } },
    monedas: { n: (x, y) => ({ x: x + rr(6), y, vx: rr(60), vy: -80 - random() * 50, g: 260, vida: 1.6, suelo: 2 }), d: (g, p) => marca(g, MONEDA[floor(p.t * 12) % 3], p.x, p.y, '#ffd23f'), toca: () => true },
    luciernagas: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 60), y: y + rr(o.alto || 30), vx: rr(10), vy: rr(10), vida: o.vida || 10, luz: 1 }), d: (g, p) => { const b = 0.5 + 0.5 * sin(p.t * 3 + p.id * 2); if (b > 0.25) { R(g, p.x, p.y, 1, 1, b > 0.7 ? '#f6ff9a' : '#b8e65a'); luz(p.x, p.y, 4 + b * 4, '#d8ff6a', b); } p.vx += rr(30) * 0.05; p.vy += rr(30) * 0.05; p.vx *= 0.98; p.vy *= 0.98; } },
    signo: { n: (x, y) => ({ x: x + 10, y: y - 10, vy: -4, vida: 1.6, c: '#ffe14d' }), d: (g, p) => marca(g, SIGNO, p.x, p.y + sin(p.t * 6) * 1, p.c, 2) },
    exclama: { n: (x, y) => ({ x: x + 10, y: y - 10, vy: -6, vida: 1.2, c: '#ff5d5d' }), d: (g, p) => marca(g, EXCLAMA, p.x, p.y, p.c, 2) },
    sudor: { n: (x, y, i) => ({ x: x + (i % 2 ? 10 : -10), y: y - 4, vx: i % 2 ? 14 : -14, vy: -10, g: 70, vida: 0.8, c: '#9fe0ff' }), d: (g, p) => marca(g, GOTA, p.x, p.y, p.c) },
    lagrimas: { n: (x, y, i) => ({ x: x + (i % 2 ? 6 : -6), y: y + 2, vx: i % 2 ? 22 : -22, vy: -18, g: 160, vida: 0.9, c: '#5ec8ff', retraso: floor(i / 2) * 0.25 }), d: (g, p) => R(g, p.x, p.y, 1, 2, p.c) },
    peces: { n: (x, y, i, n, o) => ({ x: x + rr(o.ancho || 40), y, vx: (random() < 0.5 ? -1 : 1) * (18 + random() * 14), vy: -70 - random() * 30, g: 160, vida: 1.1, retraso: i * 0.4, f: 0 }), d: (g, p) => ponGirado(g, PEZ, p.x, p.y, atan2(p.vy, abs(p.vx)) * (p.vx < 0 ? -1 : 1), p.vx > 0), fin: (p) => lanzar('salpica', 6, p.x, p.y, { fuerza: 0.5 }) },
    bloques: { n: (x, y, i, n, o) => ({ x: x + rr(8), y: y - i * 4, vx: rr(70) + (o.vx || 0), vy: -40 - random() * 50, g: 260, vida: 2.4, giro: rr(10), c: al(['#ff5d73', '#ffd23f', '#3ec1ff', '#7cff6b', '#c77dff']), suelo: 1 + random() * 6 }), d: (g, p) => { R(g, p.x - 2, p.y - 2, 5, 5, '#3b2314'); R(g, p.x - 1, p.y - 1, 3, 3, p.c); R(g, p.x - 1, p.y - 1, 1, 1, '#ffffff'); }, toca: (p) => { p.vx *= 0.5; return true; } },
    pelotitas: { n: (x, y, i, n, o) => { const a = -PI / 2 + rr(2), v = 50 + random() * 60; return { x: x + rr(16), y, vx: cos(a) * v, vy: sin(a) * v, g: 230, vida: 1.6, c: al(['#ff5d73', '#ffd23f', '#3ec1ff', '#7cff6b', '#c77dff']), suelo: o.suelo ?? 1 }; }, d: (g, p) => { R(g, p.x - 1, p.y - 1, 3, 3, p.c); R(g, p.x - 1, p.y - 1, 1, 1, '#ffffff'); }, toca: () => true },
    semillas: { n: (x, y) => ({ x: x + rr(6), y, vx: rr(20), vy: -10 - random() * 10, g: 120, vida: 1.2, c: '#7a5a2a', suelo: 2 }), d: (g, p) => R(g, p.x, p.y, 1, 1, p.c), toca: () => true },
    migajas: { n: (x, y) => ({ x: x + rr(4), y, vx: rr(30), vy: -20 - random() * 20, g: 200, vida: 0.9, c: al(['#e0b06a', '#c68a4f', '#f5d49a']), suelo: 2 }), d: (g, p) => R(g, p.x, p.y, 1, 1, p.c), toca: () => true },
    dientes: { n: (x, y) => { const a = random() * PI * 2, v = 6 + random() * 8; return { x: x + cos(a) * 3, y: y + sin(a) * 3, vx: cos(a) * v + 8, vy: sin(a) * v - 6, g: 3, vida: 3, c: '#ffffff' }; }, d: (g, p) => { R(g, p.x, p.y, 1, 1, p.c); R(g, p.x - 1, p.y - 1, 1, 1, 'rgba(255,255,255,.6)'); } },
    ondas: { n: (x, y, i) => ({ x, y, vida: 0.9, retraso: i * 0.18 }), d: (g, p) => O(g, p.x, p.y, 3 + p.t * 18, 1 + p.t * 5, `rgba(255,255,255,${0.7 * (1 - p.t / p.vida)})`) },
  };
  let idp = 0;
  function lanzar(tipo, n = 8, x = 60, y = 100, op = {}) {
    const T = TP[tipo]; if (!T) return;
    for (let i = 0; i < n && parts.length < 420; i++) { const p = T.n(x, y, i, n, op); p.tipo = tipo; p.t = -(p.retraso || 0); p.id = idp++ % 97; parts.push(p); }
  }
  function moverFx(dt, S) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt; if (p.t < 0) continue;
      if (p.t >= p.vida) { parts.splice(i, 1); TP[p.tipo].fin?.(p); continue; }
      if (p.arrastre) { const k = Math.exp(-p.arrastre * dt); p.vx *= k; if (p.vy < 0) p.vy *= k; }
      p.vy += (p.g || 0) * dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
      if (p.suelo != null && p.y > S + p.suelo) { p.y = S + p.suelo; if (TP[p.tipo].toca?.(p)) { if (p.tipo === 'lluvia' || p.tipo === 'gotas') { parts.splice(i, 1); continue; } p.vy = -abs(p.vy) * 0.25; p.vx *= 0.6; if (abs(p.vy) < 8) { p.vy = 0; p.g = 0; p.vx = 0; } } else { p.vy = 0; p.vx *= 0.8; p.g = 0; } }
    }
  }
  function pintaFx(g) {
    for (const p of parts) {
      if (p.t < 0) continue;
      const resta = p.vida - p.t; g.globalAlpha = resta < 0.4 ? max(0, resta / 0.4) : 1;
      try { TP[p.tipo].d(g, p); } catch { /* nada */ }
    }
    g.globalAlpha = 1;
  }

  // ---------- luces (de noche las lámparas, fogatas y luciérnagas sí alumbran) ----------
  const luces = [], rapidas = [];
  function luz(x, y, r, color = '#ffe9a8', f = 1, aplana = 1) { luces.push({ x, y, r, color, f, aplana }); }
  function luzRapida(x, y, r, color) { rapidas.push({ x, y, r, color, t0: ahora }); }
  function pintaLuces(g, W, H, osc, tono) {
    if (osc > 0.01) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = min(0.9, osc); g.fillStyle = tono; g.fillRect(-20, -20, W + 40, H + 40); g.restore(); }
    for (let i = rapidas.length - 1; i >= 0; i--) { const q = rapidas[i], k = 1 - (ahora - q.t0) / 0.5; if (k <= 0) rapidas.splice(i, 1); else luces.push({ x: q.x, y: q.y, r: q.r, color: q.color, f: k, aplana: 1 }); }
    if (luces.length) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const l of luces) { const k = l.f * (0.18 + osc * 0.9); for (let i = 3; i >= 1; i--) { g.globalAlpha = max(0, min(1, 0.16 * k)); E(g, l.x, l.y, (l.r * i) / 3, ((l.r * i) / 3) * l.aplana, l.color); } }
      g.restore();
    }
    luces.length = 0;
  }

  // ---------- efectos de pantalla ----------
  let rayoHasta = 0, proxRayo = 0, fugaz = null;
  function temblor() { const k = fuerza('tiembla', 0.05, 0.3); return k ? { x: rr(3.2 * k * (EF.tiembla?.op.fuerza || 1)), y: rr(2.4 * k * (EF.tiembla?.op.fuerza || 1)) } : { x: 0, y: 0 }; }
  const zoom = () => 1 + 0.35 * fuerza('zoom', 0.45, 0.5) * (EF.zoom?.op.cuanto || 1);
  const ritmo = () => 1 - 0.62 * fuerza('lento', 0.3, 0.4);
  // lo que cae del cielo mientras dura el clima
  function clima(dt, W, H, S) {
    const ll = max(fuerza('lluvia'), fuerza('tormenta')); if (ll > 0) for (let i = 0; i < W * 0.05 * ll * dt * 60; i++) if (random() < 0.5) lanzar('lluvia', 1, 0, 0, { cielo: W + 30 });
    const nv = fuerza('nieve'); if (nv > 0 && random() < nv * W * 0.009) lanzar('nieve', 1, 0, 0, { cielo: W });
    const vi = fuerza('viento'); if (vi > 0 && random() < vi * 0.12) lanzar('hojas', 1, W + 4, S - 40 - random() * 60, { vx: -70, ancho: 4 });
    const co = fuerza('fiesta'); if (co > 0 && random() < co * 0.5) lanzar('confeti', 1, random() * W, -4, { ancho: 2 });
    if (fuerza('tormenta') > 0 && ahora > proxRayo) { proxRayo = ahora + 2.5 + random() * 4; rayoHasta = ahora + 0.22; try { setTimeout(() => window.SFX?.play('boom', { vol: 0.8 }), 300 + random() * 500); } catch { /* sin sonido */ } }
    if (fuerza('fugaz') > 0 && !fugaz) fugaz = { x: W * (0.2 + random() * 0.5), y: 8 + random() * (S * 0.25), t: 0 };
    if (fugaz && (fugaz.t += dt) > 1.1) fugaz = null;
  }
  function pintaCieloExtra(g, W, H, S, techo) {   // detrás del paisaje: arcoíris, estrella fugaz y rayos
    const a = fuerza('arcoiris', 1.2, 1.5);
    if (a > 0) {
      const cols = ['#ff5d5d', '#ff9f40', '#ffe14d', '#7cff6b', '#3ec1ff', '#6d6dff', '#c77dff'], cx = W * 0.5, cy = S - 10, r0 = min(W * 0.46, S * 0.62);
      g.save(); g.globalAlpha = a * 0.75;
      for (let i = 0; i < cols.length; i++) { const r = r0 - i * 2.2; for (let k = 0; k <= 120; k++) { const an = PI + (k / 120) * PI, x = cx + cos(an) * r, y = cy + sin(an) * r * 0.9; if (y < techo) continue; R(g, x, y, 2, 2, cols[i]); } }
      g.restore();
    }
    if (fugaz) { const k = fugaz.t / 1.1, x = fugaz.x + k * 60, y = fugaz.y + k * 22; for (let i = 0; i < 9; i++) R(g, x - i * 2.6, y - i * 0.95, 1, 1, `rgba(255,255,255,${(1 - i / 9) * (1 - k)})`); }
  }
  function pintaPantalla(g, W, H, peach) {
    const fl = fuerza('flash', 0.02, 0.35); if (fl > 0) R(g, -10, -10, W + 20, H + 20, `rgba(255,255,255,${0.85 * fl})`);
    if (ahora < rayoHasta) R(g, -10, -10, W + 20, H + 20, `rgba(235,240,255,${0.55 * (rayoHasta - ahora) / 0.22})`);
    const fo = fuerza('foco', 0.4, 0.5);
    if (fo > 0 && peach) {   // reflector de teatro sobre Peach
      g.save(); g.globalAlpha = 0.72 * fo; g.fillStyle = '#07060e'; const cx = round(peach.x), cy = round(peach.y + 8), rx = 30, ry = 46;
      for (let y = -10; y < H + 10; y++) { const dy = (y - cy) / ry, k = 1 - dy * dy; if (k <= 0) g.fillRect(-10, y, W + 20, 1); else { const a = round(rx * sqrt(k)); g.fillRect(-10, y, cx - a + 10, 1); g.fillRect(cx + a, y, W - cx - a + 10, 1); } }
      g.restore();
    }
    const di = fuerza('disco', 0.3, 0.5);
    if (di > 0) {   // luces de fiesta que giran
      g.save(); g.globalCompositeOperation = 'lighter'; const cols = ['#ff3b8d', '#3bd4ff', '#ffe23b', '#7cff6b'];
      for (let i = 0; i < 4; i++) { const a = ahora * (1.3 + i * 0.4) + i * 1.6, x = W / 2 + sin(a) * W * 0.4, y = H * 0.55 + cos(a * 0.7) * H * 0.25; g.globalAlpha = 0.16 * di; E(g, x, y, 22, 16, cols[i]); g.globalAlpha = 0.1 * di; E(g, x, y, 34, 24, cols[i]); }
      g.restore();
    }
  }
  // cortina redonda para cambiar de lugar (se cierra en Peach y se abre en el lugar nuevo)
  function iris(g, W, H, cx, cy, r) {
    g.fillStyle = '#1b1020';
    for (let y = -10; y < H + 10; y++) { const dy = y - cy; if (abs(dy) >= r) { g.fillRect(-10, y, W + 20, 1); continue; } const a = round(sqrt(r * r - dy * dy)); g.fillRect(-10, y, round(cx - a) + 10, 1); g.fillRect(round(cx + a), y, W - round(cx + a) + 10, 1); }
    if (r > 2) { g.fillStyle = 'rgba(255,214,120,.9)'; for (let i = 0; i < 48; i++) { const a = (i / 48) * PI * 2 + ahora; g.fillRect(round(cx + cos(a) * r), round(cy + sin(a) * r), 1, 1); } }
  }

  // ---------- animalitos y cosas que se mueven solas ----------
  const bichos = [];
  const SPB = {
    cangrejo: [{ f: ['k.....k', 'rk...kr', '.rrrrr.', 'rrwrwrr', '.rrrrr.', 'r.r.r.r'], p: { k: '#8a1c12', r: '#ef4a3a', w: '#ffffff' } }, { f: ['.k...k.', 'kr...rk', '.rrrrr.', 'rrwrwrr', '.rrrrr.', '.r.r.r.'], p: { k: '#8a1c12', r: '#ef4a3a', w: '#ffffff' } }],
    tortuga: [{ f: ['..ggg..', '.gdgdgh', 'gdgggdh', '.l...l.'], p: { g: '#3aa845', d: '#2a7a33', h: '#7ed957', l: '#7ed957' } }, { f: ['..ggg..', '.gdgdgh', 'gdgggdh', 'l.....l'], p: { g: '#3aa845', d: '#2a7a33', h: '#7ed957', l: '#7ed957' } }],
    caracol: [{ f: ['....kk.', '...kbbk', 'k.kbkbk', 'yykbbbk', 'yyyyyyy'], p: { k: '#6b3e1e', b: '#c88a4a', y: '#cfe08a' } }],
    barco: [{ f: ['...w....', '...ww...', '...www..', '...wwww.', '...k....', 'rrrrrrrr', '.rrrrrr.'], p: { w: '#ffffff', k: '#5a3a24', r: '#e0503a' } }],
    carrito: [{ f: ['...kkk...', '..kbbbk..', 'krrrrrrrk', 'krwrrrwrk', '.kn...nk.'], p: { k: '#3b2314', r: '#ef3b3b', b: '#9fdcff', w: '#ffe14d', n: '#1d1d24' } }, { f: ['...kkk...', '..kbbbk..', 'krrrrrrrk', 'krwrrrwrk', '.nk...kn.'], p: { k: '#3b2314', r: '#ef3b3b', b: '#9fdcff', w: '#ffe14d', n: '#1d1d24' } }],
    trompo: [{ f: ['..k..', '.rwr.', 'ryryr', '.rwr.', '..k..'], p: { k: '#3b2314', r: '#ff5d73', y: '#ffd23f', w: '#ffffff' } }, { f: ['..k..', '.yry.', 'yryry', '.yry.', '..k..'], p: { k: '#3b2314', r: '#ff5d73', y: '#ffd23f', w: '#ffffff' } }],
    oveja: [{ f: ['.www....', 'wwwwwkk.', 'wwwwwkwk', 'wwwwwkk.', '.k..k...'], p: { w: '#ffffff', k: '#2d2d36' } }, { f: ['.www....', 'wwwwwkk.', 'wwwwwkwk', 'wwwwwkk.', 'k....k..'], p: { w: '#ffffff', k: '#2d2d36' } }],
    delfin: [{ f: ['....k.....', '...kgk....', '.kkggggkk.', 'kgggwgggggk', '.kgggggk.kk', '..kk.....'], p: { k: '#2a4d6e', g: '#6aa7d6', w: '#1d1d24' } }],
    ballena: [{ f: ['....kkkkk....', '..kkbbbbbkk..', '.kbbbbbbbbbk.', 'kbbbwbbbbbbbk'], p: { k: '#23415e', b: '#4a7aa8', w: '#ffffff' } }],
    pajarito: [{ f: ['..kk.', '.kyyk', 'kyywk', '.kyyok', '..kk.'], p: { k: '#5a3a24', y: '#ffd23f', w: '#1d1d24', o: '#ff8a1f' } }, { f: ['.....', '.kkk.', 'kyywk', '.kyyok', '..kk.'], p: { k: '#5a3a24', y: '#ffd23f', w: '#1d1d24', o: '#ff8a1f' } }],
  };
  const TB = {
    mariposa: {
      n: (o) => ({ x: o.x ?? 40, y: o.y ?? 100, cx: o.x ?? 40, cy: o.y ?? 100, c: o.c || al(['#ff8fc7', '#ffd23f', '#8fd3ff', '#c9a6ff', '#ffffff']), radio: o.radio || 18 }),
      m: (b, dt, M) => { const t = M.t + b.id * 3; const tx = b.cx + sin(t * 0.7) * b.radio + sin(t * 1.9) * 5, ty = b.cy + cos(t * 0.9) * b.radio * 0.45 + sin(t * 3.1) * 3; b.x += (tx - b.x) * min(1, dt * 2); b.y += (ty - b.y) * min(1, dt * 2); },
      d: (g, b, t) => { const ab = sin(t * 22 + b.id) > 0; R(g, b.x, b.y - 1, 1, 3, '#3b2314'); if (ab) { R(g, b.x - 2, b.y - 2, 2, 2, b.c); R(g, b.x + 1, b.y - 2, 2, 2, b.c); R(g, b.x - 1, b.y + 1, 1, 1, b.c); R(g, b.x + 1, b.y + 1, 1, 1, b.c); } else { R(g, b.x - 1, b.y - 2, 1, 3, b.c); R(g, b.x + 1, b.y - 2, 1, 3, b.c); } },
    },
    pajaro: {
      n: (o) => { const d = o.dir || (random() < 0.5 ? 1 : -1); return { x: d > 0 ? -8 : o.W + 8, y: o.y ?? 20 + random() * 40, vx: d * (16 + random() * 12), c: o.c || '#2d2d40' }; },
      m: (b, dt, M) => { b.x += b.vx * dt; b.y += sin(M.t * 2 + b.id) * 4 * dt; return b.x > -12 && b.x < M.W + 12; },
      d: (g, b, t) => { const a = sin(t * 12 + b.id) > 0; if (a) { R(g, b.x - 2, b.y - 1, 1, 1, b.c); R(g, b.x - 1, b.y, 1, 1, b.c); R(g, b.x, b.y, 1, 1, b.c); R(g, b.x + 1, b.y - 1, 1, 1, b.c); } else { R(g, b.x - 2, b.y + 1, 1, 1, b.c); R(g, b.x - 1, b.y, 3, 1, b.c); R(g, b.x + 2, b.y + 1, 1, 1, b.c); } },
    },
    gaviota: {
      n: (o) => { const d = o.dir || (random() < 0.5 ? 1 : -1); return { x: d > 0 ? -10 : o.W + 10, y: o.y ?? 20 + random() * 40, vx: d * (12 + random() * 8), baja: o.baja }; },
      m: (b, dt, M) => { b.x += b.vx * dt; b.y += (b.baja ? (M.objetivo ? (M.objetivo.y - 8 - b.y) * 1.4 : 0) : sin(M.t * 1.3 + b.id) * 6) * dt; return b.x > -14 && b.x < M.W + 14; },
      d: (g, b, t) => { const a = sin(t * 7 + b.id); const k = a > 0.3 ? -1 : a < -0.3 ? 1 : 0; R(g, b.x - 1, b.y, 3, 1, '#ffffff'); R(g, b.x - 3, b.y + k, 2, 1, '#e8eef5'); R(g, b.x + 2, b.y + k, 2, 1, '#e8eef5'); R(g, b.x - 4, b.y + k * 2, 1, 1, '#4a5568'); R(g, b.x + 4, b.y + k * 2, 1, 1, '#4a5568'); R(g, b.x + (b.vx > 0 ? 2 : -2), b.y, 1, 1, '#ffb020'); },
    },
    cangrejo: {
      n: (o) => ({ x: o.x ?? 80, y: o.y ?? 0, vx: 10, estado: 'pasea', hasta: 0, min: o.min ?? 50, max: o.max ?? 110 }),
      m: (b, dt, M) => {
        b.y = M.S + 7; const cerca = abs(M.peach.x - b.x) < 16 && M.peach.pies > M.S - 6;
        if (b.estado === 'escondido') { if (M.t > b.hasta && !cerca) { b.estado = 'pasea'; lanzar('arena', 4, b.x, b.y); } return true; }
        if (b.estado === 'pasea' && (cerca || b.asusta)) { b.estado = 'huye'; b.asusta = false; b.vx = (b.x < M.peach.x ? -1 : 1) * 46; }
        if (b.estado === 'huye') { b.x += b.vx * dt; if (b.x < b.min - 6 || b.x > b.max + 6 || abs(b.x - M.peach.x) > 40) { b.estado = 'escondido'; b.hasta = M.t + 3 + random() * 3; lanzar('arena', 6, b.x, b.y); } return true; }
        if (b.sigue) { b.vx = Math.sign(b.sigue.x - b.x) * 22; if (abs(b.sigue.x - b.x) < 3) b.vx = 0; }
        else if (random() < dt * 0.4) b.vx = (random() < 0.5 ? -1 : 1) * (6 + random() * 8);
        b.x += b.vx * dt; if (b.x < b.min) b.vx = abs(b.vx); if (b.x > b.max) b.vx = -abs(b.vx); return true;
      },
      d: (g, b, t) => { if (b.estado === 'escondido') { R(g, b.x - 1, b.y, 1, 1, '#1d1d24'); R(g, b.x + 1, b.y, 1, 1, '#1d1d24'); return; } pon(g, SPB.cangrejo[floor(t * (b.estado === 'huye' ? 16 : 6)) % 2], b.x - 3, b.y - 4); },
    },
    tortuga: {
      n: (o) => ({ x: o.x, y: o.y, ty: o.ty, vx: rr(4), vy: -(4 + random() * 3) }),
      m: (b, dt) => { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y <= b.ty) { lanzar('salpica', 4, b.x, b.y, { fuerza: 0.4 }); return false; } return true; },
      d: (g, b, t) => pon(g, SPB.tortuga[floor(t * 5 + b.id) % 2], b.x - 3, b.y - 3),
    },
    caracol: {
      n: (o) => ({ x: o.x, y: o.y, vx: o.vx ?? 2 }),
      m: (b, dt, M) => { b.y = M.S + 4; b.x += b.vx * dt; if (b.x < 8 || b.x > M.W - 8) b.vx *= -1; return true; },
      d: (g, b) => pon(g, SPB.caracol[0], b.x - 3, b.y - 4, b.vx < 0),
    },
    barco: {
      n: (o) => ({ x: o.x ?? 20, y: o.y, vx: o.vx ?? 1.6 }),
      m: (b, dt, M) => { b.x += b.vx * dt; if (b.x > M.W + 12) b.x = -12; return true; },
      d: (g, b, t) => pon(g, SPB.barco[0], b.x - 4, b.y - 7 + (sin(t * 1.5) > 0.6 ? -1 : 0)),
    },
    delfin: {
      n: (o) => ({ x0: o.x, y0: o.y, t: 0, dir: o.dir || 1 }),
      m: (b, dt) => { b.t += dt; if (b.t > 0.05 && !b.s1) { b.s1 = 1; lanzar('salpica', 6, b.x0, b.y0, { fuerza: 0.6 }); } if (b.t > 1.2 && !b.s2) { b.s2 = 1; lanzar('salpica', 8, b.x0 + b.dir * 26, b.y0, { fuerza: 0.7 }); } return b.t < 1.3; },
      d: (g, b) => { const k = min(1, b.t / 1.2), x = b.x0 + b.dir * 26 * k, y = b.y0 - sin(k * PI) * 18; ponGirado(g, SPB.delfin[0], x, y + 3, (k - 0.5) * 2.2 * b.dir, b.dir < 0); },
    },
    ballena: {
      n: (o) => ({ x: o.x, y: o.y, t: 0 }),
      m: (b, dt) => { b.t += dt; if (b.t > 0.6 && b.t < 2.4 && random() < 0.7) lanzar('gotas', 2, b.x + 4, b.y - 4, { vx: 0, vy: -55, abre: 22, suelo: -60, c: '#dff4ff' }); return b.t < 4; },
      d: (g, b) => { const k = min(1, b.t / 0.6, (4 - b.t) / 0.6); g.save(); g.beginPath(); g.rect(b.x - 10, b.y - 10, 24, 10 + 0.5); g.clip(); pon(g, SPB.ballena[0], b.x - 6, b.y - 4 * k); g.restore(); },
    },
    carrito: {
      n: (o) => ({ x: o.x ?? -10, vx: o.vx ?? 70, vueltas: o.vueltas ?? 3 }),
      m: (b, dt, M) => { b.y = M.S + 4; b.x += b.vx * dt; if (random() < 0.4) lanzar('polvo', 1, b.x - Math.sign(b.vx) * 4, b.y + 1); if ((b.x > M.W - 6 && b.vx > 0) || (b.x < 6 && b.vx < 0)) { b.vx *= -1; b.vueltas--; try { window.SFX?.play('rebote', { vol: 0.5 }); } catch { /* sin sonido */ } } return b.vueltas >= 0; },
      d: (g, b, t) => pon(g, SPB.carrito[floor(t * 14) % 2], b.x - 4, b.y - 5, b.vx < 0),
    },
    trompo: {
      n: (o) => ({ x: o.x, vx: rr(30), vida: o.vida || 5, t: 0 }),
      m: (b, dt, M) => { b.t += dt; b.y = M.S + 4; b.x += b.vx * dt + sin(b.t * 9) * 0.4; if (b.x < 10 || b.x > M.W - 10) b.vx *= -1; return b.t < b.vida; },
      d: (g, b) => { const cae = b.t > b.vida - 0.7; if (cae) ponGirado(g, SPB.trompo[0], b.x, b.y, ((b.t - (b.vida - 0.7)) / 0.7) * 1.4); else pon(g, SPB.trompo[floor(b.t * 18) % 2], b.x - 2, b.y - 4 + (sin(b.t * 30) > 0 ? 0 : 0)); },
    },
    oveja: {
      n: (o) => ({ x: -10, y: o.y, vx: 34, n: o.n }),
      m: (b, dt, M) => { b.x += b.vx * dt; return b.x < M.W + 12; },
      d: (g, b, t) => { const mitad = (b.x - b.salto) / 26, alto = abs(mitad) < 1 ? (1 - mitad * mitad) * 14 : 0; pon(g, SPB.oveja[floor(t * 8) % 2], b.x - 4, b.y - 5 - alto); },
    },
    pajarito: {
      n: (o) => ({ x: o.W + 6, y: 20, t: 0, quedate: o.quedate || 4, fase: 'llega' }),
      m: (b, dt, M) => {
        b.t += dt; const meta = { x: M.peach.x + 2, y: M.peach.cabeza - 4 };
        if (b.fase === 'llega') { b.x += (meta.x - b.x) * min(1, dt * 2.4); b.y += (meta.y - b.y) * min(1, dt * 2.4); if (hypot(meta.x - b.x, meta.y - b.y) < 2) { b.fase = 'posado'; b.hasta = M.t + b.quedate; try { window.SFX?.play('pajaro'); } catch { /* sin sonido */ } } }
        else if (b.fase === 'posado') { b.x = meta.x; b.y = meta.y; if (M.t > b.hasta) b.fase = 'vete'; }
        else { b.x += 40 * dt; b.y -= 30 * dt; return b.y > -10; }
        return true;
      },
      d: (g, b, t) => pon(g, SPB.pajarito[b.fase === 'posado' ? 0 : floor(t * 14) % 2], b.x - 2, b.y - 4),
    },
  };
  function bicho(tipo, op = {}) { const T = TB[tipo]; if (!T) return null; const b = { ...T.n(op), tipo, id: floor(random() * 99), capa: op.capa || 'atras', salto: op.salto }; bichos.push(b); return b; }
  function moverBichos(dt, M) { for (let i = bichos.length - 1; i >= 0; i--) { const b = bichos[i]; if (TB[b.tipo].m(b, dt, M) === false) bichos.splice(i, 1); } }
  function pintaBichos(g, capa, t) { for (const b of bichos) if ((b.capa || 'atras') === capa) TB[b.tipo].d(g, b, t); }

  // ---------- cosas que Peach agarra (o se pone) ----------
  const K = '#3b2314', BL = '#ffffff';
  const I = (f, p, extra = {}) => ({ f, p: { k: K, w: BL, n: '#1d1d24', ...p }, ...extra });
  const ITEMS = {
    helado: I(['..kkk..', '.kpppk.', 'kpwpppk', 'kpppppk', 'kmmmmmk', 'kmwmmmk', '.kcdck.', '.kdcdk.', '..kck..', '..kdk..', '...k...'], { p: '#ff8fb5', m: '#7fe0b8', c: '#f0b465', d: '#cf8a3d' }, { ay: 9 }),
    durazno: I(['....g..', '...gg..', '.kkkkk.', 'koworrk', 'kooprrk', 'kooprrk', '.kkkkk.'], { o: '#ffb27a', p: '#ff9a80', r: '#ff7f73', w: '#ffe2c4', g: '#5cbf4a' }, { ay: 5 }),
    platano: I(['.......kk', '......kyk', '.....kyyk', 'kk..kyyk.', 'kyykyyyk.', '.kyyyyk..', '..kkkk...'], { y: '#ffe066' }, { ay: 5 }),
    manzana: I(['...k...', '..kg...', '.kk.kk.', 'krwrrrk', 'krrrrrk', 'krrrrrk', '.krrrk.', '..kkk..'], { r: '#ef3b3b', w: '#ff9c9c', g: '#4caf50' }, { ay: 6 }),
    coco: I(['....p..', '...p...', '.kkpkk.', 'kbbbbbk', 'kbwbbbk', 'kbbbbbk', '.kbbbk.', '..kkk..'], { b: '#8b5a2b', w: '#b9824f', p: '#ff5fa2' }, { ay: 6 }),
    sandia: I(['kkkkkkkkk', 'krrnrrnrk', '.krrrrrk.', '..kwwwk..', '...kgk...', '....k....'], { r: '#ff4d5a', w: '#f3ffe0', g: '#3aa845' }, { ay: 4 }),
    palomitas: I(['.w.ww.w.', 'wwywwwyw', 'kwwwwwwk', 'krwrwrwk', 'krwrwrwk', '.krwrwk.', '.kkkkkk.'], { y: '#ffe48a', r: '#ef3b3b' }, { ay: 5 }),
    taza: I(['kkkkkk..', 'kccccck.', 'krrrrrkkk', 'krwrrrk.k', 'krrrrrkkk', 'krrrrrk..', '.kkkkk...'], { c: '#7a3f1d', r: '#4fa8ff', w: '#bfe3ff' }, { ay: 5, ax: 3 }),
    vaso: I(['....p.', '...p..', 'kkkpkk', 'kwyyyk', 'kyyyyk', 'kyyyyk', '.kyyk.', '.kkkk.'], { y: '#fff176', p: '#ff5fa2' }, { ay: 6 }),
    botella: I(['.kk.', '.kk.', 'kbbk', 'kbwk', 'kbbk', 'kbbk', 'kbbk', 'kkkk'], { b: '#5ec8ff', w: '#d8f4ff' }, { ay: 6 }),
    mensaje: I(['.kk.', '.cc.', 'kggk', 'kgwk', 'kwwk', 'kgwk', 'kggk', 'kkkk'], { c: '#c68a4f', g: '#8fd6a8', w: '#fff6dc' }, { ay: 6 }),
    libro: I(['kkkkkkkkkkk', 'kwwwwkwwwwk', 'kwkkwkwkkwk', 'kwwwwkwwwwk', 'kwkkwkwkkwk', 'kwwwwkwwwwk', '.kkkkkkkkk.', '..rrr.rrr..'], { r: '#e0505a' }, { ay: 6 }),
    cuaderno: I(['kkkkkkk', 'kbbbbbk', 'kbwwwbk', 'kbbbbbk', 'kbbbbbk', 'kkkkkkk'], { b: '#4f7fe0' }, { ay: 4 }),
    diario: I(['kkkkkkk', 'kpppppk', 'kpyyppk', 'kpyyppk', 'kpppppk', 'kkkkkkk'], { p: '#c86bd8', y: '#ffd23f' }, { ay: 4 }),
    lapiz: I(['pp', 'kk', 'yy', 'yy', 'yy', 'yy', 'cc', '.n'], { p: '#ff8fb5', y: '#ffd23f', c: '#f0c896' }, { ay: 6, ang: 0.5 }),
    pincel: I(['.r.', 'rrr', 'kkk', '.g.', '.b.', '.b.', '.b.', '.b.'], { r: '#ff5d73', g: '#c0c8d0', b: '#c58a4a' }, { ay: 6, ang: 0.4 }),
    regadera: I(['..kkkk.....', '.k....k....', 'kgggggk..kk', 'kgwgggk.kgk', 'kgggggkkgk.', 'kgggggggk..', 'kgggggk....', '.kkkkk.....'], { g: '#4cc38a', w: '#9ff0c6' }, { ay: 2, ax: 3 }),
    manguera: I(['kkk', 'kgk', 'kgk', 'kgggggg', 'kkkkkkk'], { g: '#3aa845' }, { ay: 2, ax: 1 }),
    pala: I(['.kk.', '.bb.', '.bb.', '.bb.', '.bb.', 'krrk', 'krrk', 'krrk', '.kk.'], { b: '#c58a4a', r: '#ff5d5d' }, { ay: 3 }),
    cubeta: I(['.kkkkk.', 'k.....k', 'kkkkkkk', 'kyyyyyk', 'kyywyyk', 'kyyyyyk', '.kyyyk.', '.kkkkk.'], { y: '#ffd23f' }, { ay: 1 }),
    rastrillo: I(['..b..', '..b..', '..b..', '..b..', '..b..', '..b..', 'kkkkk', 'k.k.k'], { b: '#c58a4a' }, { ay: 2 }),
    escoba: I(['..b..', '..b..', '..b..', '..b..', '..b..', '.kkk.', '.yyy.', 'yyyyy', 'yyyyy', 'y.y.y'], { b: '#c58a4a', y: '#e8c25a' }, { ay: 3, ang: 0.35 }),
    red: I(['.kkkkk.', 'kwwwwwk', 'kw.w.wk', 'kwwwwwk', '.kwwwk.', '..kbk..', '...b...', '...b...', '...b...', '...b...'], { w: '#e8f4ff', b: '#c58a4a' }, { ay: 8, ang: -0.35 }),
    lupa: I(['.kkk...', 'kwcck..', 'kcccck.', 'kcccck.', '.kkkkk.', '....kbk', '.....kb'], { c: '#bfe9ff', b: '#7a4a2a' }, { ay: 6, ax: 6 }),
    celular: I(['kkkk', 'kssk', 'kssk', 'kssk', 'kkkk', 'kgkk'], { s: '#6fd3ff', g: '#9aa3ad' }, { ay: 4 }),
    camara: I(['..kk...', 'kkkkkkk', 'kgggkgk', 'kgkwkgk', 'kgkkkgk', 'kgggggk', 'kkkkkkk'], { g: '#5a6472', w: '#a8e0ff' }, { ay: 4 }),
    microfono: I(['.kk.', 'kggk', 'kggk', '.kk.', '.nn.', '.nn.', '.nn.', '.nn.'], { g: '#c0c8d0' }, { ay: 6, ang: -0.3 }),
    guitarra: I(['..kk..', '..bb..', '..bb..', '..bb..', '.kbbk.', 'kooook', 'kokkok', 'kooook', '.kook.', 'kooook', 'kooook', '.kkkk.'], { o: '#e0903a', b: '#7a4a2a' }, { ay: 8, ang: -0.9 }),
    ukulele: I(['.kk.', '.bb.', '.bb.', 'kbbk', 'kook', 'kkok', 'kook', '.kk.'], { o: '#ffb35c', b: '#7a4a2a' }, { ay: 6, ang: -0.9 }),
    maracas: I(['.kkk.', 'krwrk', 'krrrk', 'kyryk', '.kkk.', '..b..', '..b..', '..b..'], { r: '#ff5d73', y: '#ffd23f', w: '#ffd0d8', b: '#c58a4a' }, { ay: 7 }),
    trompeta: I(['.......kk', 'kkkkkkkyk', 'kyyyyyyyk', '.kkkkkkyk', '...k.k.kk'], { y: '#ffc83d' }, { ay: 3, ax: 1 }),
    tambor: I(['.kkkkk.', 'kwwwwwk', 'krkrkrk', 'kryrkrk', 'krkrkrk', '.kkkkk.'], { w: '#fff6e0', r: '#ef3b3b', y: '#ffd23f' }, { ay: 2 }),
    varita: I(['..y..', '.yyy.', 'yyyyy', '.y.y.', '..k..', '..k..', '..w..', '..k..', '..k..'], { y: '#ffe14d' }, { ay: 8, ang: 0.3 }),
    almohada: I(['.kkkkkkk.', 'kwwwwwwwk', 'kwbwbwbwk', 'kwwwwwwwk', '.kkkkkkk.'], { b: '#c9d7ff' }, { ay: 3 }),
    osito: I(['kk...kk', 'kbkkkbk', '.kbbbk.', 'kbnbnbk', 'kbmnmbk', '.kbbbk.', 'kbbbbbk', 'kbbbbbk', '.kk.kk.'], { b: '#c68a4f', m: '#e8c39a' }, { ay: 6 }),
    flor: I(['.r.', 'ryr', '.r.', '.g.', 'gg.', '.g.', '.g.'], { r: '#ff6fa5', y: '#ffd23f', g: '#3aa845' }, { ay: 6 }),
    ramo: I(['.r.y.b.', 'ryrybyb', '.rgygb.', '..ggg..', '..kwk..', '..kwk..', '...g...'], { r: '#ff6fa5', y: '#ffd23f', b: '#8a7dff', g: '#3aa845' }, { ay: 6 }),
    paraguas: I(['....kkkkk....', '..kkrwrwrkk..', '.krwrwrwrwrk.', 'krwrwrwrwrwrk', 'kkkkkkkkkkkkk', '......k......', '......k......', '......k......', '......k.k....', '.......k.....'], { r: '#ef3b5c' }, { ay: 9, ax: 6 }),
    linterna: I(['kkkkk..', 'kgggkyy', 'kgggkyy', 'kkkkk..'], { g: '#5a6472', y: '#fff2a0' }, { ay: 2, ax: 1 }),
    control: I(['.kkkkkkk.', 'kgggggggk', 'kgrgkgbgk', 'kgggggggk', '.kkk.kkk.'], { g: '#3a3f4a', r: '#ff5d5d', b: '#4f8fff' }, { ay: 3 }),
    pez: I(['..kkkk...k', '.kooookk.kk', 'knoooooookk', '.kooookk.kk', '..kkkk...k'], { o: '#ff9f43' }, { ay: 3, ax: 9 }),
    bota: I(['..kkk..', '..kbk..', '..kbk..', '..kbbk.', '.kbbbbk', 'kbbbbbk', 'kkkkkkk'], { b: '#6b4a2e' }, { ay: 1 }),
    alga: I(['.g.g', 'g.g.', '.gg.', 'g.g.', '.g.g', '.gg.'], { g: '#2fa36b' }, { ay: 1 }),
    estrellamar: I(['...o...', '..ooo..', 'ooooooo', '.ooooo.', '..ooo..', '.oo.oo.', 'oo...oo'], { o: '#ff8a5c' }, { ay: 5 }),
    concha: I(['...k...', '..kpk..', '.kppwk.', 'kpkpkpk', 'kpkpkpk', '.kkkkk.'], { p: '#ffb3c7', w: '#ffe5ee' }, { ay: 4 }),
    toalla: I(['kkkkk', 'kbwbk', 'kbwbk', 'kbwbk', 'kbwbk', 'kbwbk', 'kkkkk'], { b: '#4fa8ff' }, { ay: 1 }),
    malvavisco: I(['.kkk.', 'kwwwk', 'kwwwk', '.kkk.', '..b..', '..b..', '..b..', '..b..', '..b..'], { b: '#c58a4a' }, { ay: 7, ang: 0.5 }),
    tostado: I(['.kkk.', 'kcwck', 'kccck', '.kkk.', '..b..', '..b..', '..b..', '..b..', '..b..'], { c: '#c98a4a', w: '#f0c896', b: '#c58a4a' }, { ay: 7, ang: 0.5 }),
    trofeo: I(['kkkkkkkkk', 'kyywyyyyk', '.kyyyyyk.', 'kkyyyyykk', 'k.kyyyk.k', 'kk.kyk.kk', '....y....', '...kyk...', '..kyyyk..', '..kkkkk..'], { y: '#ffcc33', w: '#fff3b0' }, { ay: 8 }),
    amarilla: I(['kkkk', 'kyyk', 'kyyk', 'kyyk', 'kyyk', 'kkkk'], { y: '#ffe14d' }, { ay: 5 }),
    roja: I(['kkkk', 'krrk', 'krrk', 'krrk', 'krrk', 'kkkk'], { r: '#ef3b3b' }, { ay: 5 }),
    silbato: I(['.kkkk', 'kgggg', 'kgwgk', '.kkk.'], { g: '#c0c8d0' }, { ay: 2 }),
    moneda: I(['.kkk.', 'kywyk', 'kyyyk', 'kyyyk', '.kkk.'], { y: '#ffd23f' }, { ay: 3 }),
    cubo: I(['kkkkkkk', 'krkykbk', 'kkkkkkk', 'kgkrkwk', 'kkkkkkk', 'kbkokyk', 'kkkkkkk'], { r: '#ef3b3b', y: '#ffd23f', b: '#3b82f6', g: '#22c55e', o: '#ff8a1f' }, { ay: 5 }),
    avion: I(['w......', 'wwww...', '.wwwwww', '.wwgw..', '..w....'], { g: '#c9d4e0' }, { ay: 3 }),
    cepillo: I(['.w.', 'www', 'bbb', '.b.', '.b.', '.b.', '.b.'], { b: '#4fd1c5' }, { ay: 6, ang: -0.6 }),
    pluma: I(['.k', 'kb', 'kb', 'kb', 'kb', 'kb', '.k'], { b: '#3b82f6' }, { ay: 6, ang: 0.5 }),
    regalo: I(['.r...r.', '..r.r..', 'kkkrkkk', 'kbbrbbk', 'krrrrrk', 'kbbrbbk', 'kbbrbbk', 'kkkkkkk'], { b: '#7c5cff', r: '#ffd23f' }, { ay: 5 }),
    zanahoria: I(['g.g.g', '.ggg.', '.ooo.', '.ooo.', '..oo.', '..o..', '..o..'], { o: '#ff8a1f', g: '#3aa845' }, { ay: 4 }),
    frasco: I(['.kkkkk.', 'kgggggk', 'k.....k', 'k.l...k', 'k...l.k', 'k.l...k', 'kkkkkkk'], { g: '#9aa3ad', l: '#d8ff6a' }, { ay: 5, luz: '#d8ff6a' }),
    telescopio: I(['kkk......', 'kbbkkk...', 'kbbbbbkkk', '.kkkbbbbk', '....kkkk.'], { b: '#3b5bdb' }, { ay: 3, ax: 6, ang: -0.6 }),
    detector: I(['....k', '....b', '...b.', '...b.', '..b..', '..b..', '.b...', 'kkk..', 'kgggk', '.kkk.'], { b: '#9aa3ad', g: '#ffd23f' }, { ay: 1, ax: 4 }),
    bloqueador: I(['.kk.', '.ww.', 'kyyk', 'kyok', 'kyyk', 'kyyk', 'kkkk'], { y: '#ffe066', o: '#ff8a1f' }, { ay: 5 }),
    paleta: I(['.kkk.', 'krrrk', 'krwrk', 'kbbbk', 'kbbbk', '.kkk.', '..t..', '..t..'], { r: '#ff5d73', b: '#5ec8ff', w: '#ffc0cb', t: '#e0b07a' }, { ay: 7 }),
    galleta: I(['.kkkk.', 'kcncck', 'kcccnk', 'knccck', '.kkkk.'], { c: '#d9a25f', n: '#5a3417' }, { ay: 3 }),
    sandwich: I(['.kkkkk.', 'kwwwwwk', 'kgggggk', 'krrrrrk', 'kyyyyyk', 'kwwwwwk', '.kkkkk.'], { w: '#f5deb3', g: '#6ecb5a', r: '#ef5350', y: '#ffd54f' }, { ay: 4 }),
    pastel: I(['...r...', '..kwk..', '.kwwwk.', 'kpppppk', 'kwwwwwk', 'kpppppk', 'kkkkkkk'], { p: '#ff9ec7', w: '#fff6e8', r: '#ef3b3b' }, { ay: 5 }),
    caballito: I(['..kk.....', '.kbbk....', 'kbnbbk...', 'kbbbbbk..', '.kkkbbbk.', '....kbbk.', '.....kbk.', '......y..', '.......y.', '........y'], { b: '#c68a4f', y: '#e8c25a' }, { ay: 7, ax: 6 }),
    plastilina: I(['..ppp..', '.ppwpp.', 'ppppppp', '.gggggg', 'ggggggg'], { p: '#ff8fc7', g: '#7cff6b' }, { ay: 4 }),
    conejo: I(['.w.w.', '.w.w.', '.www.', 'wnwnw', 'wwpww', '.www.', 'kkkkk', 'knnnk'], { p: '#ff9ec7' }, { ay: 6 }),
    estetoscopio: I(['k...k', 'k...k', '.k.k.', '..k..', '..k..', '.ggg.', '.ggg.'], { g: '#c0c8d0' }, { ay: 5 }),
    yoyo: I(['.kkk.', 'krrrk', 'kkkkk', 'krrrk', '.kkk.'], { r: '#3ec1ff' }, { ay: 2, cuerda: 1 }),
    cohete: I(['..r..', '.kwk.', '.kwk.', 'kbwbk', 'kwwwk', 'kwbwk', 'rkkkr', 'r...r'], { r: '#ef3b3b', b: '#3ec1ff' }, { ay: 4 }),
    // en la cabeza o en la cara
    corona: I(['y..y..y', 'yy.y.yy', 'yyyyyyy', 'yryyyry', 'yyyyyyy'], { y: '#ffd23f', r: '#ef3b5c' }, { en: 'cabeza' }),
    gorro_mago: I(['.....k...', '....kbk..', '...kbyk..', '...kbbk..', '..kbbbbk.', '..kbybbk.', '.kbbbbbbk', 'kkkkkkkkkk'], { b: '#5b4fd8', y: '#ffe14d' }, { en: 'cabeza' }),
    sombrero: I(['...kkkkk...', '..kyyyyyk..', '..krrrrrk..', 'kkyyyyyyykk', 'kyyyyyyyyyk', '.kkkkkkkkk.'], { y: '#f2d07a', r: '#ef3b5c' }, { en: 'cabeza' }),
    gorra: I(['..kkkkk...', '.koooook..', 'kowooooook', 'kkkkkkkkkkkk'], { o: '#ff8a1f' }, { en: 'cabeza' }),
    pirata: I(['..kkkkkkk..', '.knnnnnnnk.', 'knnnwnwnnnk', 'kkkkkkkkkkk'], {}, { en: 'cabeza' }),
    audifonos: I(['..kkkkk..', '.k.....k.', 'k.......k', 'k.......k', 'rr.....rr', 'rr.....rr'], { r: '#ef3b5c' }, { en: 'cabeza', baja: 7 }),
    lentes: I(['kkkkk.kkkkk', 'knnwkkknnwk', 'knnnk.knnnk', '.kkk...kkk.'], { w: '#7fd0ff' }, { en: 'ojos' }),
    lentes_corazon: I(['.r.r...r.r.', 'rrrrrkrrrrr', '.rrr...rrr.', '..r.....r..'], { r: '#ff3b6b' }, { en: 'ojos' }),
    visor: I(['kkkkkkkkkkk', 'kbbbbbbbbbk', 'kbwbbbbbbbk', 'kkkkkkkkkkk'], { b: '#5ec8ff' }, { en: 'ojos' }),
    flotador: I(['..kkkkkkkkkkk..', '.krrwwrrwwrrrk.', 'krrwwrrwwrrwwrk', 'kwwrrwwrrwwrrwk', '.kwrrwwrrwwrrk.', '..kkkkkkkkkkk..'], { r: '#ef3b5c' }, { en: 'cintura' }),
  };
  // la caña, el papalote, la bandera, el globo y la cuerda se dibujan con líneas
  function pintaItem(g, id, P, t) {
    const S = ITEMS[id], dir = P.dir || 1;
    if (id === 'cana') {
      const x0 = P.mano.x, y0 = P.mano.y, x1 = x0 + dir * 16, y1 = y0 - 18; L(g, x0, y0, x1, y1, '#8a5a2b'); R(g, x0 - 1, y0 - 1, 3, 2, '#3b2314');
      const bx = P.boya?.x ?? x1 + dir * 10, by = P.boya?.y ?? y1 + 30, cx = (x1 + bx) / 2, cy = max(y1, by) + 4;
      for (let k = 0; k <= 12; k++) { const u = k / 12, x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * bx, y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * by; R(g, x, y, 1, 1, 'rgba(255,255,255,.75)'); }
      R(g, bx - 1, by - 1, 3, 2, '#ef3b3b'); R(g, bx - 1, by + 1, 3, 1, '#ffffff'); return;
    }
    if (id === 'cometa') {
      const kx = P.cometa?.x ?? P.mano.x + 40 * dir, ky = P.cometa?.y ?? P.mano.y - 80;
      for (let k = 0; k <= 16; k++) { const u = k / 16, x = P.mano.x + (kx - P.mano.x) * u, y = P.mano.y + (ky - P.mano.y) * u + sin(u * PI) * 8; R(g, x, y, 1, 1, 'rgba(255,255,255,.8)'); }
      const s = sin(t * 3) * 1.5; L(g, kx, ky - 7, kx + 5, ky, '#3b2314'); L(g, kx + 5, ky, kx, ky + 8, '#3b2314'); L(g, kx, ky + 8, kx - 5, ky, '#3b2314'); L(g, kx - 5, ky, kx, ky - 7, '#3b2314');
      E(g, kx, ky, 3, 5, '#ff5d73'); R(g, kx - 3, ky, 7, 1, '#ffd23f'); R(g, kx, ky - 5, 1, 11, '#3ec1ff');
      for (let k = 0; k < 6; k++) R(g, kx + sin(t * 4 + k) * 2 + s, ky + 9 + k * 2, 1, 1, ['#ff5d73', '#ffd23f', '#3ec1ff'][k % 3]); return;
    }
    if (id === 'bandera') {
      const x0 = P.mano.x, y0 = P.mano.y; L(g, x0, y0 + 4, x0, y0 - 18, '#c0c8d0');
      for (let i = 0; i < 12; i++) { const ola = sin(t * 8 - i * 0.6) * 1.5; R(g, x0 + dir * (1 + i), y0 - 18 + ola, 1, 4, i % 4 < 2 ? '#ff8a1f' : '#ffffff'); R(g, x0 + dir * (1 + i), y0 - 14 + ola, 1, 4, i % 4 < 2 ? '#ffffff' : '#ff8a1f'); } return;
    }
    if (id === 'globo') {
      const gx = P.mano.x + sin(t * 1.5) * 3, gy = P.mano.y - 24 * (P.globo ?? 1), r = 2 + 4 * (P.globo ?? 1);
      L(g, P.mano.x, P.mano.y, gx, gy + r, 'rgba(255,255,255,.8)'); E(g, gx, gy, r, r * 1.2, '#ff5d73'); R(g, gx - r * 0.5, gy - r * 0.6, 2, 2, '#ffc2cc'); R(g, gx - 1, gy + r * 1.2, 3, 1, '#c0394f'); return;
    }
    if (id === 'cuerda') {   // saltar la cuerda
      const k = sin(t * 9), cx = P.cintura.x, top = P.cabeza.y - 6, bot = P.pies + 2, y = k > 0 ? top + (bot - top) * (1 - k) : bot - (bot - top) * -k * 0.15;
      L(g, P.mano.x, P.mano.y, cx, y, '#ff5d73'); L(g, cx, y, P.mano2.x, P.mano2.y, '#ff5d73'); return;
    }
    if (id === 'aro') { const cx = P.cintura.x + sin(t * 14) * 4, cy = P.cintura.y + 4; O(g, cx, cy, 17, 4, '#ff5d73'); O(g, cx, cy + 1, 17, 4, '#ffd23f'); return; }
    if (id === 'surf') { const cx = P.cintura.x, y = P.pies + 2; ponGirado(g, { f: ['..kkkkkkkkkkkkkkkk..', '.kyyyyyroooooyyyyyk.', 'kyyyyyyroooooyyyyyyk', '.kkkkkkkkkkkkkkkkkk.'], p: { k: K, y: '#ffe14d', r: '#ff5d73', o: '#3ec1ff' } }, cx, y, (P.inclina || 0), false); return; }
    if (!S) return;
    const k = hacer(S);
    if (S.en === 'cabeza') { pon(g, S, P.cabeza.x - S.w / 2, P.cabeza.y - S.h + (S.baja || 1)); return; }
    if (S.en === 'ojos') { pon(g, S, P.ojos.x - S.w / 2, P.ojos.y - S.h / 2); return; }
    if (S.en === 'cintura') { pon(g, S, P.cintura.x - S.w / 2, P.cintura.y - S.h / 2); return; }
    ponGirado(g, S, P.mano.x, P.mano.y + 2, (S.ang || 0) * dir + (P.gira || 0), dir < 0, P.esc || 1);
    if (S.luz) luz(P.mano.x, P.mano.y - 2, 9, S.luz, 0.8);
    if (S.cuerda) { const y = P.mano.y + 4 + abs(sin(t * 5)) * 14; L(g, P.mano.x, P.mano.y, P.mano.x, y, 'rgba(255,255,255,.8)'); ponGirado(g, S, P.mano.x, y + 4, 0, false); }
    return k;
  }

  window.MUNDO = {
    R, E, O, L, T, lienzo, hacer, pon, ponGirado, marca, mascara, letras, anchoLetras, semilla, az, azI, al, rr,
    tic(dt) { ahora += dt; }, get t() { return ahora; },
    CIELOS, faseReal, fase, oscuridad, degradado, pintaCielo, sol, luna,
    efecto, mantener, quitar, fuerza, activo, limpiarEfectos, temblor, zoom, ritmo, clima, pintaCieloExtra, pintaPantalla, iris,
    fx: lanzar, moverFx, pintaFx, get particulas() { return parts.length; },
    luz, luzRapida, pintaLuces,
    bichos, bicho, moverBichos, pintaBichos, quitarBichos(f) { for (let i = bichos.length - 1; i >= 0; i--) if (!f || f(bichos[i])) bichos.splice(i, 1); },
    ITEMS, pintaItem, SPB,
  };
})();
