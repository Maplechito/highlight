// 🏠 Cuartos nuevos de Peach: 🍳 cocina (comer), 🛁 baño (curarse y bañarse), 🕹️ sala de juegos (minijuegos y ajedrez) y 🎵 estudio de música.
// Se cargan después de peach-cuartos.js y peach-funciones.js, y antes de peach-lugares.js (que los muestra en el menú de lugares).
(() => {
  'use strict';
  const M = window.MUNDO, C = window.CUARTOS, P = window.PEACH, { R, E, L, T, pon, letras, semilla, az, azI, ITEMS } = M;
  const { PI, sin, cos, min, max, round, floor, random } = Math;
  const K = '#3b2314', an = (c, o) => (c.an ? c.an(o) : null);
  const NEON = ['#ff4fd8', '#3ef0ff', '#ffe14d', '#7cff6b', '#ff8a3d', '#a77bff'];
  const azulejo = (d, x0, y0, w, h, a, b, t = 6) => { for (let y = y0; y < y0 + h; y += t) for (let x = x0; x < x0 + w; x += t) { R(d, x, y, t, t, ((x - x0) / t + (y - y0) / t) % 2 ? a : b); R(d, x, y, t, 1, 'rgba(255,255,255,.25)'); } };
  const reloj = (g, x, y, t) => { E(g, x, y, 5, 5, K); E(g, x, y, 4, 4, '#fffdf4'); const d = new Date(), h = ((d.getHours() % 12) + d.getMinutes() / 60) / 12 * 2 * PI, mi = d.getMinutes() / 60 * 2 * PI; L(g, x, y, x + sin(h) * 2, y - cos(h) * 2, K); L(g, x, y, x + sin(mi) * 3.4, y - cos(mi) * 3.4, '#c0392b'); };

  // ======================= 🍳 COCINA =======================
  const cocina = {
    id: 'cocina', nombre: 'Cocina', emoji: '🍳', tema: 'cuarto', amb: 'cuarto', pelota: 'peluche', interior: true, sombra: 'rgba(90,60,30,.3)', paso: 'paso',
    estado0: { refri: 0, olla: 0, horno: 0, frutas: 5, llave: 0 },
    lay(W, H, S) { const al = min(S - 6, 150); return { al, zoc: S - 26, cub: S - 22, rx: 14, ex: round(W * 0.4), fx: round(W * 0.62), mx: round(W * 0.86), vy: round(S - al * 0.62) }; },
    cosas: (Y, S) => ({
      refri: { x: Y.rx, y: S - 54, w: 24, h: 54 }, estufa: { x: Y.ex, y: S - 24, w: 20, h: 12 }, horno: { x: Y.ex, y: S - 12, w: 20, h: 12 },
      fregadero: { x: Y.fx, y: S - 24, w: 20, h: 24 }, mesa: { x: Y.mx, y: S - 16, w: 26, h: 16 }, frutero: { x: Y.mx, y: S - 23, w: 12, h: 8 },
      ventana: { x: Y.fx, y: Y.vy, w: 24, h: 20 }, alacena: { x: Y.ex, y: Y.vy - 2, w: 24, h: 16 }, reloj: { x: Y.mx, y: Y.vy - 2, w: 12, h: 12 },
    }),
    toca: { refri: 'coc_tienda', estufa: 'coc_sopa', horno: 'coc_pastel', fregadero: 'coc_agua', mesa: 'coc_sandwich', frutero: 'coc_platano', ventana: 'coc_ventana', alacena: 'coc_galletas', reloj: 'coc_hora' },
    fondo(d, W, H, S, est, Y) {
      R(d, 0, 0, W, Y.zoc, '#fff3d6'); azulejo(d, 0, Y.cub - 34, W, 34, '#e9f6ff', '#cfe9fb', 5);
      for (let x = 0; x < W; x += 12) R(d, x, 0, 1, Y.cub - 34, 'rgba(230,170,90,.18)');
      R(d, 0, Y.zoc, W, 3, '#c98a4a'); // suelo de cuadros
      for (let y = Y.zoc + 3, h = 4, f = 0; y < H; y += h, h = min(12, h + 2), f++) { const w = round(h * 1.6); for (let x = -(f % 2) * w / 2, i = 0; x < W; x += w, i++) R(d, x, y, w, h, (i + f) % 2 ? '#f3e2c4' : '#c9a27a'); }
      // ventana con cortinita
      const vx = Y.fx - 12, vy = Y.vy - 10; R(d, vx - 2, vy - 2, 28, 24, K); R(d, vx, vy, 24, 20, '#9fdcff'); R(d, vx, vy + 13, 24, 7, '#8fd17a'); E(d, vx + 18, vy + 5, 3, 3, '#ffe066'); R(d, vx + 11, vy, 2, 20, K); R(d, vx, vy + 9, 24, 2, K);
      for (let x = vx - 3; x < vx + 27; x += 2) R(d, x, vy - 3, 2, 6 + ((x / 2) % 2), x % 4 ? '#ff7f8f' : '#ffffff');
      R(d, vx - 2, vy + 22, 28, 2, '#c98a4a'); E(d, vx + 4, vy + 20, 2.5, 2.5, '#d9622b'); R(d, vx + 3, vy + 15, 2, 4, '#3fa857');
      // alacena
      const ax = Y.ex - 13; R(d, ax, Y.vy - 10, 26, 16, '#8a5a35'); R(d, ax + 1, Y.vy - 9, 11, 14, '#c98a4a'); R(d, ax + 14, Y.vy - 9, 11, 14, '#c98a4a'); R(d, ax + 10, Y.vy - 3, 1, 3, '#ffd23f'); R(d, ax + 15, Y.vy - 3, 1, 3, '#ffd23f');
      // repisa con frascos y sartenes colgados
      R(d, 2, Y.vy + 14, round(W * 0.28), 2, '#8a5a35');
      [['#ff9f40', 5], ['#7cff6b', 4], ['#ffd23f', 6], ['#ff5d73', 5]].forEach(([c0, h], i) => { const x = 30 + i * 7; if (x > W * 0.28) return; R(d, x, Y.vy + 14 - h, 5, h, 'rgba(255,255,255,.7)'); R(d, x + 1, Y.vy + 15 - h + 1, 3, h - 2, c0); R(d, x, Y.vy + 13 - h, 5, 1, '#8a5a35'); });
      R(d, Y.ex - 10, Y.vy + 12, 22, 1, '#5a6472'); for (const [x, r] of [[Y.ex - 7, 3], [Y.ex + 1, 4], [Y.ex + 9, 2.5]]) { L(d, x, Y.vy + 13, x, Y.vy + 16, '#5a6472'); E(d, x, Y.vy + 16 + r, r, r, '#2d2d36'); E(d, x, Y.vy + 16 + r, r - 1, r - 1, '#4a4a58'); }
      // barra de la cocina (cubierta) entre la estufa y el fregadero
      R(d, Y.ex - 12, Y.cub, Y.fx - Y.ex + 24, 2, '#e0d6c8'); R(d, Y.ex - 12, Y.cub + 2, Y.fx - Y.ex + 24, S - Y.cub - 2, '#b57a45'); for (let x = Y.ex + 12; x < Y.fx - 10; x += 9) { R(d, x, Y.cub + 4, 8, S - Y.cub - 6, '#c98a4a'); R(d, x + 3, Y.cub + 8, 2, 1, '#ffd23f'); }
    },
    cielo() {},
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t;
      // refri (se abre)
      const rx = Y.rx - 12, abierto = est.refri;
      R(g, rx, S - 54, 24, 54, K); R(g, rx + 1, S - 53, 22, 52, '#eaf2f8'); R(g, rx + 1, S - 36, 22, 1, '#b8c6d2');
      if (abierto) {
        R(g, rx + 1, S - 53, 22, 52, '#dff3ff'); R(g, rx + 2, S - 52, 20, 50, '#f6fbff'); for (const y of [S - 40, S - 26, S - 12]) R(g, rx + 2, y, 20, 1, '#b8c6d2');
        pon(g, ITEMS.manzana, rx + 3, S - 47); pon(g, ITEMS.sandia, rx + 11, S - 48); pon(g, ITEMS.pastel, rx + 4, S - 34); pon(g, ITEMS.botella, rx + 14, S - 35); pon(g, ITEMS.helado, rx + 5, S - 20);
        R(g, rx + 24, S - 54, 5, 54, '#cfdae3'); R(g, rx + 24, S - 54, 1, 54, K); M.luz(rx + 12, S - 30, 18, '#dff6ff', 0.4);
      } else { R(g, rx + 19, S - 50, 2, 10, '#9aa3ad'); R(g, rx + 19, S - 32, 2, 12, '#9aa3ad'); semilla(9); for (let i = 0; i < 4; i++) R(g, rx + 3 + azI(12), S - 52 + azI(14), 3, 3, NEON[i]); E(g, rx + 10, S - 28, 6, 6, K); E(g, rx + 10, S - 28, 5, 5, '#ffd23f'); E(g, rx + 10, S - 28, 3, 3, '#ffe98a'); R(g, rx + 9, S - 31, 2, 6, '#b8860b'); R(g, rx + 2, S - 21, 18, 7, '#e63946'); letras(g, 'SHOP', rx + 4, S - 20, '#fff'); }
      // estufa y horno
      const ex = Y.ex - 10; R(g, ex, S - 24, 20, 24, K); R(g, ex + 1, S - 23, 18, 22, '#e6e9ee'); R(g, ex + 1, S - 23, 18, 2, '#2d2d36');
      for (const x of [ex + 5, ex + 15]) { E(g, x, S - 22, 3, 1, '#2d2d36'); if (est.olla) E(g, x, S - 22, 2, 1, sin(t * 20 + x) > 0 ? '#ff7a2e' : '#ffd23f'); }
      R(g, ex + 2, S - 16, 16, 13, '#2d2d36'); R(g, ex + 3, S - 15, 14, 11, est.horno ? (sin(t * 8) > 0 ? '#ff8a3d' : '#ffb35c') : '#4a4f5c'); R(g, ex + 3, S - 15, 14, 1, 'rgba(255,255,255,.3)'); R(g, ex + 4, S - 18, 12, 1, '#9aa3ad');
      if (est.horno) M.luz(ex + 10, S - 10, 12, '#ffb35c', 0.5);
      // olla
      const ol = est.olla; R(g, ex + 9, S - 30, 11, 7, '#9aa3ad'); R(g, ex + 9, S - 30, 11, 1, '#d6dde4'); R(g, ex + 7, S - 28, 2, 1, '#5a6472'); R(g, ex + 20, S - 28, 2, 1, '#5a6472');
      if (ol) { R(g, ex + 10, S - 31, 9, 1, '#e8a44a'); if (random() < 0.35) M.fx('vapor', 1, ex + 14, S - 32); }
      // fregadero con llave
      const fx = Y.fx - 10; R(g, fx, S - 24, 20, 3, '#cfd6de'); R(g, fx + 3, S - 23, 14, 2, '#8fa3b5'); L(g, fx + 10, S - 24, fx + 10, S - 30, '#9aa3ad'); L(g, fx + 10, S - 30, fx + 13, S - 30, '#9aa3ad');
      if (est.llave) { for (let y = S - 29; y < S - 23; y++) R(g, fx + 13, y, 1, 1, (y + floor(t * 20)) % 2 ? '#7ec8ff' : '#bfe6ff'); if (random() < 0.3) M.fx('gotas', 1, fx + 13, S - 23); }
      // mesa con frutero
      const mx = Y.mx; R(g, mx - 13, S - 16, 26, 3, '#a8723f'); R(g, mx - 13, S - 16, 26, 1, '#c98a4a'); R(g, mx - 11, S - 13, 2, 13, '#8a5a35'); R(g, mx + 9, S - 13, 2, 13, '#8a5a35');
      for (let x = mx - 13; x < mx + 13; x += 4) R(g, x, S - 13, 2, 2, '#ff6b6b');
      E(g, mx, S - 18, 6, 2, '#c98a4a'); const fr = [ITEMS.platano, ITEMS.manzana, ITEMS.durazno, ITEMS.platano, ITEMS.manzana, ITEMS.durazno, ITEMS.platano];
      for (let i = 0; i < min(7, est.frutas); i++) pon(g, fr[i], mx - 7 + (i % 4) * 3, S - 25 - floor(i / 4) * 3);
      reloj(g, Y.mx, Y.vy - 2, t);
    },
    frente() {},
    luz(W, H, S, est, c) { const n = M.fuerza('noche'); return [0.35 * n, '#2a2f6a']; },
    tic() {}, alEntrar() {},
  };

  // ======================= 🛁 BAÑO =======================
  const bano = {
    id: 'bano', nombre: 'Baño', emoji: '🛁', tema: 'cuarto', amb: 'cuarto', pelota: 'goma', interior: true, sombra: 'rgba(40,80,120,.28)', paso: 'paso',
    estado0: { agua: 0, llave: 0, bano: 0, vapor: 0 },
    lay(W, H, S) { const al = min(S - 6, 150); return { al, zoc: S - 24, tx: round(W * 0.24), lx: round(W * 0.6), bx: round(W * 0.86), ey: round(S - al * 0.56) }; },
    cosas: (Y, S) => ({
      tina: { x: Y.tx, y: S - 16, w: 40, h: 16 }, pato: { x: Y.tx + 8, y: S - 22, w: 8, h: 6 }, lavabo: { x: Y.lx, y: S - 22, w: 16, h: 22 },
      espejo: { x: Y.lx, y: Y.ey, w: 18, h: 22 }, botiquin: { x: Y.bx, y: Y.ey + 2, w: 14, h: 16 }, toalla: { x: Y.bx, y: S - 30, w: 12, h: 16 },
      regadera: { x: Y.tx - 12, y: Y.ey - 6, w: 10, h: 10 },
    }),
    toca: { tina: 'ban_banarse', pato: 'ban_patito', lavabo: 'ban_manos', espejo: 'ban_espejo', botiquin: 'ban_medicina', toalla: 'ban_secarse', regadera: 'ban_ducha' },
    fondo(d, W, H, S, est, Y) {
      R(d, 0, 0, W, Y.zoc, '#e8f7f4'); azulejo(d, 0, round(Y.ey + 28), W, Y.zoc - round(Y.ey + 28), '#bfe8e0', '#d6f2ec', 6);
      for (let x = 3; x < W; x += 14) for (let y = 6; y < Y.ey + 20; y += 14) { R(d, x, y, 2, 2, '#c7ece5'); }
      R(d, 0, Y.zoc, W, 2, '#7cb8ad'); for (let y = Y.zoc + 2, h = 4, f = 0; y < H; y += h, h = min(10, h + 2), f++) for (let x = -(f % 2) * 4, i = 0; x < W; x += 8, i++) R(d, x, y, 8, h, (i + f) % 2 ? '#ffffff' : '#9fd6cc');
      // tapete
      E(d, Y.tx + 24, S + 3, 12, 3, '#ff9fb2'); E(d, Y.tx + 24, S + 3, 9, 2, '#ffc4d0');
      // planta y ventana redonda
      E(d, W * 0.42, Y.ey - 4, 8, 8, K); E(d, W * 0.42, Y.ey - 4, 7, 7, '#9fdcff'); R(d, W * 0.42 - 7, Y.ey - 4, 14, 1, K); R(d, W * 0.42, Y.ey - 11, 1, 14, K);
      R(d, round(W * 0.42) - 3, S - 8, 6, 8, '#d9622b'); for (let i = 0; i < 5; i++) L(d, W * 0.42, S - 8, W * 0.42 - 6 + i * 3, S - 18 - (i % 2) * 4, '#3fa857');
    },
    cielo() {},
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t, tx = Y.tx - 20;
      // regadera
      L(g, tx + 6, Y.ey - 14, tx + 6, Y.ey - 4, '#9aa3ad'); R(g, tx + 3, Y.ey - 4, 7, 3, '#c0c8d0');
      if (est.llave) for (let i = 0; i < 6; i++) { const x = tx + 3 + i, y = Y.ey + ((t * 60 + i * 13) % (S - Y.ey - 14)); R(g, x, y, 1, 2, '#7ec8ff'); }
      // tina (atrás)
      R(g, tx, S - 16, 40, 2, '#ffffff'); if (est.agua) { R(g, tx + 2, S - 14, 36, 3, '#7ec8ff'); semilla(5 + floor(t * 2)); for (let i = 0; i < 14; i++) E(g, tx + 3 + azI(34), S - 15 - azI(3), 2 + az() * 2, 1.5 + az(), '#ffffff'); }
      // patito
      const pt = an(c, 'pato'), py = S - (est.agua ? 19 : 17) - (pt ? round(Math.abs(sin(pt.u * 18)) * 4) : round(sin(t * 2) * 0.6));
      R(g, Y.tx + 5, py, 7, 4, '#ffd23f'); R(g, Y.tx + 9, py - 3, 4, 4, '#ffd23f'); R(g, Y.tx + 12, py - 2, 2, 1, '#ff8a3d'); R(g, Y.tx + 11, py - 2, 1, 1, K);
      // lavabo y espejo
      const lx = Y.lx - 8; R(g, lx, S - 22, 16, 4, '#ffffff'); R(g, lx + 2, S - 22, 12, 2, '#cfe6f0'); R(g, lx + 6, S - 18, 4, 18, '#f2f6f8'); L(g, lx + 8, S - 23, lx + 8, S - 27, '#9aa3ad'); L(g, lx + 8, S - 27, lx + 11, S - 27, '#9aa3ad');
      R(g, lx - 1, Y.ey - 12, 18, 23, K); R(g, lx, Y.ey - 11, 16, 21, est.vapor ? '#dfe8ee' : '#bfe9ff'); L(g, lx + 3, Y.ey - 8, lx + 7, Y.ey - 4, '#ffffff'); L(g, lx + 4, Y.ey - 3, lx + 6, Y.ey - 1, '#ffffff');
      if (est.vapor) { semilla(31); for (let i = 0; i < 8; i++) E(g, lx + 2 + azI(12), Y.ey - 9 + azI(16), 2, 2, 'rgba(255,255,255,.6)'); }
      pon(g, ITEMS.cepillo, lx + 13, S - 29);
      // botiquín
      const bx = Y.bx - 7, bo = an(c, 'botiquin'); R(g, bx, Y.ey - 6, 14, 16, K); R(g, bx + 1, Y.ey - 5, 12, 14, '#ffffff'); R(g, bx + 5, Y.ey - 3, 4, 10, '#e8473b'); R(g, bx + 2, Y.ey, 10, 4, '#e8473b');
      if (bo && bo.u < 0.8) { R(g, bx + 1, Y.ey - 5, 12, 14, '#dff3ff'); pon(g, ITEMS.frasco, bx + 3, Y.ey - 4); R(g, bx + 9, Y.ey, 2, 5, '#ff8fc7'); }
      // toallero
      R(g, bx - 2, S - 30, 18, 1, '#9aa3ad'); R(g, bx, S - 30, 12, 14, '#4fb6ff'); R(g, bx, S - 19, 12, 2, '#ffffff'); R(g, bx + 1, S - 30, 1, 14, 'rgba(255,255,255,.35)');
      if (est.agua && random() < 0.15) M.fx('vapor', 1, Y.tx + azI(20) - 10, S - 18);
    },
    frente(g, W, H, S, est, c, Y) {
      const tx = Y.tx - 20; // el frente de la tina tapa las piernas de Peach cuando se baña
      R(g, tx, S - 14, 40, 14, K); R(g, tx + 1, S - 13, 38, 12, '#ffffff'); R(g, tx + 1, S - 13, 38, 2, '#e8f4fa'); R(g, tx + 1, S - 3, 38, 2, '#cfe6f0');
      R(g, tx + 3, S - 1, 3, 2, '#ffd23f'); R(g, tx + 34, S - 1, 3, 2, '#ffd23f');
      if (est.bano) { semilla(77 + floor(c.t * 3)); for (let i = 0; i < 16; i++) E(g, tx + 3 + azI(34), S - 15 - azI(4), 2 + az() * 2, 1.5 + az(), '#ffffff'); }
    },
    luz(W, H, S, est, c) { const n = M.fuerza('noche'); return [0.3 * n, '#2a3f6a']; },
    tic() {}, alEntrar() {},
  };

  // ======================= 🕹️ SALA DE JUEGOS =======================
  const arcade = {
    id: 'arcade', nombre: 'Sala de juegos', emoji: '🕹️', tema: 'juguetes', amb: null, pelota: 'goma', interior: true, sombra: 'rgba(0,0,0,.4)', paso: 'paso',
    estado0: { luces: 1, garra: 0, monedas: 3 },
    lay(W, H, S) { const al = min(S - 6, 150); return { al, zoc: S - 24, m1: round(W * 0.1), m2: round(W * 0.27), gx: round(W * 0.86), ax: round(W * 0.56), ly: round(S - al * 0.82) }; },
    cosas: (Y, S, W) => ({
      maquina1: { x: Y.m1, y: S - 40, w: 18, h: 40 }, maquina2: { x: Y.m2, y: S - 40, w: 18, h: 40 }, garra: { x: Y.gx, y: S - 42, w: 22, h: 42 },
      ajedrez: { x: Y.ax, y: S - 18, w: 26, h: 18 }, letrero: { x: W / 2, y: Y.ly - 6, w: 50, h: 14 }, bola: { x: W * 0.4, y: 2, w: 12, h: 12 },
    }),
    toca: { maquina1: 'arc_jugar', maquina2: 'arc_jugar', letrero: 'arc_jugar', garra: 'arc_garra', ajedrez: 'arc_ajedrez', bola: 'arc_luces' },
    fondo(d, W, H, S, est, Y) {
      R(d, 0, 0, W, Y.zoc, '#1d1537'); for (let y = 0; y < Y.zoc; y += 2) R(d, 0, y, W, 1, 'rgba(255,255,255,.025)');
      semilla(3); for (let i = 0; i < W / 4; i++) R(d, azI(W), azI(Y.zoc), 1, 1, az() < 0.5 ? '#3a2a6a' : '#2a2050');
      R(d, 0, Y.zoc, W, H - Y.zoc, '#120c24'); // piso con rejilla neón en perspectiva
      for (let i = 0; i < 6; i++) { const y = Y.zoc + round((i * i) * (H - Y.zoc) / 25); R(d, 0, y, W, 1, 'rgba(255,79,216,.45)'); }
      for (let i = -8; i <= 8; i++) L(d, W / 2 + i * 6, Y.zoc, W / 2 + i * 30, H, 'rgba(62,240,255,.3)');
      // sofá y póster
      R(d, W * 0.36, Y.ly + 10, 16, 20, '#ff4fd8'); R(d, W * 0.36 + 1, Y.ly + 11, 14, 18, '#2a1d50'); for (let i = 0; i < 5; i++) R(d, W * 0.36 + 3 + i * 2, Y.ly + 26 - i * 3, 2, 2, NEON[i]);
    },
    cielo() {},
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t, lu = est.luces;
      // letrero de neón
      const lx = round(W / 2) - 24, ly = Y.ly - 12, pr = !lu || sin(t * 3) > -0.92;
      R(g, lx, ly, 48, 13, '#0b0818'); O(g, lx, ly, 48, 13); letras(g, 'JUEGOS', lx + 5, ly + 4, pr ? '#ff4fd8' : '#5a2a50'); if (pr) M.luz(W / 2, ly + 6, 26, '#ff4fd8', 0.35);
      // bola disco
      const bx = round(W * 0.4); L(g, bx, 0, bx, 4, '#9aa3ad'); E(g, bx, 9, 5, 5, '#c0c8d0'); for (let i = 0; i < 9; i++) { const a = t * 2 + i; R(g, bx - 4 + (i % 3) * 3, 6 + floor(i / 3) * 3, 2, 2, sin(a) > 0.3 ? '#ffffff' : '#8a93a0'); }
      if (lu) for (let i = 0; i < 5; i++) { const a = t * 0.8 + i * 1.3, x = W / 2 + cos(a) * W * 0.45, y = Y.zoc * 0.4 + sin(a * 1.3) * Y.zoc * 0.35; R(g, x, y, 2, 2, NEON[i]); M.luz(x, y, 6, NEON[i], 0.25); }
      // máquinas arcade con juegos en la pantalla
      const maq = (x, col, juego) => {
        R(g, x - 9, S - 40, 18, 40, K); R(g, x - 8, S - 39, 16, 38, col); R(g, x - 8, S - 39, 16, 5, '#0b0818'); letras(g, juego === 0 ? 'SNK' : 'INV', x - 6, S - 38, '#ffe14d');
        R(g, x - 7, S - 33, 14, 11, '#05040c');
        if (juego === 0) { for (let i = 0; i < 6; i++) { const k = floor(t * 6) - i; R(g, x - 6 + ((k * 2) % 12 + 12) % 12, S - 28 + (i > 3 ? 2 : 0), 2, 2, '#7cff6b'); } R(g, x + 3, S - 31, 2, 2, '#ff5d5d'); }
        else { for (let i = 0; i < 4; i++) R(g, x - 6 + i * 3 + round(sin(t * 2) * 1.5), S - 32 + (floor(t * 2) % 2), 2, 2, '#ff4fd8'); R(g, x - 1, S - 24, 3, 2, '#3ef0ff'); if (sin(t * 7) > 0) R(g, x, S - 27 - floor((t * 10) % 4), 1, 2, '#ffe14d'); }
        R(g, x - 8, S - 20, 16, 5, '#2a1d50'); E(g, x - 3, S - 18, 1.5, 1.5, '#ff5d5d'); R(g, x + 1, S - 19, 2, 2, '#ffe14d'); R(g, x + 4, S - 19, 2, 2, '#3ef0ff'); L(g, x - 3, S - 18, x - 3, S - 21, '#9aa3ad');
        M.luz(x, S - 28, 10, juego === 0 ? '#7cff6b' : '#ff4fd8', 0.3);
      };
      maq(Y.m1, '#3b6cff', 0); maq(Y.m2, '#e8473b', 1);
      // máquina de la garra
      const gx = Y.gx - 11, ga = an(c, 'garra'), baja = ga ? sin(min(1, ga.u) * PI) : 0;
      R(g, gx, S - 42, 22, 42, K); R(g, gx + 1, S - 41, 20, 40, '#ffb3d9'); R(g, gx + 2, S - 38, 18, 22, 'rgba(190,240,255,.55)');
      semilla(12); for (let i = 0; i < 7; i++) E(g, gx + 4 + azI(14), S - 19 - azI(3), 2.5, 2.5, NEON[i % 6]);
      const cx = gx + 10 + round(sin(t * 0.9) * 5 * (ga ? 0 : 1)), cy = S - 37 + round(baja * 14); L(g, cx, S - 38, cx, cy, '#9aa3ad'); L(g, cx - 2, cy, cx - 3, cy + 3, '#9aa3ad'); L(g, cx + 2, cy, cx + 3, cy + 3, '#9aa3ad');
      R(g, gx + 2, S - 15, 18, 6, '#ff4fd8'); letras(g, 'GO', gx + 6, S - 14, '#ffffff');
      // mesa de ajedrez
      const ax = Y.ax; R(g, ax - 13, S - 18, 26, 3, '#7a5230'); R(g, ax - 2, S - 15, 4, 15, '#5a3a1e'); R(g, ax - 8, S - 1, 16, 2, '#5a3a1e');
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) R(g, ax - 12 + i * 3, S - 21 + j * 1.5, 3, 2, (i + j) % 2 ? '#f0d9b5' : '#b58863');
      R(g, ax - 9, S - 25, 2, 4, '#ffffff'); R(g, ax - 3, S - 24, 2, 3, '#ffffff'); R(g, ax + 4, S - 25, 2, 4, '#2d2d36'); R(g, ax + 8, S - 26, 2, 5, '#2d2d36'); E(g, ax + 9, S - 27, 1.5, 1.5, '#2d2d36');
    },
    frente() {},
    luz(W, H, S, est) { return [est.luces ? 0.12 : 0.55, '#120c30']; },
    tic() {}, alEntrar() {},
  };
  function O(g, x, y, w, h) { R(g, x, y, w, 1, '#ff4fd8'); R(g, x, y + h - 1, w, 1, '#ff4fd8'); R(g, x, y, 1, h, '#ff4fd8'); R(g, x + w - 1, y, 1, h, '#ff4fd8'); }

  // ======================= 🎵 ESTUDIO DE MÚSICA =======================
  const musica = {
    id: 'musica', nombre: 'Estudio', emoji: '🎵', tema: 'baile', amb: null, pelota: 'goma', interior: true, sombra: 'rgba(30,10,40,.35)', paso: 'paso',
    estado0: { disco: 0, luces: 1 },
    lay(W, H, S) { const al = min(S - 6, 150); return { al, zoc: S - 24, px: round(W * 0.15), bx: round(W * 0.58), gx: round(W * 0.84), mx: round(W * 0.36), ey: round(S - al * 0.7) }; },
    cosas: (Y, S, W) => ({
      piano: { x: Y.px, y: S - 22, w: 26, h: 22 }, bateria: { x: Y.bx, y: S - 22, w: 24, h: 22 }, guitarra: { x: Y.gx, y: S - 30, w: 10, h: 30 },
      micro: { x: Y.mx, y: S - 32, w: 8, h: 32 }, bocina: { x: W - 8, y: Y.ey, w: 12, h: 24 }, bola: { x: W / 2, y: 2, w: 12, h: 12 },
    }),
    toca: { piano: 'mus_piano', bateria: 'mus_bateria', guitarra: 'mus_guitarra', micro: 'mus_cantar', bocina: 'mus_dj', bola: 'mus_disco' },
    fondo(d, W, H, S, est, Y) {
      R(d, 0, 0, W, Y.zoc, '#2b1838'); for (let x = 0; x < W; x += 8) for (let y = 0; y < Y.zoc; y += 8) { R(d, x, y, 7, 7, (x / 8 + y / 8) % 2 ? '#3a2150' : '#33204a'); R(d, x + 2, y + 2, 3, 3, 'rgba(0,0,0,.2)'); } // paneles de espuma
      R(d, 0, Y.zoc, W, H - Y.zoc, '#6b3f22'); for (let y = Y.zoc; y < H; y += 3) R(d, 0, y, W, 1, (y / 3) % 2 ? '#7a4a28' : '#5e371d');
      E(d, W / 2, S + 4, W * 0.42, 5, '#8a2b4f'); E(d, W / 2, S + 4, W * 0.36, 3.5, '#a83a62');
      // discos de oro en la pared
      for (const [x, y] of [[W * 0.3, Y.ey - 10], [W * 0.5, Y.ey - 16], [W * 0.7, Y.ey - 10]]) { R(d, x - 7, y - 7, 14, 14, '#7a5230'); E(d, x, y, 5, 5, '#ffd23f'); E(d, x, y, 1.5, 1.5, '#7a5230'); }
      // bocinas
      for (const x of [2, W - 14]) { R(d, x, Y.ey - 4, 12, 26, '#1b1b22'); E(d, x + 6, Y.ey + 3, 3.5, 3.5, '#3a3a48'); E(d, x + 6, Y.ey + 14, 5, 5, '#3a3a48'); E(d, x + 6, Y.ey + 14, 2, 2, '#1b1b22'); }
    },
    cielo() {},
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t, ds = est.disco;
      // bola disco
      const bx = round(W / 2), bb = ds ? 1 : 0.4; L(g, bx, 0, bx, 4, '#9aa3ad'); E(g, bx, 9, 5, 5, '#c0c8d0'); for (let i = 0; i < 9; i++) R(g, bx - 4 + (i % 3) * 3, 6 + floor(i / 3) * 3, 2, 2, sin(t * 3 + i) > 0.2 ? '#ffffff' : '#8a93a0');
      if (ds) for (let i = 0; i < 12; i++) { const a = t * 1.2 + i * 0.52, x = W / 2 + cos(a) * W * 0.46, y = Y.zoc * 0.5 + sin(a * 1.7) * Y.zoc * 0.4; R(g, x, y, 2, 2, NEON[i % 6]); }
      // bocinas laten con la música
      const late = ds ? Math.abs(sin(t * 8)) : 0; for (const x of [2, W - 14]) { E(g, x + 6, Y.ey + 14, 5 + late, 5 + late, '#3a3a48'); E(g, x + 6, Y.ey + 14, 2, 2, NEON[floor(t * 4) % 6]); }
      // piano
      const px = Y.px - 13, pk = c.est._tecla && t - c.est._tecla.t < 0.25 ? c.est._tecla.i : -1;
      R(g, px, S - 22, 26, 12, '#14141a'); R(g, px + 1, S - 21, 24, 2, '#2d2d36'); R(g, px, S - 10, 3, 10, '#14141a'); R(g, px + 23, S - 10, 3, 10, '#14141a');
      for (let i = 0; i < 8; i++) R(g, px + 1 + i * 3, S - 12 + (pk === i ? 1 : 0), 2, 3, '#ffffff'); for (const i of [0, 1, 3, 4, 5]) R(g, px + 3 + i * 3, S - 12, 1, 2, '#14141a');
      R(g, px + 6, S - 28, 12, 7, '#14141a'); R(g, px + 7, S - 27, 10, 5, '#f4ead2'); for (let i = 0; i < 3; i++) R(g, px + 8 + i * 3, S - 26 + (i % 2), 1, 1, K);
      // batería
      const bxx = Y.bx, bt = an(c, 'bateria'), gol = bt ? Math.abs(sin(bt.u * 40)) : 0;
      E(g, bxx, S - 8, 7, 7, '#e8473b'); E(g, bxx, S - 8, 5, 5, '#ffffff'); E(g, bxx, S - 8, 1.5, 1.5, '#e8473b');
      E(g, bxx - 8, S - 16 + gol, 4, 2, '#e8473b'); E(g, bxx + 7, S - 17, 4, 2, '#e8473b'); L(g, bxx - 11, S - 1, bxx - 11, S - 22, '#9aa3ad'); E(g, bxx - 11, S - 22 - gol, 5, 1, '#ffd23f'); L(g, bxx + 11, S - 1, bxx + 11, S - 24, '#9aa3ad'); E(g, bxx + 11, S - 24, 5, 1, '#ffd23f');
      // guitarra en su base
      const gx = Y.gx; L(g, gx - 3, S, gx, S - 6, '#5a6472'); L(g, gx + 3, S, gx, S - 6, '#5a6472'); E(g, gx, S - 9, 4, 5, '#ff8a3d'); E(g, gx, S - 16, 3, 3.5, '#ff8a3d'); E(g, gx, S - 11, 1.2, 1.2, '#3a1d0a'); R(g, gx, S - 30, 1, 16, '#8a5a35'); R(g, gx - 1, S - 32, 3, 3, '#3a1d0a');
      // micrófono
      const mx = Y.mx; L(g, mx, S, mx, S - 26, '#9aa3ad'); L(g, mx - 3, S, mx + 3, S, '#5a6472'); E(g, mx, S - 28, 2, 2.5, '#2d2d36'); R(g, mx - 1, S - 29, 1, 1, '#ffffff');
      if (ds && random() < 0.2) M.fx('notas', 1, W / 2 + (random() - 0.5) * W * 0.8, Y.ey + 10);
    },
    frente() {},
    luz(W, H, S, est, c) { return [est.disco ? 0.35 : 0.15, '#1a0d30']; },
    tic() {}, alEntrar() {},
  };

  // ======================= 🛏️ RECÁMARA (nueva) =======================
  const recamara = {
    id: 'recamara', nombre: 'Recámara', emoji: '🛏️', tema: 'cuarto', amb: 'cuarto', pelota: 'peluche', interior: true, sombra: 'rgba(60,40,90,.3)', paso: 'paso',
    estado0: { luz: 1, cortinas: 1, tendida: 1, estrellas: 0 },
    lay(W, H, S) { const al = min(S - 6, 150); return { al, zoc: S - 24, cx: round(W * 0.73), bw: 46, ax: 15, lx: round(W * 0.47), vx: round(W * 0.3), vy: round(S - al * 0.66), ry: round(S - al * 0.47) }; },
    cosas: (Y, S, W) => ({
      cama: { x: Y.cx, y: S - 18, w: 46, h: 18 }, lampara: { x: Y.lx, y: S - 28, w: 12, h: 28 }, ventana: { x: Y.vx, y: Y.vy, w: 30, h: 26 },
      armario: { x: Y.ax, y: S - 54, w: 28, h: 54 }, repisa: { x: Y.cx, y: Y.ry, w: 30, h: 10 }, alfombra: { x: round(W * 0.45), y: S + 2, w: 40, h: 6 },
      reloj: { x: Y.lx, y: Y.vy - 4, w: 10, h: 10 },
    }),
    toca: { cama: 'rec_dormir', lampara: 'rec_luz', ventana: 'rec_ventana', armario: 'rec_armario', repisa: 'rec_leer', alfombra: 'rec_estrellas', reloj: 'coc_hora' },
    fondo(d, W, H, S, est, Y) {
      R(d, 0, 0, W, Y.zoc, '#ece6ff');
      for (let y = 4; y < Y.zoc - 30; y += 10) for (let x = ((y / 10) % 2) * 5 + 2; x < W; x += 10) { R(d, x, y, 1, 3, '#d9cff7'); R(d, x - 1, y + 1, 3, 1, '#d9cff7'); } // papel tapiz de estrellitas
      R(d, 0, Y.zoc - 30, W, 30, '#c9b8f2'); for (let x = 3; x < W; x += 9) R(d, x, Y.zoc - 27, 1, 25, '#b7a3ea'); R(d, 0, Y.zoc - 31, W, 2, '#8f74d6'); R(d, 0, Y.zoc - 2, W, 2, '#6b4f9e');
      // piso de duela
      for (let y = Y.zoc, f = 0; y < H; y += 4, f++) { R(d, 0, y, W, 4, f % 2 ? '#b97a4a' : '#c98a55'); for (let x = (f * 13) % 26; x < W; x += 26) R(d, x, y, 1, 4, '#8a5a35'); }
      // tapete redondo
      E(d, W * 0.45, S + 3, 20, 4.5, '#ff9fc9'); E(d, W * 0.45, S + 3, 16, 3.4, '#ffd0e6'); E(d, W * 0.45, S + 3, 10, 2, '#ff9fc9');
      // guirnalda de foquitos
      for (let x = 0; x < W; x += 2) R(d, x, 6 + round(sin(x / 9) * 2.5), 1, 1, '#3b2314');
      // póster del plátano y cuadrito
      const px = round(W * 0.56); R(d, px - 1, Y.vy - 13, 16, 20, K); R(d, px, Y.vy - 12, 14, 18, '#fff3a8'); pon(d, ITEMS.platano, px + 3, Y.vy - 8); R(d, px + 1, Y.vy + 3, 12, 2, '#ff8a3d');
      R(d, 4, Y.vy - 22, 12, 10, K); R(d, 5, Y.vy - 21, 10, 8, '#9fdcff'); R(d, 5, Y.vy - 16, 10, 3, '#8fd17a'); E(d, 12, Y.vy - 19, 1.5, 1.5, '#ffe066');
      // repisa con libros, trofeo y planta
      const rx = Y.cx - 15; R(d, rx, Y.ry + 7, 30, 2, '#8a5a35'); R(d, rx + 2, Y.ry + 9, 2, 3, '#8a5a35'); R(d, rx + 26, Y.ry + 9, 2, 3, '#8a5a35');
      [['#e8473b', 8], ['#3b6cff', 7], ['#3fbf5a', 9], ['#ffd23f', 6]].forEach(([c0, h], i) => R(d, rx + 2 + i * 3, Y.ry + 7 - h, 3, h, c0));
      pon(d, ITEMS.trofeo, rx + 15, Y.ry - 2); R(d, rx + 24, Y.ry + 3, 4, 4, '#d9622b'); for (let i = 0; i < 4; i++) L(d, rx + 26, Y.ry + 3, rx + 23 + i * 2, Y.ry - 2 - (i % 2) * 2, '#3fa857');
    },
    cielo() {},
    vivo(g, W, H, S, est, c, Y) {
      const t = c.t, noche = M.fuerza('noche');
      // foquitos de la guirnalda
      for (let i = 0, x = 4; x < W; x += 9, i++) { const y = 8 + round(sin(x / 9) * 2.5), on = sin(t * 2 + i) > -0.3; R(g, x, y, 2, 2, on ? NEON[i % 6] : '#6b5a80'); if (on && est.luz === 0) M.luz(x + 1, y + 1, 4, NEON[i % 6], 0.35); }
      // ventana con el cielo de verdad (día o noche) y cortinas
      const vx = Y.vx - 15, vy = Y.vy - 13; R(g, vx - 2, vy - 2, 34, 30, K);
      const cielo = noche > 0.5 ? '#1d2a5a' : '#8fd3ff'; R(g, vx, vy, 30, 26, cielo);
      if (noche > 0.5) { semilla(4); for (let i = 0; i < 8; i++) R(g, vx + azI(28), vy + azI(18), 1, 1, sin(t * 3 + i) > 0 ? '#ffffff' : '#9fb3ff'); E(g, vx + 22, vy + 6, 3, 3, '#fff7c2'); E(g, vx + 23, vy + 5, 2.5, 2.5, cielo); }
      else { E(g, vx + 23, vy + 6, 3.5, 3.5, '#ffe066'); E(g, vx + 8 + (t * 2) % 20, vy + 8, 4, 2, '#ffffff'); }
      R(g, vx, vy + 19, 30, 7, noche > 0.5 ? '#26402a' : '#8fd17a'); R(g, vx + 14, vy, 2, 26, K); R(g, vx, vy + 12, 30, 2, K); R(g, vx - 3, vy + 26, 36, 3, '#8a5a35');
      const ab = est.cortinas ? 1 : 0, cw = ab ? 6 : 16; R(g, vx - 4, vy - 5, 38, 2, '#5a6472');
      for (const lado of [0, 1]) { const x0 = lado ? vx + 34 - cw : vx - 4; R(g, x0, vy - 3, cw, 31, '#a77bff'); for (let x = x0 + 1; x < x0 + cw; x += 3) R(g, x, vy - 3, 1, 31, '#8f62e6'); }
      // armario (se abre)
      const ax = Y.ax - 14, ar = an(c, 'armario'), abre = ar ? sin(min(1, ar.u) * PI) : 0;
      R(g, ax, S - 54, 28, 54, K); R(g, ax + 1, S - 53, 26, 52, '#a8723f'); R(g, ax + 1, S - 53, 26, 4, '#8a5a35');
      if (abre > 0.2) { R(g, ax + 2, S - 48, 24, 46, '#5e3b1c'); L(g, ax + 3, S - 44, ax + 25, S - 44, '#9aa3ad'); [['#e8473b', 4], ['#3b6cff', 10], ['#ffd23f', 16], ['#3fbf5a', 21]].forEach(([c0, x]) => { R(g, ax + x, S - 44, 4, 14, c0); R(g, ax + x - 1, S - 44, 6, 3, c0); }); R(g, ax + 4, S - 24, 20, 3, '#ff9fc9'); }
      else { R(g, ax + 2, S - 48, 11, 44, '#c98a4a'); R(g, ax + 15, S - 48, 11, 44, '#c98a4a'); R(g, ax + 11, S - 28, 1, 4, '#ffd23f'); R(g, ax + 16, S - 28, 1, 4, '#ffd23f'); R(g, ax + 4, S - 45, 7, 10, '#b57a45'); R(g, ax + 17, S - 45, 7, 10, '#b57a45'); }
      R(g, ax + 2, S - 2, 3, 2, '#5e3b1c'); R(g, ax + 23, S - 2, 3, 2, '#5e3b1c');
      // buró con lámpara
      const lx = Y.lx; R(g, lx - 7, S - 12, 14, 12, '#8a5a35'); R(g, lx - 6, S - 11, 12, 5, '#a8723f'); R(g, lx - 1, S - 9, 2, 1, '#ffd23f');
      R(g, lx - 1, S - 22, 2, 10, '#5a6472'); R(g, lx - 5, S - 28, 10, 6, est.luz ? '#fff3a8' : '#d9c98a'); R(g, lx - 6, S - 23, 12, 1, '#c9a227');
      if (est.luz) M.luz(lx, S - 24, 26, '#ffe9a0', 0.5);
      reloj(g, Y.lx, Y.vy - 4, t);
      // cama
      const bx = Y.cx - 23; R(g, bx - 4, S - 30, 6, 30, '#7a4a28'); R(g, bx - 3, S - 29, 4, 28, '#a8723f'); E(g, bx - 1, S - 31, 3, 2, '#7a4a28'); // cabecera (a la izquierda: Peach se acuesta con la cabeza hacia allá)
      R(g, bx, S - 4, 3, 4, '#7a4a28'); R(g, bx + 38, S - 4, 3, 4, '#7a4a28');
      R(g, bx, S - 14, 42, 10, '#7a4a28'); R(g, bx + 1, S - 16, 40, 4, '#ffffff'); // colchón
      R(g, bx + 2, S - 20, 10, 5, '#ffffff'); R(g, bx + 2, S - 20, 10, 1, '#e6e9ee'); // almohada
      if (!c.mono.enCama) {
        if (est.tendida) { R(g, bx + 12, S - 15, 29, 9, '#5b86e6'); R(g, bx + 12, S - 15, 29, 2, '#88abf3'); for (let x = bx + 15; x < bx + 39; x += 6) R(g, x, S - 11, 2, 2, '#ffe14d'); }
        else { R(g, bx + 14, S - 16, 18, 8, '#5b86e6'); R(g, bx + 26, S - 13, 14, 6, '#4a73d1'); R(g, bx + 16, S - 16, 6, 2, '#88abf3'); }
        pon(g, ITEMS.osito, bx + 30, S - 25);
      }
      // estrellitas en el techo (proyector)
      if (est.estrellas) { semilla(21); for (let i = 0; i < 26; i++) { const x = azI(W), y = azI(round(Y.zoc * 0.7)); if (sin(t * 2 + i) > -0.4) { R(g, x, y, 1, 1, '#fff7c2'); if (i % 4 === 0) { R(g, x - 1, y, 3, 1, '#fff7c2'); R(g, x, y - 1, 1, 3, '#fff7c2'); } } } }
    },
    frente(g, W, H, S, est, c, Y) {
      if (!c.mono.enCama) return;
      const bx = Y.cx - 23; R(g, bx + 13, S - 19, 28, 12, '#5b86e6'); R(g, bx + 13, S - 19, 28, 2, '#88abf3'); for (let x = bx + 16; x < bx + 39; x += 6) R(g, x, S - 14, 2, 2, '#ffe14d'); R(g, bx + 13, S - 8, 28, 2, '#4a73d1');
    },
    luz(W, H, S, est) { const n = M.fuerza('noche'); return est.luz ? [0.28 * n, '#1a2050'] : [0.55, '#0a1030']; },
    tic() {}, alEntrar() {},
  };

  // ---------- más decoración para los cuartos nuevos ----------
  const extra = (cuarto, fn) => { const f0 = cuarto.fondo; cuarto.fondo = (d, W, H, S, est, Y) => { f0(d, W, H, S, est, Y); fn(d, W, H, S, est, Y); }; };
  const extraVivo = (cuarto, fn) => { const f0 = cuarto.vivo; cuarto.vivo = (g, W, H, S, est, c, Y) => { fn(g, W, H, S, est, c, Y); f0(g, W, H, S, est, c, Y); }; };
  extra(cocina, (d, W, H, S, est, Y) => {
    R(d, 0, 0, W, 3, '#c98a4a'); R(d, 0, 3, W, 1, '#e0b07a'); // moldura del techo
    for (let x = 6; x < W; x += 16) { R(d, x, 4, 6, 2, '#ff7f8f'); R(d, x + 6, 4, 6, 2, '#ffffff'); } // banderitas
    // racimo de plátanos colgado y repisa de platos
    const rx = round(W * 0.86); L(d, rx, 4, rx, 12, '#8a5a35'); for (let i = 0; i < 4; i++) pon(d, ITEMS.platano, rx - 6 + i * 2, 12 + (i % 2) * 2);
    const px = round(W * 0.15); R(d, px - 10, Y.vy - 8, 22, 2, '#8a5a35'); for (let i = 0; i < 3; i++) { E(d, px - 5 + i * 7, Y.vy - 13, 3.5, 3.5, '#ffffff'); E(d, px - 5 + i * 7, Y.vy - 13, 2, 2, ['#3b6cff', '#e8473b', '#3fbf5a'][i]); }
    // plantita arriba del refri y zoclo
    R(d, Y.rx - 4, S - 59, 7, 5, '#d9622b'); for (let i = 0; i < 4; i++) L(d, Y.rx - 1, S - 59, Y.rx - 5 + i * 3, S - 65 - (i % 2) * 2, '#3fa857');
    R(d, 0, Y.zoc - 2, W, 2, '#a8723f');
  });
  extraVivo(cocina, (g, W, H, S, est, c, Y) => { // lámparas colgantes que se mecen
    for (const x of [round(W * 0.42), round(W * 0.66)]) { const dx = round(sin(c.t * 1.3 + x) * 1); L(g, x, 0, x + dx, 14, '#3b2314'); R(g, x + dx - 5, 14, 10, 5, '#ff8a3d'); R(g, x + dx - 6, 18, 12, 1, '#c45f1f'); R(g, x + dx - 2, 19, 4, 2, '#fff3a8'); M.luz(x + dx, 22, 14, '#ffe9a0', 0.3); }
  });
  extra(bano, (d, W, H, S, est, Y) => {
    // cenefa de azulejos y repisa con botes
    for (let x = 0; x < W; x += 4) R(d, x, round(Y.ey + 26), 4, 2, (x / 4) % 2 ? '#4fb6ff' : '#ffffff');
    const sx = round(W * 0.6) - 12; R(d, sx, round(Y.ey - 20), 24, 2, '#ffffff'); [['#ff9fc9', 6], ['#7cff6b', 5], ['#ffd23f', 7], ['#9fe3ff', 5]].forEach(([c0, h], i) => { R(d, sx + 2 + i * 6, round(Y.ey - 20) - h, 4, h, c0); R(d, sx + 3 + i * 6, round(Y.ey - 21) - h, 2, 1, '#ffffff'); });
    // cortina de la regadera
    const tx = Y.tx - 22; R(d, tx, 6, 44, 1, '#9aa3ad'); for (let x = tx; x < tx + 10; x += 2) R(d, x, 7, 2, round(Y.ey + 24), x % 4 ? '#ffd0e6' : '#ff9fc9');
    // planta colgante
    const hx = round(W * 0.9); L(d, hx, 0, hx, 10, '#8a5a35'); E(d, hx, 12, 4, 2.5, '#d9622b'); for (let i = 0; i < 5; i++) L(d, hx - 3 + i * 1.5, 12, hx - 6 + i * 3, 20 + (i % 2) * 3, '#3fa857');
  });
  extraVivo(bano, (g, W, H, S, est, c, Y) => { if (window.PEACH_VIDA?.v?.limpieza < 25 && random() < 0.05) M.fx('polvo', 1, c.peach.x, c.peach.cabeza); });
  extra(arcade, (d, W, H, S, est, Y) => {
    // pósters pixel en la pared y tira de neón arriba
    const p = (x, y, c0, dibu) => { R(d, x - 1, y - 1, 16, 20, '#ff4fd8'); R(d, x, y, 14, 18, '#0b0818'); dibu(x, y, c0); };
    p(round(W * 0.66), Y.ly + 2, '#3ef0ff', (x, y) => { R(d, x + 3, y + 4, 8, 6, '#7cff6b'); R(d, x + 2, y + 10, 10, 2, '#7cff6b'); R(d, x + 5, y + 6, 1, 1, '#000'); R(d, x + 8, y + 6, 1, 1, '#000'); letras(d, 'GG', x + 2, y + 13, '#ffe14d'); });
    p(round(W * 0.14), Y.ly - 4, '#ffe14d', (x, y) => { E(d, x + 7, y + 8, 4, 4, '#ffe14d'); R(d, x + 7, y + 6, 4, 3, '#0b0818'); for (let i = 0; i < 3; i++) R(d, x + 3 + i * 4, y + 14, 2, 2, '#ffffff'); });
    R(d, 0, 2, W, 1, '#3ef0ff'); R(d, 0, 3, W, 1, 'rgba(62,240,255,.35)');
    // alfombra de colores
    for (let x = 0; x < W; x += 6) R(d, x, S + 1, 6, 3, NEON[(x / 6) % 6]);
  });
  extra(musica, (d, W, H, S, est, Y) => {
    // letrero ON AIR, repisa de discos y una planta
    const ox = round(W * 0.5) - 13; R(d, ox, Y.ey + 4, 26, 9, '#3a0d16'); letras(d, 'ONAIR', ox + 3, Y.ey + 6, '#ff4f6a');
    const rx = round(W * 0.16); R(d, rx - 10, Y.ey - 2, 22, 2, '#7a5230'); for (let i = 0; i < 6; i++) R(d, rx - 9 + i * 3, Y.ey - 12, 2, 10, NEON[i]);
    R(d, W - 26, S - 10, 6, 10, '#d9622b'); for (let i = 0; i < 5; i++) L(d, W - 23, S - 10, W - 28 + i * 2.5, S - 20 - (i % 2) * 4, '#3fa857');
  });
  extraVivo(musica, (g, W, H, S, est, c, Y) => { // reflectores del techo
    for (const [x, k] of [[W * 0.22, 0], [W * 0.78, 1]]) { R(g, round(x) - 3, 0, 6, 4, '#2d2d36'); if (est.disco || est.luces) { g.globalAlpha = 0.12; for (let i = 0; i < 16; i++) { const a = (k ? -1 : 1) * (0.35 + sin(c.t * 0.8 + k) * 0.25); R(g, round(x + i * a * 4) - i, 4 + i * 4, i * 2 + 2, 4, NEON[(k * 3 + 1) % 6]); } g.globalAlpha = 1; } }
  });

  Object.assign(C, { recamara, cocina, bano, arcade, musica });

  // ======================= qué dice y qué hace en cada cuarto =======================
  Object.assign(P.LUGARES, {
    recamara: { nombre: 'tu recámara', corto: 'Recámara', emoji: '🛏️', re: '(tu|su|mi) (cuarto|recamara|habitacion)(?! de juguetes)|recamara|habitacion|a tu cama|a la cama',
      hola: ['¡Mi recámara! Aquí sueño con plátanos.', 'Mi cuarto favorito para descansar.'], ocio: ['rec_leer', 'rec_ventana', 'rec_peluche'] },
    cocina: { nombre: 'la cocina', corto: 'Cocina', emoji: '🍳', re: 'cocina|a comer|tengo hambre|algo de comer|desayun|almorz|cenar|merendar',
      hola: ['¡La cocina! Mi lugar favorito cuando tengo hambre.', 'Huele rico aquí… ¿qué cocinamos?'], ocio: ['coc_oler', 'coc_refri', 'coc_platano', 'coc_hora'] },
    bano: { nombre: 'el baño', corto: 'Baño', emoji: '🛁', re: '\\bbano\\b|al bano|banarte|banate',
      hola: ['¡El baño! Aquí está mi patito de hule.', 'Hora de ponerse limpiecito.'], ocio: ['ban_espejo', 'ban_patito', 'ban_peinarse'] },
    arcade: { nombre: 'la sala de juegos', corto: 'Juegos', emoji: '🕹️', re: 'sala de juegos|arcade|maquinitas|videojuegos|minijuegos|ajedrez',
      hola: ['¡La sala de juegos! Toca el botón 🕹️ Jugar y elige un juego.', '¡Maquinitas! ¿Me retas a un ajedrez?'], ocio: ['arc_presumir', 'arc_luces', 'arc_bailar'] },
    musica: { nombre: 'el estudio de música', corto: 'Estudio', emoji: '🎵', re: 'estudio|cuarto de musica|sala de musica|toca(r)? (el )?piano|bateria',
      hola: ['¡Al estudio! Aquí nacen los grandes éxitos.', 'Probando, probando… ¡sí se escucha!'], ocio: ['mus_piano', 'mus_bateria', 'mus_cantar'] },
  });
  P.LUGARES.juguetes.re = P.LUGARES.juguetes.re.replace('|sala de juegos', '');
  // [id, emoji, etiqueta, cómo se pide, guion, [hambre, energía, salud]]
  P.FUNCIONES.cocina = [
    ['coc_platano', '🍌', 'Comer un plátano', 'platano|banana', 'ir:frutero|i:platano|p:comer:2.5|s:comer:3:0.4|i:-|o:frutas:-|d:¡Ñam! El plátano es la mejor comida del universo./Plátano: amarillo por fuera, feliz por dentro.', [18, 2, 1]],
    ['coc_manzana', '🍎', 'Comer una manzana', 'manzana', 'ir:refri|o:refri:1|s:abrir|e:0.6|i:manzana|o:refri:0|p:comer:2.5|s:comer:3:0.4|i:-|d:Crunch. Una manzana al día y el doctor ni se entera.', [14, 1, 4]],
    ['coc_sandia', '🍉', 'Comer sandía', 'sandia', 'ir:refri|o:refri:1|e:0.6|i:sandia|o:refri:0|p:comer:3|s:comer:4:0.35|fx:gotas:8:mano|i:-|d:¡Qué jugosa! Me escurre por toda la cara.', [16, 2, 2]],
    ['coc_galletas', '🍪', 'Comer galletas', 'galleta', 'ir:alacena|p:trepar:1|i:galleta|p:comer:2|s:comer:2:0.4|i:-|d:Shhh… no le digas a nadie que agarré galletas./Solo una. Bueno, dos. Bueno, tres.', [10, 3, -1]],
    ['coc_sandwich', '🥪', 'Hacer un sándwich', 'sandwich|torta', 'ir:mesa|p:pintar:1.5|i:sandwich|e:0.4|p:comer:3|s:comer:4:0.4|i:-|d:Pan, plátano y más plátano. Receta secreta.', [22, 2, 1]],
    ['coc_sopa', '🍲', 'Cocinar sopa', 'sopa|cocina algo|guisa|prepara (de )?comer|hazte de comer|cocinar', 'ir:estufa|o:olla:1|s:agua|p:manivela:2.5|d:Una sopita calientita… como la de Oldo.|e:1.5|i:taza|p:comer:2.5|s:comer:3:0.4|i:-|o:olla:0|d:¡Mmm! Ya me siento mejor.', [26, 4, 5]],
    ['coc_pastel', '🎂', 'Hornear un pastel', 'pastel|hornea|horno', 'ir:horno|o:horno:1|p:agacharse:1|s:tic:6:0.4|d:Hay que esperar… lo más difícil de cocinar.|e:1.5|s:ding|o:horno:0|i:pastel|fx:estrellas:8:mano|d:¡Salió perfecto! Bueno… casi.|p:comer:2|s:comer:3:0.4|i:-', [20, -1, -1]],
    ['coc_licuado', '🥤', 'Licuado de plátano', 'licuado|malteada|smoothie', 'ir:fregadero|i:vaso|s:robot|p:temblar:1.2|p:beber:2|s:beber|i:-|d:Licuado de plátano con plátano. Delicioso.', [12, 4, 2]],
    ['coc_agua', '💧', 'Tomar agua', '\\bagua\\b|sed|toma agua', 'ir:fregadero|o:llave:1|s:agua|i:vaso|e:0.8|o:llave:0|p:beber:2|s:beber|i:-|d:Ahh. Tomar agua es lo mejor para estar sano.', [3, 3, 5]],
    ['coc_palomitas', '🍿', 'Hacer palomitas', 'palomitas', 'ir:estufa|o:olla:1|s:pop:8:0.15|e:1.2|o:olla:0|i:palomitas|p:comer:2|s:comer:2:0.4|i:-|d:¡Pop, pop, pop! Las palomitas son maíz que se asustó.', [8, 0, 0]],
    ['coc_helado', '🍦', 'Comer un helado del refri', 'helado|nieve de', 'ir:refri|o:refri:1|e:0.5|i:helado|o:refri:0|p:comer:2.5|s:comer:3:0.4|i:-|p:temblar:1|d:¡Brr! Se me congeló el cerebro.', [9, 2, -1]],
    ['coc_lavar', '🧽', 'Lavar los platos', 'lava(r)? (los )?platos|trastes|lavar la loza', 'ir:fregadero|o:llave:1|s:agua|p:barrer:3|fx:burbujas:10:fregadero|o:llave:0|d:¡Rechinan de limpios!', [0, -3, 0]],
    ['coc_frutero', '🧺', 'Llenar el frutero', 'llena(r)? el frutero|mas fruta|compra fruta', 'ir:frutero|o:frutas:7|fx:estrellas:6:frutero|s:pop|d:¡Frutero lleno! Hay plátanos para toda la semana.', [0, -1, 0]],
    ['coc_refri', '🧊', 'Abrir el refri', 'refri|refrigerador|nevera', 'ir:refri|o:refri:!|s:abrir|d:A ver qué hay de bueno…/Cierra la puerta, que se sale el frío.', [0, 0, 0]],
    ['coc_oler', '👃', 'Oler la comida', 'huele|oler|aroma', 'ir:estufa|p:oler:2|d:Huele a… ¡plátano frito!/Mi nariz dice que ya casi es hora de comer.', [0, 0, 0]],
    ['coc_ventana', '🪟', 'Mirar por la ventana', 'ventana', 'ir:ventana|p:mirar_lejos:2.5|d:Desde aquí se ve el jardín. Y un pajarito comiéndose mis fresas.', [0, 0, 0]],
    ['coc_hora', '🕒', '¿Qué hora es?', 'que hora|la hora|reloj', 'ir:reloj|p:pensar:1.5|x:hora_coc', [0, 0, 0]],
    ['coc_chef', '👨‍🍳', 'Ser chef', 'chef|cocinero', 'ir:estufa|o:olla:1|p:presumir:2|fx:estrellas:10:cabeza|d:Chef Peach, cinco estrellas. Y cinco plátanos.|o:olla:0', [0, -1, 0]],
  ];
  P.FUNCIONES.bano = [
    ['ban_banarse', '🛁', 'Bañarse con burbujas', 'banate|banarse|banarte|tina|burbujas|bano de', 'ir:tina|o:llave:1|s:agua|e:1.2|o:agua:1|o:llave:0|o:bano:1|o:vapor:1|p:chapoteo:3|fx:burbujas:16:tina|s:burbujas|d:¡Baño de burbujas! Mi favorito.|p:chapoteo:2|fx:salpica:10:tina|o:bano:0|i:toalla|p:cepillar:1.5|i:-|o:agua:0|o:vapor:0|d:¡Limpiecito y oliendo a plátano!', [0, 6, 14]],
    ['ban_ducha', '🚿', 'Darse una ducha', 'ducha|regadera', 'ir:regadera|o:llave:1|s:agua|p:mojado:3|fx:gotas:14:cabeza|o:llave:0|d:¡Brr, fría, fría! Ah no, ya se calentó.', [0, 5, 8]],
    ['ban_dientes', '🪥', 'Lavarse los dientes', 'dientes|cepilla', 'ir:lavabo|i:cepillo|p:cepillar:3|fx:burbujas:6:mano|s:agua|i:-|d:Arriba, abajo y las muelas de atrás. ¡Listo!', [0, 0, 6]],
    ['ban_manos', '🧼', 'Lavarse las manos', 'manos|jabon', 'ir:lavabo|s:agua|p:barrer:2|fx:burbujas:8:lavabo|d:Veinte segundos con jabón. Así se van los bichitos.', [0, 0, 5]],
    ['ban_medicina', '💊', 'Tomar medicina', 'medicina|jarabe|pastilla|curate|estas enfermo|me duele', 'ir:botiquin|an:botiquin:abre:1.2|e:0.6|i:frasco|p:beber:1.5|i:-|p:temblar:1|d:¡Guácala! Pero ya me siento mejor.', [0, 2, 30]],
    ['ban_curita', '🩹', 'Ponerse una curita', 'curita|herida|raspon', 'ir:botiquin|an:botiquin:abre:1|p:agacharse:1|fx:corazones:4:mano|d:Una curita y un besito. Ya no duele.', [0, 0, 8]],
    ['ban_termometro', '🌡️', 'Tomarse la temperatura', 'temperatura|termometro|fiebre|revisate', 'ir:botiquin|an:botiquin:abre:1|i:lapiz|p:pensar:2|i:-|x:chequeo', [0, 0, 0]],
    ['ban_espejo', '🪞', 'Mirarse al espejo', 'espejo|que guapo', 'ir:espejo|p:presumir:2|d:¿Quién es el mono más guapo? Yo./Hoy amanecí muy guapo.', [0, 0, 0]],
    ['ban_peinarse', '💇', 'Peinarse', 'peina|peinado', 'ir:espejo|i:cepillo|p:cepillar:2|i:-|d:Peinado de estrella de cine.', [0, 0, 1]],
    ['ban_patito', '🦆', 'Jugar con el patito', 'patito|pato de hule', 'ir:tina|an:pato:salta:1.5|s:boing:3:0.3|d:¡Cuac, cuac! Dice que me extrañó.', [0, -1, 0]],
    ['ban_secarse', '🧺', 'Secarse con la toalla', 'seca|toalla', 'ir:toalla|i:toalla|p:cepillar:2|i:-|d:Seco como un plátano en el desierto.', [0, 0, 1]],
    ['ban_vapor', '♨️', 'Dibujar en el espejo empañado', 'empanado|vapor', 'ir:espejo|o:vapor:1|p:pintar:2|d:Dibujé un plátano. Obvio.|e:1|o:vapor:0', [0, 0, 0]],
  ];
  P.FUNCIONES.arcade = [
    ['arc_jugar', '🕹️', 'Jugar minijuegos', 'minijuego|maquinita|arcade|juguemos algo|quiero jugar|videojuego', 'ir:maquina2|p:tocar_teclas:1.2|x:juegos', [0, -1, 0]],
    ['arc_ajedrez', '♟️', 'Jugar ajedrez con Peach', 'ajedrez|una partida', 'ir:ajedrez|p:pensar:0.8|x:ajedrez', [0, -1, 0]],
    ['arc_garra', '🧸', 'Máquina de la garra', 'garra|peluche de la maquina', 'ir:garra|p:tocar_teclas:1.5|an:garra:baja:2.5|e:2.5|x:garra', [0, -1, 0]],
    ['arc_luces', '💡', 'Prender o apagar las luces', 'luces|apaga|prende', 'ir:0.4|o:luces:!|s:luz|d:¡Ambiente de maquinitas!', [0, 0, 0]],
    ['arc_bailar', '💃', 'Máquina de baile', 'maquina de baile|baile', 'ir:0.5|m:baile|p:hula:3|s:acierto|p:saltar_aqui:2|d:¡Puntuación perfecta!|m:-', [-2, -5, 2]],
    ['arc_presumir', '🏆', 'Presumir su récord', 'record|presume', 'ir:maquina1|p:presumir:2|i:trofeo|d:Récord mundial de Peach. Bueno, récord de esta máquina.|e:1|i:-', [0, 0, 0]],
    ['arc_moneda', '🪙', 'Buscar monedas', 'moneda|ficha', 'ir:0.7|p:agacharse:1.2|i:moneda|s:ding|d:¡Una moneda debajo de la máquina!|o:monedas:+|e:0.6|i:-', [0, -1, 0]],
  ];
  P.FUNCIONES.musica = [
    ['mus_piano', '🎹', 'Tocar el piano', 'piano', 'ir:piano|x:piano', [0, -1, 0]],
    ['mus_bateria', '🥁', 'Tocar la batería', 'bateria|tambores', 'ir:bateria|an:bateria:toca:3|p:tocar_teclas:3&|s:tambor:12:0.22|fx:notas:8:bateria|d:¡Pum, pum, chas! Soy el ritmo.', [-1, -4, 0]],
    ['mus_guitarra', '🎸', 'Tocar la guitarra', 'guitarra', 'ir:guitarra|i:guitarra|p:tocar_teclas:3&|s:rasgueo:6:0.45|fx:notas:8:mano|d:Esta canción se llama «Plátano de mi corazón».|i:-', [0, -2, 0]],
    ['mus_cantar', '🎤', 'Cantar en el micrófono', 'canta|karaoke|microfono', 'ir:micro|i:microfono|p:cantar:3|fx:notas:10:cabeza|s:xilofono:5:0.35|d:🎵 Más allá del bosque… hay un mundo para ti 🎵|i:-', [0, -2, 1]],
    ['mus_maracas', '🪇', 'Tocar maracas', 'maraca', 'ir:0.5|i:maracas|p:maracas:3|s:maraca:10:0.2|i:-|d:¡Chiqui chiqui!', [0, -2, 0]],
    ['mus_trompeta', '🎺', 'Tocar la trompeta', 'trompeta', 'ir:0.5|i:trompeta|p:trompeta:2|s:fanfarria|i:-|d:¡Tuturú! Ya llegó Peach.', [0, -1, 0]],
    ['mus_disco', '🪩', 'Fiesta disco', 'disco|fiesta', 'ir:0.5|o:disco:1|m:baile|h:baila|e:6|o:disco:0|m:-', [-2, -6, 2]],
    ['mus_dj', '🎧', 'Ser DJ', '\\bdj\\b|mezcla|audifonos', 'ir:bocina|i:audifonos|o:disco:1|m:baile|p:tocar_teclas:3|d:¡DJ Peach en la casa!|e:3|o:disco:0|m:-|i:-', [0, -2, 0]],
  ];
  P.FUNCIONES.recamara = [
    ['rec_dormir', '😴', 'Dormir en su cama', 'duerm|a dormir|a la cama|acuestate|metete a la cama|siesta|buenas noches|tengo sueno|vete a dormir', 'x:cama', [-2, 45, 4]],
    ['rec_luz', '💡', 'Prender o apagar la lámpara', 'lampara|apaga (la )?luz|prende (la )?luz', 'ir:lampara|p:apuntar:0.6|o:luz:!|s:luz|d:¡Clic!', [0, 0, 0]],
    ['rec_ventana', '🪟', 'Mirar por la ventana', 'ventana|que hay afuera|como esta el clima|asomate', 'x:ventana', [0, 0, 0]],
    ['rec_cortinas', '🌘', 'Abrir o cerrar las cortinas', 'cortina', 'ir:ventana|p:alzar:1|o:cortinas:!|s:whoosh|d:¡Zas!', [0, 0, 0]],
    ['rec_leer', '📖', 'Leer un cuento', '\\blee\\b|leer|libro|cuento', 'ir:repisa|p:alzar:0.7|i:libro|ir:alfombra|d:Había una vez un monito que vivía en un celular. ¡Y ese soy yo!/Shhh, estoy en la mejor parte.|p:leer:4|i:-', [0, 4, 1]],
    ['rec_peluche', '🧸', 'Abrazar a su osito', 'osito|peluche|abraza', 'ir:cama|i:osito|p:abrazar:2.5|fx:corazones:6:cabeza|d:Este es el Señor Botones. Es mi mejor amigo de peluche.|i:-', [0, 2, 2]],
    ['rec_tender', '🛏️', 'Tender la cama', 'tiende|tender|haz (la|tu) cama|arregla (la|tu) cama', 'ir:cama|p:barrer:2|o:tendida:1|fx:chispas:8:cama|s:acierto|d:¡Cama tendida! Quedó como de hotel.', [0, -2, 0]],
    ['rec_armario', '🚪', 'Abrir el armario', 'armario|ropero|closet|ropa', 'ir:armario|an:armario:abre:2|s:abrir|p:pensar:1.5|d:Mucha ropa… y ningún plátano. Qué desperdicio.', [0, 0, 0]],
    ['rec_estrellas', '⭐', 'Prender las estrellitas', 'estrellitas|proyector|estrellas del techo', 'ir:lampara|o:estrellas:!|o:luz:0|s:magia|d:¡Mira el techo! Parece el cielo de la llanura.', [0, 2, 1]],
    ['rec_meditar', '🧘', 'Relajarse', 'relaja|medita|respira', 'ir:alfombra|p:meditar:4|fx:estrellas:5:cabeza|d:Inhala plátano… exhala cáscara.', [0, 8, 3]],
  ];
  P.FUNCIONES.bano.unshift(['ban_tu', '🧽', 'Bañarlo tú con jabón', 'banalo|bano yo|enjabona|tallalo|tu me banas|lo bano', 'ir:tina|x:banarlo', [0, 0, 0]]);
  bano.toca.tina = 'ban_tu';
  P.FUNCIONES.cocina.push(['coc_tienda', '🏪', 'Abrir el refri-tiendita', 'tiendita|tienda|comprar', 'ir:refri|o:refri:1|s:abrir|e:0.5|x:tienda|o:refri:0', [0, 0, 0]]);
  P.FUNCIONES.arcade.push(['arc_tienda', '🏪', 'Gastar monedas en la tiendita', 'tiendita|tienda|gastar', 'p:presumir:0.8|x:tienda', [0, 0, 0]]);
  // Peach vive solo en los cuartos nuevos (y la cancha, que sí gustó)
  P.ORDEN.splice(0, P.ORDEN.length, 'recamara', 'cocina', 'bano', 'arcade', 'musica', 'futbol');

  // ---------- especiales ----------
  const X = P.ESPECIALES;
  X.hora_coc = async (A) => { const d = new Date(); A.di(`Son las ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}. ${d.getHours() >= 13 && d.getHours() <= 15 ? '¡Hora de comer!' : d.getHours() >= 21 ? 'Ya casi es hora de dormir.' : 'Buena hora para un plátano.'}`, window.PEACH_HORA?.()); };
  X.chequeo = async (A) => { A.di(window.PEACH_VIDA ? window.PEACH_VIDA.estado() : 'Estoy al cien, humano.', window.PEACH_VIDA?.estadoVoz?.()); await A.pose('presumir', 1.5); };
  X.banarlo = async (A) => { A.di(al(['¡Tállame bien! Sobre todo atrás de las orejas.', '¡Al agua, pato! Digo, mono.'])); await A.espera(0.5); window.PEACH_VIDA?.banar(); };
  X.tienda = async (A) => { A.di(al(['¡Vamos a la tiendita!', '¡El refri es mi tiendita! ¿Qué compramos?'])); await A.espera(0.3); window.PEACH_VIDA?.tienda('comida'); };
  X.juegos = async (A) => { A.di('¡Elige un juego! Yo te echo porras.'); await A.espera(0.4); window.JUEGOS?.abrir(); };
  X.ajedrez = async (A) => { A.di('¿Una partida? Te advierto que me sé como tres trucos.'); await A.espera(0.5); window.JUEGOS?.abrir('ajedrez'); };
  X.garra = async (A) => {
    const premios = [['osito', '¡Un osito! Le voy a poner Señor Botones.'], ['conejo', '¡Un conejito de peluche!'], ['regalo', '¡Una caja sorpresa!'], [null, 'Nooo… casi. La garra está floja, todo el mundo lo sabe.'], [null, 'Se me resbaló. Otra vez será.']];
    const [it, txt] = premios[floor(random() * premios.length)];
    if (it) { A.item(it); A.fx('confeti', 14, 'mano'); A.s('fanfarria'); await A.pose('presumir', 1.6); A.di(txt); await A.espera(1.2); A.item(null); }
    else { A.s('denegado'); A.di(txt); await A.pose('asustado', 1.4); }
  };
  X.piano = async (A) => {
    const melodias = [[0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0], [4, 3, 4, 3, 4, 1, 3, 2, 0], [0, 2, 4, 7, 4, 2, 0]];
    const m = melodias[floor(random() * melodias.length)]; A.di(al(['Escucha esta…', 'Una que me enseñó Nox.', 'Esta la compuse yo. Bueno, casi.']));
    A.poseYa('tocar_teclas', m.length * 0.32 + 0.3);
    for (const n of m) { if (!A.vivo()) return; if (n >= 0) { A.tecla(n % 8); A.s('xilofono', { nota: n }); A.fx('notas', 1, 'piano'); } await A.espera(0.32); }
  };
  const al = (l) => l[floor(random() * l.length)];
})();
