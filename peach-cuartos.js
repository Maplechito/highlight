// 🏠 Los 5 lugares de Peach, dibujados en pixel art: su habitación, el jardín, la playa, el estadio y el cuarto de juguetes.
// Cada lugar tiene: fondo quieto (se dibuja una vez), cosas vivas (se mueven y cambian), luces, y lo que pasa si las tocas.
(() => {
  'use strict';
  const M = window.MUNDO, { R, E, O, L, T, pon, ponGirado, letras, anchoLetras, semilla, az, azI, ITEMS } = M;
  const { PI, sin, cos, abs, min, max, round, floor, random, sqrt } = Math;
  const K = '#3b2314';
  const an = (c, obj) => c.an ? c.an(obj) : null;   // animación de una cosa: { n, u } o nada

  // ======================= 🛏️ HABITACIÓN =======================
  const PAREDES = [['#ffd9b8', '#ffcca6', '#f2ad85'], ['#cfe6ff', '#bcdaf9', '#8fbbe8'], ['#d4f2d6', '#c0e9c4', '#8fcf98'], ['#e7dcff', '#d7c9ff', '#ad97ec'], ['#fff0b3', '#ffe58e', '#e8c45a']];
  const CANALES = ['caricatura', 'estática', 'colores', 'fútbol', 'Peach', 'videojuego', 'noticias'];
  const habitacion = {
    id: 'habitacion', nombre: 'Habitación', emoji: '🛏️', tema: 'cuarto', amb: 'cuarto', pelota: 'peluche', interior: true, sombra: 'rgba(90,48,20,.3)', paso: 'paso',
    estado0: { luz: 1, cortinas: 1, tele: 0, canal: 0, pared: 0, cama: 1, cuadro: 0 },
    lay(W, H, S) {
      const al = min(S - 6, 150), bx = 3, bw = 46, nx = bx + bw + 9, tx = W - 16;
      return { al, zoc: S - 31, bx, bw, nx, tx, vx: round((nx + 6 + W - 30) / 2), vy: round(S - al * 0.8), vw: 34, vh: max(22, round(al * 0.24)), rlx: W - 18, rly: round(S - al * 0.66), rpx: W - 30, rpy: round(S - al * 0.43), cux: bx + 20, cuy: round(S - al * 0.6), gy: round(S - al * 0.93), alx: round(W * 0.64) };
    },
    cosas: (Y, S) => ({
      cama: { x: Y.bx + 23, y: S - 38, w: 46, h: 40 }, lampara: { x: Y.nx, y: S - 36, w: 14, h: 36 }, ventana: { x: Y.vx, y: Y.vy, w: Y.vw, h: Y.vh },
      tele: { x: Y.tx, y: S - 31, w: 26, h: 31 }, reloj: { x: Y.rlx, y: Y.rly - 7, w: 14, h: 14 }, repisa: { x: Y.rpx, y: Y.rpy - 13, w: 26, h: 15 },
      cuadro: { x: Y.cux, y: Y.cuy, w: 16, h: 14 }, alfombra: { x: Y.alx, y: S + 1, w: 48, h: 11 },
    }),
    toca: { cama: 'cama_dormir', lampara: 'luz_cambiar', ventana: 'cortinas_cambiar', tele: 'tele_prender', reloj: 'que_hora', repisa: 'leer_libro', cuadro: 'cuadro_acomodar', alfombra: 'alfombra_rodar' },
    fondo(d, W, H, S, est, Y) {
      const [p0, p1, p2] = PAREDES[est.pared % PAREDES.length];
      R(d, 0, 0, W, Y.zoc, p0);
      for (let x = 1; x < W; x += 10) { R(d, x, 0, 4, Y.zoc, p1); }
      for (let y = 12, f = 0; y < Y.zoc - 10; y += 13, f++) for (let x = 8 + (f % 2) * 5; x < W; x += 10) { R(d, x, y, 1, 3, p2); R(d, x - 1, y + 1, 3, 1, p2); }
      R(d, 0, 0, W, 3, '#fffaf2'); R(d, 0, 3, W, 1, p2);
      // zoclo y piso de duela (las tablas de cerca se ven más anchas)
      R(d, 0, Y.zoc - 4, W, 4, '#fff7ee'); R(d, 0, Y.zoc - 4, W, 1, '#ffffff'); R(d, 0, Y.zoc - 1, W, 1, '#e7cfb3');
      const tablas = ['#c98b5a', '#c08151', '#d29563', '#c48655'];
      for (let y = Y.zoc, h = 3, f = 0; y < H; y += h, h = min(12, h + 1), f++) {
        R(d, 0, y, W, h, tablas[f % 4]); R(d, 0, y, W, 1, 'rgba(255,240,220,.18)'); R(d, 0, y + h - 1, W, 1, '#9e6338');
        semilla(30 + f); for (let x = (f * 17) % 23; x < W; x += 20 + azI(12)) R(d, x, y, 1, h - 1, '#9e6338');
        for (let i = 0; i < W / 10; i++) R(d, azI(W), y + 1 + azI(max(1, h - 2)), 2 + azI(6), 1, 'rgba(120,66,30,.22)');
      }
      R(d, 0, Y.zoc, W, 2, 'rgba(70,35,10,.25)');
      // ventana: el vidrio queda transparente para ver el cielo de verdad
      const x0 = Y.vx - Y.vw / 2;
      R(d, x0 - 2, Y.vy - 2, Y.vw + 4, Y.vh + 4, '#8a5a3a'); R(d, x0 - 1, Y.vy - 1, Y.vw + 2, Y.vh + 2, '#fffaf2');
      d.clearRect(round(x0 + 2), Y.vy + 2, round(Y.vw / 2 - 3), round(Y.vh / 2 - 3)); d.clearRect(round(Y.vx + 1), Y.vy + 2, round(Y.vw / 2 - 3), round(Y.vh / 2 - 3));
      d.clearRect(round(x0 + 2), round(Y.vy + Y.vh / 2 + 1), round(Y.vw / 2 - 3), round(Y.vh / 2 - 3)); d.clearRect(round(Y.vx + 1), round(Y.vy + Y.vh / 2 + 1), round(Y.vw / 2 - 3), round(Y.vh / 2 - 3));
      R(d, x0 - 4, Y.vy + Y.vh + 1, Y.vw + 8, 3, '#fffaf2'); R(d, x0 - 4, Y.vy + Y.vh + 4, Y.vw + 8, 1, p2);
      const cx = x0 + Y.vw - 4; R(d, cx - 2, Y.vy + Y.vh - 3, 5, 4, '#e07a4a'); R(d, cx - 2, Y.vy + Y.vh - 3, 5, 1, '#f09a6a'); R(d, cx - 1, Y.vy + Y.vh - 10, 3, 7, '#4caf50'); R(d, cx - 3, Y.vy + Y.vh - 8, 2, 1, '#4caf50'); R(d, cx - 3, Y.vy + Y.vh - 10, 1, 2, '#4caf50'); R(d, cx, Y.vy + Y.vh - 9, 1, 5, '#7ed957');
      // repisa con libros
      R(d, Y.rpx - 13, Y.rpy, 26, 2, '#a8703f'); R(d, Y.rpx - 13, Y.rpy + 2, 26, 1, '#7a4a25'); R(d, Y.rpx - 10, Y.rpy + 3, 2, 3, '#7a4a25'); R(d, Y.rpx + 8, Y.rpy + 3, 2, 3, '#7a4a25');
      semilla(8); let bxx = Y.rpx - 12;
      for (const c of ['#e0505a', '#4f7fe0', '#ffd23f', '#4cc38a', '#c86bd8', '#ff8a3d']) { const h = 7 + azI(4), w = 2 + azI(2); R(d, bxx, Y.rpy - h, w, h, c); R(d, bxx, Y.rpy - h + 2, w, 1, 'rgba(255,255,255,.5)'); bxx += w + (c === '#4cc38a' ? 1 : 0); }
      R(d, Y.rpx + 6, Y.rpy - 4, 5, 4, '#e07a4a'); E(d, Y.rpx + 8, Y.rpy - 7, 3, 3, '#3fa857'); R(d, Y.rpx + 7, Y.rpy - 9, 1, 1, '#ff6fa5');
      // buró y mueble de la tele
      R(d, Y.nx - 7, S - 18, 14, 17, '#8a5a3a'); R(d, Y.nx - 6, S - 17, 12, 15, '#a8703f'); R(d, Y.nx - 7, S - 18, 14, 2, '#c08451'); R(d, Y.nx - 5, S - 11, 10, 1, '#7a4a25'); R(d, Y.nx - 1, S - 14, 2, 1, '#ffd23f'); R(d, Y.nx - 6, S - 2, 2, 2, '#5a361e'); R(d, Y.nx + 4, S - 2, 2, 2, '#5a361e');
      R(d, Y.tx - 14, S - 14, 28, 13, '#6b4226'); R(d, Y.tx - 13, S - 13, 26, 11, '#8a5a3a'); R(d, Y.tx - 14, S - 14, 28, 2, '#a8703f'); R(d, Y.tx, S - 12, 1, 10, '#6b4226'); R(d, Y.tx - 3, S - 8, 1, 2, '#ffd23f'); R(d, Y.tx + 2, S - 8, 1, 2, '#ffd23f'); R(d, Y.tx - 13, S - 1, 2, 2, '#5a361e'); R(d, Y.tx + 11, S - 1, 2, 2, '#5a361e');
      // cama (la madera; el colchón y la cobija van vivos)
      const bx = Y.bx, b1 = bx + Y.bw;
      R(d, bx, S - 40, 7, 39, '#5a361e'); R(d, bx + 1, S - 39, 5, 37, '#8a5a3a'); E(d, bx + 3, S - 40, 4, 2, '#5a361e'); E(d, bx + 3, S - 40, 3, 1, '#a8703f'); R(d, bx + 2, S - 36, 1, 30, '#a8703f');
      R(d, b1 - 4, S - 26, 5, 25, '#5a361e'); R(d, b1 - 3, S - 25, 3, 23, '#8a5a3a'); E(d, b1 - 2, S - 26, 3, 1, '#a8703f');
      R(d, bx + 6, S - 12, b1 - bx - 9, 6, '#6b4226'); R(d, bx + 6, S - 12, b1 - bx - 9, 1, '#a8703f'); R(d, bx + 6, S - 6, 3, 6, '#5a361e'); R(d, b1 - 7, S - 6, 3, 6, '#5a361e');
      // alfombra y pantuflas
      E(d, Y.alx, S + 7, 25, 5, '#d95858'); E(d, Y.alx, S + 7, 20, 4, '#ffd36b'); E(d, Y.alx, S + 7, 14, 2.6, '#6bb6e8'); E(d, Y.alx, S + 7, 7, 1.3, '#fff4e0');
      E(d, bx + 26, S + 3, 3, 1.4, '#ff9ec7'); E(d, bx + 33, S + 4, 3, 1.4, '#ff9ec7'); R(d, bx + 24, S + 2, 2, 1, '#ffffff'); R(d, bx + 31, S + 3, 2, 1, '#ffffff');
    },
    cielo(g, W, H, S, est, c, Y) {
      const x0 = Y.vx - Y.vw / 2; g.save(); g.beginPath(); g.rect(round(x0), Y.vy, Y.vw, Y.vh); g.clip();
      M.pintaCielo(g, round(x0), Y.vy, Y.vw, Y.vh, c.fase, c.t, { cuantas: 1, nubesY: 0.3, solX: x0 + Y.vw * 0.7, semilla: 17 });
      R(g, round(x0), Y.vy + Y.vh - 6, Y.vw, 6, c.fase === 'noche' ? '#1d2b3f' : '#7cc47f'); for (let i = 0; i < Y.vw; i += 5) E(g, x0 + i, Y.vy + Y.vh - 6, 3, 2, c.fase === 'noche' ? '#22344a' : '#5cb066');
      g.restore();
    },
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t, x0 = Y.vx - Y.vw / 2;
      // cortinas
      R(g, x0 - 6, Y.vy - 5, Y.vw + 12, 2, '#7a4a25'); E(g, x0 - 6, Y.vy - 4, 1.5, 1.5, '#ffd23f'); E(g, x0 + Y.vw + 6, Y.vy - 4, 1.5, 1.5, '#ffd23f');
      const tela = '#ff8fab', tela2 = '#ffb8c9', alto = Y.vh + 6, cierre = est.cortinas ? 0 : 1, ab = an(c, 'cortinas');
      const k = ab ? (est.cortinas ? 1 - ab.u : ab.u) : cierre;
      for (const lado of [-1, 1]) {
        const ancho = round(5 + k * (Y.vw / 2 - 3)), bx = lado < 0 ? x0 - 5 : x0 + Y.vw + 5 - ancho;
        for (let y = 0; y < alto; y++) { const sw = round(sin(t * 1.3 + y * 0.18) * (k > 0.5 ? 0.6 : 0.3)), ata = !k && y > alto * 0.45 && y < alto * 0.6 ? 1 : 0; R(g, bx + sw + ata * (lado < 0 ? 1 : 1), Y.vy - 3 + y, ancho - ata * 2, 1, tela); for (let i = 1; i < ancho - 1; i += 3) R(g, bx + sw + i, Y.vy - 3 + y, 1, 1, (y + i) % 6 < 3 ? tela2 : '#f27494'); }
        if (!k) R(g, bx + 1, Y.vy - 3 + alto * 0.5, ancho - 2, 2, '#ffd23f');
      }
      // guirnalda de focos (de noche brillan)
      const oscuro = c.fase === 'noche' || !est.luz;
      for (let x = 0; x <= W; x += 2) R(g, x, Y.gy + round(sin((x / W) * PI) * 6), 1, 1, '#5a4a3a');
      for (let x = 5, i = 0; x < W; x += 9, i++) { const y = Y.gy + round(sin((x / W) * PI) * 6) + 1, col = ['#ff5d73', '#ffd23f', '#3ec1ff', '#7cff6b', '#c77dff'][i % 5], on = oscuro ? sin(t * 2 + i) > -0.3 : true; R(g, x, y, 2, 3, on ? col : '#bbb'); if (on && oscuro) M.luz(x + 1, y + 1, 5, col, 0.5); }
      // cuadro (se puede chuequear)
      const tilt = est.cuadro ? 0.18 : 0, ac = an(c, 'cuadro');
      g.save(); g.translate(Y.cux, Y.cuy); g.rotate(ac ? (est.cuadro ? 0.18 * ac.u : 0.18 * (1 - ac.u)) + sin(ac.u * 20) * 0.04 : tilt);
      R(g, -8, 0, 16, 14, '#5a3a24'); R(g, -7, 1, 14, 12, '#fff2d6'); E(g, 0, 8, 4, 3.5, '#ffb27a'); E(g, -1, 7, 2, 1.5, '#ffd0a8'); R(g, 1, 3, 2, 1, '#4caf50'); R(g, 0, 4, 1, 1, '#7a4a25'); R(g, -6, 2, 1, 1, '#ffd23f'); R(g, 5, 11, 1, 1, '#ffd23f');
      g.restore(); L(g, Y.cux, Y.cuy - 3, Y.cux - 4, Y.cuy + 1, '#7a4a25'); L(g, Y.cux, Y.cuy - 3, Y.cux + 4, Y.cuy + 1, '#7a4a25');
      // reloj con la hora de verdad
      const now = new Date(), hr = (now.getHours() % 12) + now.getMinutes() / 60, mi = now.getMinutes() + now.getSeconds() / 60, sg = now.getSeconds();
      const ar = an(c, 'reloj'), sx = ar ? sin(ar.u * 40) * 1.5 : 0;
      E(g, Y.rlx + sx, Y.rly, 7, 7, '#5a3a24'); E(g, Y.rlx + sx, Y.rly, 6, 6, '#fffaf0'); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; R(g, Y.rlx + sx + sin(a) * 5, Y.rly - cos(a) * 5, 1, 1, i % 3 ? '#d4c4ae' : K); }
      L(g, Y.rlx + sx, Y.rly, Y.rlx + sx + sin((hr / 12) * PI * 2) * 3, Y.rly - cos((hr / 12) * PI * 2) * 3, K); L(g, Y.rlx + sx, Y.rly, Y.rlx + sx + sin((mi / 60) * PI * 2) * 4.5, Y.rly - cos((mi / 60) * PI * 2) * 4.5, K);
      R(g, Y.rlx + sx + sin((sg / 60) * PI * 2) * 4.5, Y.rly - cos((sg / 60) * PI * 2) * 4.5, 1, 1, '#ef3b3b'); R(g, Y.rlx + sx, Y.rly, 1, 1, '#ef3b3b');
      // colchón, almohada y cobija
      const bx = Y.bx, b1 = bx + Y.bw, top = S - 20;
      R(g, bx + 6, top, b1 - bx - 10, 8, '#fffaf0'); R(g, bx + 6, top + 7, b1 - bx - 10, 1, '#e3d5c2');
      E(g, bx + 12, top - 2, 6, 3, '#ffffff'); R(g, bx + 8, top - 1, 9, 1, '#e8e4f0'); T(g, bx + 8, top - 4, 8, 2, '#f1eef8');
      if (est.cama) { R(g, bx + 18, top - 2, b1 - bx - 21, 11, '#5b86e6'); R(g, bx + 18, top - 2, 4, 11, '#7aa0f0'); R(g, bx + 18, top - 2, b1 - bx - 21, 1, '#88abf3'); for (let i = 0; i < 5; i++) R(g, bx + 24 + i * 4, top + 1 + (i % 2) * 4, 1, 1, '#ffe14d'); }
      else { for (let j = 0; j < 11; j++) R(g, bx + 26 + j * 0.6, top - 1 + j, b1 - bx - 26, 1, j % 3 ? '#5b86e6' : '#4a74d0'); R(g, b1 - 5, top + 8, 6, 9, '#5b86e6'); }
      // lámpara
      const on = est.luz, lx = Y.nx, ly = S - 19;
      R(g, lx - 3, ly - 2, 6, 2, '#5a3a24'); R(g, lx - 1, ly - 10, 2, 8, '#c08451');
      for (let j = 0; j < 7; j++) R(g, lx - 3 - floor(j / 2), ly - 17 + j, 6 + floor(j / 2) * 2, 1, on ? (j < 2 ? '#fff6c8' : '#ffe58a') : j < 2 ? '#f2e2c2' : '#e6cfa3');
      R(g, lx - 6, ly - 11, 12, 1, on ? '#e8b84a' : '#c9ad80'); if (on) { R(g, lx - 2, ly - 10, 4, 2, '#fffbe0'); }
      // tele (con canales)
      const tvx = Y.tx - 11, tvy = S - 31;
      L(g, Y.tx - 2, tvy, Y.tx - 7, tvy - 7, '#3b3b46'); L(g, Y.tx + 2, tvy, Y.tx + 7, tvy - 8, '#3b3b46'); R(g, Y.tx - 8, tvy - 8, 2, 2, '#ef3b3b'); R(g, Y.tx + 6, tvy - 9, 2, 2, '#ef3b3b');
      R(g, tvx, tvy, 22, 17, '#2b2b35'); R(g, tvx + 1, tvy + 1, 20, 15, '#3b3b48'); R(g, tvx + 18, tvy + 3, 2, 2, '#ffd23f'); R(g, tvx + 18, tvy + 7, 2, 2, '#9aa3ad');
      const px = tvx + 2, py = tvy + 2, pw = 15, ph = 12;
      if (!est.tele) { R(g, px, py, pw, ph, '#1b2a2a'); R(g, px + 2, py + 1, 3, 1, 'rgba(255,255,255,.25)'); R(g, px + 1, py + 2, 1, 3, 'rgba(255,255,255,.18)'); }
      else {
        const ch = est.canal % CANALES.length, en = an(c, 'tele');
        if (en && en.u < 0.25) { R(g, px, py, pw, ph, '#ffffff'); R(g, px, py + round(ph / 2), pw, 1, '#88ccff'); }
        else if (ch === 0) { R(g, px, py, pw, ph, '#6fd0ff'); R(g, px, py + 9, pw, 3, '#7ed957'); const bx2 = px + 2 + abs(((t * 9) % 22) - 11); E(g, bx2, py + 7 - abs(sin(t * 5)) * 4, 1.5, 1.5, '#ffd23f'); R(g, px + 10 + sin(t * 3) * 2, py + 5, 3, 4, '#ff6fa5'); R(g, px + 11 + sin(t * 3) * 2, py + 6, 1, 1, '#1d1d24'); }
        else if (ch === 1) { for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const v = random(); R(g, px + x, py + y, 1, 1, v > 0.6 ? '#e8e8e8' : v > 0.3 ? '#8a8a8a' : '#3a3a3a'); } }
        else if (ch === 2) { const cs = ['#ffffff', '#ffe14d', '#3ee8ff', '#3eff6b', '#ff3ed8', '#ff3e3e', '#3e5bff']; cs.forEach((col, i) => R(g, px + floor((i * pw) / 7), py, ceil2(pw / 7), ph - 3, col)); R(g, px, py + ph - 3, pw, 3, '#1d1d24'); }
        else if (ch === 3) { R(g, px, py, pw, ph, '#3fa34a'); for (let x = 0; x < pw; x += 4) R(g, px + x, py, 2, ph, '#46b052'); R(g, px + 7, py, 1, ph, '#ffffff'); E(g, px + 7.5 + sin(t * 2) * 5, py + 6 + sin(t * 3.3) * 3, 1, 1, '#ffffff'); R(g, px + 1, py + 1, 5, 2, '#1d1d24'); R(g, px + 2, py + 1, 1, 1, '#ffd23f'); R(g, px + 4, py + 1, 1, 1, '#ffd23f'); }
        else if (ch === 4) { R(g, px, py, pw, ph, '#ffd6e8'); E(g, px + 7 + sin(t * 4) * 2, py + 6, 3, 3.5, '#c98a4a'); E(g, px + 7 + sin(t * 4) * 2, py + 6, 2, 2.5, '#ffe2b8'); R(g, px + 6 + sin(t * 4) * 2, py + 5, 1, 1, K); R(g, px + 8 + sin(t * 4) * 2, py + 5, 1, 1, K); for (let i = 0; i < 3; i++) R(g, px + 2 + i * 5, py + 1 + ((t * 6 + i) % 3), 1, 1, '#ff5d73'); }
        else if (ch === 5) { R(g, px, py, pw, ph, '#120a2a'); for (let i = 0; i < 4; i++) R(g, px + 2 + i * 3, py + 2 + (floor(t * 2) % 2), 2, 1, '#7cff6b'); R(g, px + 6 + sin(t * 2) * 5, py + 9, 3, 2, '#3ec1ff'); R(g, px + 7 + sin(t * 2) * 5, py + 4 + ((t * 20) % 5), 1, 1, '#ffd23f'); }
        else { R(g, px, py, pw, ph, '#2147a8'); R(g, px, py + 8, pw, 4, '#ffffff'); R(g, px + 1, py + 9, 9, 1, '#2147a8'); R(g, px + 1, py + 11, 6, 1, '#8a8a8a'); E(g, px + 9, py + 5, 2, 2, '#ffd0a8'); R(g, px + 7, py + 7, 5, 1, '#333'); R(g, px + 1, py + 1, 3, 2, '#ef3b3b'); }
        R(g, px, py, pw, 1, 'rgba(255,255,255,.12)');
      }
      // polvito que flota en el rayo de sol
      if (c.fase === 'dia' && est.cortinas) { g.save(); g.globalAlpha = 0.07; g.fillStyle = '#fff6c8'; for (let y = Y.vy + Y.vh; y < S; y++) { const k2 = (y - Y.vy - Y.vh) / (S - Y.vy - Y.vh); g.fillRect(round(x0 + 4 - k2 * 14), y, round(Y.vw - 8 + k2 * 10), 1); } g.restore(); for (let i = 0; i < 9; i++) { const yy = Y.vy + Y.vh + ((t * 2 + i * 13) % (S - Y.vy - Y.vh)), xx = x0 + 6 + ((i * 7 + sin(t * 0.7 + i) * 4) % (Y.vw - 8)) - ((yy - Y.vy - Y.vh) / (S - Y.vy - Y.vh)) * 12; R(g, xx, yy, 1, 1, 'rgba(255,250,220,.55)'); } }
    },
    frente(g, W, H, S, est, c, Y) {
      if (c.mono.enCama) {   // la cobija tapa a Peach dormido
        const bx = Y.bx, b1 = bx + Y.bw, top = S - 24;
        R(g, bx + 17, top - 3, b1 - bx - 20, 13, '#5b86e6'); R(g, bx + 17, top - 3, b1 - bx - 20, 2, '#88abf3'); R(g, bx + 17, top - 3, 5, 13, '#7aa0f0');
        for (let i = 0; i < 5; i++) R(g, bx + 24 + i * 4, top + (i % 2) * 4, 1, 1, '#ffe14d'); R(g, bx + 17, top + 9 + round(sin(c.t * 2) * 0.6), b1 - bx - 20, 1, '#4a74d0');
      }
    },
    luz(W, H, S, est, c, Y) {
      const noche = { noche: 1, atardecer: 0.45, amanecer: 0.3, dia: 0 }[c.fase], abierta = est.cortinas ? 1 : 0;
      let osc = noche * (est.luz ? 0.3 : 0.74) + (1 - noche) * (est.luz ? 0 : 0.14 + 0.22 * (1 - abierta));
      if (est.tele) osc = max(0, osc - 0.06);
      if (est.luz) { M.luz(Y.nx, S - 26, 34, '#ffd98a', 1); M.luz(Y.nx, S + 3, 26, '#ffc870', 0.7, 0.32); }
      if (est.tele) M.luz(Y.tx, S - 22, 24, '#9bd0ff', 0.55 + 0.35 * sin(c.t * 9) * sin(c.t * 3.7));
      if (noche > 0.5 && abierta) M.luz(Y.vx, Y.vy + Y.vh / 2, 24, '#c2d0ff', 0.5);
      return [osc, noche > 0.5 ? '#3a4486' : '#7a6a9a'];
    },
  };
  const ceil2 = (x) => Math.ceil(x);

  // ======================= 🌳 JARDÍN =======================
  let copa = null, copaKey = '';
  function hacerCopa(Y) {   // la copa del árbol, aparte para poder sacudirla
    const key = Y.al + ':' + Y.ax; if (copa && copaKey === key) return copa; copaKey = key;
    const w = 64, h = 50, c = M.lienzo(w, h), d = c.getContext('2d'); semilla(21);
    const bolas = [[32, 28, 26, 19], [16, 30, 14, 12], [48, 30, 14, 12], [26, 16, 15, 12], [42, 18, 14, 11], [33, 38, 20, 9]];
    for (const [x, y, a, b] of bolas) E(d, x, y + 1, a, b, '#24703a');
    for (const [x, y, a, b] of bolas) E(d, x, y, a - 1, b - 1, '#2f8a45');
    for (const [x, y, a, b] of bolas) E(d, x - 3, y - 3, (a - 1) * 0.72, (b - 1) * 0.62, '#3fa857');
    for (const [x, y, a, b] of bolas) T(d, x - a * 0.6, y - b * 0.7, a * 0.7, b * 0.45, '#5cc46b', y);
    for (let i = 0; i < 60; i++) { const x = 6 + azI(52), y = 6 + azI(36); R(d, x, y, 1, 1, az() < 0.5 ? '#1f6332' : '#6fd27c'); }
    return (copa = c);
  }
  const FRUTAS = [[18, 26], [30, 14], [44, 22], [24, 36], [40, 34], [52, 30], [12, 22]];
  const jardin = {
    id: 'jardin', nombre: 'Jardín', emoji: '🌳', tema: 'jardin', amb: 'jardin', pelota: 'playa', sombra: 'rgba(30,100,30,.35)', paso: 'paso', trampolin: true,
    estado0: { frutas: 5, flores: 1, brotes: 0, zanahorias: 3, farol: 1, nieve: 0, muneco: 0, charcos: 0, hoyo: 0 },
    lay(W, H, S) { const al = min(S - 6, 150); return { al, tx: round(W * 0.27), ax: W - 17, ay0: round(S - al * 0.74), rama: round(S - al * 0.5), cx: W - 46, hx: round(W * 0.5), f1: round(W * 0.37), f2: round(W * 0.64), fa: 6 }; },
    cosas: (Y, S) => ({
      arbol: { x: Y.ax - 4, y: Y.ay0 - 26, w: 54, h: S - Y.ay0 + 26 }, columpio: { x: Y.cx, y: Y.rama, w: 18, h: S - Y.rama - 8 }, trampolin: { x: Y.tx, y: S - 14, w: 44, h: 16 },
      flores: { x: Y.f1, y: S - 22, w: 18, h: 16 }, flores2: { x: Y.f2, y: S - 22, w: 18, h: 16 }, huerto: { x: Y.hx, y: S - 16, w: 28, h: 12 },
      casita: { x: Y.ax, y: round(S - Y.al * 0.38) - 2, w: 12, h: 12 }, farol: { x: Y.fa, y: S - 56, w: 10, h: 56 },
    }),
    toca: { arbol: 'arbol_sacudir', columpio: 'columpiarse', trampolin: 'trampolin', flores: 'flores_oler', flores2: 'flores_regar', huerto: 'zanahoria_sacar', casita: 'pajaros_comer', farol: 'farol_cambiar' },
    fondo(d, W, H, S, est, Y) {
      // colinas lejanas (con arbolitos) y cercanas
      semilla(3);
      for (let x = 0; x < W; x++) { const y1 = round(S - 52 + sin(x * 0.045 + 0.8) * 5 + sin(x * 0.11) * 2); R(d, x, y1, 1, S - y1, '#a3d6b0'); if (x % 2) R(d, x, y1 - 1, 1, 1, '#a3d6b0'); }
      for (let i = 0; i < W / 14; i++) { const x = azI(W), y = round(S - 52 + sin(x * 0.045 + 0.8) * 5 + sin(x * 0.11) * 2); R(d, x, y - 3, 1, 3, '#6d9e7a'); E(d, x, y - 4, 2, 2, '#7fb58c'); }
      for (let x = 0; x < W; x++) { const y2 = round(S - 40 + sin(x * 0.07 + 2.2) * 4 + sin(x * 0.17) * 1.5); R(d, x, y2, 1, S - y2, '#85c98b'); if (x % 2) R(d, x, y2 - 1, 1, 1, '#9bd6a0'); }
      // cerca
      const fy = S - 41;
      for (const ry of [S - 34, S - 25]) { R(d, 0, ry, W, 3, '#e3cfaa'); R(d, 0, ry, W, 1, '#fff6e2'); R(d, 0, ry + 3, W, 1, 'rgba(120,90,50,.25)'); }
      for (let x = 1; x < W; x += 9) { R(d, x, fy + 2, 6, 27, '#b89a74'); R(d, x + 1, fy + 2, 4, 27, '#fff4e0'); R(d, x + 4, fy + 3, 1, 26, '#e6d3b2'); R(d, x + 2, fy, 2, 2, '#fff4e0'); R(d, x + 1, fy + 1, 4, 1, '#fff4e0'); R(d, x + 2, fy - 1, 2, 1, '#b89a74'); R(d, x, fy + 1, 1, 1, '#b89a74'); R(d, x + 5, fy + 1, 1, 1, '#b89a74'); }
      // arbustos con florecitas
      for (let x = -4; x < W + 8; x += 15) { E(d, x, S - 16, 10, 8, '#2a8045'); E(d, x - 1, S - 17, 9, 7, '#358f4f'); E(d, x - 3, S - 20, 5, 4, '#45a85e'); T(d, x - 6, S - 23, 7, 2, '#62c174', x); }
      semilla(4); for (let i = 0; i < W / 6; i++) { const x = azI(W), y = S - 24 + azI(12); R(d, x, y, 1, 1, ['#ff8fb5', '#ffffff', '#ffe14d'][i % 3]); }
      // pasto con textura
      R(d, 0, S - 13, W, H, '#6ccb4f'); R(d, 0, S - 13, W, 2, '#82d863'); R(d, 0, S + 8, W, H, '#63bf47'); T(d, 0, S + 7, W, 2, '#6ccb4f', 1);
      semilla(12); for (let i = 0; i < (W * (H - S + 13)) / 24; i++) { const x = azI(W), y = S - 11 + azI(max(1, H - S + 11)); R(d, x, y, 1, 2, az() < 0.6 ? '#57ae3d' : '#86dc66'); }
      for (let i = 0; i < W / 5; i++) { const x = azI(W), y = S - 9 + azI(max(1, H - S + 8)); R(d, x, y, 1, 1, '#4e9f37'); R(d, x + 1, y - 1, 1, 1, '#4e9f37'); R(d, x + 2, y, 1, 1, '#4e9f37'); }
      // caminito de piedras
      for (let i = 0; i < 4; i++) { const x = round(W * (0.34 + i * 0.1)), y = S + 9 + (i % 2); E(d, x, y + 1, 5, 2, '#9a9486'); E(d, x, y, 5, 2, '#d3cdbd'); R(d, x - 3, y - 1, 3, 1, '#ece7da'); }
      // tronco, raíces, rama del columpio y casita de pájaros
      const ax = Y.ax, top = Y.ay0 + 8;
      R(d, ax - 6, top, 12, S - top + 2, '#6b4226'); R(d, ax - 5, top, 9, S - top + 2, '#8a5a35'); R(d, ax - 4, top, 2, S - top + 2, '#a8723f');
      semilla(9); for (let y = top + 3; y < S; y += 4 + azI(3)) R(d, ax - 3 + azI(6), y, 2, 1, '#5a361e');
      E(d, ax - 7, S + 1, 4, 2, '#6b4226'); E(d, ax + 7, S + 1, 4, 2, '#6b4226'); E(d, ax, S + 2, 8, 1.5, '#5a361e');
      L(d, ax - 4, Y.rama + 3, Y.cx - 12, Y.rama - 1, '#6b4226', 3); L(d, ax - 4, Y.rama + 2, Y.cx - 12, Y.rama - 2, '#a8723f');
      const hy = round(S - Y.al * 0.38); R(d, ax - 4, hy, 9, 8, '#e8574a'); R(d, ax - 3, hy + 1, 7, 6, '#ffb36b'); E(d, ax, hy + 4, 1.5, 1.5, '#3b2314'); R(d, ax, hy + 7, 1, 2, '#6b4226'); R(d, ax - 1, hy + 8, 3, 1, '#6b4226');
      for (let j = 0; j < 4; j++) R(d, ax - 5 - j + 4 - 4, hy - j, 11 - (3 - j) * 0 + 0, 1, j === 3 ? '#a83a30' : '#c9453a'); R(d, ax - 6, hy, 13, 1, '#a83a30');
      // huerto
      E(d, Y.hx, S - 8, 15, 4, '#6b4424'); E(d, Y.hx, S - 9, 14, 3, '#8f5c34'); for (let i = -10; i <= 10; i += 5) R(d, Y.hx + i, S - 10, 3, 1, '#a8703f');
      // farolito
      R(d, Y.fa - 1, S - 46, 3, 46, '#3b3b46'); R(d, Y.fa, S - 46, 1, 46, '#5a5a68'); R(d, Y.fa - 3, S - 1, 7, 2, '#3b3b46');
    },
    cielo(g, W, H, S, est, c) { M.pintaCielo(g, 0, 0, W, S - 30, c.fase, c.t, { cuantas: 3 }); },
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t;
      // copa (se sacude) con duraznos
      const sac = an(c, 'arbol'), dx = sac ? round(sin(sac.u * 50) * 3 * (1 - sac.u)) : round(sin(t * 0.9) * 0.6);
      const cp = hacerCopa(Y), cxp = Y.ax - 36 + dx, cyp = Y.ay0 - 24;
      g.drawImage(cp, cxp, cyp);
      for (let i = 0; i < min(est.frutas, FRUTAS.length); i++) { const [fx, fy] = FRUTAS[i]; pon(g, ITEMS.durazno, cxp + fx - 3, cyp + fy - 3); }
      // columpio
      const sw = c.mono.columpio ? 0 : sin(t * 1.1) * 0.05, cx = Y.cx, piv = Y.rama, largo = S - 20 - piv;
      if (!c.mono.columpio) { const ang = sw, sx = cx + sin(ang) * largo, sy = piv + cos(ang) * largo; L(g, cx - 6, piv, sx - 6, sy, '#d9c39a'); L(g, cx + 6, piv, sx + 6, sy, '#d9c39a'); R(g, sx - 8, sy, 16, 2, '#8a5a35'); R(g, sx - 8, sy, 16, 1, '#c08451'); }
      // trampolín
      const tx = Y.tx, ty = S - 5, pisa = c.tramp || 0;
      for (const i of [-17, -7, 6, 16]) { R(g, tx + i, ty + 2, 2, 9, '#2d2d36'); R(g, tx + i, ty + 2, 1, 9, '#5a5a68'); }
      E(g, tx, ty + 1, 21, 6, '#2d2d36'); E(g, tx, ty, 20, 5, '#ef3b3c'); for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2; R(g, tx + cos(a) * 17, ty + sin(a) * 4, 1, 1, '#ffd23f'); }
      E(g, tx, ty + pisa / 2, 15, 3, '#2d2d36'); E(g, tx, ty + pisa, 13, 2, '#1f6fe0'); R(g, tx - 6, ty + pisa - 1, 5, 1, '#4f95ff');
      // flores (crecen si las riegas) y brotes del huerto
      const nivel = est.flores;
      for (const [fx, sem] of [[Y.f1, 1], [Y.f2, 2]]) {
        semilla(70 + sem); const n = 3 + nivel * 2;
        for (let i = 0; i < n; i++) { const x = fx - 8 + azI(17), alto = 5 + azI(4) + nivel * 2, bal = round(sin(t * 2 + i + sem) * 1 * (1 + M.fuerza('viento') * 3)), col = ['#ff6fa5', '#ffe14d', '#b388ff', '#ff8a5c', '#ffffff'][(i + sem) % 5], y = S - 8 - alto;
          L(g, x, S - 8, x + bal, y, '#2f8f3a'); R(g, x - 1, S - 10, 1, 1, '#3fa857'); if (nivel > 0 || i % 2 === 0) { R(g, x + bal - 1, y, 3, 1, col); R(g, x + bal, y - 1, 1, 3, col); R(g, x + bal, y, 1, 1, '#ff9e2c'); if (nivel > 1) { R(g, x + bal - 1, y - 1, 1, 1, col); R(g, x + bal + 1, y + 1, 1, 1, col); } } }
      }
      for (let i = 0; i < 3; i++) { const x = Y.hx - 8 + i * 8; if (i < est.zanahorias) { R(g, x, S - 14, 1, 3, '#3aa845'); R(g, x - 1, S - 15, 1, 2, '#3aa845'); R(g, x + 1, S - 15, 1, 2, '#5cc46b'); R(g, x - 1, S - 11, 3, 1, '#ff8a1f'); } }
      for (let i = 0; i < est.brotes; i++) { const x = Y.hx - 12 + i * 12, h = 3 + i; R(g, x, S - 10 - h, 1, h, '#3aa845'); R(g, x - 1, S - 11 - h, 1, 1, '#5cc46b'); R(g, x + 1, S - 12 - h, 1, 1, '#5cc46b'); }
      // farol
      const nochecita = c.fase === 'noche' || c.fase === 'atardecer';
      R(g, Y.fa - 3, S - 53, 7, 8, '#3b3b46'); R(g, Y.fa - 2, S - 52, 5, 6, est.farol && nochecita ? '#ffe9a0' : '#cfd8e0'); R(g, Y.fa - 4, S - 54, 9, 1, '#3b3b46'); R(g, Y.fa - 1, S - 56, 3, 2, '#3b3b46');
      // nieve y muñeco
      if (est.nieve > 0) { g.save(); g.globalAlpha = min(1, est.nieve); R(g, 0, S - 13, W, 3, '#ffffff'); T(g, 0, S - 10, W, H, '#f4f9ff'); for (let x = 0; x < W; x += 15) E(g, x, S - 17, 9, 2, '#ffffff'); g.restore(); }
      if (est.muneco) { const mx = round(W * 0.47), my = S - 2; E(g, mx, my - 5, 7, 6, '#ffffff'); E(g, mx, my - 15, 5, 5, '#ffffff'); E(g, mx, my - 23, 4, 4, '#ffffff'); R(g, mx - 2, my - 24, 1, 1, K); R(g, mx + 1, my - 24, 1, 1, K); R(g, mx, my - 23, 3, 1, '#ff8a1f'); R(g, mx - 1, my - 16, 1, 1, K); R(g, mx - 1, my - 13, 1, 1, K); R(g, mx - 4, my - 28, 9, 1, K); R(g, mx - 3, my - 32, 7, 4, K); L(g, mx - 5, my - 15, mx - 11, my - 20, '#6b4226'); L(g, mx + 5, my - 15, mx + 11, my - 20, '#6b4226'); R(g, mx - 3, my - 19, 7, 2, '#ef3b3b'); }
      if (est.charcos > 0) { g.save(); g.globalAlpha = min(1, est.charcos); for (const [x, w] of [[W * 0.42, 9], [W * 0.7, 7], [W * 0.18, 6]]) { E(g, x, S + 6, w, 1.6, '#6fb6e8'); R(g, x - w * 0.5, S + 5, 3, 1, '#cfeaff'); } g.restore(); }
      if (est.hoyo) { E(g, W * 0.56, S + 6, 6, 2, '#5a3a1e'); E(g, W * 0.56, S + 6, 5, 1.4, '#3b2314'); E(g, W * 0.56 + 9, S + 4, 4, 2, '#8f5c34'); }
    },
    frente(g, W, H, S, est, c, Y) {
      if (c.mono.trasArbol) { const ax = Y.ax, top = Y.ay0 + 8; R(g, ax - 6, top + 20, 12, S - top - 18, '#6b4226'); R(g, ax - 5, top + 20, 9, S - top - 18, '#8a5a35'); R(g, ax - 4, top + 20, 2, S - top - 18, '#a8723f'); }
      if (c.mono.columpio) { const m = c.mono.columpio; L(g, Y.cx - 6, Y.rama, m.x - 6, m.y, '#d9c39a'); L(g, Y.cx + 6, Y.rama, m.x + 6, m.y, '#d9c39a'); R(g, m.x - 8, m.y, 16, 2, '#8a5a35'); R(g, m.x - 8, m.y, 16, 1, '#c08451'); }
      // pastito de enfrente que se mueve con el viento
      semilla(77); const vi = M.fuerza('viento');
      for (let i = 0; i < W / 7; i++) { const x = azI(W), y = H - 2 - azI(6), b = round(sin(c.t * 2.2 + i) * (1 + vi * 3)); L(g, x, y, x + b - 1, y - 4, '#4ea83a'); L(g, x + 1, y, x + b + 1, y - 5, '#6ccb4f'); }
    },
    luz(W, H, S, est, c, Y) {
      const [osc, tono] = M.oscuridad(c.fase === 'dia' && !M.activo('noche') ? 'dia' : M.faseReal());
      if ((c.fase === 'noche' || c.fase === 'atardecer') && est.farol) { M.luz(Y.fa, S - 49, 22, '#ffe09a', 1); M.luz(Y.fa, S + 2, 18, '#ffd27a', 0.5, 0.35); }
      return [osc, tono];
    },
    tic(dt, W, H, S, est, c, Y) {
      if (random() < dt * 0.06 && M.bichos.filter((b) => b.tipo === 'pajaro').length < 2) M.bicho('pajaro', { W, y: 14 + random() * (S * 0.4) });
      if (c.fase === 'noche' && random() < dt * 0.25 && M.particulas < 60) M.fx('luciernagas', 1, W / 2, S - 30, { ancho: W, alto: 40, vida: 8 });
      if (est.nieve > 0 && !M.activo('nieve')) est.nieve = max(0, est.nieve - dt * 0.01);
      if (est.charcos > 0 && !M.activo('lluvia') && !M.activo('tormenta')) est.charcos = max(0, est.charcos - dt * 0.02);
      if (est.frutas < 5 && random() < dt * 0.01) est.frutas++;
    },
    alEntrar(W, H, S, est, Y) { M.bicho('mariposa', { x: Y.f1, y: S - 30, radio: 14 }); M.bicho('mariposa', { x: Y.f2, y: S - 34, radio: 18, c: '#ffffff' }); if (random() < 0.5) M.bicho('caracol', { x: W * 0.3, y: S + 4, vx: 1.5 }); },
  };

  // ======================= 🏖️ PLAYA =======================
  const playa = {
    id: 'playa', nombre: 'Playa', emoji: '🏖️', tema: 'playa', amb: 'playa', pelota: 'playa', sombra: 'rgba(150,110,40,.32)', paso: 'arena', arena: true,
    estado0: { castillo: 0, cocos: 3, sombrilla: 1, tabla: 1, letrero: '', fogata: 0, hoyo: 0 },
    lay(W, H, S) { const al = min(S - 6, 150), n = round(al * 0.15); return { al, hz: round(S - al * 0.42), orilla: S - 21, px: 12, ptop: S + 2 - n * 4, n, sx: round(W * 0.42), cx: round(W * 0.64), tbx: W - 11, isla: round(W * 0.22) }; },
    cosas: (Y, S, W) => ({
      mar: { x: W / 2, y: Y.hz, w: W, h: Y.orilla - Y.hz + 2 }, palmera: { x: Y.px + 10, y: Y.ptop - 12, w: 34, h: S - Y.ptop + 12 }, sombrilla: { x: Y.sx, y: S - 52, w: 30, h: 46 },
      castillo: { x: Y.cx, y: S - 26, w: 26, h: 28 }, tabla: { x: Y.tbx, y: S - 32, w: 12, h: 34 },
    }),
    toca: { mar: 'nadar_mar', palmera: 'palmera_sacudir', sombrilla: 'sombrilla_cambiar', castillo: 'castillo_hacer', tabla: 'surfear' },
    fondo(d, W, H, S, est, Y) {
      M.degradado(d, 0, Y.hz, W, Y.orilla - Y.hz + 2, ['#2a68b0', '#2e7bc0', '#3590ce', '#3ea5d8', '#4bb9de', '#5dcae0']);
      R(d, 0, Y.hz, W, 1, '#8fd0f2');
      for (let j = 0; j < 4; j++) { const w = 12 - j * 3; R(d, Y.isla - w, Y.hz - j, w * 2, 1, j ? '#3f7f6f' : '#356c60'); }
      L(d, Y.isla + 2, Y.hz - 3, Y.isla + 4, Y.hz - 9, '#5a4a3a'); for (const [a, b] of [[-3, 1], [3, 1], [-2, -1], [3, -1]]) L(d, Y.isla + 4, Y.hz - 9, Y.isla + 4 + a, Y.hz - 9 + b, '#2f7a4a');
      // arena
      R(d, 0, Y.orilla, W, H, '#f0d394'); R(d, 0, Y.orilla + 8, W, H, '#f4dba2'); T(d, 0, Y.orilla + 7, W, 2, '#f0d394');
      semilla(15); for (let i = 0; i < (W * (H - Y.orilla)) / 9; i++) R(d, azI(W), Y.orilla + 4 + azI(max(1, H - Y.orilla)), 1, 1, az() < 0.55 ? '#e2bd77' : '#fbe9b9');
      for (let i = 0; i < W / 16; i++) { const x = azI(W), y = S + 4 + azI(max(1, H - S - 4)); if (az() < 0.5) { R(d, x, y, 2, 1, '#ffc9d6'); R(d, x, y - 1, 1, 1, '#fff'); } else { R(d, x, y, 2, 1, '#bdb6a8'); R(d, x, y - 1, 1, 1, '#d8d2c4'); } }
      // rocas en la orilla
      E(d, W - 32, Y.orilla + 2, 7, 3, '#6f7681'); E(d, W - 33, Y.orilla + 1, 6, 2, '#8a929e'); E(d, W - 24, Y.orilla + 3, 4, 2, '#7c838f'); R(d, W - 36, Y.orilla, 3, 1, '#b5bcc6');
      // tronco de la palmera
      for (let i = 0; i < Y.n; i++) { const k = i / Y.n, x = Y.px + k ** 1.6 * 12, y = S + 2 - i * 4; R(d, x - 2, y - 4, 5, 4, i % 2 ? '#b07a42' : '#9a6634'); R(d, x - 2, y - 4, 1, 4, '#c99158'); R(d, x + 2, y - 4, 1, 4, '#7a4e26'); R(d, x - 2, y - 1, 5, 1, '#7a4e26'); }
      E(d, Y.px, S + 3, 6, 1.6, 'rgba(120,80,30,.25)');
      // toalla y palo de la sombrilla
      for (let j = 0; j < 5; j++) for (let i = 0; i < 26; i++) R(d, Y.sx - 15 + i + j, S + 3 + j, 1, 1, floor(i / 3) % 2 ? '#ffffff' : '#ff6b8a');
      for (let i = 0; i < 26; i += 2) R(d, Y.sx - 15 + i + 5, S + 8, 1, 1, '#ffffff');
      L(d, Y.sx - 3, S + 4, Y.sx, S - 40, '#ececec'); L(d, Y.sx - 2, S + 4, Y.sx + 1, S - 40, '#c9c9c9'); E(d, Y.sx - 3, S + 4, 3, 1, '#d9b267');
      // cubeta y pala junto al castillo
      pon(d, ITEMS.cubeta, Y.cx + 12, S - 6); ponGirado(d, ITEMS.pala, Y.cx + 22, S + 2, 0.5);
    },
    cielo(g, W, H, S, est, c, Y) { M.pintaCielo(g, 0, 0, W, Y.hz, c.fase, c.t, { cuantas: 2, solX: W * 0.68, bajo: 0 }); },
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t;
      // brillitos de las olas
      for (let y = Y.hz + 2, k = 0; y < Y.orilla - 1; y += 3, k++) {
        semilla(40 + k); const v = 1.5 + k * 0.9;
        for (let i = 0; i < 3 + (k % 3); i++) { const w = 1 + azI(3) + floor(k / 3), x = ((((azI(W + 30) + t * v * (i % 2 ? 1 : -0.7)) % (W + 30)) + W + 30) % (W + 30)) - 15; R(g, x, y + (sin(t * 1.4 + i + k) > 0.7 ? 1 : 0), w, 1, k < 3 ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.45)'); }
      }
      // reflejo del sol o de la luna
      if (c.fase !== 'dia' || true) { const rx = c.fase === 'noche' ? W * 0.78 : c.fase === 'dia' ? W * 0.8 : c.fase === 'atardecer' ? W * 0.68 : W * 0.25, col = c.fase === 'noche' ? 'rgba(235,240,255,.55)' : c.fase === 'dia' ? 'rgba(255,255,235,.5)' : 'rgba(255,200,120,.7)'; for (let y = Y.hz + 2; y < Y.orilla - 2; y += 2) { const w = 2 + ((y - Y.hz) / (Y.orilla - Y.hz)) * 6, o = sin(t * 3 + y) * 2; if (sin(t * 5 + y * 1.3) > -0.3) R(g, rx - w / 2 + o, y, w, 1, col); } }
      // la ola que va y viene en la orilla
      const ola = Y.orilla + 2 + sin(t * 0.8) * 2.6 + (M.activo('olagigante') ? 6 * M.fuerza('olagigante') : 0);
      R(g, 0, Y.orilla - 1, W, ola - Y.orilla + 4, '#d6b476'); R(g, 0, Y.orilla - 1, W, ola - Y.orilla, 'rgba(94,202,224,.85)');
      for (let x = 0; x < W; x++) { const y = ola + sin(x * 0.45 + t * 2.4) * 0.8; R(g, x, y, 1, 1, (x + floor(t * 6)) % 7 < 5 ? '#ffffff' : '#c6f0ff'); if ((x * 7 + floor(t * 3)) % 11 === 0) R(g, x, y - 2, 1, 1, 'rgba(255,255,255,.7)'); }
      // palmera: hojas que se mecen y cocos
      const top = { x: Y.px + 12, y: Y.ptop }, vi = 1 + M.fuerza('viento') * 3, pal = an(c, 'palmera'), sx = pal ? sin(pal.u * 40) * 2 * (1 - pal.u) : 0;
      for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.55 + sin(t * 1.2 + i) * 0.05 * vi, l = 17 + (i % 2) * 4; let px = top.x + sx, py = top.y;
        for (let k2 = 0; k2 < l; k2++) { const u = k2 / l, ang = a + (abs(a + PI / 2) > 0.2 ? Math.sign(a + PI / 2) : 0) * u * 1.1 + (u * u * 0.9 * (cos(a) >= 0 ? 1 : -1)); px += cos(ang); py += sin(ang) + u * 0.9; R(g, px, py, 1, 2, k2 % 3 ? '#2e9a4a' : '#45b85c'); if (k2 > 2 && k2 % 2 === 0) R(g, px, py + 2, 1, 1, '#1f7a38'); } }
      for (let i = 0; i < est.cocos; i++) { E(g, top.x - 3 + i * 3 + sx, top.y + 3 + (i % 2), 2, 2, '#6b4226'); R(g, top.x - 4 + i * 3 + sx, top.y + 2 + (i % 2), 1, 1, '#a8723f'); }
      // sombrilla
      const sa = Y.sx, sy = S - 40;
      if (est.sombrilla) { for (let j = 0; j < 9; j++) { const w = round(sqrt(1 - ((8 - j) / 9) ** 2) * 18); for (let i = -w; i <= w; i++) R(g, sa + i, sy - 8 + j, 1, 1, floor((i + 18) / 4.5) % 2 ? '#ffffff' : '#ff4f6d'); } R(g, sa - 18, sy + 1, 37, 1, '#c93a55'); for (let i = -18; i <= 18; i += 4.5) E(g, sa + i, sy + 1, 2, 1, floor((i + 18) / 4.5) % 2 ? '#ffffff' : '#ff4f6d'); R(g, sa, sy - 10, 1, 2, '#ececec'); }
      else { for (let j = 0; j < 14; j++) R(g, sa - 2 + j * 0.15, sy - 10 + j, 4 - j * 0.15, 1, j % 3 ? '#ff4f6d' : '#ffffff'); }
      // castillo de arena (crece por etapas)
      const cx = Y.cx, cs = est.castillo, ca = an(c, 'castillo');
      if (cs > 0 && !(ca && ca.n === 'cae' && ca.u > 0.3)) {
        const A = '#e8c27a', B = '#d4a85c', C = '#f5dca4';
        E(g, cx, S + 1, 13, 3, B); R(g, cx - 11, S - 8, 22, 9, A); R(g, cx - 11, S - 8, 22, 1, C); for (let i = -11; i < 11; i += 4) R(g, cx + i, S - 10, 2, 2, A);
        if (cs > 1) { R(g, cx - 7, S - 17, 14, 9, A); R(g, cx - 7, S - 17, 14, 1, C); for (let i = -7; i < 7; i += 4) R(g, cx + i, S - 19, 2, 2, A); R(g, cx - 1, S - 6, 3, 5, '#a8823e'); E(g, cx, S - 6, 1.5, 1, '#a8823e'); }
        if (cs > 2) { R(g, cx - 3, S - 26, 6, 9, A); R(g, cx - 3, S - 26, 6, 1, C); R(g, cx - 3, S - 28, 2, 2, A); R(g, cx + 1, S - 28, 2, 2, A); R(g, cx, S - 35, 1, 8, '#7a4a25'); for (let i = 0; i < 5; i++) R(g, cx + 1 + i, S - 35 + sin(t * 6 - i) * 0.8, 1, 3 - (i > 3 ? 1 : 0), '#ff8a1f'); }
        T(g, cx - 10, S - 7, 20, 7, B, 1); R(g, cx - 9, S - 4, 1, 1, '#ffc9d6'); R(g, cx + 6, S - 3, 2, 1, '#ffffff');
      }
      if (ca && ca.n === 'cae' && ca.u < 0.6) M.fx('arena', 2, cx + M.rr(20), S - 6);
      // tabla de surf clavada
      if (est.tabla) { ponGirado(g, { f: ['.kkk.', 'kyyyk', 'kyyyk', 'krrrk', 'kyyyk', 'kooook', 'kyyyk', 'kyyyk', 'kyyyk', 'kyyyk', 'kyyyk', 'kyyyk', '.kyk.'], p: { k: K, y: '#ffe14d', r: '#ff5d73', o: '#3ec1ff' } }, Y.tbx, S + 3, -0.12); E(g, Y.tbx, S + 3, 4, 1, '#d6b476'); }
      // letrero escrito en la arena
      if (est.letrero) { const w = anchoLetras(est.letrero); letras(g, est.letrero, round(W * 0.5 - w / 2), S + 11, 'rgba(160,112,50,.75)'); }
      if (est.hoyo) { E(g, W * 0.5, S + 7, 7, 2.2, '#b48a46'); E(g, W * 0.5, S + 7, 5.5, 1.5, '#7a5a2a'); E(g, W * 0.5 + 10, S + 5, 5, 2, '#e8c27a'); }
      // fogata
      if (est.fogata) { const fx = round(W * 0.5); L(g, fx - 6, S + 6, fx + 6, S + 2, '#6b4226', 2); L(g, fx - 6, S + 2, fx + 6, S + 6, '#5a361e', 2); for (let i = 0; i < 3; i++) M.fx('fuego', 1, fx, S + 2, { ancho: 7 }); if (random() < 0.08) M.fx('chispas', 1, fx, S - 2, { c: ['#ffd23f', '#ff9f1c'], fuerza: 20 }); }
      // huellas en la arena
      for (const h of c.huellas || []) { const a = 1 - (t - h.t) / 7; if (a > 0) { g.globalAlpha = a * 0.5; R(g, h.x, S + 4 + h.lado, 2, 1, '#b48a46'); g.globalAlpha = 1; } }
    },
    frente(g, W, H, S, est, c, Y) {
      if (c.mono.enMar) {   // agua que tapa a Peach mientras nada
        const y0 = c.mono.enMar.y, x0 = c.peach.x;
        for (let i = -14; i <= 14; i++) { const yy = round(y0 + sin(i * 0.5 + c.t * 4) * 0.8); R(g, x0 + i, yy, 1, 2, abs(i) > 11 ? 'rgba(255,255,255,.5)' : '#bfefff'); R(g, x0 + i, yy + 2, 1, 2, 'rgba(75,185,222,.6)'); }
        if (random() < 0.2) M.fx('salpica', 1, x0 + M.rr(12), y0, { fuerza: 0.2 });
      }
      if (c.mono.enterrado) { const x = c.peach.x; E(g, x, S - 2, 18, 13, '#e8c27a'); E(g, x - 3, S - 6, 14, 9, '#f0d394'); T(g, x - 12, S - 12, 24, 4, '#f5dca4', 1); for (let i = 0; i < 9; i++) R(g, x - 14 + i * 3, S - 3 + (i % 3), 1, 1, '#d4a85c'); }
    },
    luz(W, H, S, est, c, Y) {
      const [osc, tono] = M.oscuridad(M.faseReal());
      if (est.fogata) { M.luz(W * 0.5, S, 34, '#ffb15a', 0.9 + 0.1 * sin(c.t * 13)); }
      return [osc, tono];
    },
    tic(dt, W, H, S, est, c, Y) {
      if (random() < dt * 0.08 && M.bichos.filter((b) => b.tipo === 'gaviota').length < 2) M.bicho('gaviota', { W, y: 12 + random() * (Y.hz * 0.6) });
      if (random() < dt * 0.012) M.bicho('delfin', { x: W * (0.25 + random() * 0.5), y: Y.hz + 6 + random() * 8, dir: random() < 0.5 ? 1 : -1 });
      // huellas: cuando Peach camina por la arena
      c.huellas = c.huellas || []; const m = c.mono;
      if (m.meta && !m.vuela && !m.enMar && c.peach.pies > S - 2) { const lado = floor(c.t * 4) % 2; if (!c.huellas.length || abs(c.huellas[c.huellas.length - 1].x - c.peach.x) > 3.5) c.huellas.push({ x: round(c.peach.x + (lado ? 2 : -2)), lado: lado * 2, t: c.t }); }
      while (c.huellas.length && c.t - c.huellas[0].t > 7) c.huellas.shift();
    },
    alEntrar(W, H, S, est, Y) { M.bicho('cangrejo', { x: W * 0.8, min: W * 0.52, max: W - 8 }); M.bicho('barco', { x: W * 0.6, y: Y.hz, vx: 1.4 }); },
  };

  // ======================= ⚽ ESTADIO =======================
  let gente = null, genteKey = '';
  function hacerGente(W, Y) {
    const key = W + ':' + Y.gt + ':' + Y.gb; if (gente && genteKey === key) return gente; genteKey = key; gente = []; semilla(31);
    const pieles = ['#f2c9a0', '#e0a97c', '#c8875c', '#8d5a3b', '#6b4226'], camisas = ['#ff8a1f', '#ff8a1f', '#ff8a1f', '#ffffff', '#7a4fd8', '#7a4fd8', '#ffd23f', '#3ec1ff'];
    for (let y = Y.gt + 6, r = 0; y < Y.gb - 4; y += 7, r++) for (let x = 2 + (r % 2); x < W - 2; x += 3) { if ((x + 8) % 44 < 3) continue; if (az() < 0.08) continue; gente.push({ x: x + (az() < 0.3 ? 1 : 0), y, p: pieles[azI(5)], c: camisas[azI(camisas.length)], f: az() * 6.3, v: 2 + az() * 4, b: az() < 0.03 }); }
    return gente;
  }
  const futbol = {
    id: 'futbol', nombre: 'Estadio', emoji: '⚽', tema: 'futbol', amb: 'futbol', pelota: 'futbol', sombra: 'rgba(20,80,20,.35)', paso: 'paso', porteria: true,
    estado0: { peach: 0, humano: 0, luces: 0, conos: 0 },
    lay(W, H, S) { const al = min(S - 6, 150); const gt = max(18, round(S - al * 0.88)); return { al, gt, gb: S - 40, px: W - 22, pt: S - 40, mx: round(W / 2), pen: W - 56, ban: 5 }; },
    cosas: (Y, S, W) => ({ porteria: { x: Y.px + 10, y: Y.pt - 2, w: 24, h: S - Y.pt + 6 }, marcador: { x: Y.mx, y: Y.gt - 18, w: 70, h: 16 }, gradas: { x: W / 2, y: Y.gt, w: W, h: Y.gb - Y.gt }, banderin: { x: Y.ban + 3, y: S - 22, w: 10, h: 28 }, reflector: { x: 5, y: Y.gt - 34, w: 12, h: 12 }, reflector2: { x: W - 5, y: Y.gt - 34, w: 12, h: 12 } }),
    toca: { porteria: 'tiro_gol', marcador: 'marcador_ver', gradas: 'ola_aficion', banderin: 'tiro_esquina', reflector: 'luces_estadio', reflector2: 'luces_estadio' },
    fondo(d, W, H, S, est, Y) {
      // gradas: techo, escalones y pasillos
      R(d, 0, Y.gt - 5, W, 5, '#2f3542'); R(d, 0, Y.gt - 5, W, 1, '#e8edf3'); for (let x = 6; x < W; x += 22) R(d, x, Y.gt - 4, 1, 4, '#4a5262');
      R(d, 0, Y.gt, W, Y.gb - Y.gt, '#59616f');
      for (let y = Y.gt + 3, r = 0; y < Y.gb - 1; y += 7, r++) { R(d, 0, y, W, 4, r % 2 ? '#6c7584' : '#646d7c'); R(d, 0, y + 4, W, 1, '#aab3bf'); R(d, 0, y + 5, W, 2, '#8a93a1'); }
      for (let x = 0; x < W; x += 44) { R(d, x + 4, Y.gt, 4, Y.gb - Y.gt, '#9aa3af'); for (let y = Y.gt + 2; y < Y.gb; y += 3) R(d, x + 4, y, 4, 1, '#b8c0ca'); }
      // torres de luz
      for (const x of [3, W - 4]) { L(d, x, Y.gt - 28, x, Y.gb, '#3b414e'); L(d, x + 1, Y.gt - 28, x + 1, Y.gb, '#5a6272'); for (let y = Y.gt - 26; y < Y.gb; y += 4) R(d, x - 1, y, 3, 1, '#4a5262'); R(d, x - 5, Y.gt - 36, 11, 8, '#2f3542'); }
      // tablero de anuncios
      R(d, 0, Y.gb, W, 7, '#121418'); R(d, 0, Y.gb, W, 1, '#3a3f4a'); R(d, 0, Y.gb + 6, W, 1, '#0a0b0e');
      // cancha a rayas de pasto cortado
      for (let x = 0; x < W; x += 12) R(d, x, S - 33, 12, H, floor(x / 12) % 2 ? '#4cb247' : '#43a33f');
      semilla(41); for (let i = 0; i < (W * (H - S + 33)) / 30; i++) R(d, azI(W), S - 32 + azI(max(1, H - S + 32)), 1, 1, az() < 0.5 ? '#3d9638' : '#5abf52');
      const blanco = 'rgba(255,255,255,.85)';
      R(d, 0, S - 33, W, 1, blanco); if (H - 4 > S + 8) R(d, 0, H - 4, W, 1, blanco);
      L(d, Y.pen - 12, S - 33, Y.pen - 18, H - 4, blanco); L(d, Y.px - 16, S - 33, Y.px - 19, H - 4, blanco); E(d, Y.pen + 4, S + 9, 1, 0.6, '#ffffff');
      for (let a = 0; a < 26; a++) { const an2 = PI / 2 + (a / 25) * PI, x = Y.pen - 14 + cos(an2) * 9, y = S + 6 + sin(an2) * 6; if (x < Y.pen - 15) R(d, x, y, 1, 1, blanco); }
      if (W > 200) { const mc = round(W * 0.3); L(d, mc + 2, S - 33, mc - 2, H - 4, blanco); O(d, mc, S + 6, 20, 7, blanco); E(d, mc, S + 6, 1, 0.6, '#ffffff'); }
      // banderín (palo)
      R(d, Y.ban, S - 20, 1, 26, '#f4f4f4'); R(d, Y.ban - 1, S + 5, 3, 1, '#cfcfcf');
    },
    cielo(g, W, H, S, est, c, Y) { M.pintaCielo(g, 0, 0, W, Y.gt, c.fase, c.t, { cuantas: 2, solX: W * 0.3 }); },
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t, grito = c.est._grito && t < c.est._grito, ola = c.est._ola && t < c.est._ola.hasta, noche = c.fase === 'noche' || c.fase === 'atardecer' || est.luces;
      // la afición
      for (const p of hacerGente(W, Y)) {
        let y = p.y, brazos = false;
        if (ola) { const wx = ((t - c.est._ola.t0) * 80) % (W + 30) - 15; if (abs(p.x - wx) < 7) { y -= 3; brazos = true; } }
        if (grito) { y -= abs(sin(t * 11 + p.f)) * 2.5; brazos = true; } else if (sin(t * p.v + p.f) > 0.85) y -= 1;
        R(g, p.x, y + 2, 3, 2, p.c); R(g, p.x, y, 2, 2, p.p); if (brazos) { R(g, p.x - 1, y - 1, 1, 2, p.p); R(g, p.x + 2, y - 1, 1, 2, p.p); }
        if (p.b) { const ondea = sin(t * 9 + p.f) > 0 ? 0 : 1; L(g, p.x + 2, y - 1, p.x + 2, y - 7, '#dcdcdc'); R(g, p.x + 3, y - 7 + ondea, 5, 3, p.c === '#7a4fd8' ? '#7a4fd8' : '#ff8a1f'); R(g, p.x + 3, y - 6 + ondea, 5, 1, '#ffffff'); }
        if (noche && random() < 0.0015) { R(g, p.x, y, 2, 2, '#ffffff'); M.luzRapida(p.x, y, 6, '#ffffff'); }
      }
      // anuncios que corren
      const txt = '  PEACH FC * VAMOS PEACH * GOOOL * HIGHLIGHT * ', ancho = anchoLetras(txt) + 4, off = (t * 16) % ancho;
      g.save(); g.beginPath(); g.rect(0, Y.gb + 1, W, 5); g.clip();
      for (let x = -off; x < W; x += ancho) letras(g, txt, x, Y.gb + 1, ['#ffb13b', '#3ec1ff', '#7cff6b'][floor(t / 3) % 3]);
      g.restore();
      // marcador
      const mtxt = `PEACH ${est.peach}-${est.humano} TU`, mw = anchoLetras(mtxt) + 8, mx = round(Y.mx - mw / 2), my = Y.gt - 25 > 1 ? Y.gt - 25 : Y.gt + 2;
      R(g, mx - 1, my - 1, mw + 2, 18, '#c0c8d0'); R(g, mx, my, mw, 16, '#14161b'); R(g, mx + 2, my + 7, mw - 4, 1, '#2b2f38');
      const brilla = an(c, 'marcador'); letras(g, mtxt, mx + 4, my + 1, brilla && sin(brilla.u * 30) > 0 ? '#ffffff' : '#ffd23f'); if (sin(c.t * 4) > -0.3) letras(g, 'EN VIVO', round(mx + (mw - anchoLetras('EN VIVO')) / 2), my + 9, '#ff5d5d');
      R(g, mx + mw / 2 - 1, my + 11, 2, Y.gt - my - 11 > 0 ? Y.gt - my - 11 : 0, '#4a5262');
      // focos
      for (const x of [3, W - 4]) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) R(g, x - 4 + i * 3, Y.gt - 35 + j * 3, 2, 2, noche ? '#fff8d0' : '#c9ced6');
      // portería con su red (se infla cuando es gol)
      const red = an(c, 'red'), infla = red ? sin(red.u * PI) * 4 : 0, x0 = Y.px, x1 = W + 6, top = Y.pt, base = S + 4;
      for (let y = top + 2; y < base; y += 3) L(g, x0 + 2, y, x1, y + (y - top) * 0.05 + (y > top + 6 ? infla * sin(((y - top) / (base - top)) * PI) : 0), 'rgba(255,255,255,.4)');
      for (let x = x0 + 3; x < x1; x += 3) L(g, x + (infla * 0.5), top + 1, x + infla * sin(((x - x0) / (x1 - x0)) * PI), base, 'rgba(255,255,255,.35)');
      R(g, x0, top, 2, base - top, '#ffffff'); R(g, x0 + 1, top, 1, base - top, '#d9dde3'); R(g, x0, top, x1 - x0, 2, '#ffffff'); R(g, x0, top + 1, x1 - x0, 1, '#d9dde3'); E(g, x0 + 1, base, 2, 1, 'rgba(0,0,0,.2)');
      // banderín ondeando
      for (let i = 0; i < 6; i++) R(g, Y.ban + 1 + i, S - 20 + sin(t * 7 - i * 0.7) * 0.8, 1, 4 - floor(i / 2), (i + floor(t * 2)) % 4 < 2 ? '#ff4f4f' : '#ffd23f');
      // conos para driblar
      if (est.conos) for (const k of [0.3, 0.45, 0.6]) { const x = round(W * k); R(g, x - 3, S + 1, 7, 2, '#ff7a1a'); for (let j = 0; j < 7; j++) R(g, x - (6 - j) / 2, S - 6 + j, 7 - (6 - j), 1, j === 3 ? '#ffffff' : '#ff8a1f'); }
    },
    luz(W, H, S, est, c, Y) {
      const [osc, tono] = M.oscuridad(M.faseReal()), noche = c.fase === 'noche' || c.fase === 'atardecer' || est.luces;
      if (noche) for (const x of [3, W - 4]) { M.luz(x, Y.gt - 33, 22, '#fff6c8', 1); M.luz(x + (x < W / 2 ? 30 : -30), S, 60, '#fff6d8', 0.5, 0.35); }
      return [est.luces && c.fase !== 'noche' ? osc : osc * (noche ? 0.75 : 1), tono];
    },
    // la red de la portería: si el balón entra abajo del travesaño, es gol
    fisica(p, dt, W, S, est, Y, avisa) {
      const x0 = Y.px;
      if (p.x + p.r > x0 && p.x - p.r < x0 + 3 && p.y < Y.pt + 2 && p.y > Y.pt - p.r - 2 && p.vy > 0 && p.x > x0) { p.y = Y.pt - p.r - 1; p.vy = -abs(p.vy) * 0.5; }
      if (p.x > x0 + 2 && p.y > Y.pt + 2) {
        if (!p.dentro) { p.dentro = true; avisa('gol', p.ultimo || 'peach'); }
        if (p.x > W - p.r - 2) { p.x = W - p.r - 2; p.vx = -abs(p.vx) * 0.25; }
        p.vx *= 0.96;
      } else if (p.x < x0 - 8) p.dentro = false;
      if (abs(p.x - x0) < p.r + 1 && p.y < Y.pt + 4 && p.y > Y.pt - 3 && abs(p.vx) > 40) { p.vx = -p.vx * 0.6; p.vy = -abs(p.vy) * 0.4; avisa('poste'); }
    },
    tic(dt, W, H, S, est, c, Y) { if (random() < dt * 0.03 && !M.bichos.some((b) => b.tipo === 'pajaro')) M.bicho('pajaro', { W, y: 10 + random() * max(6, Y.gt - 20) }); },
  };

  // ======================= 🧸 CUARTO DE JUGUETES =======================
  const DIBUJOS = ['', 'sol', 'casa', 'corazon', 'PEACH', 'platano', 'flor', 'carita', 'estrella', 'gato', 'cohete', 'arcoiris', 'mono', 'pez', 'nube', 'arbol'];
  function pizarra(g, x, y, d, t) {   // lo que Peach dibuja en el pizarrón (en gis de colores)
    const W2 = '#f4f4f4';
    if (d === 'sol') { E(g, x + 7, y + 6, 3, 3, '#ffe14d'); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; R(g, x + 7 + cos(a) * 5, y + 6 + sin(a) * 5, 1, 1, '#ffe14d'); } }
    if (d === 'casa') { for (let j = 0; j < 4; j++) R(g, x + 7 - j, y + 2 + j, 1 + j * 2, 1, '#ff8a8a'); R(g, x + 4, y + 6, 7, 5, W2); R(g, x + 5, y + 7, 5, 4, '#2f5d4a'); R(g, x + 6, y + 8, 2, 3, '#ffd23f'); }
    if (d === 'corazon') M.marca(g, M.mascara(['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...']), x + 7, y + 6, '#ff6f8f');
    if (d === 'PEACH') letras(g, 'PEACH', x + 1, y + 4, '#ffd0a8', 0.55 > 1 ? 1 : 1);
    if (d === 'platano') M.pon(g, ITEMS.platano, x + 3, y + 3);
    if (d === 'flor') { for (const [a, b] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) E(g, x + 7 + a, y + 5 + b, 1.2, 1.2, '#ff9ec7'); R(g, x + 7, y + 5, 1, 1, '#ffe14d'); L(g, x + 7, y + 7, x + 7, y + 11, '#7ed957'); }
    if (d === 'carita') { O(g, x + 7, y + 6, 4, 4, '#ffe14d'); R(g, x + 5, y + 5, 1, 1, W2); R(g, x + 9, y + 5, 1, 1, W2); R(g, x + 5, y + 8, 5, 1, W2); }
    if (d === 'estrella') M.marca(g, M.mascara(['..x..', '..x..', 'xxxxx', '.xxx.', '.x.x.', 'x...x']), x + 7, y + 6, '#ffe14d');
    if (d === 'gato') { E(g, x + 7, y + 7, 3, 3, '#ffb36b'); R(g, x + 4, y + 3, 1, 2, '#ffb36b'); R(g, x + 9, y + 3, 1, 2, '#ffb36b'); R(g, x + 6, y + 6, 1, 1, '#2f5d4a'); R(g, x + 8, y + 6, 1, 1, '#2f5d4a'); }
    if (d === 'cohete') { R(g, x + 6, y + 3, 3, 7, W2); R(g, x + 7, y + 2, 1, 1, '#ff6f8f'); R(g, x + 5, y + 8, 1, 2, '#ff6f8f'); R(g, x + 9, y + 8, 1, 2, '#ff6f8f'); R(g, x + 7, y + 10, 1, 2, '#ffd23f'); }
    if (d === 'arcoiris') ['#ff6f8f', '#ffd23f', '#7ed957', '#6fc8ff'].forEach((col, i) => O(g, x + 7, y + 10, 6 - i, 5 - i, col));
    if (d === 'mono') { E(g, x + 7, y + 6, 4, 4, '#c98a4a'); E(g, x + 7, y + 7, 2.5, 2.5, '#ffe2b8'); E(g, x + 3, y + 6, 1, 1, '#c98a4a'); E(g, x + 11, y + 6, 1, 1, '#c98a4a'); R(g, x + 6, y + 6, 1, 1, K); R(g, x + 8, y + 6, 1, 1, K); }
    if (d === 'pez') { E(g, x + 7, y + 6, 4, 2, '#6fc8ff'); R(g, x + 11, y + 4, 2, 5, '#6fc8ff'); R(g, x + 5, y + 5, 1, 1, W2); }
    if (d === 'nube') { E(g, x + 6, y + 7, 3, 2, W2); E(g, x + 9, y + 6, 3, 3, W2); for (let i = 0; i < 3; i++) R(g, x + 5 + i * 2, y + 10 + ((t * 8 + i) % 3), 1, 1, '#6fc8ff'); }
    if (d === 'arbol') { E(g, x + 7, y + 5, 4, 3, '#7ed957'); R(g, x + 7, y + 8, 1, 4, '#c98a4a'); }
  }
  const BLOQ = ['#ff5d73', '#ffd23f', '#3ec1ff', '#7cff6b', '#c77dff', '#ff9f40', '#4fd1c5', '#ff8fc7'], LETRAS = 'ABCDEFGH';
  const juguetes = {
    id: 'juguetes', nombre: 'Juguetes', emoji: '🧸', tema: 'juguetes', amb: null, pelota: 'goma', interior: true, sombra: 'rgba(60,40,90,.28)', paso: 'paso',
    estado0: { torre: 3, tren: 0, caja: 0, dibujo: 1, robot: 0 },
    lay(W, H, S) { const al = min(S - 6, 150); return { al, zoc: S - 30, rep: round(S - al * 0.5), rep2: round(S - al * 0.74), rx: round(W * 0.11), ax: round(W * 0.36), bx: round(W * 0.52), cx: round(W * 0.625), xx: round(W * 0.76), px: round(W * 0.915), robx: round(W * 0.15), osx: round(W * 0.37), dix: round(W * 0.62), cox: round(W * 0.86) }; },
    cosas: (Y, S, W) => ({
      resbaladilla: { x: Y.rx, y: S - 32, w: 26, h: 34 }, alberca: { x: Y.ax, y: S - 14, w: 26, h: 16 }, bloques: { x: Y.bx, y: S - 6 - 6 * 8, w: 10, h: 6 * 8 + 6 },
      caja: { x: Y.cx, y: S - 20, w: 12, h: 22 }, xilofono: { x: Y.xx, y: S - 9, w: 20, h: 10 }, pizarron: { x: Y.px, y: S - 34, w: 18, h: 34 },
      tren: { x: W / 2, y: Y.rep - 12, w: W, h: 14 }, robot: { x: Y.robx, y: Y.rep2 - 14, w: 12, h: 15 }, oso: { x: Y.osx, y: Y.rep2 - 12, w: 12, h: 13 },
      dino: { x: Y.dix, y: Y.rep2 - 12, w: 14, h: 13 }, cohete: { x: Y.cox, y: Y.rep2 - 14, w: 9, h: 15 }, movil: { x: W / 2, y: 0, w: 34, h: 30 },
    }),
    toca: { resbaladilla: 'resbaladilla', alberca: 'alberca_saltar', bloques: 'torre_bloques', caja: 'caja_sorpresa', pizarron: 'pizarron_dibujar', tren: 'tren_prender', robot: 'robot_bailar', oso: 'osito_abrazar', dino: 'dino_rugir', cohete: 'cohete_lanzar', movil: 'movil_girar' },
    fondo(d, W, H, S, est, Y) {
      R(d, 0, 0, W, Y.zoc - 18, '#c4e4ff'); semilla(52);
      for (let i = 0; i < W / 24 + 2; i++) { const x = azI(W), y = 14 + azI(max(1, Y.rep2 - 30)); E(d, x, y, 7, 3, '#dcefff'); E(d, x + 5, y - 2, 5, 3, '#e6f4ff'); }
      for (let i = 0; i < W / 9; i++) { const x = azI(W), y = 10 + azI(max(1, Y.zoc - 30)); R(d, x, y, 1, 1, '#fff2a8'); if (az() < 0.3) { R(d, x - 1, y, 3, 1, '#fff2a8'); R(d, x, y - 1, 1, 3, '#fff2a8'); } }
      for (let x = 0; x < W; x += 6) { R(d, x, Y.zoc - 18, 3, 18, '#c8f2dc'); R(d, x + 3, Y.zoc - 18, 3, 18, '#ffffff'); }
      R(d, 0, Y.zoc - 20, W, 2, '#ffffff'); R(d, 0, Y.zoc - 18, W, 1, '#a8d8c0'); R(d, 0, Y.zoc - 1, W, 1, '#a8d8c0');
      // tapete de rompecabezas
      const cols = ['#ff9fb2', '#ffd27a', '#9de6ac', '#9fd0ff', '#cdb2ff'];
      for (let y = Y.zoc, h = 4, f = 0; y < H; y += h, h = min(14, h + 2), f++) { const w = round(h * 1.7); for (let x = -((f * 7) % w), i = 0; x < W; x += w, i++) { const c = cols[(i + f * 2) % 5]; R(d, x, y, w, h, c); R(d, x, y, w, 1, 'rgba(255,255,255,.35)'); R(d, x, y, 1, h, 'rgba(0,0,0,.08)'); if (h > 5) { E(d, x + w / 2, y, 1.5, 1, c); E(d, x, y + h / 2, 1, 1.5, cols[(i + f * 2 + 4) % 5]); } } }
      // repisas
      const tabla = (x0, x1, y) => { R(d, x0, y, x1 - x0, 3, '#c98a4a'); R(d, x0, y, x1 - x0, 1, '#e0a865'); R(d, x0, y + 3, x1 - x0, 1, '#8a5a35'); R(d, x0 + 3, y + 4, 2, 4, '#8a5a35'); R(d, x1 - 5, y + 4, 2, 4, '#8a5a35'); };
      tabla(2, W - 2, Y.rep); R(d, 2, Y.rep - 1, W - 4, 1, '#9aa3ad'); for (let x = 4; x < W - 4; x += 4) R(d, x, Y.rep - 2, 2, 1, '#7a5a3a');
      tabla(2, round(W * 0.5), Y.rep2); tabla(round(W * 0.54), W - 2, Y.rep2);
    },
    cielo() {},
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t;
      // banderines y móvil del techo
      for (let x = 0; x <= W; x += 2) R(g, x, 5 + round(sin((x / W) * PI) * 5), 1, 1, '#8a6a4a');
      for (let x = 3, i = 0; x < W - 3; x += 8, i++) { const y = 6 + round(sin((x / W) * PI) * 5), col = BLOQ[i % 8]; for (let j = 0; j < 5; j++) R(g, x + j * 0.5, y + j, 5 - j, 1, col); }
      const mv = an(c, 'movil'), giro = t * 0.6 + (mv ? mv.u * 12 : 0), mx = W / 2;
      L(g, mx, 0, mx, 14, '#8a6a4a'); R(g, mx - 16, 14, 33, 1, '#c98a4a');
      [['#ffd23f', 'luna'], ['#ff8fc7', 'bola'], ['#7cc8ff', 'bola'], ['#ffe14d', 'estrella']].forEach(([col, f], i) => { const a = giro + i * PI / 2, x = mx + cos(a) * 15, y = 22 + i % 2 * 4, z = sin(a); L(g, mx + cos(a) * 15, 15, x, y - 3, 'rgba(120,90,60,.6)'); if (f === 'estrella') M.marca(g, M.mascara(['.x.', 'xxx', '.x.']), x, y, col, z > 0 ? 2 : 1); else if (f === 'luna') { E(g, x, y, z > 0 ? 3 : 2, z > 0 ? 3 : 2, col); E(g, x + 1.5, y - 1, 2, 2, '#c4e4ff'); } else E(g, x, y, z > 0 ? 3 : 2, z > 0 ? 3 : 2, col); });
      // trencito en la repisa
      const tr = est.tren, tx = tr ? (((t * 22) % (W + 70)) - 35) : round(W * 0.28), ty = Y.rep - 2, bote = tr && sin(t * 20) > 0 ? -1 : 0;
      const vag = (x, col) => { R(g, x, ty - 6 + bote, 9, 5, col); R(g, x, ty - 6 + bote, 9, 1, 'rgba(255,255,255,.4)'); E(g, x + 2, ty, 1.5, 1.5, '#2d2d36'); E(g, x + 7, ty, 1.5, 1.5, '#2d2d36'); R(g, x - 2, ty - 3, 2, 1, '#5a5a68'); };
      vag(tx - 22, '#3ec1ff'); vag(tx - 11, '#7cff6b');
      R(g, tx, ty - 7 + bote, 10, 6, '#ef3b3b'); R(g, tx + 6, ty - 11 + bote, 4, 5, '#ef3b3b'); R(g, tx + 7, ty - 10 + bote, 2, 2, '#bfe9ff'); R(g, tx + 1, ty - 10 + bote, 2, 3, '#2d2d36'); R(g, tx, ty - 11 + bote, 4, 1, '#2d2d36'); R(g, tx + 9, ty - 4 + bote, 2, 2, '#ffd23f');
      E(g, tx + 2, ty, 1.5, 1.5, '#2d2d36'); E(g, tx + 7, ty, 1.5, 1.5, '#2d2d36'); if (tr && random() < 0.25) M.fx('humo', 1, tx + 2, ty - 12, { c: 'rgba(255,255,255,.8)' });
      // robot, osito, dinosaurio y cohete en la repisa de arriba
      const rb = an(c, 'robot') || (est.robot ? { u: (t % 1) } : null), ry = Y.rep2, rbx = Y.robx;
      const bail = rb ? sin(t * 12) : 0;
      R(g, rbx - 4, ry - 9 + (bail > 0 ? -1 : 0), 8, 7, '#9aa3ad'); R(g, rbx - 3, ry - 8 + (bail > 0 ? -1 : 0), 6, 5, '#c0c8d0'); R(g, rbx - 2, ry - 7 + (bail > 0 ? -1 : 0), 1, 1, rb ? '#7cff6b' : '#3ec1ff'); R(g, rbx + 1, ry - 7 + (bail > 0 ? -1 : 0), 1, 1, rb ? '#7cff6b' : '#3ec1ff'); R(g, rbx - 1, ry - 5 + (bail > 0 ? -1 : 0), 3, 1, '#5a6472');
      R(g, rbx - 3, ry - 14 + (bail > 0 ? -1 : 0), 6, 5, '#9aa3ad'); R(g, rbx - 2, ry - 13 + (bail > 0 ? -1 : 0), 4, 3, '#2d2d36'); R(g, rbx - 1, ry - 12, 1, 1, '#ff5d5d'); R(g, rbx + 1, ry - 12, 1, 1, '#ff5d5d'); L(g, rbx, ry - 14, rbx, ry - 17, '#5a6472'); R(g, rbx, ry - 18, 1, 1, sin(t * 6) > 0 ? '#ff5d5d' : '#ffd23f');
      R(g, rbx - 6, ry - 8 - (rb ? round(abs(bail) * 3) : 0), 2, 4, '#9aa3ad'); R(g, rbx + 4, ry - 8 - (rb ? round(abs(-bail) * 3) : 0), 2, 4, '#9aa3ad'); R(g, rbx - 3, ry - 2, 2, 2, '#5a6472'); R(g, rbx + 1, ry - 2, 2, 2, '#5a6472');
      const ab = an(c, 'oso'); pon(g, ITEMS.osito, Y.osx - 3 + (ab ? round(sin(ab.u * 20)) : 0), ry - 9);
      const dr = an(c, 'dino'), dx = Y.dix + (dr ? round(sin(dr.u * 60)) : 0), boca = dr && dr.u < 0.8;
      R(g, dx - 5, ry - 6, 9, 5, '#5cc46b'); R(g, dx + 2, ry - 11, 5, 6, '#5cc46b'); R(g, dx + 4, ry - 10, 1, 1, K); R(g, dx + 5, ry - 7 + (boca ? 1 : 0), 3, boca ? 2 : 1, boca ? '#c0394f' : '#3fa857'); for (let i = 0; i < 4; i++) R(g, dx - 4 + i * 2, ry - 8, 1, 2, '#ffd23f'); R(g, dx - 8, ry - 4, 4, 2, '#5cc46b'); R(g, dx - 3, ry - 1, 2, 1, '#3fa857'); R(g, dx + 1, ry - 1, 2, 1, '#3fa857');
      const co = an(c, 'cohete'), cyy = co ? (co.u < 0.75 ? -((co.u / 0.75) ** 2) * (ry + 30) : -(1 - (co.u - 0.75) / 0.25) * 20) : 0;
      pon(g, ITEMS.cohete, Y.cox - 2, ry - 8 + cyy); if (co && co.u < 0.75) { M.fx('humo', 1, Y.cox, ry + cyy); M.fx('fuego', 1, Y.cox, ry + cyy - 1, { ancho: 2 }); }
      // resbaladilla
      const rx = Y.rx - 11;
      for (let y = S - 30; y < S; y += 4) R(g, rx + 1, y, 5, 1, '#ffd23f'); R(g, rx, S - 32, 1, 32, '#ef3b3b'); R(g, rx + 6, S - 32, 1, 32, '#ef3b3b'); R(g, rx, S - 32, 10, 2, '#ef3b3b');
      for (let i = 0; i < 20; i++) { const x = rx + 7 + i, y = S - 30 + round(i * 1.45); R(g, x, y, 1, 3, '#3ec1ff'); R(g, x, y, 1, 1, '#9fdcff'); } R(g, rx + 26, S - 2, 3, 2, '#3ec1ff');
      // alberca de pelotas
      const ax = Y.ax, dentro = c.mono.enAlberca;
      R(g, ax - 13, S - 10, 26, 11, '#2f7fd8'); R(g, ax - 13, S - 10, 26, 2, '#5fa8ff'); R(g, ax - 12, S - 8, 24, 8, '#3b8ff0');
      semilla(66); for (let i = 0; i < 26; i++) { const x = ax - 11 + azI(22), y = S - 11 + azI(4) + (dentro ? round(sin(t * 8 + i) * 1.2) : 0); R(g, x, y, 3, 3, BLOQ[i % 5]); R(g, x, y, 1, 1, '#ffffff'); }
      // torre de bloques
      const tb = an(c, 'bloques');
      if (!(tb && tb.n === 'cae')) for (let i = 0; i < est.torre; i++) { const x = Y.bx - 3 + (i % 2 ? 1 : 0) + (tb && tb.n === 'tiembla' ? round(sin(tb.u * 50) * (i / 3)) : 0), y = S - 6 - i * 6; R(g, x, y, 7, 6, K); R(g, x + 1, y + 1, 5, 4, BLOQ[i % 8]); R(g, x + 1, y + 1, 5, 1, 'rgba(255,255,255,.45)'); letras(g, LETRAS[i % 8], x + 2, y + 1, 'rgba(255,255,255,.85)'); }
      // caja sorpresa
      const cj = Y.cx, abierta = est.caja, cs = an(c, 'caja');
      R(g, cj - 5, S - 10, 10, 10, K); R(g, cj - 4, S - 9, 8, 8, '#ff5d73'); R(g, cj - 4, S - 9, 4, 4, '#ffd23f'); R(g, cj, S - 5, 4, 4, '#ffd23f'); R(g, cj + 5, S - 6, 3, 1, '#9aa3ad'); R(g, cj + 7, S - 7 + (cs && cs.n === 'manivela' ? round(sin(cs.u * 30) * 2) : 0), 1, 3, '#9aa3ad');
      if (abierta) { const sube = cs && cs.n === 'salta' ? min(1, cs.u * 4) : 1, rebota = sin(t * 9) * 1.5 * (cs ? 1 - cs.u : 0.2), hy = S - 10 - 9 * sube + rebota; for (let y = hy + 4; y < S - 10; y += 2) R(g, cj - 1 + ((y / 2) % 2 ? 1 : -1), y, 2, 1, '#9aa3ad'); E(g, cj, hy, 4, 4, '#ffe2b8'); R(g, cj - 2, hy - 1, 1, 1, K); R(g, cj + 1, hy - 1, 1, 1, K); E(g, cj, hy + 1, 1, 1, '#ef3b3b'); for (let i = -3; i <= 3; i += 2) R(g, cj + i, hy - 6, 2, 3, BLOQ[(i + 3) % 5]); R(g, cj - 5, S - 11, 10, 1, '#ff5d73'); }
      else R(g, cj - 5, S - 11, 10, 2, '#ef3b5c');
      // xilófono (cada tecla suena)
      const xx = Y.xx - 10, tecla = c.est._tecla && t - c.est._tecla.t < 0.25 ? c.est._tecla.i : -1;
      R(g, xx, S - 4, 21, 2, '#8a5a35'); R(g, xx, S - 8, 21, 1, '#8a5a35');
      ['#ff5d73', '#ff9f40', '#ffd23f', '#7cff6b', '#3ec1ff', '#8a7dff', '#ff8fc7'].forEach((col, i) => { const h = 8 - floor(i / 2), y = S - 3 - h + (tecla === i ? 1 : 0); R(g, xx + i * 3, y, 2, h, col); R(g, xx + i * 3, y, 2, 1, '#ffffff'); R(g, xx + i * 3, y + 1, 1, h - 1, 'rgba(255,255,255,.25)'); });
      L(g, xx + 22, S - 2, xx + 27, S - 6, '#c98a4a'); E(g, xx + 27, S - 7, 1.5, 1.5, '#ef3b3b');
      // pizarrón en su caballete
      const pxx = Y.px - 8;
      L(g, pxx + 1, S + 1, pxx + 4, S - 34, '#a8723f'); L(g, pxx + 15, S + 1, pxx + 12, S - 34, '#a8723f'); L(g, pxx + 8, S + 1, pxx + 8, S - 30, '#8a5a35');
      R(g, pxx, S - 32, 17, 15, '#8a5a35'); R(g, pxx + 1, S - 31, 15, 13, '#2f5d4a'); R(g, pxx + 1, S - 18, 15, 1, '#c98a4a'); R(g, pxx + 3, S - 19, 3, 1, '#ffffff'); R(g, pxx + 8, S - 19, 2, 1, '#ff8fc7');
      const pd = an(c, 'pizarron'); g.save(); g.beginPath(); g.rect(pxx + 1, S - 31, pd && pd.n === 'dibuja' ? round(15 * pd.u) : 15, 13); g.clip(); pizarra(g, pxx + 1, S - 31, DIBUJOS[est.dibujo % DIBUJOS.length], t); g.restore();
      if (pd && pd.n === 'borra') { g.save(); g.beginPath(); g.rect(pxx + 1, S - 31, round(15 * pd.u), 13); g.clip(); R(g, pxx + 1, S - 31, 15, 13, '#2f5d4a'); T(g, pxx + 1, S - 31, 15, 13, '#3d6e5a'); g.restore(); }
    },
    frente(g, W, H, S, est, c, Y) {
      if (c.mono.enAlberca) { const ax = Y.ax; R(g, ax - 13, S - 16, 26, 4, '#2f7fd8'); R(g, ax - 13, S - 16, 26, 1, '#5fa8ff'); semilla(67 + floor(c.t * 4)); for (let i = 0; i < 26; i++) { const x = ax - 12 + azI(24), y = S - 22 + azI(7); R(g, x, y, 3, 3, BLOQ[i % 5]); R(g, x, y, 1, 1, '#ffffff'); } R(g, ax - 13, S - 12, 26, 13, '#2f7fd8'); R(g, ax - 12, S - 12, 24, 11, '#3b8ff0'); }
    },
    luz(W, H, S, est, c, Y) {
      const n = M.fuerza('noche'); if (n > 0) { for (let i = 0; i < 10; i++) { const a = c.t * 0.15 + i * 0.63, x = W / 2 + cos(a) * W * 0.45, y = 30 + (i % 4) * 22 + sin(a) * 8; M.luz(x, y, 4, '#fff6a8', n); } }
      return [0.55 * n, '#3a3f8a'];
    },
    tic() {},
    alEntrar() {},
  };

  // ======================= ⚽🏐 pelotas de cada lugar =======================
  const GAJOS = ['#ef2f3c', '#ffffff', '#1f6fe0', '#ffd21f', '#ffffff', '#21b35a', '#ff8a1f', '#ffffff'];
  const PELOTAS = {
    playa: { r: 9, gravedad: 240, rebote: 0.68, roce: 0.98, sonido: 'rebote' },
    futbol: { r: 6, gravedad: 420, rebote: 0.58, roce: 0.97, sonido: 'patada' },
    goma: { r: 6, gravedad: 380, rebote: 0.86, roce: 0.985, sonido: 'boing' },
    peluche: { r: 7, gravedad: 330, rebote: 0.42, roce: 0.94, sonido: 'paso' },
  };
  function pintaPelota(g, p, tipo, S, sombra) {
    const { x, y, r, giro } = p, X = round(x), Y = round(y);
    if (p.estado === 'libre') E(g, x, S + 2, max(2, r - (S - y) / 25), 2, sombra);
    E(g, X, Y, r + 1, r + 1, K);
    if (tipo === 'futbol') {
      E(g, X, Y, r, r, '#ffffff');
      for (let i = 0; i < 5; i++) { const a = giro + (i / 5) * PI * 2, cx = X + cos(a) * r * 0.62, cy = Y + sin(a) * r * 0.62; if (cos(a * 0.5 + giro) > -0.2) { R(g, cx - 1, cy - 1, 2, 2, '#2d2d36'); } }
      E(g, X + cos(giro) * 1.4, Y + sin(giro) * 1.4, 1.6, 1.6, '#2d2d36'); R(g, X - r + 2, Y - r + 2, 2, 1, '#ffffff'); T(g, X - r + 1, Y + 1, r * 2 - 2, r - 2, '#d9dde3');
    } else if (tipo === 'goma') {
      E(g, X, Y, r, r, '#ff4f6d'); const a = giro; for (let k = -r; k <= r; k++) R(g, X + cos(a + PI / 2) * k * 0.9, Y + sin(a + PI / 2) * k * 0.9, 1, 1, '#ffd23f');
      M.marca(g, M.mascara(['.x.', 'xxx', '.x.']), X + cos(a) * 2, Y + sin(a) * 2, '#ffffff'); R(g, X - r + 2, Y - r + 2, 2, 2, '#ffd0d8');
    } else if (tipo === 'peluche') {
      E(g, X, Y, r, r, '#ff9ec7'); for (let i = 0; i < 6; i++) { const a = giro + (i / 6) * PI * 2; R(g, X + cos(a) * r * 0.55, Y + sin(a) * r * 0.55, 1, 1, '#ffffff'); } E(g, X, Y, 1.5, 1.5, '#ffffff'); T(g, X - r + 1, Y - r + 1, r * 2 - 1, r * 2 - 1, '#ffb8d6');
    } else {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (i * i + j * j > r * r + r) continue; const a = (Math.atan2(j, i) + giro) / (PI * 2); R(g, X + i, Y + j, 1, 1, GAJOS[floor((a - floor(a)) * 8)]); }
      E(g, X, Y, 2, 2, '#fff'); R(g, X - r + 3, Y - r + 3, 2, 2, '#fff');
    }
  }

  window.CUARTOS = { habitacion, jardin, playa, futbol, juguetes };
  window.PELOTAS = PELOTAS;
  window.pintaPelota = pintaPelota;
  window.CANALES = CANALES;
  window.DIBUJOS = DIBUJOS;
})();
