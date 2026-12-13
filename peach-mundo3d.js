// 🌍 Mundo 3D pixelado del modo historia: primera persona, la cámara camina sola y tú solo decides.
//   Todo se pinta en un lienzo de pocos píxeles (como el cuarto de Peach) y se agranda sin suavizar.
//   Peach es el MISMO GIF pixelado del cuarto (con sus caras); los demás personajes tienen su propio dibujo pixelado.
(() => {
  'use strict';
  const M = window.MUNDO3D = {};
  // ---------- utilidades ----------
  const hx = (c) => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map((k) => k + k).join(''); const n = parseInt(c, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (a) => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;
  const claro = (c, t) => css(mezcla(hx(c), [255, 255, 255], t)), oscuro = (c, t) => css(mezcla(hx(c), [0, 0, 0], t));
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const sat = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const d = c.getContext('2d'); d.imageSmoothingEnabled = false; return [c, d]; };
  // pinceles de píxel
  const R = (d, x, y, w, h, c) => { d.fillStyle = c; d.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const EL = (d, cx, cy, rx, ry, c) => { d.fillStyle = c; for (let j = -Math.ceil(ry); j <= ry; j++) { const k = 1 - (j * j) / (ry * ry); if (k < 0) continue; const a = Math.round(rx * Math.sqrt(k)); d.fillRect(Math.round(cx) - a, Math.round(cy) + j, a * 2 + 1, 1); } };
  const BOLA = (d, cx, cy, rx, ry, c, luz = 0.3, som = 0.28) => {
    const b = hx(c), cb = css(b), cl = css(mezcla(b, [255, 255, 255], luz)), cs = css(mezcla(b, [0, 0, 0], som));
    for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) {
      const nx = i / rx, ny = j / ry, r2 = nx * nx + ny * ny; if (r2 > 1) continue; const s = nx * 0.5 + ny * 0.8;
      d.fillStyle = s > 0.5 ? cs : s < -0.5 && r2 < 0.6 ? cl : cb; d.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1);
    }
  };
  const LIN = (d, x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); d.fillStyle = c; for (let i = 0; i <= n; i++) d.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - (w - 1) / 2), Math.round(y0 + ((y1 - y0) * i) / n - (w - 1) / 2), w, w); };
  const TRI = (d, x0, y0, x1, y1, x2, y2, c) => { d.fillStyle = c; d.beginPath(); d.moveTo(x0, y0); d.lineTo(x1, y1); d.lineTo(x2, y2); d.closePath(); d.fill(); };
  // contorno oscuro de 1 píxel alrededor de lo pintado (el mismo estilo de caricatura del GIF de Peach)
  function borde(c, color) {
    const d = c.getContext('2d'), w = c.width, h = c.height, im = d.getImageData(0, 0, w, h), p = im.data, [r, g, b] = hx(color), poner = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (p[i + 3] > 100) continue;
      const llena = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && p[(yy * w + xx) * 4 + 3] > 100;
      if (llena(x - 1, y) || llena(x + 1, y) || llena(x, y - 1) || llena(x, y + 1)) poner.push(i);
    }
    for (const i of poner) { p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] = 255; }
    d.putImageData(im, 0, 0); return c;
  }
  // cortar todo lo transparente a medias (pixelado limpio)
  function duro(c) { const d = c.getContext('2d'), im = d.getImageData(0, 0, c.width, c.height), p = im.data; for (let i = 3; i < p.length; i += 4) p[i] = p[i] > 110 ? 255 : 0; d.putImageData(im, 0, 0); return c; }

  // ================== OBJETOS DEL MUNDO (pixel art hecho con código) ==================
  // [ancho, alto en píxeles, alto en metros, pintor(d, rnd, variante, cuadro), opciones]
  const VERDES = [['#4f9a45', '#7cc860', '#2f6b33'], ['#5aa84a', '#8bd46a', '#357a38'], ['#468f4a', '#6dbb5a', '#2a5e30']];
  const SPR = {
    arbol: [56, 74, 6.2, (d, r, v) => {
      const [b, l, o] = VERDES[v % 3]; R(d, 24, 42, 8, 32, '#6b4423'); R(d, 24, 42, 2, 32, '#87593a'); R(d, 30, 42, 2, 32, '#4f311a'); R(d, 21, 70, 14, 4, '#5a3a1e');
      for (let i = 0; i < 9; i++) { const a = r() * 6.28, k = r() * 13; BOLA(d, 28 + Math.cos(a) * k * 1.3, 26 + Math.sin(a) * k * 0.9, 9 + r() * 5, 8 + r() * 4, i < 4 ? o : b, 0.35, 0.3); }
      BOLA(d, 24, 20, 10, 8, l, 0.3, 0.2); for (let i = 0; i < 16; i++) R(d, 8 + r() * 40, 8 + r() * 34, 1, 1, v === 1 ? '#ffb7d0' : claro(l, 0.3));
    }, { b: '#1f3d1d', n: 3 }],
    pino: [36, 78, 7, (d, r, v, f, o) => {
      R(d, 16, 64, 5, 14, '#5b3a1f');
      for (let i = 0; i < 5; i++) { const y0 = 4 + i * 12, alto = 18, ab = 7 + i * 3.4; for (let y = 0; y < alto; y++) { const w = (y / alto) * ab; R(d, 18 - w, y0 + y, w, 1, '#2f7a46'); R(d, 18, y0 + y, w, 1, '#24603a'); R(d, 18 - w, y0 + y, 1, 1, '#3f9a58'); } if (o.nieve) for (let y = 0; y < 4; y++) { const w = ((y + 1) / alto) * ab + 1; R(d, 18 - w, y0 + y, w * 2, 1, '#f4f8ff'); } }
      if (o.nieve) for (let i = 0; i < 10; i++) R(d, 6 + r() * 24, 10 + r() * 52, 2, 1, '#ffffff');
    }, { b: '#173d24', n: 2 }],
    palmera: [52, 78, 7.5, (d, r, v) => {
      const s = v ? -1 : 1; for (let i = 0; i < 26; i++) { const t = i / 26, x = 26 + Math.sin(t * 1.7) * 9 * s, y = 76 - i * 2.4; R(d, x - 2, y - 2, 5, 3, i % 2 ? '#a07040' : '#8a5c33'); }
      const tx = 26 + Math.sin(1.7) * 9 * s, ty = 14;
      for (let k = 0; k < 7; k++) { const a = -Math.PI + (k / 6) * Math.PI + (r() - 0.5) * 0.3; for (let j = 0; j < 22; j++) { const x = tx + Math.cos(a) * j, y = ty + Math.sin(a) * j * 0.6 + (j * j) / 30; R(d, x, y, 2, 2, j % 3 ? '#3f9a45' : '#5cbf55'); if (j % 3 === 0) R(d, x, y + 2, 1, 2, '#2f7a3a'); } }
      BOLA(d, tx - 2, ty + 3, 2.5, 2.5, '#6b4423'); BOLA(d, tx + 2, ty + 4, 2.5, 2.5, '#6b4423');
    }, { b: '#1f3a1a', n: 2 }],
    arbol_selva: [76, 120, 13, (d, r, v) => {
      R(d, 32, 30, 12, 90, '#5b4632'); R(d, 32, 30, 3, 90, '#73593f'); R(d, 41, 30, 3, 90, '#46362a');
      TRI(d, 32, 92, 20, 120, 34, 120, '#5b4632'); TRI(d, 44, 92, 56, 120, 42, 120, '#4f3d2c'); TRI(d, 36, 100, 30, 120, 40, 120, '#46362a');
      for (let i = 0; i < 12; i++) R(d, 32 + r() * 12, 40 + r() * 70, 3, 2, r() > 0.5 ? '#5f8f3a' : '#4a7a30');
      for (let i = 0; i < 11; i++) BOLA(d, 10 + r() * 56, 10 + r() * 22, 10 + r() * 6, 7 + r() * 4, ['#2e6b3a', '#3f8a46', '#26593a'][i % 3], 0.3, 0.3);
      for (let k = 0; k < 6; k++) { const x0 = 8 + r() * 60; let y = 24 + r() * 8; const l = 25 + r() * 50; for (let j = 0; j < l; j++) { R(d, x0 + Math.sin(j * 0.2 + k) * 2, y + j, 1, 1, '#3b7a2e'); if (j % 6 === 0) R(d, x0 + Math.sin(j * 0.2 + k) * 2 + (j % 12 ? 1 : -2), y + j, 2, 2, '#5fae4a'); } }
      if (v === 1) for (let i = 0; i < 5; i++) R(d, 14 + r() * 50, 26 + r() * 8, 2, 2, '#ff5a7a');
    }, { b: '#14301a', n: 2 }],
    liana: [16, 84, 5.5, (d, r, v) => {
      const l = 50 + r() * 34;
      for (let y = 0; y < l; y++) { const x = 8 + Math.sin(y * 0.13 + v * 2) * 3; R(d, x, y, 2, 1, '#3b7a2e'); if (y % 5 === 0) { const s = (y / 5) % 2 ? 1 : -3; R(d, x + s, y, 3, 2, '#5fae4a'); R(d, x + s, y + 2, 2, 1, '#4a9440'); } }
      if (v === 2) { R(d, 6, l - 3, 4, 3, '#ff6b8b'); R(d, 7, l - 4, 2, 1, '#ffd84a'); }
    }, { b: '#173d1d', n: 3, techo: true }],
    helecho: [34, 20, 0.9, (d, r) => {
      for (let k = 0; k < 7; k++) { const a = -Math.PI * 0.95 + (k / 6) * Math.PI * 0.9, l = 12 + r() * 5; for (let j = 0; j < l; j++) { const x = 17 + Math.cos(a) * j, y = 19 + Math.sin(a) * j * 0.9 + (j * j) / 26; R(d, x, y, 1, 1, '#2f7f3a'); if (j % 2 === 0 && j > 2) { R(d, x - 1, y - 1, 1, 1, '#4fae4a'); R(d, x + 1, y - 1, 1, 1, '#5cc05a'); } } }
    }, { b: '#173d1d', n: 2 }],
    hoja_grande: [42, 36, 1.6, (d, r, v) => {
      LIN(d, 21, 35, 21, 14, '#2f6b2a', 2); BOLA(d, 21, 13, 18, 12, v ? '#2f8a3f' : '#3d9a46', 0.3, 0.35);
      for (let k = 0; k < 6; k++) { const y = 6 + k * 3.4; R(d, k % 2 ? 3 : 30, y, 9, 1, 'rgba(0,0,0,0)'); d.clearRect(k % 2 ? 3 : 31, y, 8, 1); }
      LIN(d, 21, 3, 21, 24, '#62c26a');
    }, { b: '#14301a', n: 2 }],
    arbusto: [34, 22, 1.0, (d, r, v) => {
      const [b, l, o] = VERDES[v % 3]; BOLA(d, 10, 14, 9, 7, o); BOLA(d, 24, 14, 9, 7, b); BOLA(d, 17, 9, 10, 8, l);
      if (v === 1) for (let i = 0; i < 7; i++) R(d, 5 + r() * 24, 5 + r() * 12, 2, 2, '#e8344d');
      if (v === 2) for (let i = 0; i < 6; i++) R(d, 5 + r() * 24, 5 + r() * 12, 2, 2, '#ffffff');
    }, { b: '#1f3d1d', n: 3 }],
    flores: [22, 12, 0.36, (d, r, v) => {
      const cs = [['#ff6b8b', '#ffd84a'], ['#b98cff', '#fff1a8'], ['#ffffff', '#ffd84a'], ['#ff9f43', '#fff']][v % 4];
      for (let i = 0; i < 5; i++) { const x = 2 + r() * 17, h = 4 + r() * 6; R(d, x + 1, 12 - h, 1, h, '#3f8f3a'); R(d, x, 11 - h, 3, 3, cs[0]); R(d, x + 1, 12 - h, 1, 1, cs[1]); }
    }, { n: 4 }],
    lavanda: [18, 16, 0.6, (d, r) => { for (let i = 0; i < 6; i++) { const x = 1 + r() * 15, h = 8 + r() * 7; R(d, x, 16 - h, 1, h, '#4f8f45'); for (let k = 0; k < 4; k++) R(d, x - (k % 2), 16 - h + k * 1.5, 2, 1, k % 2 ? '#9a6cd8' : '#b98cff'); } }, { n: 2 }],
    flor_selva: [18, 32, 1.3, (d) => { R(d, 8, 6, 2, 26, '#3f7a2e'); for (let k = 0; k < 5; k++) { const y = 6 + k * 4, s = k % 2 ? 1 : -1; TRI(d, 9, y, 9 + s * 7, y + 2, 9, y + 4, k % 2 ? '#ff4d4d' : '#ffb02e'); } BOLA(d, 9, 30, 6, 2, '#3d9a46'); }, { b: '#1f2a14', n: 1 }],
    hongo: [12, 12, 0.35, (d, r, v) => { R(d, 4, 6, 4, 6, '#f4ead2'); BOLA(d, 6, 5, 6, 4, v ? '#c98a3a' : '#e8344d', 0.3, 0.2); R(d, 3, 3, 2, 1, '#fff'); R(d, 7, 4, 1, 1, '#fff'); R(d, 5, 2, 1, 1, '#fff'); }, { b: '#3a1a10', n: 2 }],
    hierba: [14, 9, 0.32, (d, r, v) => { for (let i = 0; i < 6; i++) { const x = 1 + r() * 11, h = 3 + r() * 5; LIN(d, x, 9, x + (r() - 0.5) * 3, 9 - h, i % 2 ? '#4f9a45' : '#6cbd57'); } }, { n: 2 }],
    hierba_duna: [16, 12, 0.5, (d, r) => { for (let i = 0; i < 7; i++) { const x = 3 + r() * 10, h = 5 + r() * 7; LIN(d, x, 12, x + (r() - 0.5) * 6, 12 - h, i % 2 ? '#a8b45e' : '#c9cc7a'); } }, { n: 2 }],
    juncos: [22, 32, 1.5, (d, r) => { for (let i = 0; i < 7; i++) { const x = 2 + r() * 18, h = 14 + r() * 16; LIN(d, x, 32, x + (r() - 0.5) * 3, 32 - h, '#5b8f3a'); if (i % 2) R(d, x - 1, 32 - h, 3, 5, '#7a4a2a'); } }, { b: '#1f2a14', n: 2 }],
    nenufar: [20, 6, 0.08, (d, r, v) => { EL(d, 10, 3, 9, 2.5, '#3f9a45'); d.clearRect(10, 2, 5, 1); if (v) { R(d, 8, 1, 3, 2, '#ffb7d0'); R(d, 9, 0, 1, 1, '#fff'); } }, { n: 2, agua: true }],
    roca: [26, 17, 0.6, (d, r, v, f, o) => { BOLA(d, 13, 10, 12, 7, o.nieve ? '#9aa1aa' : '#8d8780', 0.35, 0.35); LIN(d, 8, 9, 12, 12, '#6b665f'); if (v === 1) { EL(d, 10, 5, 7, 2, '#6c9a45'); } if (o.nieve) EL(d, 13, 5, 9, 2.5, '#f4f8ff'); }, { b: '#3a3632', n: 2 }],
    roca_grande: [54, 42, 2.4, (d, r, v, f, o) => { BOLA(d, 20, 26, 18, 15, '#8d8780', 0.35, 0.35); BOLA(d, 36, 30, 16, 11, '#7f7972', 0.3, 0.35); LIN(d, 14, 20, 22, 32, '#66615b'); if (!o.nieve) { EL(d, 18, 13, 12, 3, '#6c9a45'); EL(d, 36, 20, 8, 2, '#5f8f3a'); } else { EL(d, 20, 12, 15, 3, '#f4f8ff'); EL(d, 37, 20, 12, 2, '#f4f8ff'); } }, { b: '#3a3632', n: 1 }],
    roca_rio: [28, 12, 0.4, (d) => { BOLA(d, 14, 7, 13, 5, '#7f8a8f', 0.4, 0.3); EL(d, 14, 10, 13, 1.5, 'rgba(255,255,255,.6)'); }, { b: '#2f3a3f', n: 1, agua: true }],
    piedra_marca: [22, 28, 1.15, (d) => { BOLA(d, 11, 15, 9, 13, '#9a948c', 0.3, 0.35); for (let k = 0; k < 3; k++) R(d, 7 + k * 3, 9, 1, 10, '#4f4a44'); EL(d, 11, 26, 10, 2, '#6c9a45'); }, { b: '#3a3632', n: 1 }],
    tronco: [46, 15, 0.55, (d) => { R(d, 4, 3, 36, 10, '#7a5230'); R(d, 4, 3, 36, 2, '#93663d'); R(d, 4, 11, 36, 2, '#5f3f22'); BOLA(d, 40, 8, 4, 5, '#c9a06a', 0.1, 0.2); EL(d, 40, 8, 2, 2, '#a97f4f'); EL(d, 18, 3, 8, 1.5, '#6c9a45'); }, { b: '#2f1f12', n: 1 }],
    cerca: [34, 15, 0.8, (d) => { for (const x of [3, 17, 30]) R(d, x, 1, 3, 14, '#8a6038'); R(d, 0, 4, 34, 2, '#a0703f'); R(d, 0, 9, 34, 2, '#a0703f'); }, { b: '#3a2412', n: 1 }],
    farol: [12, 36, 2.3, (d) => { R(d, 5, 10, 2, 26, '#3b3f47'); R(d, 2, 34, 8, 2, '#3b3f47'); R(d, 2, 2, 8, 9, '#3b3f47'); R(d, 3, 3, 6, 7, '#ffd36b'); R(d, 4, 4, 2, 2, '#fff6c8'); R(d, 1, 1, 10, 1, '#2b2f37'); }, { b: '#15171c', n: 1, luz: [0.85, '#ffc45c', 2.6] }],
    farol_madera: [12, 36, 2.1, (d) => { R(d, 5, 8, 3, 28, '#6b4423'); R(d, 5, 8, 8, 2, '#6b4423'); R(d, 9, 10, 4, 6, '#e8473b'); R(d, 10, 11, 2, 3, '#ffd36b'); }, { b: '#2a1608', n: 1, luz: [0.6, '#ffb45c', 2.2] }],
    linterna: [10, 12, 0.45, (d, r, v) => { R(d, 4, 0, 1, 2, '#3a2a1a'); BOLA(d, 5, 7, 4, 4.5, v ? '#ffb02e' : '#e8473b', 0.4, 0.25); R(d, 2, 6, 6, 1, '#ffd36b'); }, { b: '#3a1408', n: 2, luz: [0.5, '#ffb45c', 1.4], elev: 2.5 }],
    senal: [24, 28, 1.4, (d) => { R(d, 11, 8, 3, 20, '#7a5230'); R(d, 1, 4, 22, 6, '#b07a45'); TRI(d, 23, 4, 26, 7, 23, 10, '#b07a45'); R(d, 3, 6, 15, 1, '#5a3a1e'); }, { b: '#2f1f12', n: 1 }],
    senal_cruce: [44, 48, 2.6, (d) => { R(d, 20, 8, 4, 40, '#7a5230'); for (const [y, s, c] of [[6, 1, '#c98a4a'], [16, -1, '#b07a45'], [26, 1, '#a36f3f']]) { R(d, s > 0 ? 22 : 4, y, 18, 6, c); TRI(d, s > 0 ? 40 : 4, y, s > 0 ? 44 : 0, y + 3, s > 0 ? 40 : 4, y + 6, c); R(d, s > 0 ? 25 : 7, y + 2, 12, 1, '#5a3a1e'); } }, { b: '#2f1f12', n: 1 }],
    casa: [66, 62, 5.2, (d, r, v) => {
      const pared = ['#f1e3c6', '#e8d2b0', '#f4ead8'][v % 3]; R(d, 8, 28, 50, 34, pared); R(d, 8, 28, 50, 2, '#c9b08a');
      for (const x of [8, 31, 56]) R(d, x, 28, 2, 34, '#7a5230'); R(d, 8, 44, 50, 2, '#7a5230');
      for (let y = 0; y < 26; y++) { const w = (y / 26) * 34; R(d, 33 - w, 3 + y, w * 2, 1, y % 4 === 0 ? '#9a2c22' : '#c0392b'); }
      R(d, 44, 4, 6, 14, '#8a8580'); R(d, 43, 3, 8, 2, '#6b665f');
      R(d, 14, 34, 11, 9, '#ffd36b'); R(d, 19, 34, 1, 9, '#7a5230'); R(d, 14, 38, 11, 1, '#7a5230'); R(d, 39, 46, 10, 16, '#6b4423'); R(d, 46, 54, 1, 2, '#ffd36b');
    }, { b: '#2a1a12', n: 3, luz: [0.6, '#ffc45c', 2.2] }],
    cabana: [62, 50, 4.2, (d) => { for (let y = 0; y < 26; y++) R(d, 6, 24 + y, 50, 1, y % 4 === 3 ? '#5a3a1e' : y % 4 === 0 ? '#93663d' : '#7a5230'); for (let y = 0; y < 22; y++) { const w = (y / 22) * 31; R(d, 31 - w, 3 + y, w * 2, 1, y % 3 ? '#4a3626' : '#3b2a1e'); } R(d, 14, 30, 9, 8, '#2a2f3a'); R(d, 18, 30, 1, 8, '#5a3a1e'); R(d, 36, 32, 10, 18, '#4a3626'); }, { b: '#1f140c', n: 1 }],
    ruina_columna: [20, 54, 4.2, (d, r, v) => { for (let k = 0; k < 6; k++) R(d, 3, 4 + k * 8, 14, 8, k % 2 ? '#a39b8a' : '#968e7d'); R(d, 1, 0, 18, 5, '#8c8473'); R(d, 1, 49, 18, 5, '#8c8473'); LIN(d, 7, 12, 10, 30, '#6f685a'); if (!v) { for (let a = 0; a < 5; a++) { const t = (a / 5) * 6.28 - 1.57; LIN(d, 10, 24, 10 + Math.cos(t) * 4, 24 + Math.sin(t) * 4, '#5a5346'); } } EL(d, 10, 2, 9, 2, '#5f8f3a'); for (let j = 0; j < 22; j++) R(d, 15 + Math.sin(j * 0.4) * 2, 3 + j, 1, 1, '#3b7a2e'); }, { b: '#2f2b22', n: 2 }],
    ruina_arco: [78, 66, 6, (d) => { for (const x of [4, 60]) for (let k = 0; k < 7; k++) R(d, x, 14 + k * 7.4, 14, 7, k % 2 ? '#a39b8a' : '#968e7d'); for (let i = 0; i < 40; i++) { const t = Math.PI + (i / 39) * Math.PI, x = 39 + Math.cos(t) * 30, y = 22 + Math.sin(t) * 16; R(d, x - 4, y - 3, 9, 7, i % 4 < 2 ? '#a39b8a' : '#8c8473'); } R(d, 34, 2, 10, 10, '#b3ab99'); for (let a = 0; a < 5; a++) { const t = (a / 5) * 6.28 - 1.57; LIN(d, 39, 7, 39 + Math.cos(t) * 4, 7 + Math.sin(t) * 4, '#5a5346'); } for (let k = 0; k < 5; k++) { const x0 = 14 + k * 11; for (let j = 0; j < 12 + k * 3; j++) R(d, x0 + Math.sin(j * 0.3) * 2, 8 + j, 1, 1, '#3b7a2e'); } EL(d, 39, 4, 26, 3, '#5f8f3a'); }, { b: '#2f2b22', n: 1 }],
    tienda: [46, 32, 1.8, (d, r, v) => { const c = v ? '#e8833a' : '#3f8a5a'; for (let y = 0; y < 28; y++) { const w = (y / 28) * 21; R(d, 23 - w, 3 + y, w, 1, c); R(d, 23, 3 + y, w, 1, oscuro(c, 0.25)); } TRI(d, 23, 12, 18, 31, 28, 31, '#2a1e18'); R(d, 22, 0, 2, 4, '#5a3a1e'); }, { b: '#24160c', n: 2 }],
    fogata: [26, 26, 0.9, (d, r, v, f) => { for (let k = 0; k < 7; k++) BOLA(d, 4 + k * 3, 23 - Math.abs(k - 3) * 0.5, 2.5, 2, '#7a746c'); LIN(d, 6, 22, 20, 18, '#6b4423', 2); LIN(d, 20, 22, 6, 18, '#5a3a1e', 2); const fl = [[13, 6, 5, 9], [10, 10, 3, 6], [16, 9, 3, 7]]; for (const [x, y, w, h] of fl) { const s = f === 1 ? 1 : f === 2 ? -1 : 0; EL(d, x + s, y + h * 0.6 + 3, w, h * 0.7, '#ff7a1a'); EL(d, x + s, y + h * 0.7 + 4, w * 0.6, h * 0.45, '#ffd23f'); } R(d, 12 + (f % 2), 4 - f, 1, 1, '#ffd23f'); }, { n: 1, anim: 3, luz: [0.4, '#ff9a3c', 4.5] }],
    fogata_brasas: [26, 16, 0.5, (d, r, v, f) => { for (let k = 0; k < 7; k++) BOLA(d, 4 + k * 3, 13, 2.5, 2, '#5a554e'); LIN(d, 6, 12, 20, 9, '#3a2010', 2); LIN(d, 20, 12, 6, 9, '#3a2010', 2); for (let k = 0; k < 6; k++) R(d, 7 + k * 2.4, 10 + (k % 2), 2, 1, (k + f) % 3 ? '#ff5a1a' : '#ffb03f'); }, { n: 1, anim: 3, luz: [0.2, '#ff6a2a', 2.4] }],
    cristal: [18, 24, 1.0, (d, r, v) => { const c = v ? '#b98cff' : '#5ee0ff'; for (const [x, h, w] of [[9, 22, 4], [4, 14, 3], [14, 12, 3]]) { TRI(d, x - w, 24, x, 24 - h, x + w, 24, c); LIN(d, x - 1, 22, x - 1, 26 - h, claro(c, 0.6)); } }, { b: '#1a1030', n: 2, luz: [0.5, '#7fe8ff', 2.2] }],
    estalagmita: [16, 36, 2.2, (d, r) => { for (let y = 0; y < 36; y++) { const w = (y / 36) * 7; R(d, 8 - w, y, w, 1, '#7a6a5c'); R(d, 8, y, w, 1, '#5f5247'); } for (let i = 0; i < 4; i++) R(d, 5 + r() * 6, 8 + r() * 26, 1, 2, '#998675'); }, { b: '#241c16', n: 2 }],
    estalactita: [16, 36, 1.8, (d) => { for (let y = 0; y < 36; y++) { const w = ((36 - y) / 36) * 7; R(d, 8 - w, y, w, 1, '#7a6a5c'); R(d, 8, y, w, 1, '#5f5247'); } R(d, 7, 35, 2, 1, '#9fd8ff'); }, { b: '#241c16', n: 1, techo: true }],
    poste: [8, 30, 1.8, (d) => { R(d, 2, 0, 4, 30, '#7a5230'); R(d, 2, 0, 1, 30, '#93663d'); R(d, 1, 6, 6, 2, '#c9a97a'); R(d, 1, 22, 6, 8, 'rgba(255,255,255,.35)'); }, { b: '#2a1a0e', n: 1, agua: true }],
    barca: [56, 22, 0.9, (d, r, v) => { const c = v ? '#d9483b' : '#3b82c4'; for (let y = 0; y < 12; y++) { const w = 26 - (y * y) / 8; R(d, 28 - w, 6 + y, w * 2, 1, y < 3 ? c : y < 5 ? '#f4f0e6' : '#8a5c33'); } R(d, 10, 4, 36, 2, '#5a3a1e'); EL(d, 28, 19, 27, 2, 'rgba(255,255,255,.45)'); }, { b: '#1f140c', n: 2, agua: true }],
    barril: [16, 19, 0.9, (d) => { BOLA(d, 8, 10, 7, 9, '#9a6a3a', 0.25, 0.3); R(d, 1, 4, 14, 1, '#4b4f57'); R(d, 1, 15, 14, 1, '#4b4f57'); }, { b: '#2a1608', n: 1 }],
    cajas: [24, 22, 0.95, (d) => { R(d, 1, 8, 14, 14, '#b88a52'); R(d, 1, 8, 14, 2, '#d0a26a'); LIN(d, 1, 8, 15, 22, '#8a6338'); R(d, 12, 1, 11, 11, '#a87c48'); LIN(d, 12, 1, 23, 12, '#7f5a32'); }, { b: '#2f1f10', n: 1 }],
    cubeta: [12, 11, 0.4, (d) => { R(d, 1, 2, 10, 9, '#8f98a3'); R(d, 1, 2, 10, 2, '#4fa6d8'); R(d, 0, 1, 12, 1, '#6b737d'); }, { b: '#2a2f36', n: 1 }],
    mochilas: [34, 18, 0.7, (d) => { BOLA(d, 9, 10, 8, 8, '#d9483b', 0.3, 0.3); R(d, 4, 9, 10, 3, '#a8352c'); BOLA(d, 24, 11, 8, 7, '#3b82c4', 0.3, 0.3); R(d, 19, 10, 10, 3, '#2f6aa1'); }, { b: '#1f140c', n: 1 }],
    nieve_monton: [36, 12, 0.45, (d) => { BOLA(d, 12, 8, 11, 5, '#eef4fb', 0.4, 0.15); BOLA(d, 25, 8, 10, 4, '#e3ebf6', 0.4, 0.15); }, { b: '#a9b8cc', n: 1 }],
    concha: [10, 8, 0.15, (d, r, v) => { BOLA(d, 5, 4, 4, 3.5, v ? '#ffd1dc' : '#f4e2c4', 0.4, 0.2); for (let k = 0; k < 3; k++) LIN(d, 5, 7, 2 + k * 3, 1, '#c99a7a'); }, { b: '#7a5a48', n: 2 }],
    faro: [32, 96, 16, (d) => { for (let y = 20; y < 84; y++) { const w = 7 + (y - 20) * 0.08; R(d, 16 - w, y, w * 2, 1, Math.floor((y - 20) / 10) % 2 ? '#f4f0e6' : '#d9483b'); } R(d, 8, 12, 16, 9, '#3b3f47'); R(d, 10, 13, 12, 7, '#ffe680'); R(d, 6, 9, 20, 3, '#3b3f47'); TRI(d, 8, 9, 16, 1, 24, 9, '#d9483b'); BOLA(d, 16, 90, 15, 6, '#7f7972'); }, { b: '#1f2228', n: 1, luz: [7.5, '#fff1a8', 6] }],
    edificio: [50, 150, 48, (d, r, v) => {
      const c = ['#2d3250', '#3a2f4f', '#25324a', '#3d3a46'][v % 4]; const top = v % 2 ? 18 : 8;
      R(d, 4, top, 42, 150, c); R(d, 4, top, 3, 150, claro(c, 0.15)); R(d, 43, top, 3, 150, oscuro(c, 0.3)); if (v % 2) { R(d, 12, 6, 26, 12, c); R(d, 24, 0, 2, 6, '#8a8f99'); } else R(d, 10, 2, 30, 6, oscuro(c, 0.2));
      for (let y = top + 4; y < 148; y += 5) for (let x = 8; x < 42; x += 5) { const p = r(); R(d, x, y, 3, 3, p > 0.55 ? (p > 0.9 ? '#fff1c4' : '#ffd36b') : p > 0.4 ? '#6b7aa8' : oscuro(c, 0.35)); }
    }, { b: '#0d0f1a', n: 4 }],
    farola: [14, 46, 4.2, (d) => { R(d, 3, 6, 2, 40, '#2b2f37'); R(d, 3, 4, 8, 2, '#2b2f37'); R(d, 8, 6, 5, 3, '#ffe9a8'); R(d, 1, 44, 6, 2, '#2b2f37'); }, { b: '#0d0f14', n: 1, luz: [3.9, '#ffe2a0', 3.4] }],
    arbol_ciudad: [30, 46, 3.4, (d) => { R(d, 13, 24, 4, 22, '#5b3a1f'); BOLA(d, 15, 16, 13, 12, '#3f7a46', 0.3, 0.3); for (let i = 0; i < 8; i++) R(d, 5 + i * 3, 8 + (i % 3) * 5, 1, 1, '#ffe680'); }, { b: '#122016', n: 1 }],
    // muebles y cosas de adentro
    mesa: [40, 24, 0.85, (d) => { R(d, 2, 6, 36, 5, '#8a5a2f'); R(d, 2, 6, 36, 1, '#a8743f'); for (const x of [4, 33]) R(d, x, 11, 3, 13, '#6b4423'); for (const x of [10, 22]) { EL(d, x + 3, 5, 4, 1.5, '#f4f0e6'); EL(d, x + 3, 4, 3, 1, '#e0a050'); } R(d, 30, 1, 2, 5, '#f4f0e6'); R(d, 30, 0, 2, 1, '#ffd36b'); }, { b: '#2a1608', n: 1, luz: [1.0, '#ffd36b', 1.0] }],
    silla: [16, 26, 1.0, (d) => { R(d, 2, 0, 3, 26, '#7a5230'); R(d, 11, 0, 3, 26, '#7a5230'); R(d, 2, 3, 12, 2, '#93663d'); R(d, 2, 8, 12, 2, '#93663d'); R(d, 1, 14, 14, 3, '#a0703f'); R(d, 11, 17, 3, 9, '#6b4423'); }, { b: '#2a1608', n: 1 }],
    cama: [50, 28, 0.9, (d) => { R(d, 2, 4, 4, 24, '#c8ccd2'); R(d, 4, 12, 44, 10, '#f4f6f8'); R(d, 4, 12, 44, 2, '#ffffff'); R(d, 30, 12, 18, 10, '#bcd7f0'); BOLA(d, 12, 11, 7, 3, '#ffffff', 0.2, 0.15); R(d, 4, 22, 44, 3, '#9aa3ad'); for (const x of [5, 44]) R(d, x, 25, 2, 3, '#6b737d'); }, { b: '#4b5563', n: 1 }],
    silla_grande: [26, 34, 1.3, (d) => { R(d, 3, 2, 20, 18, '#3b82c4'); R(d, 3, 2, 20, 3, '#5aa0e0'); R(d, 1, 18, 24, 7, '#2f6aa1'); R(d, 0, 12, 4, 13, '#2f6aa1'); R(d, 22, 12, 4, 13, '#2f6aa1'); for (const x of [3, 21]) R(d, x, 25, 2, 9, '#4b5563'); }, { b: '#1b2a3a', n: 1 }],
    mesa_noche: [18, 20, 0.7, (d) => { R(d, 1, 6, 16, 14, '#d8dde3'); R(d, 3, 9, 12, 1, '#9aa3ad'); R(d, 6, 1, 6, 5, '#ff8fa0'); R(d, 8, 0, 2, 1, '#3f9a45'); }, { b: '#4b5563', n: 1 }],
    cortina: [40, 64, 2.4, (d) => { for (let x = 0; x < 40; x++) R(d, x, 2, 1, 62, x % 6 < 3 ? '#cfe3f2' : '#b9d3e8'); R(d, 0, 0, 40, 2, '#8a96a3'); }, { b: '#5a6a7a', n: 1 }],
    estante: [44, 56, 2.3, (d, r) => { R(d, 2, 0, 40, 56, '#6b4423'); for (let k = 0; k < 4; k++) { const y = 4 + k * 13; R(d, 4, y, 36, 10, '#3b2412'); for (let i = 0; i < 9; i++) { const c = ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22'][(i + k) % 6]; R(d, 5 + i * 4, y + 2 + (i % 3 === 0 ? 3 : 0), 3, 8 - (i % 3 === 0 ? 3 : 0), c); } } }, { b: '#1f1208', n: 1 }],
    telar: [44, 38, 1.6, (d) => { R(d, 3, 2, 3, 36, '#7a5230'); R(d, 38, 2, 3, 36, '#7a5230'); R(d, 3, 2, 38, 3, '#93663d'); for (let x = 7; x < 37; x++) for (let y = 6; y < 30; y++) R(d, x, y, 1, 1, ['#c0392b', '#f1c40f', '#2e86c1', '#27ae60'][(Math.floor(y / 4) + (x % 8 < 4 ? 0 : 1)) % 4]); R(d, 3, 30, 38, 3, '#93663d'); }, { b: '#2a1608', n: 1 }],
    olla: [24, 24, 0.75, (d, r, v, f) => { R(d, 2, 16, 20, 8, '#5a554e'); for (let k = 0; k < 3; k++) EL(d, 6 + k * 6 + (f % 2), 15, 2, 3, k % 2 ? '#ffd23f' : '#ff7a1a'); BOLA(d, 12, 9, 9, 7, '#3b3f47', 0.3, 0.3); EL(d, 12, 3, 9, 2, '#6b737d'); R(d, 9, 2, 6, 1, '#e8f4c8'); }, { b: '#15171c', n: 1, anim: 2, luz: [0.3, '#ff9a3c', 2.6] }],
    maquina: [44, 38, 1.3, (d) => { R(d, 6, 12, 32, 22, '#7c8a96'); R(d, 6, 12, 32, 3, '#9aa8b4'); BOLA(d, 14, 20, 6, 6, '#c9a227', 0.3, 0.3); EL(d, 14, 20, 2, 2, '#3b3f47'); BOLA(d, 31, 24, 5, 5, '#c9a227', 0.3, 0.3); R(d, 20, 2, 4, 10, '#5b6670'); R(d, 18, 0, 8, 3, '#3b3f47'); R(d, 24, 16, 6, 4, '#e8473b'); for (const x of [8, 34]) BOLA(d, x, 34, 4, 4, '#2b2f37'); }, { b: '#1b2026', n: 1 }],
    vehiculo: [64, 42, 1.5, (d) => { R(d, 10, 16, 44, 16, '#b07a45'); R(d, 10, 16, 44, 3, '#c98f55'); TRI(d, 30, 0, 30, 16, 50, 14, '#f4f0e6'); R(d, 29, 0, 2, 17, '#6b4423'); EL(d, 14, 14, 5, 2, '#8f98a3'); BOLA(d, 18, 34, 7, 7, '#2b2f37', 0.3, 0.2); BOLA(d, 46, 35, 5, 5, '#2b2f37', 0.3, 0.2); EL(d, 18, 34, 2, 2, '#c9a227'); EL(d, 46, 35, 2, 2, '#c9a227'); }, { b: '#1f140c', n: 1 }],
    rueda: [20, 20, 0.7, (d) => { BOLA(d, 10, 10, 9, 9, '#5a554e'); EL(d, 10, 10, 6, 6, 'rgba(0,0,0,0)'); d.clearRect(5, 5, 10, 10); for (let a = 0; a < 6; a++) LIN(d, 10, 10, 10 + Math.cos(a) * 8, 10 + Math.sin(a) * 8, '#7a746c'); EL(d, 10, 14, 4, 2, '#4f9a45'); }, { b: '#24201c', n: 1 }],
    banco: [52, 18, 0.55, (d) => { for (let k = 0; k < 4; k++) R(d, 2 + k * 12, 2, 11, 9, '#3a4352'); R(d, 0, 10, 52, 3, '#6b7480'); for (const x of [4, 46]) R(d, x, 13, 2, 5, '#4b5563'); }, { b: '#11161d', n: 1 }],
    maletas: [26, 22, 0.75, (d) => { R(d, 1, 6, 13, 16, '#d9483b'); R(d, 5, 3, 5, 3, '#3b3f47'); R(d, 14, 10, 11, 12, '#3b82c4'); R(d, 17, 8, 5, 2, '#3b3f47'); R(d, 1, 12, 13, 1, '#a8352c'); }, { b: '#1b1f26', n: 1 }],
    planta: [18, 28, 1.0, (d) => { R(d, 4, 18, 10, 10, '#c97f4f'); R(d, 3, 17, 12, 2, '#a8653a'); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.45; LIN(d, 9, 18, 9 + Math.cos(a) * 9, 17 + Math.sin(a) * 15, k % 2 ? '#3f9a45' : '#5cbf55', 2); } }, { b: '#1f2a14', n: 1 }],
    asiento: [22, 30, 1.15, (d) => { R(d, 3, 0, 16, 20, '#3b5aa8'); R(d, 3, 0, 16, 5, '#e8edf2'); R(d, 1, 18, 20, 7, '#2f4a8c'); R(d, 4, 25, 2, 5, '#6b737d'); R(d, 16, 25, 2, 5, '#6b737d'); }, { b: '#11182a', n: 1 }],
    lampara_techo: [14, 18, 0.55, (d) => { R(d, 6, 0, 2, 7, '#3a2a1a'); TRI(d, 1, 14, 7, 6, 13, 14, '#8a5a2f'); R(d, 4, 14, 6, 3, '#ffe680'); }, { b: '#1f1208', n: 1, techo: true, luz: [-0.45, '#ffd36b', 2.6] }],
    baul: [30, 20, 0.7, (d) => { R(d, 2, 6, 26, 14, '#7a5230'); BOLA(d, 15, 6, 13, 4, '#8a5c33', 0.3, 0.2); R(d, 2, 10, 26, 2, '#c9a227'); R(d, 13, 9, 4, 5, '#c9a227'); }, { b: '#24160a', n: 1 }],
    vela: [8, 14, 0.32, (d, r, v, f) => { R(d, 2, 6, 4, 8, '#f4ead2'); R(d, 2, 6, 1, 8, '#ffffff'); R(d, 3, 4, 1, 2, '#3a2a1a'); EL(d, 3.5 + (f % 2 ? 0.5 : 0), 2, 1.5, 2.2, '#ffb02e'); R(d, 3, 2, 1, 1, '#fff6c8'); R(d, 1, 13, 6, 1, '#c9b384'); }, { b: '#3a2a1a', n: 1, anim: 2, luz: [0.28, '#ffc45c', 1.8] }],
    buzon: [12, 24, 1.1, (d, r, v) => { R(d, 5, 10, 2, 14, '#3b3f47'); BOLA(d, 6, 6, 5, 4.5, ['#2f6fd6', '#c0392b', '#3f8a5a'][v % 3], 0.3, 0.3); R(d, 2, 6, 8, 1, '#1b1f26'); R(d, 10, 1, 1, 5, '#e8473b'); R(d, 10, 1, 2, 2, '#e8473b'); }, { b: '#11141a', n: 3 }],
    arbol_seco: [44, 60, 5.5, (d, r) => { R(d, 20, 24, 5, 36, '#6b5a48'); R(d, 20, 24, 1, 36, '#857059'); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, l = 10 + r() * 12; let x = 22, y = 26 + r() * 10; for (let j = 0; j < l; j++) { x += Math.cos(a); y += Math.sin(a) * 0.9; R(d, x, y, 2, 2, '#6b5a48'); if (j > 5 && j % 4 === 0) LIN(d, x, y, x + (r() - 0.5) * 8, y - 4 - r() * 4, '#6b5a48'); } } }, { b: '#2a221a', n: 2 }],
    mirador_madera: [36, 80, 8, (d) => { for (const x of [6, 28]) R(d, x, 20, 3, 60, '#7a5230'); for (let y = 28; y < 78; y += 12) { LIN(d, 7, y, 29, y + 10, '#5a3a1e'); LIN(d, 29, y, 7, y + 10, '#5a3a1e'); } R(d, 2, 14, 32, 6, '#8a5c33'); R(d, 2, 10, 2, 6, '#7a5230'); R(d, 32, 10, 2, 6, '#7a5230'); R(d, 2, 10, 32, 1, '#7a5230'); TRI(d, 0, 10, 18, 0, 36, 10, '#c0392b'); }, { b: '#24160a', n: 1 }],
    banderines: [60, 14, 2.6, (d) => { for (let i = 0; i < 60; i++) R(d, i, 2 + Math.sin((i / 59) * Math.PI) * 4, 1, 1, '#5a3a1e'); for (let k = 0; k < 7; k++) { const x = 4 + k * 8, y = 3 + Math.sin(((x) / 59) * Math.PI) * 4; TRI(d, x, y, x + 6, y, x + 3, y + 7, ['#e8473b', '#ffb02e', '#3f9a45', '#2f6fd6'][k % 4]); } }, { n: 1, elev: 3.2 }],
    // hitos grandes (al fondo, se acercan despacio)
    roble: [140, 150, 22, (d, r) => {
      R(d, 58, 60, 26, 90, '#6b4423'); R(d, 58, 60, 6, 90, '#87593a'); R(d, 78, 60, 6, 90, '#4f311a'); TRI(d, 58, 128, 36, 150, 60, 150, '#5a3a1e'); TRI(d, 84, 128, 106, 150, 82, 150, '#4f311a');
      for (let i = 0; i < 18; i++) BOLA(d, 18 + r() * 104, 14 + r() * 56, 14 + r() * 10, 11 + r() * 7, ['#2f6b33', '#4f9a45', '#5aa84a'][i % 3], 0.3, 0.3);
      for (const [x, y] of [[34, 52], [92, 40], [60, 24]]) { R(d, x, y, 22, 14, '#a0703f'); for (let k = 0; k < 14; k++) { const w = (k / 14) * 13; R(d, x + 11 - w, y - 12 + k, w * 2, 1, '#8a3a2a'); } R(d, x + 4, y + 4, 6, 6, '#ffd36b'); R(d, x + 14, y + 6, 5, 8, '#4a2c18'); R(d, x - 4, y + 14, 30, 2, '#7a5230'); }
      for (let k = 0; k < 10; k++) { const x = 20 + r() * 100, y = 40 + r() * 40; R(d, x, y - 4, 1, 4, '#3a2a1a'); BOLA(d, x, y + 2, 2.5, 3, k % 2 ? '#ffb02e' : '#e8473b', 0.4, 0.2); }
      for (let y = 60; y < 150; y += 4) R(d, 86, y, 6, 1, '#93663d'); R(d, 86, 60, 1, 90, '#7a5230'); R(d, 91, 60, 1, 90, '#7a5230');
    }, { b: '#1a2a14', n: 1, luz: [11, '#ffc45c', 9] }],
    cascada: [70, 90, 10, (d, r, v, f) => {
      BOLA(d, 12, 40, 14, 40, '#7f7972', 0.3, 0.35); BOLA(d, 58, 42, 14, 40, '#857f77', 0.3, 0.35); EL(d, 12, 4, 12, 3, '#5f8f3a'); EL(d, 58, 5, 12, 3, '#5f8f3a');
      for (let x = 22; x < 48; x++) for (let y = 0; y < 82; y++) { const k = (y + f * 4 + (x % 5) * 3) % 12; R(d, x, y, 1, 1, k < 2 ? '#ffffff' : k < 6 ? '#bfe8ff' : '#8fd3ff'); }
      for (let i = 0; i < 9; i++) BOLA(d, 20 + i * 4, 84 + (i % 2), 5, 3, '#ffffff', 0.1, 0.1);
    }, { b: '#2b2f37', n: 1, anim: 3 }],
    roca_estrella: [80, 66, 6.5, (d) => { BOLA(d, 40, 38, 38, 27, '#9a948c', 0.35, 0.35); LIN(d, 20, 30, 30, 50, '#7a746c'); EL(d, 40, 14, 22, 4, '#6c9a45'); for (let a = 0; a < 5; a++) { const t = (a / 5) * 6.28 - 1.57; LIN(d, 40, 34, 40 + Math.cos(t) * 9, 34 + Math.sin(t) * 9, '#4f4a44', 2); LIN(d, 40 + Math.cos(t) * 9, 34 + Math.sin(t) * 9, 40 + Math.cos(t + 0.63) * 4, 34 + Math.sin(t + 0.63) * 4, '#4f4a44', 2); } }, { b: '#3a3632', n: 1 }],
    arbol_red: [80, 96, 10, (d, r) => { R(d, 34, 44, 12, 52, '#6b4423'); for (let i = 0; i < 12; i++) BOLA(d, 10 + r() * 60, 12 + r() * 34, 12 + r() * 6, 9 + r() * 5, ['#2f6b33', '#4f9a45', '#5aa84a'][i % 3]); for (let k = 0; k < 7; k++) { LIN(d, 22 + k * 5, 44, 26 + k * 4, 70, '#e8e2d0'); LIN(d, 18, 50 + k * 3, 62, 48 + k * 3, '#e8e2d0'); } BOLA(d, 44, 60, 4, 4, '#c7702a'); R(d, 49, 56, 5, 6, '#c7702a'); }, { b: '#1a2a14', n: 1 }],
    arbol_urraca: [80, 96, 10, (d, r) => { R(d, 34, 40, 12, 56, '#6b4423'); for (let i = 0; i < 12; i++) BOLA(d, 10 + r() * 60, 12 + r() * 30, 12 + r() * 6, 9 + r() * 5, ['#2f6b33', '#4f9a45', '#5aa84a'][i % 3]); EL(d, 40, 40, 12, 5, '#8a6038'); for (let i = 0; i < 6; i++) R(d, 32 + r() * 16, 34 + r() * 4, 2, 2, ['#ffd36b', '#e8f4ff', '#c9a227'][i % 3]); BOLA(d, 46, 36, 5, 4, '#2c2e3a'); }, { b: '#1a2a14', n: 1 }],
    arbol_rayo: [80, 92, 9, (d) => { R(d, 26, 30, 10, 62, '#4a3626'); R(d, 42, 26, 10, 66, '#4a3626'); TRI(d, 26, 30, 30, 4, 36, 30, '#3b2a1e'); TRI(d, 42, 26, 50, 0, 52, 26, '#3b2a1e'); R(d, 34, 50, 10, 42, '#2a1e16'); LIN(d, 30, 10, 34, 40, '#ffe680'); for (const [x, y] of [[20, 20], [58, 16]]) BOLA(d, x, y, 10, 7, '#4f9a45'); }, { b: '#1a140e', n: 1 }],
    mirador_cima: [100, 60, 9, (d) => { BOLA(d, 50, 44, 50, 26, '#8d8780', 0.35, 0.3); EL(d, 50, 20, 36, 6, '#6cbd57'); R(d, 62, 0, 2, 22, '#6b4423'); R(d, 64, 1, 12, 8, '#e8473b'); }, { b: '#2f2b26', n: 1 }],
    torre_bruna: [50, 110, 20, (d) => { R(d, 12, 18, 26, 84, '#8d8780'); for (let y = 20; y < 100; y += 6) R(d, 12, y, 26, 1, '#6b665f'); R(d, 8, 12, 34, 8, '#6b665f'); TRI(d, 6, 12, 25, 0, 44, 12, '#3b3f47'); for (const y of [30, 52, 74]) R(d, 22, y, 6, 9, '#ffd36b'); BOLA(d, 25, 104, 24, 7, '#7f7972'); }, { b: '#1f2228', n: 1, luz: [12, '#ffd36b', 3] }],
    barco_grande: [90, 70, 12, (d) => { for (let y = 0; y < 22; y++) { const w = 42 - (y * y) / 18; R(d, 45 - w, 44 + y, w * 2, 1, y < 4 ? '#f4f0e6' : '#3b3f47'); } R(d, 44, 4, 3, 42, '#6b4423'); TRI(d, 47, 6, 47, 40, 80, 38, '#f4f0e6'); TRI(d, 43, 10, 43, 40, 16, 38, '#e8e2d0'); R(d, 20, 48, 50, 2, '#d9483b'); }, { b: '#11141a', n: 1, agua: true }],
    avion: [120, 50, 9, (d) => { EL(d, 60, 26, 54, 9, '#f4f6f8'); EL(d, 60, 30, 54, 5, '#dfe5ec'); TRI(d, 40, 26, 74, 26, 30, 46, '#c8d0da'); TRI(d, 100, 24, 116, 24, 116, 4, '#3b82c4'); for (let x = 22; x < 100; x += 6) R(d, x, 22, 3, 3, '#2b3a55'); R(d, 6, 24, 8, 4, '#2b3a55'); R(d, 14, 33, 92, 2, '#3b82c4'); }, { b: '#2b3340', n: 1 }],
    copa: [90, 40, 4, (d, r) => { for (let i = 0; i < 12; i++) BOLA(d, 6 + r() * 78, 10 + r() * 24, 10 + r() * 6, 7 + r() * 4, ['#1f4a2a', '#2f6b33', '#24583a'][i % 3], 0.2, 0.3); for (let i = 0; i < 6; i++) { const x = 8 + r() * 74, y = 10 + r() * 20; BOLA(d, x, y, 2, 2.5, '#ffb02e', 0.4, 0.2); } }, { b: '#0f2014', n: 1, luz: [2, '#ffb45c', 4] }],
  };
  const sprCache = new Map();
  function sprite(nom, v = 0, f = 0, op = {}) {
    const k = `${nom}|${v}|${f}|${op.nieve ? 1 : 0}`; let c = sprCache.get(k); if (c) return c;
    const def = SPR[nom]; if (!def) return null; const [w, h, , pinta, o = {}] = def; const [cv, d] = lienzo(w, h);
    let sem = h2(v * 31 + 7, nom.length * 13 + 1) * 1e6; const rnd = () => { sem = (sem * 9301 + 49297) % 233280; return sem / 233280; };
    try { pinta(d, rnd, v, f, op); } catch (e) { console.error('sprite', nom, e); }
    duro(cv); if (o.b) borde(cv, o.b); sprCache.set(k, cv); return cv;
  }
  const silCache = new Map();
  function silueta(c, color) { const k = c; let m = silCache.get(k); if (!m) { m = new Map(); silCache.set(k, m); } let s = m.get(color); if (s) return s; const [cv, d] = lienzo(c.width, c.height); d.drawImage(c, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = color; d.fillRect(0, 0, c.width, c.height); m.set(color, cv); return cv; }

  // ================== DECORACIÓN DE PAREDES (se pintan dentro de la textura de la pared) ==================
  const DECO = {
    mapa: [40, 30, (d, r) => { R(d, 0, 0, 40, 30, '#e8d6a8'); R(d, 0, 0, 40, 1, '#c9b384'); for (let i = 0; i < 40; i++) R(d, 2 + r() * 36, 2 + r() * 26, 2, 1, r() > 0.5 ? '#8fc28a' : '#7fb2d8'); for (let k = 0; k < 14; k++) R(d, 6 + k * 2.2, 22 - Math.sin(k * 0.6) * 9, 1, 1, '#c0392b'); LIN(d, 33, 7, 36, 10, '#c0392b'); LIN(d, 36, 7, 33, 10, '#c0392b'); }],
    mapas: [48, 34, (d, r) => { for (let k = 0; k < 4; k++) { const x = (k % 2) * 24 + 1, y = Math.floor(k / 2) * 17 + 1; R(d, x, y, 22, 15, ['#e8d6a8', '#efe0b8', '#dcc898', '#e8d6a8'][k]); for (let i = 0; i < 9; i++) R(d, x + 1 + r() * 19, y + 1 + r() * 12, 2, 1, r() > 0.5 ? '#8fc28a' : '#7fb2d8'); LIN(d, x + 3, y + 12, x + 18, y + 3, '#c0392b'); } }],
    retrato: [52, 34, (d) => { R(d, 0, 0, 52, 34, '#c9a227'); R(d, 2, 2, 48, 30, '#f0d9a8'); R(d, 2, 22, 48, 10, '#9fc28a'); const cs = ['#c7702a', '#8f949c', '#2c2e3a', '#8cbf72', '#d9b68e', '#e8792f']; for (let k = 0; k < 6; k++) { BOLA(d, 7 + k * 6.6, 20, 2.6, 2.6, cs[k], 0.2, 0.2); R(d, 5 + k * 6.6, 22, 4, 6, cs[k]); } R(d, 46, 10, 2, 18, '#8796ab'); BOLA(d, 47, 9, 2.5, 2.5, '#8796ab'); LIN(d, 49, 9, 52, 11, '#e0a83a'); for (let a = 0; a < 5; a++) { const t = (a / 5) * 6.28 - 1.57; LIN(d, 26, 8, 26 + Math.cos(t) * 3, 8 + Math.sin(t) * 3, '#c0392b'); } }],
    cuadro: [30, 22, (d) => { R(d, 0, 0, 30, 22, '#7a5230'); R(d, 2, 2, 26, 18, '#8fd0ff'); R(d, 2, 12, 26, 8, '#6cbd57'); BOLA(d, 10, 11, 5, 4, '#4f9a45'); R(d, 21, 5, 4, 4, '#ffd84a'); }],
    estante_pared: [44, 30, (d) => { for (let k = 0; k < 2; k++) { const y = 12 + k * 15; R(d, 0, y, 44, 3, '#7a5230'); for (let i = 0; i < 6; i++) { const c = ['#c97f4f', '#3b82c4', '#e8e2d0', '#6cbd57', '#d9483b', '#c9a227'][(i + k) % 6]; BOLA(d, 4 + i * 7, y - 4, 2.5, 4, c, 0.4, 0.2); } } }],
    herramientas: [46, 30, (d) => { R(d, 0, 0, 46, 30, '#b07a45'); for (let i = 0; i < 40; i++) R(d, 2 + (i % 10) * 4.4, 2 + Math.floor(i / 10) * 7, 1, 1, '#5a3a1e'); LIN(d, 6, 4, 6, 20, '#8f98a3', 2); R(d, 3, 4, 7, 3, '#5b6670'); LIN(d, 16, 4, 20, 22, '#c9a227', 2); BOLA(d, 30, 12, 6, 6, '#8f98a3'); d.clearRect(27, 9, 6, 6); LIN(d, 40, 4, 40, 24, '#6b4423', 2); R(d, 37, 4, 7, 4, '#5b6670'); }],
    ventana: [26, 30, (d, r, o) => { R(d, 0, 0, 26, 30, '#5a3a1e'); const [a, b] = o.afuera; for (let y = 2; y < 28; y++) R(d, 2, y, 22, 1, css(mezcla(hx(a), hx(b), (y - 2) / 26))); if (o.lluvia) for (let i = 0; i < 14; i++) R(d, 3 + r() * 20, 3 + r() * 22, 1, 3, '#cfe0ef'); if (o.estrellas) for (let i = 0; i < 9; i++) R(d, 3 + r() * 20, 3 + r() * 16, 1, 1, '#ffffff'); if (o.nieve) for (let i = 0; i < 14; i++) R(d, 3 + r() * 20, 3 + r() * 22, 1, 1, '#ffffff'); if (o.campo) { R(d, 2, 20, 22, 8, '#5aa84a'); BOLA(d, 8, 19, 5, 4, '#3f8a46'); } R(d, 12, 2, 2, 26, '#5a3a1e'); R(d, 2, 14, 22, 2, '#5a3a1e'); R(d, 0, 27, 26, 3, '#7a5230'); }],
    ventana_redonda: [40, 40, (d, r, o) => { const [a, b] = o.afuera; for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const dd = Math.hypot(x - 19.5, y - 19.5); if (dd > 19.5) continue; R(d, x, y, 1, 1, dd > 16.5 ? '#5a3a1e' : css(mezcla(hx(a), hx(b), y / 40))); } for (let i = 0; i < 16; i++) { const x = 6 + r() * 28, y = 6 + r() * 20; if (Math.hypot(x - 20, y - 20) < 15) R(d, x, y, 1, 1, i % 4 ? '#ffffff' : '#fff1a8'); } R(d, 19, 3, 2, 34, '#5a3a1e'); R(d, 3, 19, 34, 2, '#5a3a1e'); }],
    ventana_avion: [16, 22, (d, r) => { for (let y = 0; y < 22; y++) for (let x = 0; x < 16; x++) { const dd = Math.hypot((x - 7.5) / 7.5, (y - 10.5) / 10.5); if (dd > 1) continue; R(d, x, y, 1, 1, dd > 0.8 ? '#c8d0da' : y < 13 ? '#7fc4f5' : '#f4f8ff'); } }],
    chimenea: [44, 40, (d) => { R(d, 0, 0, 44, 40, '#8d8780'); for (let y = 0; y < 40; y += 5) for (let x = (y / 5) % 2 ? 0 : 5; x < 44; x += 10) R(d, x, y, 9, 4, '#9c958a'); R(d, 8, 16, 28, 24, '#1f1410'); EL(d, 22, 34, 10, 6, '#ff7a1a'); EL(d, 22, 36, 7, 4, '#ffd23f'); LIN(d, 12, 38, 32, 36, '#5a3a1e', 2); R(d, 0, 12, 44, 4, '#6b4423'); }],
    tapiz: [30, 40, (d) => { for (let y = 0; y < 40; y++) for (let x = 0; x < 30; x++) R(d, x, y, 1, 1, ['#c0392b', '#f1c40f', '#2e86c1', '#27ae60', '#e67e22'][(Math.floor(y / 5) + (Math.abs(x - 15) + y) % 10 < 5 ? 0 : 2) % 5]); for (let x = 0; x < 30; x += 3) R(d, x, 39, 1, 1, '#f4f0e6'); }],
    rayas: [60, 24, (d) => { for (let k = 0; k < 22; k++) { const g = Math.floor(k / 5), j = k % 5; const x = 3 + g * 13 + j * 2.2; if (j === 4) LIN(d, x - 9, 6, x, 18, '#e8e2d0'); else R(d, x, 5, 1, 14, '#e8e2d0'); } }],
    pantalla: [64, 30, (d) => { R(d, 0, 0, 64, 30, '#11161d'); R(d, 0, 0, 64, 2, '#3b3f47'); const f = ['NEW YORK  ON TIME', 'PARIS     08:10', 'TOKYO     09:45', 'MADRID    11:20']; for (let k = 0; k < 4; k++) for (let i = 0; i < f[k].length; i++) if (f[k][i] !== ' ') R(d, 3 + i * 3.4, 5 + k * 6, 2, 3, k ? '#ffd36b' : '#7dff9a'); }],
    reloj: [16, 16, (d) => { BOLA(d, 8, 8, 7, 7, '#f4f0e6', 0.1, 0.15); LIN(d, 8, 8, 8, 3, '#3b3f47'); LIN(d, 8, 8, 11, 9, '#3b3f47'); }],
    cartas: [48, 30, (d, r) => { for (let k = 0; k < 3; k++) { const y = 3 + k * 10; for (let i = 0; i < 48; i++) R(d, i, y + Math.sin((i / 47) * Math.PI) * 2, 1, 1, '#8a6a48'); for (let i = 0; i < 6; i++) { const x = 3 + i * 7.5 + (k % 2) * 3, yy = y + Math.sin((x / 47) * Math.PI) * 2 + 1; R(d, x, yy, 6, 5, r() > 0.3 ? '#efe4c8' : '#e8d6a8'); R(d, x, yy, 6, 1, '#c9b384'); LIN(d, x, yy + 1, x + 3, yy + 3, '#c9b384'); LIN(d, x + 6, yy + 1, x + 3, yy + 3, '#c9b384'); if (r() > 0.6) R(d, x + 2, yy + 3, 2, 1, '#c0392b'); } } }],
    ventana_ciudad: [60, 40, (d, r) => { R(d, 0, 0, 60, 40, '#3b2a1e'); for (let y = 2; y < 38; y++) R(d, 2, y, 56, 1, css(mezcla(hx('#0b1030'), hx('#5a3a7a'), y / 38))); for (let i = 0; i < 12; i++) R(d, 3 + r() * 54, 3 + r() * 10, 1, 1, '#ffffff'); for (let k = 0; k < 11; k++) { const x = 2 + k * 5.2, h = 8 + r() * 22; R(d, x, 38 - h, 5, h, k % 2 ? '#1b1840' : '#24204e'); for (let y = 38 - h + 2; y < 37; y += 3) for (let xx = x + 1; xx < x + 4; xx += 2) if (r() > 0.45) R(d, xx, y, 1, 1, r() > 0.8 ? '#fff1c4' : '#ffd36b'); } R(d, 29, 2, 2, 36, '#3b2a1e'); R(d, 2, 19, 56, 2, '#3b2a1e'); R(d, 0, 37, 60, 3, '#5a3a1e'); }],
    puerta: [24, 44, (d) => { R(d, 0, 0, 24, 44, '#6b4423'); R(d, 2, 2, 20, 42, '#8a5a2f'); R(d, 4, 4, 7, 16, '#7a5230'); R(d, 13, 4, 7, 16, '#7a5230'); R(d, 4, 24, 7, 16, '#7a5230'); R(d, 13, 24, 7, 16, '#7a5230'); R(d, 18, 22, 2, 3, '#c9a227'); }],
  };
  const decoCache = new Map();
  function decoTex(nom, op) {
    const k = nom + '|' + (op.afuera || []).join() + (op.lluvia ? 'l' : '') + (op.estrellas ? 'e' : '') + (op.nieve ? 'n' : '') + (op.campo ? 'c' : ''); let t = decoCache.get(k); if (t) return t;
    const def = DECO[nom]; if (!def) return null; const [cv, d] = lienzo(def[0], def[1]); let sem = 12345; const rnd = () => { sem = (sem * 9301 + 49297) % 233280; return sem / 233280; };
    def[2](d, rnd, op); t = { w: cv.width, h: cv.height, px: new Uint32Array(d.getImageData(0, 0, cv.width, cv.height).data.buffer.slice(0)) }; decoCache.set(k, t); return t;
  }

  // ================== PERSONAJES PIXELADOS (mismo estilo de caricatura que Peach) ==================
  const BORDE_PJ = '#24120a';
  const PJD = {
    finn: { alto: 0.95, c: '#e8792f', cl: '#fff3e2', os: '#4a2511', orejas: 'punta', hocico: 'zorro', cola: 'zorro', ropa: 'chaleco', rc: '#2f6fd6', rc2: '#f4c542' },
    mimo: { alto: 0.88, c: '#8f949c', cl: '#e3e5e8', os: '#3b3f47', orejas: 'redonda', hocico: 'mapache', cola: 'anillos', ropa: 'goggles', rc: '#7c4dcc', rc2: '#c99a3a' },
    nox: { alto: 0.92, c: '#2c2e3a', cl: '#4a4e60', os: '#15161d', orejas: 'punta', hocico: 'gato', cola: 'gato', ropa: 'capa', rc: '#4c2a85', rc2: '#f1c84b', ojo: '#d4f56b', ojoGrande: true },
    oldo: { alto: 1.0, c: '#8cbf72', cl: '#c9e3b3', os: '#4c7a3a', tipo: 'tortuga', hocico: 'tortuga', ropa: 'lentes', rc: '#c99a3a', capa: '#3f7d4a' },
    lumo: { alto: 0.9, c: '#d9b68e', cl: '#fbf0e0', os: '#8a6a48', orejas: 'larga', hocico: 'conejo', cola: 'pompon', ropa: 'sombrero', rc: '#e8c766', rc2: '#d64545' },
    bruna: { alto: 1.5, c: '#8796ab', cl: '#c6cfdb', os: '#56637a', tipo: 'garza', ropa: 'abrigo', rc: '#3e4655', rc2: '#c9a227', pico: '#e0a83a' },
    garceta: { alto: 0.95, c: '#eef1f4', cl: '#ffffff', os: '#b9c3cf', tipo: 'garza', pico: '#e7b23c' },
    urraca: { alto: 0.55, c: '#22252e', cl: '#f2f2f2', os: '#0f1116', tipo: 'ave', pico: '#3b3b3b', rc: '#2f5fa8' },
    tejona: { alto: 0.88, c: '#8b8d92', cl: '#f2f2f2', os: '#2a2b30', orejas: 'chica', hocico: 'tejon', ropa: 'delantal', rc: '#d9772b' },
    crias: { alto: 0.95, c: '#8b8d92', cl: '#f2f2f2', os: '#2a2b30', orejas: 'chica', hocico: 'tejon', multi: 3 },
    jaguar: { alto: 1.2, c: '#e2a23b', cl: '#fff1d6', os: '#3a2410', orejas: 'redonda', hocico: 'felino', cola: 'manchas', manchas: true },
    topo: { alto: 0.8, c: '#5d4838', cl: '#7a6150', os: '#3a2b20', hocico: 'topo', manos: '#f3a3b0' },
    topoc: { alto: 0.8, c: '#5d4838', cl: '#7a6150', os: '#3a2b20', hocico: 'topo', manos: '#f3a3b0', ropa: 'chef', rc: '#ffffff' },
    tejedor: { alto: 1.0, c: '#efe5cf', cl: '#ffffff', os: '#b9a98a', orejas: 'cabra', cuernos: '#9b7a54', hocico: 'cabra', ropa: 'poncho', rc: '#c0392b', rc2: '#f1c40f', rc3: '#2e86c1' },
    marinero: { alto: 1.0, c: '#7d91a6', cl: '#b9c7d5', os: '#4b5b6c', hocico: 'foca', ropa: 'marinero', rc: '#1f3a68', rc2: '#ffffff', guino: true },
    ardilla: { alto: 0.62, c: '#c7702a', cl: '#fbe3c4', os: '#7a3e12', orejas: 'mechon', hocico: 'ardilla', cola: 'ardilla' },
    guardia: { alto: 1.05, c: '#5a3d2b', cl: '#8a6450', os: '#2f1f15', orejas: 'punta', hocico: 'jabali', ropa: 'gorra', rc: '#7f1d1d', rc2: '#1f2937' },
  };
  M.PJD = PJD;
  function ojos(d, e, x1, x2, y, emo, cerrado, D) {
    const ojo = D.ojo && emo !== 'miedo' ? D.ojo : '#120a06', big = D.ojoGrande;
    const normal = (x, i) => { if (big) { R(d, x - 2, y - 2, 4, 5, ojo); R(d, x - 0.5, y - 2, 1, 5, '#120a06'); R(d, x - 2, y - 2, 1, 1, '#ffffff'); } else { R(d, x - 1.5, y - 2, 3, 4, ojo); R(d, x - 1, y - 2, 1, 1, '#ffffff'); } };
    const linea = (x) => R(d, x - 2, y, 4, 1, '#120a06');
    const arco = (x) => { R(d, x - 2, y, 1, 1, '#120a06'); R(d, x - 1, y - 1, 2, 1, '#120a06'); R(d, x + 1, y, 1, 1, '#120a06'); };
    const ceja = (x, s, alto) => { R(d, x - 2, y - 4 - (s > 0 ? 0 : alto), 2, 1, '#120a06'); R(d, x, y - 4 - (s > 0 ? alto : 0), 2, 1, '#120a06'); };
    for (const [x, i] of [[x1, 0], [x2, 1]]) {
      if (cerrado || emo === 'sueno') { linea(x); continue; }
      if (D.guino && i === 0 && !emo) { R(d, x - 2, y, 4, 1, '#120a06'); R(d, x - 1, y - 1, 2, 1, '#120a06'); continue; }
      if (emo === 'feliz' || emo === 'risa' || emo === 'orgullo') arco(x);
      else if (emo === 'llora') { arco(x); R(d, x - 1, y + 2, 1, 3, '#5ec8ff'); R(d, x - 1, y + 6, 1, 1, '#5ec8ff'); }
      else if (emo === 'amor') { R(d, x - 2, y - 2, 2, 2, '#ef2f5c'); R(d, x + 1, y - 2, 2, 2, '#ef2f5c'); R(d, x - 2, y - 1, 5, 2, '#ef2f5c'); R(d, x - 1, y + 1, 3, 1, '#ef2f5c'); R(d, x, y + 2, 1, 1, '#ef2f5c'); }
      else if (emo === 'sorpresa') { R(d, x - 2, y - 3, 5, 6, '#ffffff'); R(d, x - 1, y - 2, 3, 4, '#120a06'); R(d, x - 1, y - 2, 1, 1, '#ffffff'); }
      else if (emo === 'miedo') { R(d, x - 2, y - 2, 4, 5, '#ffffff'); R(d, x - 1, y - 1, 2, 2, '#120a06'); }
      else normal(x, i);
      if (emo === 'triste' || emo === 'pena' || emo === 'llora' || emo === 'miedo') ceja(x, i ? 1 : -1, 1);
      if (emo === 'enojo') ceja(x, i ? -1 : 1, 2);
      if (emo === 'duda' && i) ceja(x, 0, 2);
    }
    if (emo === 'miedo') { R(d, x2 + 5, y - 6, 1, 2, '#5ec8ff'); R(d, x2 + 4, y - 4, 3, 2, '#5ec8ff'); }
  }
  function boca(d, x, y, emo, abre) {
    const B = '#120a06';
    if (abre) { R(d, x - 2, y - 1, 5, 3 + abre, B); R(d, x - 1, y + abre, 3, 1, '#ff7b86'); return; }
    if (emo === 'risa') { R(d, x - 3, y - 1, 7, 4, B); R(d, x - 2, y + 1, 5, 2, '#ff7b86'); return; }
    if (emo === 'feliz' || emo === 'amor' || emo === 'orgullo' || !emo) { R(d, x - 2, y, 1, 1, B); R(d, x - 1, y + 1, 3, 1, B); R(d, x + 2, y, 1, 1, B); return; }
    if (emo === 'triste' || emo === 'pena' || emo === 'enojo' || emo === 'llora') { R(d, x - 2, y + 1, 1, 1, B); R(d, x - 1, y, 3, 1, B); R(d, x + 2, y + 1, 1, 1, B); return; }
    if (emo === 'sorpresa') { R(d, x - 1, y - 1, 3, 3, B); return; }
    if (emo === 'miedo') { R(d, x - 3, y + 1, 1, 1, B); R(d, x - 2, y, 1, 1, B); R(d, x - 1, y + 1, 1, 1, B); R(d, x, y, 1, 1, B); R(d, x + 1, y + 1, 1, 1, B); R(d, x + 2, y, 1, 1, B); return; }
    if (emo === 'duda') { R(d, x - 1, y, 3, 1, B); R(d, x + 2, y - 1, 1, 1, B); return; }
    if (emo === 'sueno') { R(d, x - 1, y, 2, 2, B); }
  }
  function pintaPj(D, vista, emo, cerrado, abre, paso) {
    const [cv, d] = lienzo(64, 84), fr = vista === 'f', sw = [0, 1, 0, -1][paso % 4];
    const c = D.c, cl = D.cl, os = D.os;
    if (D.tipo === 'garza' || D.tipo === 'ave') return pintaAve(D, vista, emo, cerrado, abre, paso);
    const hy = 30, by = 60;
    // atrás: cola y capa
    const cola = () => {
      if (D.cola === 'zorro') { BOLA(d, 50, 62, 7, 11, c, 0.3, 0.3); EL(d, 54, 54, 4, 4, cl); }
      if (D.cola === 'anillos') for (let k = 0; k < 5; k++) BOLA(d, 46 + k * 2.4, 68 - k * 4, 4, 3, k % 2 ? os : c, 0.2, 0.2);
      if (D.cola === 'gato') { for (let k = 0; k < 14; k++) R(d, 44 + k * 0.9, 70 - k * 2.5 + Math.sin(k * 0.6) * 2, 3, 3, c); }
      if (D.cola === 'manchas') { for (let k = 0; k < 14; k++) R(d, 44 + k * 1.2, 72 - k * 2 + Math.sin(k * 0.5) * 2, 3, 3, k % 3 ? c : os); }
      if (D.cola === 'pompon') BOLA(d, 32, 68, 4, 4, cl, 0.2, 0.15);
      if (D.cola === 'ardilla') { BOLA(d, 50, 56, 9, 15, c, 0.35, 0.3); EL(d, 52, 52, 4, 9, claro(c, 0.35)); }
    };
    if (fr && D.cola !== 'pompon') cola();
    if (D.ropa === 'capa') { TRI(d, 18, 44, 46, 44, 52, 78, D.rc); TRI(d, 18, 44, 12, 78, 52, 78, D.rc); }
    if (D.tipo === 'tortuga' && fr) BOLA(d, 32, by, 17, 15, D.capa, 0.3, 0.3);
    // orejas (detrás de la cabeza)
    const O = D.orejas;
    if (O === 'punta') for (const s of [-1, 1]) { TRI(d, 32 + s * 6, hy - 10, 32 + s * 16, hy - 26, 32 + s * 18, hy - 6, c); if (fr) TRI(d, 32 + s * 9, hy - 10, 32 + s * 15, hy - 21, 32 + s * 16, hy - 8, D.ropa === 'capa' ? '#6b4aa0' : os); }
    if (O === 'redonda') for (const s of [-1, 1]) { BOLA(d, 32 + s * 13, hy - 11, 6, 6, c, 0.2, 0.3); if (fr) EL(d, 32 + s * 13, hy - 11, 3, 3, os); }
    if (O === 'chica') for (const s of [-1, 1]) BOLA(d, 32 + s * 13, hy - 10, 4, 4, os, 0.2, 0.2);
    if (O === 'larga') for (const s of [-1, 1]) { BOLA(d, 32 + s * 7, hy - 24, 4.5, 13, c, 0.3, 0.3); if (fr) EL(d, 32 + s * 7, hy - 23, 2, 9, '#f4a6b8'); }
    if (O === 'cabra') for (const s of [-1, 1]) BOLA(d, 32 + s * 18, hy - 2, 7, 3, c, 0.2, 0.25);
    if (O === 'mechon') for (const s of [-1, 1]) { TRI(d, 32 + s * 7, hy - 10, 32 + s * 13, hy - 24, 32 + s * 16, hy - 8, c); R(d, 32 + s * 13 - 1, hy - 27, 2, 4, os); }
    // piernas y cuerpo
    for (const s of [-1, 1]) BOLA(d, 32 + s * 6, 76 + (s > 0 ? sw : -sw), 4.5, 6, D.tipo === 'tortuga' ? c : os, 0.25, 0.3);
    if (D.tipo === 'tortuga') { if (fr) { BOLA(d, 32, by + 2, 11, 11, cl, 0.25, 0.25); for (let k = 0; k < 3; k++) R(d, 24, by - 4 + k * 5, 16, 1, oscuro(cl, 0.25)); } else { BOLA(d, 32, by, 18, 16, D.capa, 0.3, 0.3); for (const [x, y] of [[26, 52], [38, 52], [32, 61], [24, 66], [40, 66]]) { EL(d, x, y, 4, 3, oscuro(D.capa, 0.25)); EL(d, x, y, 3, 2, claro(D.capa, 0.15)); } EL(d, 32, by + 15, 17, 2, '#c8a165'); } }
    else { BOLA(d, 32, by, 12.5, 13.5, c, 0.3, 0.28); if (fr) EL(d, 32, by + 3, 7, 8, cl); }
    if (D.manchas) for (const [x, y] of [[24, 54], [39, 58], [28, 66], [37, 68], [42, 50]]) { EL(d, x, y, 2, 2, os); R(d, x, y, 1, 1, c); }
    // ropa del cuerpo
    if (D.ropa === 'chaleco') { for (let y = by - 12; y < by + 12; y++) for (let x = 20; x < 45; x++) { const nx = (x - 32) / 12.5, ny = (y - by) / 13.5; if (nx * nx + ny * ny > 1) continue; if (!fr || Math.abs(x - 32) > 4) R(d, x, y, 1, 1, Math.abs(x - 32) > 10 ? oscuro(D.rc, 0.2) : D.rc); } if (fr) { R(d, 23, by, 5, 4, oscuro(D.rc, 0.25)); R(d, 37, by, 5, 4, oscuro(D.rc, 0.25)); R(d, 38, by - 7, 3, 3, D.rc2); } else R(d, 25, by - 6, 14, 2, D.rc2); }
    if (D.ropa === 'goggles') { R(d, 20, by + 5, 24, 3, D.rc); R(d, 30, by + 5, 4, 3, D.rc2); if (fr) R(d, 38, by + 8, 3, 4, '#8f98a3'); }
    if (D.ropa === 'delantal' && fr) { R(d, 25, by - 6, 14, 18, D.rc); R(d, 25, by - 6, 14, 2, claro(D.rc, 0.3)); R(d, 29, by + 2, 6, 4, oscuro(D.rc, 0.2)); }
    if (D.ropa === 'poncho') for (let y = 0; y < 22; y++) { const w = 9 + y * 0.6; R(d, 32 - w, by - 12 + y, w * 2, 1, [D.rc, D.rc2, D.rc, D.rc3][Math.floor(y / 3) % 4]); }
    if (D.ropa === 'marinero') for (let y = by - 12; y < by + 12; y++) for (let x = 20; x < 45; x++) { const nx = (x - 32) / 12.5, ny = (y - by) / 13.5; if (nx * nx + ny * ny <= 1) R(d, x, y, 1, 1, Math.floor((y - by + 12) / 3) % 2 ? D.rc : D.rc2); }
    if (D.ropa === 'gorra') { for (const s of [-1, 1]) R(d, 32 + s * 6 - 3, by - 11, 6, 22, D.rc); }
    if (D.ropa === 'chef' && fr) { R(d, 25, by - 6, 14, 18, '#ffffff'); R(d, 25, by - 6, 14, 1, '#d9dde3'); }
    // brazos
    for (const s of [-1, 1]) BOLA(d, 32 + s * 13, by - 2 + (s > 0 ? -sw : sw), 3.8, 7.5, D.ropa === 'chaleco' && !fr ? D.rc : c, 0.25, 0.3);
    if (D.manos) for (const s of [-1, 1]) BOLA(d, 32 + s * 14, by + 5, 4, 3, D.manos, 0.3, 0.2);
    if (D.ropa === 'capa' && fr) { R(d, 22, by - 13, 20, 4, D.rc); R(d, 30, by - 12, 4, 3, D.rc2); R(d, 31, by - 13, 2, 5, D.rc2); }
    if (!fr && D.ropa === 'capa') { for (let y = by - 13; y < by + 16; y++) { const w = 11 + (y - by + 13) * 0.3; R(d, 32 - w, y, w * 2, 1, (y % 6) ? D.rc : oscuro(D.rc, 0.2)); } }
    if (!fr && D.cola) cola();
    // cabeza
    BOLA(d, 32, hy, 16, 14, c, 0.3, 0.25);
    if (D.tipo === 'tortuga') { BOLA(d, 32, hy + 1, 14, 13, c, 0.3, 0.25); }
    if (fr) {
      const H = D.hocico; let my = hy + 9;
      if (H === 'zorro') { EL(d, 32, hy + 6, 11, 6, cl); EL(d, 32, hy + 4, 4, 3, cl); R(d, 31, hy + 3, 3, 2, '#120a06'); }
      if (H === 'mapache') { EL(d, 32, hy - 1, 14, 4, os); EL(d, 32, hy + 6, 6, 4, cl); R(d, 31, hy + 3, 3, 2, '#120a06'); }
      if (H === 'gato') { EL(d, 32, hy + 6, 5, 3, cl); R(d, 31, hy + 4, 3, 2, '#e88aa0'); for (const s of [-1, 1]) { LIN(d, 32 + s * 6, hy + 5, 32 + s * 14, hy + 3, '#8a90a8'); LIN(d, 32 + s * 6, hy + 7, 32 + s * 14, hy + 8, '#8a90a8'); } my = hy + 9; }
      if (H === 'conejo') { EL(d, 32, hy + 6, 5, 4, cl); R(d, 31, hy + 3, 3, 2, '#e88aa0'); R(d, 31, hy + 10, 3, 2, '#ffffff'); my = hy + 8; }
      if (H === 'tortuga') { R(d, 30, hy + 4, 1, 1, '#2f4a24'); R(d, 33, hy + 4, 1, 1, '#2f4a24'); my = hy + 8; }
      if (H === 'tejon') { R(d, 29, hy - 13, 6, 22, '#ffffff'); for (const s of [-1, 1]) R(d, 32 + s * 7 - 2, hy - 10, 4, 14, '#202126'); EL(d, 32, hy + 6, 6, 4, '#ffffff'); R(d, 31, hy + 4, 3, 2, '#120a06'); }
      if (H === 'felino') { EL(d, 32, hy + 6, 7, 4, cl); R(d, 30, hy + 3, 4, 2, '#c45a6a'); for (const [x, y] of [[20, hy - 6], [44, hy - 6], [24, hy - 10], [40, hy - 10]]) { EL(d, x, y, 2, 1.5, os); } }
      if (H === 'topo') { BOLA(d, 32, hy + 5, 5, 4, '#f3a3b0', 0.3, 0.2); my = hy + 10; }
      if (H === 'cabra') { EL(d, 32, hy + 7, 7, 6, cl); R(d, 30, hy + 6, 1, 2, '#6b5a48'); R(d, 34, hy + 6, 1, 2, '#6b5a48'); TRI(d, 28, hy + 12, 36, hy + 12, 32, hy + 22, '#ffffff'); my = hy + 11; }
      if (H === 'foca') { EL(d, 32, hy + 6, 8, 4, cl); R(d, 31, hy + 3, 3, 2, '#120a06'); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) R(d, 32 + s * (4 + k * 2), hy + 6 + (k % 2), 1, 1, '#4b5b6c'); }
      if (H === 'ardilla') { EL(d, 32, hy + 6, 5, 3, cl); R(d, 31, hy + 4, 3, 2, '#120a06'); for (const s of [-1, 1]) EL(d, 32 + s * 9, hy + 6, 3, 2, claro(c, 0.3)); }
      if (H === 'jabali') { BOLA(d, 32, hy + 6, 6, 4, '#c08a78', 0.2, 0.2); R(d, 30, hy + 5, 1, 2, '#3a2010'); R(d, 34, hy + 5, 1, 2, '#3a2010'); for (const s of [-1, 1]) R(d, 32 + s * 7, hy + 5, 1, 4, '#ffffff'); my = hy + 11; }
      // mejillas
      if (emo === 'amor' || emo === 'feliz' || emo === 'risa' || emo === 'orgullo') for (const s of [-1, 1]) R(d, 32 + s * 10 - 1.5, hy + 5, 3, 2, 'rgba(255,110,140,.85)');
      ojos(d, emo, 25, 39, hy - 1, emo, cerrado, D);
      boca(d, 32, my, emo, abre);
      if (D.ropa === 'lentes') { for (const x of [25, 39]) { for (let a = 0; a < 20; a++) R(d, x + Math.cos((a / 20) * 6.28) * 4.5, hy - 1 + Math.sin((a / 20) * 6.28) * 4.5, 1, 1, D.rc); } R(d, 29, hy - 2, 6, 1, D.rc); for (const s of [-1, 1]) R(d, 32 + s * 7 - 3, hy - 9, 7, 2, '#ffffff'); }
    }
    // cuernos y sombreros
    if (D.cuernos) for (const s of [-1, 1]) for (let k = 0; k < 10; k++) R(d, 32 + s * (5 + k * 0.9), hy - 12 - Math.sin(k * 0.35) * 8, 3, 3, D.cuernos);
    if (D.ropa === 'goggles') { R(d, 17, hy - 9, 30, 3, '#3b3f47'); for (const x of [26, 38]) { BOLA(d, x, hy - 8, 4, 4, D.rc2, 0.3, 0.3); if (fr) { EL(d, x, hy - 8, 2.5, 2.5, '#7fd3ff'); R(d, x - 1, hy - 10, 1, 1, '#ffffff'); } } }
    if (D.ropa === 'sombrero') { EL(d, 32, hy - 12, 21, 3.5, D.rc); BOLA(d, 32, hy - 16, 11, 5, D.rc, 0.3, 0.2); R(d, 21, hy - 15, 22, 2, D.rc2); for (let i = 0; i < 8; i++) R(d, 13 + i * 5, hy - 12, 1, 1, oscuro(D.rc, 0.25)); }
    if (D.ropa === 'marinero') { EL(d, 32, hy - 12, 12, 4, '#ffffff'); R(d, 20, hy - 10, 24, 3, '#1f2937'); if (fr) { R(d, 31, hy - 15, 2, 4, '#c9a227'); R(d, 29, hy - 13, 6, 1, '#c9a227'); } }
    if (D.ropa === 'chef') { BOLA(d, 32, hy - 18, 10, 7, '#ffffff', 0.15, 0.12); R(d, 23, hy - 14, 18, 5, '#ffffff'); R(d, 23, hy - 10, 18, 1, '#d9dde3'); }
    if (D.ropa === 'gorra') { BOLA(d, 32, hy - 11, 14, 5, D.rc2, 0.25, 0.2); if (fr) EL(d, 32, hy - 6, 10, 2, oscuro(D.rc2, 0.3)); }
    duro(cv); borde(cv, BORDE_PJ);
    if (D.multi) { const [c2, d2] = lienzo(64, 84); for (let k = 0; k < D.multi; k++) d2.drawImage(cv, k * 20 - 2, 44 + (k % 2) * 2, 30, 40); return c2; }
    return cv;
  }
  function pintaAve(D, vista, emo, cerrado, abre, paso) {
    const [cv, d] = lienzo(64, 84), fr = vista === 'f', c = D.c, cl = D.cl, os = D.os;
    if (D.tipo === 'ave') {
      R(d, 40, 58, 14, 4, os); TRI(d, 40, 58, 58, 70, 52, 56, os);
      BOLA(d, 32, 62, 13, 14, c, 0.3, 0.25); if (fr) EL(d, 32, 67, 8, 8, cl); for (const s of [-1, 1]) { BOLA(d, 32 + s * 12, 64, 4, 9, D.rc, 0.4, 0.3); }
      for (const s of [-1, 1]) LIN(d, 32 + s * 4, 76, 32 + s * 4, 83, '#3b3b3b');
      if (fr) { ojos(d, emo, 27, 37, 56, emo, cerrado, D); TRI(d, 29, 60, 35, 60, 32, 65 + (abre ? 1 : 0), D.pico); }
      duro(cv); borde(cv, BORDE_PJ); return cv;
    }
    // garza alta
    for (const s of [-1, 1]) { R(d, 32 + s * 5, 66, 2, 18, D.pico ? oscuro(D.pico, 0.2) : '#c9a227'); R(d, 32 + s * 5 - 2, 82, 6, 2, oscuro(D.pico, 0.2)); }
    BOLA(d, 32, 52, 12, 18, D.ropa === 'abrigo' ? D.rc : c, 0.25, 0.3);
    if (D.ropa === 'abrigo') { if (fr) { TRI(d, 26, 36, 32, 50, 32, 36, oscuro(D.rc, 0.2)); TRI(d, 38, 36, 32, 50, 32, 36, oscuro(D.rc, 0.2)); for (let k = 0; k < 3; k++) R(d, 31, 48 + k * 6, 2, 2, D.rc2); } for (const s of [-1, 1]) BOLA(d, 32 + s * 12, 50, 3.5, 10, oscuro(D.rc, 0.1), 0.2, 0.3); }
    else for (const s of [-1, 1]) BOLA(d, 32 + s * 11, 52, 4, 11, claro(c, 0.1), 0.3, 0.3);
    R(d, 29, 18, 6, 20, c); R(d, 29, 18, 2, 20, claro(c, 0.2));
    BOLA(d, 32, 16, 9, 8, c, 0.3, 0.25);
    for (let k = 0; k < 3; k++) LIN(d, 26, 12 + k * 2, 14, 4 + k * 3, os);
    if (fr) {
      ojos(d, emo, 28, 36, 15, emo, cerrado, D);
      for (let k = 0; k < 18; k++) R(d, 37 + k, 18 + k * 0.35 + (abre && k > 6 ? 1 : 0), 2, 2, D.pico); R(d, 37, 17, 4, 1, oscuro(D.pico, 0.3));
      if (emo === 'amor' || emo === 'feliz') for (const x of [26, 38]) R(d, x - 1, 19, 3, 1, 'rgba(255,110,140,.85)');
    }
    duro(cv); borde(cv, BORDE_PJ); return cv;
  }
  const pjCache = new Map();
  function dibujoPj(k, vista, emo, cerrado, abre, paso) {
    const D = PJD[k]; if (!D) return null; emo = { emocion: 'feliz', verguenza: 'pena', decidido: 'orgullo', preocupa: 'pena', calma: null, serio: null }[emo] !== undefined ? { emocion: 'feliz', verguenza: 'pena', decidido: 'orgullo', preocupa: 'pena', calma: null, serio: null }[emo] : emo; const key = `${k}|${vista}|${emo || ''}|${cerrado ? 1 : 0}|${abre}|${paso}`; let c = pjCache.get(key);
    if (!c) { try { c = pintaPj(D, vista, emo, cerrado, abre, paso); } catch (e) { console.error('pj', k, e); c = lienzo(4, 4)[0]; } pjCache.set(key, c); if (pjCache.size > 600) pjCache.delete(pjCache.keys().next().value); }
    return c;
  }
  M.dibujoPj = dibujoPj;
  // íconos de emoción (globito pixelado)
  const ICO = { corazon: ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'], gota: ['0010', '0110', '1111', '1111', '0110'], exc: ['11', '11', '11', '11', '00', '11'], preg: ['0110', '1001', '0010', '0100', '0000', '0100'], nota: ['00011', '00011', '00010', '00010', '01110', '11110', '01100'], enojo: ['1010', '0100', '1010'], zzz: ['1111', '0010', '0100', '1111'], estrella: ['00100', '01110', '11111', '01110', '01010'] };
  const EMO_ICO = { risa: ['nota', '#2f6fd6'], amor: ['corazon', '#ef2f5c'], sorpresa: ['exc', '#e8473b'], duda: ['preg', '#7c4dcc'], enojo: ['enojo', '#e8473b'], triste: ['gota', '#3b9ae8'], pena: ['gota', '#3b9ae8'], llora: ['gota', '#3b9ae8'], miedo: ['gota', '#7fc4f5'], sueno: ['zzz', '#6b7aa8'], orgullo: ['estrella', '#f4b400'], feliz: ['nota', '#f08c2e'], emocion: ['exc', '#f08c2e'], verguenza: ['gota', '#ff7b9a'], decidido: ['estrella', '#e8473b'], preocupa: ['gota', '#7fc4f5'] };

  // ================== LUGARES ==================
  const C = {
    dia: ['#5fb0ff', '#9fd8ff', '#e6f6ff'], tarde: ['#ffb27a', '#ffd6a0', '#fff1d0'], ocaso: ['#5b4b8a', '#ff9a6b', '#ffd89a'], aman: ['#6f7fd0', '#f7a6a0', '#ffe2a8'],
    noche: ['#070b26', '#141d52', '#2c3670'], gris: ['#8d97a5', '#b7bfc9', '#dfe3e8'], lluvia: ['#4d5866', '#6d7784', '#8f99a4'], frio: ['#7fb2e8', '#b9d8f5', '#eef6ff'], selva: ['#8fd0a8', '#c6ead0', '#eef9e6'],
  };
  const NUEVOS = {};
  const OBJ_BOSQUE = [['arbol', 0.1, 2.6, 10], ['pino', 0.07, 3, 11], ['arbusto', 0.16, 1.4, 6], ['flores', 0.3, 1.2, 4.5], ['helecho', 0.14, 1.3, 5], ['roca', 0.07, 1.5, 6], ['hongo', 0.05, 1.2, 3], ['hierba', 0.55, 1.05, 3]];
  const LEJOS_BOSQUE = [['colinas', '#8cc79a', 0.2, 0.25], ['bosque', '#4f9a5a', 0.13, 0.5]];
  const fuera = (o) => Object.assign({ tipo: 'fuera', cielo: C.dia, suelo: 'pasto', camino: 'tierra', anchoC: 0.95, curva: 0.6, obj: OBJ_BOSQUE, lejos: LEJOS_BOSQUE, niebla: ['#e6f3ff', 14, 64], vel: 1.25 }, o);
  const dentro = (o) => Object.assign({ tipo: 'dentro', cielo: ['#000', '#000', '#000'], ancho: 2.4, alto: 3, fondo: 10, piso: 'tablas_l', pared: 'troncos', techo: 'vigas', niebla: ['#2b170b', 3, 16], vel: 0.55, deco: [], muebles: [], afuera: C.tarde }, o);
  const ALB_DECO = [['i', 1.8, 3.6, 1.1, 2.2, 'mapa'], ['i', 5.2, 7.2, 1.0, 2.3, 'estante_pared'], ['d', 2.4, 3.8, 1.0, 2.3, 'ventana'], ['d', 6.0, 8.4, 1.2, 2.3, 'retrato'], ['f', -1.2, 1.2, 0, 1.9, 'chimenea'], ['f', 1.5, 2.3, 1.0, 2.2, 'ventana'], ['i', 8.0, 9.4, 1.3, 2.2, 'cuadro']];
  const ALB_MUEB = [['mesa', 0.9, 5.4], ['silla', 1.7, 5.8], ['silla', 0.2, 5.0], ['barril', -2.0, 2.6], ['mochilas', -1.8, 8.2], ['lampara_techo', 0, 3.4], ['lampara_techo', 0, 7.6], ['cajas', 2.0, 8.6]];
  const LUG = {
    arroyo: fuera({ sol: [0.78, 0.16], nubes: 4, aves: 1, agua: { lado: 'der', desde: 2.6, t: 'rio' }, part: 'polen', obj: [...OBJ_BOSQUE, ['juncos', 0.3, 2.1, 2.9], ['roca_rio', 0.06, 3.0, 6], ['nenufar', 0.08, 3, 7]] }),
    cruce: fuera({ cielo: C.tarde, sol: [0.2, 0.2], nubes: 3, curva: 0.3, part: 'polen', obj: [['lavanda', 0.6, 1.1, 6], ['flores', 0.4, 1.2, 6], ['arbol', 0.06, 4, 11], ['pino', 0.05, 4, 11], ['hierba', 0.5, 1.05, 3]], meta: ['senal_cruce', 10, 5, 0.6] }),
    cascada: fuera({ sol: [0.2, 0.16], arcoiris: 1, agua: { lado: 'izq', desde: 2.2, t: 'rio' }, part: 'niebla', obj: [['roca', 0.15, 1.4, 5], ['roca_grande', 0.04, 3, 8], ['helecho', 0.25, 1.3, 4], ['juncos', 0.3, 1.8, 2.4], ['pino', 0.07, 3, 10], ['flores', 0.2, 1.2, 3]], meta: ['cascada', 26, 13, -2.2], niebla: ['#e9f6ff', 10, 50] }),
    roca: fuera({ cielo: C.tarde, sol: [0.82, 0.2], part: 'polen', meta: ['roca_estrella', 14, 6.5, 0] }),
    descanso: fuera({ cielo: C.tarde, sol: [0.7, 0.24], part: 'hojas', meta: ['arbol', 12, 6, 1.6, 2] }),
    red: fuera({ nubes: 3, aves: 1, meta: ['arbol_red', 12, 6, 0] }),
    albergue_fuera: fuera({ cielo: C.ocaso, sol: [0.82, 0.36, 'ocaso'], nubes: 3, part: 'luciernagas', noche: 0.12, obj: [...OBJ_BOSQUE, ['farol_madera', 0.1, 1.35, 1.45]], meta: ['roble', 34, 14, 0], niebla: ['#ffd3a8', 14, 70] }),
    albergue: dentro({ deco: ALB_DECO, muebles: ALB_MUEB, alfombra: 1, part: 'polvo', luces: [['f', 0, 0.5, '#ff9a3c', 3.4]], afuera: C.tarde }),
    albergue_noche: dentro({ deco: ALB_DECO, muebles: ALB_MUEB, alfombra: 1, part: 'polvo', luces: [['f', 0, 0.5, '#ff9a3c', 3.2]], afuera: C.noche, estrellasVentana: 1, niebla: ['#160b05', 2.5, 13], noche: 0.25 }),
    retrato: dentro({ ancho: 1.5, fondo: 3.4, quieto: 1, deco: [['f', -1.2, 1.2, 0.8, 2.4, 'retrato'], ['i', 0.8, 2.2, 1.0, 2.1, 'mapa'], ['d', 1, 2.4, 1.3, 2.0, 'cuadro']], muebles: [['lampara_techo', 0, 2.2]], part: 'polvo', niebla: ['#2b170b', 2, 9] }),
    cocina: dentro({ pared: 'piedra', ancho: 2.0, fondo: 6, deco: [['f', -1.0, 1.0, 0, 1.8, 'chimenea'], ['i', 1.2, 3.4, 1.1, 2.0, 'estante_pared'], ['d', 1.5, 3.2, 1.2, 2.0, 'estante_pared'], ['d', 3.6, 5.0, 1.0, 2.2, 'ventana']], muebles: [['olla', -0.6, 4.6], ['mesa', 0.8, 3.4], ['barril', -1.6, 2.2], ['cajas', 1.5, 5.2], ['lampara_techo', 0, 2.6]], part: 'vapor', luces: [['f', 0, 0.5, '#ff9a3c', 3]] }),
    ventana: dentro({ ancho: 1.4, fondo: 2.6, quieto: 1, deco: [['f', -1.0, 1.0, 0.8, 2.6, 'ventana_redonda']], afuera: C.noche, estrellasVentana: 1, muebles: [], niebla: ['#120a05', 1.5, 7], noche: 0.25, part: 'polvo' }),
    afuera_noche: fuera({ cielo: C.noche, luna: [0.75, 0.18], estrellas: 1, suelo: 'pasto_noche', part: 'luciernagas', noche: 0.45, meta: ['roble', 30, 15, 0], niebla: ['#1b2450', 10, 55], obj: [...OBJ_BOSQUE, ['farol_madera', 0.1, 1.35, 1.45]] }),
    cobertizo: dentro({ pared: 'madera_v', ancho: 2.0, fondo: 7, deco: [['i', 1.5, 3.6, 0.9, 2.1, 'herramientas'], ['d', 2.0, 3.4, 1.1, 2.1, 'ventana'], ['f', -1.0, 0.8, 0.6, 1.9, 'mapas']], muebles: [['maquina', 0.3, 4.8], ['cajas', -1.5, 3.0], ['barril', 1.5, 3.2], ['rueda', -1.4, 5.4], ['lampara_techo', 0, 3.2]], part: 'polvo' }),
    urraca_arbol: fuera({ nubes: 4, aves: 1, part: 'polen', meta: ['arbol_urraca', 12, 6, 0.4] }),
    rio: fuera({ agua: { lado: 'der', desde: 1.8, t: 'rio' }, nubes: 3, part: 'polen', obj: [...OBJ_BOSQUE, ['juncos', 0.4, 1.5, 2.1], ['roca_rio', 0.1, 2.2, 7], ['nenufar', 0.1, 2.3, 7]] }),
    mirador: fuera({ cielo: C.dia, sol: [0.25, 0.14], nubes: 6, aves: 1, camino: 'roca', curva: 0.7, part: 'viento', lejos: [['montes', '#8aa7c9', 0.45, 0.15, 1], ['colinas', '#7fb38f', 0.18, 0.4]], obj: [['roca', 0.18, 1.3, 6], ['roca_grande', 0.04, 3, 9], ['pino', 0.06, 3, 10], ['hierba', 0.5, 1.05, 3], ['flores', 0.15, 1.2, 3]], meta: ['mirador_cima', 24, 11, 0], niebla: ['#dceeff', 20, 80] }),
    cueva_mirador: dentro({ piso: 'roca', pared: 'roca', techo: 'roca', ancho: 1.8, alto: 2.6, fondo: 0, vel: 0.8, niebla: ['#0b0912', 1.5, 13], obj: [['cristal', 0.18, 1.0, 1.7], ['estalagmita', 0.1, 1.0, 1.6], ['estalactita', 0.25, -1.5, 1.5]], part: 'polvo', noche: 0.2 }),
    techo: fuera({ cielo: C.noche, luna: [0.3, 0.2], estrellas: 1.6, suelo: 'tejas', camino: null, quieto: 1, noche: 0.25, lejos: [['bosque', '#16233a', 0.12, 0.3]], obj: [['copa', 0.12, 2.2, 6], ['linterna', 0.12, 2, 5]], part: 'luciernagas', niebla: ['#121a3a', 8, 40] }),
    juncos: fuera({ cielo: C.tarde, sol: [0.7, 0.22], agua: { lado: 'ambos', desde: 1.35, t: 'laguna' }, aves: 1, part: 'polen', obj: [['juncos', 0.9, 1.2, 4], ['nenufar', 0.25, 1.6, 7], ['hierba', 0.6, 1.0, 1.3]] }),
    fogata: fuera({ cielo: C.noche, estrellas: 1.2, luna: [0.8, 0.14], suelo: 'pasto_noche', camino: null, quieto: 1, noche: 0.55, part: 'brasas', meta: ['fogata', 3.4, 3.4, 0.2], obj: [['arbol', 0.1, 3.5, 10], ['pino', 0.08, 3.5, 10], ['tronco', 0.06, 2, 4]], niebla: ['#0c1230', 6, 30] }),
    amanecer: fuera({ cielo: C.aman, sol: [0.5, 0.3, 'ocaso'], nubes: 4, aves: 1, part: 'polen', meta: ['roble', 30, 16, 0] }),
    amanecer_gris: fuera({ cielo: C.gris, nubes: 6, suelo: 'pasto_seco', part: 'niebla', niebla: ['#c9cfd6', 5, 30] }),
    camino_rayo: fuera({ nubes: 3, aves: 1, part: 'polen', lejos: [['montes', '#9ab0cf', 0.35, 0.15, 1], ['colinas', '#86c48f', 0.15, 0.4]], meta: ['arbol_rayo', 14, 7, 0] }),
    puente: fuera({ agua: { lado: 'todo', t: 'rio' }, camino: 'tablas', anchoC: 0.85, curva: 0.2, part: 'gotas', obj: [['poste', 1.1, 0.95, 0.95], ['roca_rio', 0.05, 2.5, 8], ['juncos', 0.05, 4, 8]], lejos: [['bosque', '#4f9a5a', 0.14, 0.4]] }),
    piedras: fuera({ cielo: C.frio, nubes: 4, suelo: 'pasto_seco', camino: 'roca', curva: 0.8, lejos: [['montes', '#8ea9c8', 0.5, 0.12, 1], ['colinas', '#9cb98a', 0.16, 0.35]], obj: [['piedra_marca', 0.05, 1.3, 2.2], ['roca', 0.2, 1.3, 6], ['roca_grande', 0.05, 3, 9], ['pino', 0.07, 3, 10], ['hierba', 0.5, 1.05, 3]] }),
    ruta_vieja: fuera({ cielo: C.gris, suelo: 'pasto_oscuro', anchoC: 0.6, techo: { alto: 6.5, hueco: 0.55 }, part: 'hojas', niebla: ['#b9c7b0', 6, 34], obj: [['arbusto', 0.4, 0.75, 4], ['helecho', 0.5, 0.75, 4], ['arbol', 0.12, 2.5, 8], ['liana', 0.12, -4, 4], ['tronco', 0.05, 1.5, 4], ['hongo', 0.1, 0.8, 3]] }),
    hueco_roca: dentro({ piso: 'roca', pared: 'roca', techo: 'roca', ancho: 1.5, alto: 2.1, fondo: 4, quieto: 1, deco: [['i', 1.0, 3.2, 0.7, 1.5, 'rayas']], niebla: ['#0e0b0a', 1.5, 7], noche: 0.3, part: 'polvo' }),
    nocturno_camino: fuera({ cielo: C.noche, estrellas: 1.4, luna: [0.2, 0.15], suelo: 'pasto_noche', part: 'luciernagas', noche: 0.5, niebla: ['#121a45', 8, 45] }),
    arroyo2: fuera({ cielo: C.frio, sol: [0.3, 0.16], nubes: 4, agua: { lado: 'izq', desde: 2.3, t: 'rio' }, part: 'polen', lejos: [['montes', '#8ea9c8', 0.4, 0.15, 1], ['bosque', '#4f9a5a', 0.12, 0.45]], obj: [...OBJ_BOSQUE, ['juncos', 0.3, 1.9, 2.6], ['roca_rio', 0.1, 2.8, 7]] }),
    selva: fuera({ cielo: C.selva, suelo: 'selva', camino: 'lodo', anchoC: 0.8, curva: 1, techo: { alto: 8, hueco: 0.32 }, rayos: 1, part: 'gotas', niebla: ['#a8cdb0', 5, 34], lejos: [['selva', '#2f6b3a', 0.25, 0.4]], obj: [['arbol_selva', 0.12, 2.4, 9], ['liana', 0.4, -5, 5], ['hoja_grande', 0.3, 1.1, 4], ['helecho', 0.5, 0.95, 4], ['flor_selva', 0.15, 1.1, 3], ['hongo', 0.06, 1, 3], ['tronco', 0.04, 1.5, 4], ['roca', 0.05, 1.2, 4]] }),
    ruinas: fuera({ cielo: C.selva, suelo: 'selva', camino: 'piedra', anchoC: 1.0, curva: 0.5, techo: { alto: 9, hueco: 0.45 }, rayos: 1, part: 'polvo', niebla: ['#b8d2ba', 6, 38], lejos: [['selva', '#2f6b3a', 0.25, 0.4]], obj: [['ruina_columna', 0.1, 1.8, 5], ['liana', 0.25, -5, 5], ['hoja_grande', 0.2, 1.2, 4], ['helecho', 0.4, 1.0, 4], ['roca', 0.12, 1.2, 4], ['arbol_selva', 0.06, 4, 10]], meta: ['ruina_arco', 18, 8, 0] }),
    deposito: dentro({ pared: 'madera_v', ancho: 2.6, fondo: 9, deco: [['i', 2, 4, 1.0, 2.2, 'mapas'], ['d', 3, 4.4, 1.2, 2.1, 'ventana']], muebles: [['cajas', -1.8, 2.6], ['cajas', 1.9, 4.2], ['barril', -2.0, 5.0], ['rueda', 1.8, 2.4], ['rueda', -1.6, 7.0], ['baul', 0.8, 7.4], ['lampara_techo', 0, 4]], part: 'polvo', niebla: ['#1f150c', 3, 14] }),
    poza: fuera({ cielo: C.selva, suelo: 'selva', camino: null, quieto: 1, agua: { lado: 'todo', t: 'poza' }, anchoC: 0.6, techo: { alto: 8, hueco: 0.5 }, rayos: 1, part: 'gotas', obj: [['liana', 0.4, -5, 5], ['hoja_grande', 0.25, 2.5, 5], ['roca_rio', 0.1, 1.5, 5], ['nenufar', 0.2, 1, 5]], niebla: ['#b8dcc0', 6, 30] }),
    pueblo: fuera({ cielo: C.lluvia, nubes: 6, suelo: 'pasto_seco', camino: 'piedra', curva: 0.4, part: 'lluvia_lejos', mojado: 1, noche: 0.1, lejos: [['montes', '#9aa8b8', 0.55, 0.1, 1], ['montes', '#7d8da0', 0.3, 0.2, 1]], obj: [['casa', 0.12, 3.2, 8], ['cerca', 0.15, 1.6, 1.8], ['pino', 0.05, 5, 12, { nieve: 1 }], ['farol', 0.07, 1.4, 1.5], ['roca', 0.06, 1.5, 4]], niebla: ['#aab4bf', 8, 42] }),
    casa_tejedor: dentro({ pared: 'piedra', ancho: 2.2, fondo: 7, deco: [['i', 1.4, 2.8, 0.9, 2.3, 'tapiz'], ['d', 1.6, 3.0, 1.1, 2.1, 'ventana'], ['f', -1.0, 1.0, 0, 1.8, 'chimenea'], ['i', 4, 5.4, 0.9, 2.3, 'tapiz'], ['d', 4.4, 5.6, 1.2, 2.1, 'estante_pared']], muebles: [['telar', 1.1, 4.2], ['silla', -0.9, 3.4], ['lampara_techo', 0, 2.6]], afuera: C.frio, nieveVentana: 1, luces: [['f', 0, 0.5, '#ff9a3c', 3]], alfombra: 1, part: 'polvo' }),
    nieve: fuera({ cielo: C.gris, suelo: 'nieve', camino: 'nieve_camino', curva: 0.7, part: 'nieve', lejos: [['montes', '#c9d4e2', 0.5, 0.15, 1], ['bosque', '#7f97a8', 0.14, 0.4]], obj: [['pino', 0.16, 1.8, 10, { nieve: 1 }], ['roca', 0.1, 1.4, 6, { nieve: 1 }], ['nieve_monton', 0.2, 1.2, 6]], niebla: ['#e3e9f0', 8, 44] }),
    cabana: dentro({ pared: 'madera_v', ancho: 2.0, fondo: 6, deco: [['d', 1.6, 3.0, 1.1, 2.1, 'ventana'], ['i', 2.0, 3.6, 1.0, 2.0, 'cuadro']], muebles: [['mesa', 0.6, 3.8], ['silla', -0.8, 2.8], ['cajas', -1.4, 4.6], ['baul', 1.2, 5.2]], afuera: C.gris, nieveVentana: 1, niebla: ['#17110b', 2, 10], part: 'polvo', noche: 0.15 }),
    campamento: fuera({ cielo: ['#04050f', '#0a0e24', '#141a38'], estrellas: 0.5, suelo: 'pasto_noche', camino: null, quieto: 1, noche: 0.68, part: 'brasas', meta: ['fogata_brasas', 3.6, 3.6, 0], obj: [['tienda', 0.1, 2.2, 4.5], ['pino', 0.1, 3, 10], ['arbol', 0.08, 3, 10], ['mochilas', 0.04, 1.5, 3]], niebla: ['#05070f', 5, 22] }),
    cueva: dentro({ piso: 'roca', pared: 'roca', techo: 'roca', ancho: 2.0, alto: 2.8, fondo: 0, vel: 0.5, niebla: ['#0a0a0e', 1.5, 12], obj: [['estalagmita', 0.12, 1.1, 1.8], ['estalactita', 0.2, -1.7, 1.7], ['cristal', 0.05, 1.2, 1.8]], part: 'gotas', noche: 0.25 }),
    acantilado: fuera({ cielo: C.lluvia, nubes: 7, suelo: 'roca', camino: 'roca', anchoC: 0.55, curva: 0, muro: { lado: 'izq', lx: 1.05, alto: 14 }, agua: { lado: 'der', desde: 0.85, t: 'abismo' }, part: 'lluvia', mojado: 1, noche: 0.25, lejos: [['montes', '#6f7d8c', 0.3, 0.15, 1]], obj: [['roca', 0.1, 0.7, 0.9], ['hierba', 0.2, 0.6, 0.9]], niebla: ['#6d7784', 6, 40] }),
    albergue_lluvia: dentro({ deco: ALB_DECO, muebles: [...ALB_MUEB, ['cubeta', -0.5, 3.6], ['cubeta', 1.2, 7.0], ['cubeta', -1.4, 6.2]], alfombra: 1, part: 'gotas', luces: [['f', 0, 0.5, '#ff9a3c', 3.2]], afuera: C.lluvia, lluviaVentana: 1, niebla: ['#1a110a', 3, 14] }),
    mar: fuera({ cielo: C.dia, sol: [0.7, 0.14], nubes: 5, aves: 1, suelo: 'arena', camino: 'arena_humeda', anchoC: 1.2, curva: 0.4, agua: { lado: 'der', desde: 2.2, t: 'mar' }, lejos: [['dunas', '#e8cf95', 0.08, 0.4]], obj: [['palmera', 0.07, 3, 9], ['hierba_duna', 0.25, 1.4, 6], ['concha', 0.15, 1.3, 2.1], ['roca', 0.04, 1.5, 6]], part: 'viento', niebla: ['#d9eeff', 18, 70] }),
    puerto: fuera({ cielo: C.dia, sol: [0.25, 0.16], nubes: 4, aves: 1, suelo: 'tablas', camino: null, curva: 0.15, agua: { lado: 'der', desde: 2.4, t: 'mar' }, lejos: [['colinas', '#8fbf9a', 0.12, 0.3]], obj: [['poste', 0.4, 2.5, 2.6], ['barca', 0.06, 3.5, 9], ['barril', 0.1, 1.3, 2.2], ['cajas', 0.08, 1.2, 2.2], ['farol', 0.05, 2.1, 2.2]], meta: ['barco_grande', 24, 12, 5], part: 'viento' }),
    faro: dentro({ pared: 'piedra', ancho: 1.8, fondo: 4.2, quieto: 1, deco: [['i', 0.8, 2.6, 1.0, 2.4, 'ventana'], ['d', 0.8, 2.6, 1.0, 2.4, 'ventana'], ['f', -0.9, 0.9, 1.0, 2.4, 'ventana']], afuera: ['#5fa0e0', '#bfe3ff'], muebles: [['baul', 0.4, 3.0], ['lampara_techo', 0, 2]], niebla: ['#2b241e', 2, 9], part: 'polvo' }),
    dunas: fuera({ cielo: ['#2f2f6a', '#b0708a', '#ffbf8a'], sol: [0.3, 0.38, 'ocaso'], estrellas: 0.4, suelo: 'arena', camino: null, quieto: 1, noche: 0.3, part: 'brasas', meta: ['fogata', 4.2, 4.2, 0], lejos: [['dunas', '#c99a6a', 0.12, 0.3]], obj: [['hierba_duna', 0.25, 1.6, 7], ['concha', 0.1, 1.4, 4], ['vehiculo', 0.012, 2.6, 3]], niebla: ['#6a4a6a', 8, 40] }),
    barranco: fuera({ cielo: C.lluvia, suelo: 'lodo', camino: 'lodo', anchoC: 0.7, curva: 0, muro: { lado: 'ambos', lx: 1.7, alto: 11 }, part: 'lluvia', mojado: 1, noche: 0.38, obj: [['roca', 0.15, 0.8, 1.5], ['tronco', 0.03, 0.8, 1.4]], niebla: ['#3d4550', 4, 30] }),
    hospital: dentro({ piso: 'baldosa', pared: 'blanca', techo: 'blanco', ancho: 2.0, fondo: 6, quieto: 1, deco: [['d', 1.6, 3.2, 1.0, 2.3, 'ventana'], ['f', -0.4, 0.2, 1.8, 2.3, 'reloj'], ['i', 2.4, 3.4, 1.2, 1.9, 'cuadro'], ['f', 0.8, 1.7, 0, 2.0, 'puerta']], afuera: C.dia, campoVentana: 1, muebles: [['cama', -0.6, 3.6], ['silla_grande', 1.2, 2.6], ['mesa_noche', -1.6, 4.6], ['cortina', 1.6, 4.9]], niebla: ['#cfd8e0', 4, 18], part: null }),
    torre: dentro({ pared: 'piedra', ancho: 2.3, fondo: 7.5, deco: [['i', 1, 3, 1.0, 2.6, 'mapas'], ['i', 3.4, 5.4, 1.0, 2.6, 'mapas'], ['d', 1, 3, 1.0, 2.6, 'mapas'], ['d', 3.4, 5.4, 1.2, 2.4, 'ventana'], ['f', -1.0, 1.0, 1.0, 2.6, 'mapas'], ['i', 5.8, 7.0, 1.2, 2.4, 'mapa']], afuera: C.gris, muebles: [['mesa', 0.2, 4.4], ['estante', -1.9, 6.2], ['lampara_techo', 0, 3], ['lampara_techo', 0, 6]], niebla: ['#1d1812', 2.5, 13], part: 'polvo' }),
    barco: dentro({ pared: 'madera_v', techo: 'vigas', alto: 2.2, ancho: 1.9, fondo: 9, deco: [['i', 3, 3.6, 1.2, 1.7, 'ventana_avion']], afuera: C.noche, muebles: [['cajas', -1.3, 2.4], ['barril', 1.4, 3.4], ['cajas', 1.2, 6], ['barril', -1.4, 6.6], ['lampara_techo', 0, 4]], niebla: ['#0c0805', 1.5, 9], noche: 0.35, part: 'polvo' }),
    cima: fuera({ cielo: C.dia, sol: [0.8, 0.12], nubes: 7, suelo: 'pasto_seco', camino: 'roca', part: 'viento', lejos: [['colinas', '#9fc3a8', 0.06, 0.2], ['montes', '#b7c8dc', 0.12, 0.1, 1]], obj: [['roca', 0.2, 1.3, 6], ['hierba', 0.5, 1.05, 3], ['pino', 0.04, 3, 9]], meta: ['avion', 70, 50, -6], niebla: ['#e3f0ff', 30, 110] }),
    terminal: dentro({ piso: 'baldosa', pared: 'vidrio', techo: 'blanco', ancho: 4.2, alto: 4.5, fondo: 0, vel: 0.6, afuera: ['#060a22', '#1b2558'], noche: 0.1, obj: [['banco', 0.5, 2.2, 3.4], ['planta', 0.08, 3.6, 3.9], ['maletas', 0.08, 1.4, 3]], deco: [], niebla: ['#0c1230', 6, 34] }),
    puerta: dentro({ piso: 'baldosa', pared: 'vidrio', techo: 'blanco', ancho: 4.2, alto: 4.5, fondo: 0, vel: 0.4, afuera: ['#5fa8ff', '#e6f4ff'], obj: [['banco', 0.4, 2.2, 3.4], ['planta', 0.06, 3.6, 3.9], ['maletas', 0.06, 1.4, 3]], meta: ['avion', 24, 18, 0], niebla: ['#dceeff', 10, 46] }),
    avion: dentro({ piso: 'alfombra', pared: 'avion', techo: 'blanco', ancho: 1.3, alto: 2.1, fondo: 0, quieto: 1, afuera: C.dia, obj: [['asiento', 1.1, 0.85, 0.85]], niebla: ['#e8edf2', 4, 18] }),
    ny: fuera({ cielo: ['#120c34', '#3a2468', '#b0548a'], estrellas: 0.3, suelo: 'ciudad', camino: null, curva: 0.15, vel: 1.0, noche: 0.22, part: 'luces', lejos: [['ciudad', '#1b1840', 0.4, 0.2]], obj: [['edificio', 0.3, 4.5, 9], ['farola', 0.1, 3.4, 3.5], ['arbol_ciudad', 0.07, 4.2, 4.6]], niebla: ['#3a2a5a', 18, 80] }),
    oscuro: fuera({ cielo: ['#000000', '#040407', '#08080e'], suelo: 'oscuro', camino: null, quieto: 1, lejos: [], obj: [], noche: 0.5, foco: 1, niebla: ['#000000', 2, 9] }),
    refugio_nox: dentro({ piso: 'tierra', pared: 'raiz', techo: 'raiz', ancho: 1.5, alto: 2.2, fondo: 4.6, vel: 0.35, deco: [['i', 0.6, 3.8, 1.0, 2.0, 'cartas'], ['d', 0.6, 3.8, 1.0, 2.0, 'cartas'], ['f', -0.9, 0.9, 0.8, 1.9, 'cartas']], muebles: [['vela', -0.7, 2.4], ['baul', 0.6, 3.6], ['vela', 0.9, 1.6], ['vela', -0.3, 3.9]], niebla: ['#100804', 1.5, 8], noche: 0.42, part: 'polvo' }),
    valle_vacio: fuera({ cielo: C.gris, nubes: 6, suelo: 'pasto_seco', camino: 'tierra', anchoC: 0.7, curva: 0.3, part: 'viento', lejos: [['montes', '#9aa3ad', 0.35, 0.15, 1], ['colinas', '#a7ad8a', 0.12, 0.3]], obj: [['arbol_seco', 0.05, 3, 12], ['roca', 0.08, 1.4, 8], ['hierba_duna', 0.3, 1.2, 6], ['ruina_columna', 0.015, 3, 10]], niebla: ['#c9cdd2', 10, 50] }),
    calle_refugio: fuera({ cielo: ['#0b0b24', '#22204a', '#4a3060'], estrellas: 0.5, luna: [0.5, 0.1], suelo: 'piedra', camino: null, curva: 0.1, anchoC: 1.0, vel: 0.8, muro: { lado: 'ambos', lx: 2.0, alto: 10, tex: 'ladrillo' }, noche: 0.3, part: 'luciernagas', obj: [['farol', 0.08, 1.5, 1.7], ['buzon', 0.12, 1.4, 1.7], ['planta', 0.1, 1.5, 1.7], ['banderines', 0.05, 0, 0.1], ['linterna', 0.1, 0.4, 1.2]], niebla: ['#2a2340', 6, 30] }),
    ny_cuarto: dentro({ piso: 'tablas_l', pared: 'ladrillo', techo: 'blanco', ancho: 1.8, alto: 2.7, fondo: 4.6, quieto: 1, deco: [['f', -1.4, 1.4, 0.6, 2.4, 'ventana_ciudad'], ['i', 1.2, 2.4, 1.0, 1.9, 'cuadro'], ['d', 1.0, 2.4, 1.1, 1.9, 'mapa']], muebles: [['cama', -0.9, 3.5], ['mesa', 0.9, 3.3], ['maletas', 1.3, 2.0], ['planta', -1.4, 2.0], ['lampara_techo', 0, 2.2]], afuera: ['#0b1030', '#3a2a6a'], noche: 0.1, niebla: ['#1a1414', 2, 10], part: 'polvo' }),
    roble_comunidad: fuera({ cielo: C.tarde, sol: [0.8, 0.24], nubes: 3, aves: 1, part: 'polen', obj: [...OBJ_BOSQUE, ['tienda', 0.07, 2.4, 6], ['cabana', 0.035, 3.4, 8], ['mirador_madera', 0.02, 4, 9], ['banderines', 0.06, 0, 0.1], ['farol_madera', 0.1, 1.35, 1.45], ['mochilas', 0.04, 1.4, 3]], meta: ['roble', 30, 14, 0] }),
    llanura_noche: fuera({ cielo: C.noche, estrellas: 1.5, luna: [0.25, 0.14], suelo: 'pasto_noche', camino: 'tierra', curva: 0.4, noche: 0.42, lejos: [['ciudad', '#141830', 0.07, 0.15], ['colinas', '#1c2a3a', 0.12, 0.3]], obj: [['hierba', 0.4, 1.05, 4], ['roca', 0.05, 1.5, 6], ['arbol_seco', 0.03, 3, 10], ['farol_madera', 0.03, 1.4, 1.5]], part: 'luciernagas', meta: ['avion', 40, 26, -12], niebla: ['#10183a', 10, 50] }),
    bodega: dentro({ pared: 'madera_v', techo: 'vigas', alto: 2.0, ancho: 1.7, fondo: 6, quieto: 1, deco: [['i', 2, 2.6, 1.2, 1.6, 'ventana_avion'], ['d', 3.6, 4.2, 1.2, 1.6, 'ventana_avion']], muebles: [['barril', -1.2, 2.2], ['cajas', 1.1, 3.0], ['barril', 1.3, 4.4], ['cajas', -1.1, 4.8], ['baul', 0.2, 5.4]], niebla: ['#050302', 1, 7], noche: 0.55, foco: 1, part: 'gotas' }),
    creditos: fuera({ cielo: C.noche, estrellas: 2, luna: [0.82, 0.16], suelo: 'pasto_noche', camino: null, quieto: 1, noche: 0.4, part: 'luciernagas', meta: ['roble', 26, 26, 0], niebla: ['#121a45', 10, 50] }),
  };
  M.tiene = (k) => !!LUG[k]; M.LUG = LUG;
  Object.assign(LUG, NUEVOS);

  // paletas de suelo [base, oscuro, claro] y tipo de textura
  const SUE = {
    pasto: [['#6cbd57', '#57a647', '#8ad46d'], 'pasto'], pasto_noche: [['#2e5c46', '#244b39', '#3d7056'], 'pasto'], pasto_seco: [['#9fb25c', '#8a9c4c', '#b8c972'], 'pasto'], pasto_oscuro: [['#457f45', '#386a39', '#5a9655'], 'pasto'],
    tierra: [['#c8a06a', '#ad8655', '#dcbb88'], 'tierra'], lodo: [['#7a5a3a', '#634a30', '#8f6c48'], 'tierra'], arena: [['#efd59c', '#dfc082', '#f8e6b8'], 'arena'], arena_humeda: [['#d6b884', '#c6a670', '#e3c896'], 'arena'],
    nieve: [['#eef4fb', '#d6e2f0', '#ffffff'], 'nieve'], nieve_camino: [['#d0dae8', '#bcc8d9', '#e2eaf4'], 'tierra'], roca: [['#8d8780', '#76716b', '#a49e97'], 'roca'], piedra: [['#9c958a', '#857e74', '#b3ac9f'], 'losas'],
    tablas: [['#a7713e', '#875a2f', '#c28c55'], 'tablas'], tablas_l: [['#9a6636', '#7a4f29', '#b5804a'], 'tablas_l'], baldosa: [['#e4e9ee', '#c7d0d9', '#ffffff'], 'baldosa'], alfombra: [['#3b5aa8', '#2f4a8c', '#4f70c4'], 'alfombra'],
    ciudad: [['#3b3d46', '#30323a', '#4a4d57'], 'ciudad'], selva: [['#3e6b34', '#2f5629', '#55843f'], 'selva'], tejas: [['#9a4b32', '#7a3a26', '#b55d40'], 'tejas'], oscuro: [['#0b0b12', '#07070c', '#13131d'], 'tierra'],
  };
  const PARED = { ladrillo: ['#9a4b32', '#6e3322', '#b55d40'], raiz: ['#5b4632', '#3e2f22', '#73593f'], troncos: ['#8a5a2f', '#5e3b1c', '#a8743f'], piedra: ['#8d8780', '#6b665f', '#a8a299'], roca: ['#5f5247', '#4a3f36', '#776759'], blanca: ['#eef1f4', '#cfd6dd', '#ffffff'], madera_v: ['#8a6038', '#5f3f22', '#a8774a'], vidrio: ['#3b4453', '#22293a', '#6b7a90'], avion: ['#eef1f4', '#cfd6dd', '#ffffff'] };
  const TECHO = { raiz: ['#3e2f22', '#2a2018', '#5b4632'], vigas: ['#5e3b1c', '#3f2612', '#7a5230'], roca: ['#4a3f36', '#3a3029', '#5f5247'], blanco: ['#f4f6f8', '#d6dde4', '#ffffff'] };
  const AGUA = { rio: ['#4fa6d8', '#3a8cc0', '#9ad8f6'], mar: ['#2f8fd0', '#2277b3', '#8fd0f5'], poza: ['#3fc1c9', '#2ea4ad', '#9ff2ee'], laguna: ['#4f9fb0', '#3f8696', '#8fcfd9'], abismo: ['#21425f', '#183450', '#3a6890'] };

  // ================== ESTADO ==================
  let cv = null, gd = null, mundo = null, gm = null, part = null, gp = null, img = null, buf = null, W = 160, H = 260, P = 4, F = 150, hz = 100, hzMeta = 100;
  let encendido = false, raf = 0, T = 0, antes = 0, camZ = 0, vel = 0, caminar = true, paso = 0, cajaTop = 0.62;
  let E = null, Ek = '', cielo32 = null, nubes = [], estrellas = [], aves = [], pal = {}, transicion = null, iniZ = 0;
  let quien = [], habla = { k: null, hasta: 0, emo: null, ini: 0 }, emociones = {}, burbuja = { k: null, hasta: 0 };
  let peach = null, dzMaxPj = 99; // el GIF de Peach (mio del cuarto)
  const BAJA = { cuadros: 0 };
  const toI = (c) => (255 << 24) | ((c[2] | 0) << 16) | ((c[1] | 0) << 8) | (c[0] | 0);
  function medir() {
    if (!cv) return; const r = cv.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(3, devicePixelRatio || 1);
    const dw = Math.round(r.width * dpr), dh = Math.round(r.height * dpr);
    P = r.width < r.height ? Math.max(2, Math.round(dw / 150)) : Math.max(2, Math.round(dh / 190));
    W = Math.ceil(dw / P); H = Math.ceil(dh / P); cv.width = W * P; cv.height = H * P; gd.imageSmoothingEnabled = false;
    mundo.width = W; mundo.height = H; part.width = W; part.height = H; gm.imageSmoothingEnabled = false; gp.imageSmoothingEnabled = false;
    img = gm.createImageData(W, H); buf = new Uint32Array(img.data.buffer); F = Math.min(W * 1.0, H * 0.95); hzMeta = Math.round(H * (r.width < r.height ? 0.42 : 0.44)); hz = hzMeta;
    if (E) prepCielo();
  }
  // ---------- cielo ----------
  function prepCielo() {
    const [c0, c1, c2] = E.cielo.map(hx); cielo32 = new Uint32Array(W * H); const alto = Math.max(1, hzMeta + 6);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = Math.min(1, y / alto), b = BAYER[(y & 3) * 4 + (x & 3)] * 0.12 - 0.06, tt = sat(t + b);
      const c = tt < 0.55 ? mezcla(c0, c1, tt / 0.55) : mezcla(c1, c2, (tt - 0.55) / 0.45); cielo32[y * W + x] = toI(c);
    }
    const pon = (x, y, c, a = 1) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x, v = cielo32[i]; const o = [v & 255, (v >> 8) & 255, (v >> 16) & 255]; cielo32[i] = toI(mezcla(o, c, a)); };
    if (E.arcoiris) { const cs = ['#ff5a5a', '#ffb02e', '#ffe14a', '#5cd65c', '#4aa8ff', '#9a6cd8'].map(hx); for (let k = 0; k < 6; k++) for (let a = 0; a < 400; a++) { const t = Math.PI + (a / 400) * Math.PI, r = W * 0.42 - k; pon(W * 0.55 + Math.cos(t) * r, hzMeta + Math.sin(t) * r * 0.7, cs[k], 0.45); } }
    if (E.sol) { const [sx, sy, tipo] = E.sol, cx = sx * W, cy = sy * H, r = tipo === 'ocaso' ? W * 0.09 : W * 0.06; for (let y = -r * 2.4; y <= r * 2.4; y++) for (let x = -r * 2.4; x <= r * 2.4; x++) { const d = Math.hypot(x, y); if (d <= r) pon(cx + x, cy + y, tipo === 'ocaso' ? (d > r - 1 ? hx('#ffb347') : hx('#ffe08a')) : d > r - 1 ? hx('#ffd84a') : hx('#fff6c0')); else if (d < r * 2.4) { const a = (1 - (d - r) / (r * 1.4)) * 0.35; if (a > 0 && BAYER[((cy + y) & 3) * 4 + ((cx + x) & 3)] < a * 2.2) pon(cx + x, cy + y, hx(tipo === 'ocaso' ? '#ffc078' : '#fff1b0'), a); } } }
    if (E.luna) { const [sx, sy] = E.luna, cx = sx * W, cy = sy * H, r = Math.max(4, W * 0.04); for (let y = -r * 2; y <= r * 2; y++) for (let x = -r * 2; x <= r * 2; x++) { const d = Math.hypot(x, y), d2 = Math.hypot(x + r * 0.45, y - r * 0.2); if (d <= r && d2 > r * 0.85) pon(cx + x, cy + y, hx('#fff6d8')); else if (d < r * 2 && d > r) { const a = (1 - (d - r) / r) * 0.18; pon(cx + x, cy + y, hx('#c8d4ff'), a); } } }
    estrellas = []; if (E.estrellas) { const n = Math.round(W * H * 0.0035 * E.estrellas); for (let i = 0; i < n; i++) { const x = (h2(i, 3) * W) | 0, y = (h2(i, 7) * hzMeta * 0.95) | 0; estrellas.push([x, y, h2(i, 11) * 6.28, h2(i, 13) > 0.85 ? 2 : 1]); } }
    nubes = []; for (let i = 0; i < (E.nubes || 0); i++) nubes.push({ x: h2(i, 21) * W * 1.6, y: 4 + h2(i, 23) * hzMeta * 0.45, w: 14 + h2(i, 25) * 26, v: 0.6 + h2(i, 27) * 1.2 });
    aves = []; if (E.aves) for (let i = 0; i < 4; i++) aves.push({ x: -h2(i, 31) * W, y: 8 + h2(i, 33) * hzMeta * 0.4, v: 6 + h2(i, 35) * 6, f: h2(i, 37) * 6 });
  }
  // ---------- curva del camino ----------
  const cx = (z) => (E.curva || 0) * (3 * Math.sin(z * 0.021) + 1.6 * Math.sin(z * 0.047 + 1.3));
  const cxd = (z) => (E.curva || 0) * (3 * 0.021 * Math.cos(z * 0.021) + 1.6 * 0.047 * Math.cos(z * 0.047 + 1.3));
  let pend = 0, cx0 = 0;
  const off = (dz) => (E.tipo === 'dentro' ? 0 : cx(camZ + dz) - cx0 - dz * pend);
  // ---------- texturas (dejan el color en CR, CG, CB) ----------
  let CR = 0, CG = 0, CB = 0, dentroAhora = false;
  const pon3 = (c) => { CR = c[0]; CG = c[1]; CB = c[2]; };
  function texSuelo(tipo, p, wx, wz, dz) {
    const lejos = dz > 22;
    switch (tipo) {
      case 'pasto': { const n = h2(Math.floor(wx * 6), Math.floor(wz * 6)); const m = h2(Math.floor(wx * 0.6), Math.floor(wz * 0.6)); pon3(lejos ? p[0] : n < 0.1 ? p[1] : n > 0.9 ? p[2] : p[0]); if (m < 0.3) { CR *= 0.95; CG *= 0.97; CB *= 0.95; } break; }
      case 'tierra': { const n = h2(Math.floor(wx * 8), Math.floor(wz * 8)); pon3(lejos ? p[0] : n < 0.05 ? p[2] : n < 0.12 ? p[1] : p[0]); break; }
      case 'arena': { const r = Math.sin(wz * 3 + Math.sin(wx * 1.3) * 2); pon3(r > 0.85 && !lejos ? p[2] : r < -0.9 ? p[1] : p[0]); if (!lejos && h2(Math.floor(wx * 9), Math.floor(wz * 9)) < 0.03) pon3(p[1]); break; }
      case 'nieve': { const r = Math.sin(wz * 1.4 + Math.sin(wx * 0.8) * 2); pon3(r > 0.7 ? p[2] : r < -0.8 ? p[1] : p[0]); if (!lejos && h2(Math.floor(wx * 10), Math.floor(wz * 10)) < 0.006 && Math.sin(T * 3 + wx * 9) > 0.3) pon3([255, 255, 255]); break; }
      case 'roca': { const a = h2(Math.floor(wx * 2), Math.floor(wz * 2)), n = h2(Math.floor(wx * 7), Math.floor(wz * 7)); pon3(a < 0.33 ? p[1] : a > 0.75 ? p[2] : p[0]); if (!lejos && n < 0.06) pon3(p[1]); break; }
      case 'losas': { const fx = wx * 1.6 + (Math.floor(wz * 1.6) % 2) * 0.5, j = fx - Math.floor(fx) < 0.07 || wz * 1.6 - Math.floor(wz * 1.6) < 0.08; const a = h2(Math.floor(fx), Math.floor(wz * 1.6)); pon3(j && !lejos ? p[1] : a > 0.7 ? p[2] : p[0]); if (!lejos && h2(Math.floor(wx * 8), Math.floor(wz * 8)) < 0.04) pon3([95, 140, 70]); break; }
      case 'tablas': { const k = wz * 2.5, j = k - Math.floor(k) < 0.12; const a = h2(0, Math.floor(k)); pon3(j ? p[1] : a > 0.6 ? p[2] : p[0]); if (!lejos && h2(Math.floor(wx * 10), Math.floor(k)) < 0.04) pon3(p[1]); break; }
      case 'tablas_l': { const k = wx * 3, i = Math.floor(k), j = k - i < 0.1 || (wz * 0.7 + i * 0.37) % 1 < 0.03; pon3(j ? p[1] : h2(i, 5) > 0.6 ? p[2] : p[0]); break; }
      case 'baldosa': { const j = (wx * 1.4) % 1 < 0.05 || (wx * 1.4) % 1 > 0.95 || (wz * 1.4) % 1 < 0.05; pon3(j ? p[1] : (Math.floor(wx * 1.4) + Math.floor(wz * 1.4)) % 2 ? p[0] : p[2]); if (Math.abs(wx) < 0.5 && !j) { CR = CR * 0.9 + 25; CG = CG * 0.9 + 25; CB = CB * 0.9 + 25; } break; }
      case 'alfombra': { const b = Math.abs(wx) > 0.9; pon3(b ? [200, 160, 60] : (Math.floor(wz * 2) % 2) ? p[0] : p[2]); break; }
      case 'ciudad': { const a = Math.abs(wx); if (a > 3.1) { const j = (wz * 0.8) % 1 < 0.06 || (wx * 0.8) % 1 < 0.06; pon3(j ? [120, 118, 130] : [150, 148, 160]); } else if (a > 2.95) pon3([180, 178, 190]); else { pon3(h2(Math.floor(wx * 8), Math.floor(wz * 8)) < 0.08 && !lejos ? p[2] : p[0]); if (a < 0.07 && (wz * 0.35) % 1 < 0.5) pon3([240, 200, 70]); if (Math.abs(a - 1.6) < 0.06) pon3([220, 220, 230]); } const r = Math.sin(wz * 0.9 + wx) * 0.5 + 0.5; if (a < 2.95) { CR += r * 18; CG += r * 12; CB += r * 28; } break; }
      case 'selva': { const n = h2(Math.floor(wx * 5), Math.floor(wz * 5)), m = h2(Math.floor(wx * 1.2), Math.floor(wz * 1.2)); pon3(lejos ? p[0] : n < 0.15 ? [110, 80, 45] : n < 0.3 ? p[1] : n > 0.85 ? p[2] : p[0]); if (m < 0.25) { CR *= 0.85; CG *= 0.9; CB *= 0.85; } break; }
      case 'tejas': { const k = wz * 3, f = Math.floor(k), u = wx * 2 + (f % 2) * 0.5; pon3(k - f < 0.15 ? p[1] : u - Math.floor(u) < 0.08 ? p[1] : h2(Math.floor(u), f) > 0.7 ? p[2] : p[0]); break; }
      default: pon3(p[0]);
    }
  }
  function texAgua(p, wx, wz, dz, orilla) {
    const s = Math.sin(wz * 1.7 + T * 1.6 + Math.sin(wx * 0.9 + T * 0.5) * 1.5), s2 = Math.sin(wz * 4.1 - T * 2.2 + wx * 1.7);
    pon3(s > 0.6 ? p[2] : s < -0.5 ? p[1] : p[0]);
    if (dz < 26 && s2 > 0.93 && s > 0.2) pon3([240, 250, 255]);
    if (orilla < 0.22) { const k = 0.65 + Math.sin(T * 2 + wz * 2) * 0.25; CR += (240 - CR) * k; CG += (248 - CG) * k; CB += (255 - CB) * k; }
  }
  function texPared(tipo, p, u, wy) {
    switch (tipo) {
      case 'troncos': { const k = wy * 3.2, i = Math.floor(k), v = k - i; pon3(v < 0.12 || v > 0.9 ? p[1] : v < 0.32 ? p[2] : p[0]); if (h2(Math.floor(u * 5), i) < 0.05 && v > 0.3 && v < 0.7) pon3(p[1]); break; }
      case 'piedra': { const fy = wy * 3, r = Math.floor(fy), fx = u * 2 + (r % 2) * 0.5, c = Math.floor(fx); const j = fy - r < 0.1 || fx - c < 0.06; pon3(j ? p[1] : h2(c, r) > 0.66 ? p[2] : h2(c, r) < 0.2 ? mezcla(p[0], p[1], 0.5) : p[0]); break; }
      case 'roca': { const a = h2(Math.floor(u * 2.3), Math.floor(wy * 2.3)), b = h2(Math.floor(u * 6), Math.floor(wy * 6)); pon3(a < 0.3 ? p[1] : a > 0.75 ? p[2] : p[0]); if (b < 0.08) pon3(p[1]); break; }
      case 'ladrillo': { const fy = wy * 5, r = Math.floor(fy), fx = u * 2.6 + (r % 2) * 0.5, c = Math.floor(fx); const j = fy - r < 0.16 || fx - c < 0.07; pon3(j ? [190, 170, 150] : h2(c, r) > 0.7 ? p[2] : h2(c, r) < 0.2 ? p[1] : p[0]); if (!dentroAhora) { const vu = ((u * 0.45) % 1 + 1) % 1, vy = (wy - 1.6) % 2.6; if (wy > 1.6 && vu > 0.3 && vu < 0.62 && vy > 0.4 && vy < 1.6) { const on = h2(Math.floor(u * 0.45), Math.floor((wy - 1.6) / 2.6)) > 0.45; pon3(vu < 0.33 || vu > 0.59 || vy < 0.48 || vy > 1.52 ? [60, 40, 30] : on ? [255, 212, 120] : [40, 50, 80]); } } break; }
      case 'raiz': { const k = u * 3 + Math.sin(wy * 2.3 + u) * 0.6, i = Math.floor(k); pon3(k - i < 0.18 ? p[1] : h2(i, Math.floor(wy * 2)) > 0.7 ? p[2] : p[0]); if (h2(Math.floor(u * 6), Math.floor(wy * 6)) < 0.03) pon3([95, 140, 70]); break; }
      case 'blanca': pon3(wy < 0.15 ? p[1] : wy > 0.97 && wy < 1.02 ? p[1] : p[0]); break;
      case 'madera_v': { const k = u * 4, i = Math.floor(k); pon3(k - i < 0.1 ? p[1] : h2(i, 3) > 0.6 ? p[2] : p[0]); if (h2(i, Math.floor(wy * 4)) < 0.04) pon3(p[1]); break; }
      case 'vidrio': { const mu = (u * 0.5) % 1 < 0.04, mv = (wy * 0.55) % 1 < 0.035; if (mu || mv || wy < 0.35) { pon3(wy < 0.35 ? [70, 76, 90] : p[1]); break; } const [a, b] = pal.afuera; const t = sat(1 - (wy - 0.35) / 4); pon3(mezcla(a, b, t)); if (wy < 1.15) pon3(mezcla(CR ? [CR, CG, CB] : a, [60, 64, 75], 0.6)); if (wy < 1.15 && (u * 0.7) % 1 < 0.03) pon3([255, 220, 120]); CR = CR * 0.85 + 20; CG = CG * 0.85 + 24; CB = CB * 0.85 + 34; break; }
      case 'avion': { const k = (u * 1.1) % 1; const ven = wy > 1.0 && wy < 1.5 && k > 0.35 && k < 0.6; if (ven) { const nube = Math.sin((u * 1.1 + T * 0.8) * 3) > 0.6 && wy < 1.3; pon3(nube ? [244, 248, 255] : wy > 1.3 ? [127, 196, 245] : [180, 220, 250]); } else pon3(wy < 0.4 ? [130, 150, 190] : p[0]); break; }
      default: pon3(p[0]);
    }
  }
  function texTecho(tipo, p, wx, wz) {
    if (tipo === 'vigas') { const b = (wz / 1.6) % 1 < 0.18; pon3(b ? p[1] : Math.floor(wx * 3) % 2 ? p[0] : p[2]); return; }
    if (tipo === 'blanco') { const l = (wz / 3) % 1 < 0.22 && Math.abs(wx) < 0.6; pon3(l ? [255, 255, 245] : (wx * 1.4) % 1 < 0.04 || (wz * 1.4) % 1 < 0.04 ? p[1] : p[0]); return; }
    const a = h2(Math.floor(wx * 2.5), Math.floor(wz * 2.5)); pon3(a < 0.3 ? p[1] : a > 0.8 ? p[2] : p[0]);
  }
  // ---------- capas lejanas (siluetas) ----------
  function alturaCapa(L, x, sh) {
    const [tipo, , alto, par, semi] = L, u = x + sh * par, A = alto * hz, s = (semi || 0) * 7;
    switch (tipo) {
      case 'montes': { let h = 0.55 + 0.45 * (1 - Math.abs(Math.sin(u * 0.021 + s))) * 0.9 + 0.25 * Math.sin(u * 0.055 + s * 2); h *= 0.85 + 0.15 * Math.sin(u * 0.13); return A * h; }
      case 'colinas': return A * (0.6 + 0.25 * Math.sin(u * 0.04 + s) + 0.15 * Math.sin(u * 0.09 + 1));
      case 'bosque': { const b = A * (0.65 + 0.2 * Math.sin(u * 0.05)); const k = ((u % 7) + 7) % 7; return b + (3.5 - Math.abs(k - 3.5)) * 1.6 * (0.6 + h2(Math.floor(u / 7), 1) * 0.6); }
      case 'selva': { const b = A * (0.7 + 0.2 * Math.sin(u * 0.035)); const k = ((u % 11) + 11) % 11; return b + Math.sqrt(Math.max(0, 30 - (k - 5.5) * (k - 5.5))) * 0.9 * (0.6 + h2(Math.floor(u / 11), 2) * 0.6); }
      case 'ciudad': { const i = Math.floor(u / 6); return A * (0.35 + h2(i, 4) * 0.65) * (h2(i, 9) > 0.85 ? 1.3 : 1); }
      case 'dunas': return A * (0.5 + 0.3 * Math.sin(u * 0.03 + s) + 0.2 * Math.sin(u * 0.071));
      default: return 0;
    }
  }
  // ---------- objetos del lugar ----------
  const VIS = 62;
  function objetos(lista) {
    if (!E.obj) return; const sem = Ek.length * 97 + Ek.charCodeAt(0);
    const z0 = Math.floor(camZ + 0.5), z1 = Math.floor(camZ + (E.tipo === 'dentro' ? 34 : VIS));
    for (let c = z0; c <= z1; c++) for (let s = -1; s <= 1; s += 2) for (let j = 0; j < E.obj.length; j++) {
      const [nom, dens, a, b, op] = E.obj[j]; if (h2(c * 7 + j * 131 + sem, s * 13 + 5) >= dens) continue;
      let lx = a < 0 ? a + h2(c, j * 3 + s) * (b - a) : s * (a + h2(c, j * 3 + s + 40) * (b - a)); if (a < 0 && s > 0) continue;
      const z = c + h2(c * 3 + j, s * 11 + 9); const dz = z - camZ; if (dz < 0.35) continue;
      const def = SPR[nom]; if (!def) continue; const o = def[4] || {};
      if (E.agua && !o.agua && enAgua(lx)) continue; if (E.agua && o.agua && !enAgua(lx) && nom !== 'poste') continue;
      if (E.muro) { const lim = E.muro.lx - 0.15; if ((E.muro.lado !== 'der' && lx < -lim) || (E.muro.lado !== 'izq' && lx > lim)) continue; }
      if (E.tipo === 'dentro' && Math.abs(lx) > E.ancho - 0.2) lx = Math.sign(lx) * (E.ancho - 0.25);
      if (o.techo ? dz < 2.6 : o.elev ? dz < 5 : dz < 0.9 + def[2] * 0.12) continue;
      if (E.tipo !== 'dentro' && !o.techo && !o.agua && !o.elev && a >= 0) { const mitad = (def[2] * def[0]) / def[1] / 2 * 0.8, lib = (E.anchoC || 0.6) + 0.2; if (Math.abs(lx) - mitad < lib) lx = s * (lib + mitad); }
      lista.push({ nom, v: Math.floor(h2(c, j + 77) * (o.n || 1)), lx, dz, op: op || {} });
    }
  }
  function enAgua(lx) { const A = E.agua; if (!A) return false; if (A.lado === 'todo') return Math.abs(lx) > (E.anchoC || 0.6) + 0.05; if (A.lado === 'der') return lx > A.desde; if (A.lado === 'izq') return lx < -A.desde; return Math.abs(lx) > A.desde; }

  // ================== DIBUJAR UN CUADRO ==================
  function pintar(dt) {
    if (!E || !img) return;
    const quieto = E.quieto || !caminar || transicion?.negro;
    const meta = quieto ? 0 : E.vel; vel += (meta - vel) * Math.min(1, dt * (meta > vel ? 1.2 : 2.2)); camZ += vel * dt; paso += vel * dt * 1.6;
    if (E.tipo === 'dentro' && E.fondo) { const max = Math.max(0, E.fondo - 4.2); if (camZ > max) { camZ = max; vel = 0; } }
    // horizonte: sube un poco si la caja de diálogo es alta (la cámara mira hacia arriba)
    dzMaxPj = E.tipo === 'dentro' && E.fondo ? Math.max(1.7, E.fondo - camZ - 0.45) : 99;
    const pieMax = cajaTop * H - 6, objetivo = Math.min(Math.round(H * (W < H ? 0.42 : 0.44)), Math.round(pieMax - H * 0.16), Math.round(pieMax - (1.5 * F) / Math.min(dzMaxPj, 6))); hz += (objetivo - hz) * Math.min(1, dt * 4); const hzI = hz;
    const bob = Math.sin(paso * 3.2) * 0.03 * Math.min(1, vel), camH = 1.5 + bob + (E.tipo === 'dentro' ? 0.05 : 0); pend = cxd(camZ); cx0 = cx(camZ);
    const sh = -pend * F * 1.6 + T * (E.nubes ? 0.4 : 0.15);
    const pS = SUE[E.suelo || 'pasto'] || SUE.pasto, pSc = pS[0].map(hx), pC = E.camino ? (SUE[E.camino] || SUE.tierra) : null, pCc = pC ? pC[0].map(hx) : null;
    const pA = E.agua ? AGUA[E.agua.t].map(hx) : null, fog = hx(E.niebla[0]), fz0 = E.niebla[1], fz1 = E.niebla[2];
    const dentroT = E.tipo === 'dentro', pP = dentroT ? (PARED[E.pared] || PARED.troncos).map(hx) : null, pT = dentroT && E.techo ? (TECHO[E.techo] || TECHO.vigas).map(hx) : null, pPi = dentroT ? (SUE[E.piso] || SUE.tablas_l) : null;
    const pPic = pPi ? pPi[0].map(hx) : null, pAlf = SUE.alfombra[0].map(hx);
    const capas = (E.lejos || []).map((L) => { const a = new Int16Array(W); for (let x = 0; x < W; x++) a[x] = Math.round(hzI - alturaCapa(L, x, sh)); return [a, hx(L[1])]; });
    const ancho = dentroT ? E.ancho : 0, techoAlto = dentroT ? E.alto : E.techo ? E.techo.alto : 0;
    const muroL = dentroT ? ancho : E.muro && E.muro.lado !== 'der' ? E.muro.lx : 0, muroR = dentroT ? ancho : E.muro && E.muro.lado !== 'izq' ? E.muro.lx : 0;
    const muroAlto = dentroT ? 99 : E.muro ? E.muro.alto : 0, texMuro = (E.muro && E.muro.tex) || 'roca', pMuro = (PARED[texMuro] || PARED.roca).map(hx); dentroAhora = dentroT;
    const fondo = dentroT && E.fondo ? E.fondo - camZ : 0;
    const decos = dentroT ? (E._deco || (E._deco = E.deco.map(([pa, a, b, y0, y1, n]) => ({ pa, a, b, y0, y1, t: decoTex(n, { afuera: E.afuera, lluvia: E.lluviaVentana, estrellas: E.estrellasVentana, nieve: E.nieveVentana, campo: E.campoVentana }) })))) : [];
    pal.afuera = (E.afuera || C.dia).map(hx);
    const mojado = E.mojado ? 0.82 : 1;
    for (let y = 0; y < H; y++) {
      const fy = y + 0.5 - hzI; let dzF = fy > 0 ? (camH * F) / fy : Infinity; let dzC = !dentroT && !E.techo ? Infinity : fy < 0 ? ((techoAlto - camH) * F) / -fy : Infinity;
      const ofs = dzF < 1e6 ? off(dzF) : 0, ofsC = dzC < 1e6 ? off(dzC) : 0;
      for (let x = 0; x < W; x++) {
        const i = y * W + x, dx = (x + 0.5 - W / 2) / F;
        let dz = Infinity, sup = 0;
        if (dzF < dz) { dz = dzF; sup = 1; }
        if (dzC < dz) { dz = dzC; sup = 2; }
        let dzW = Infinity, lado = 0;
        if (muroL && dx < -0.0001) { dzW = muroL / -dx; lado = -1; } else if (muroR && dx > 0.0001) { dzW = muroR / dx; lado = 1; }
        if (dzW < dz) { const wy = camH - (fy * dzW) / F; if (wy < muroAlto) { dz = dzW; sup = 3; } }
        if (fondo > 0 && fondo < dz) { dz = fondo; sup = 4; }
        if (sup === 0) {   // cielo, capas lejanas
          let c = cielo32[i]; for (let k = capas.length - 1; k >= 0; k--) { const [a, col] = capas[k]; if (y >= a[x]) { const t = k === capas.length - 1 ? 0.2 : 0.45; const L = E.lejos[k]; let cc = col; if (L[0] === 'montes' && L[4] && y < a[x] + 3 + ((x * 7) % 3)) cc = [238, 244, 252]; else if (y === a[x]) cc = mezcla(col, [255, 255, 255], 0.18); if (L[0] === 'ciudad' && y > a[x] + 1 && (x % 3) === 1 && (y % 3) === 1 && h2(x, y) > 0.55) cc = [255, 214, 120]; const cs = mezcla(cc, fog, t); c = toI(cs); break; } }
          buf[i] = c; continue;
        }
        if (sup === 2 && !dentroT) {   // copa de los árboles (selva) con huecos al cielo
          const wx = dx * dz - ofsC, wz = camZ + dz; const n = h2(Math.floor(wx * 1.6), Math.floor(wz * 1.6)), m = h2(Math.floor(wx * 5), Math.floor(wz * 5));
          if (n < E.techo.hueco && dz > 3) { let c = cielo32[i]; for (let k = capas.length - 1; k >= 0; k--) { const [a, col] = capas[k]; if (y >= a[x]) { c = toI(mezcla(col, fog, 0.3)); break; } } buf[i] = c; continue; }
          const g = m < 0.2 ? [30, 70, 40] : m > 0.8 ? [95, 160, 80] : n > 0.85 ? [60, 120, 55] : [42, 95, 50]; const f = sat((dz - fz0) / (fz1 - fz0)) * 0.7; const c = mezcla(g, fog, f); buf[i] = toI(c); continue;
        }
        let wx, wz = camZ + dz;
        if (sup === 1) {
          wx = dx * dz - ofs;
          if (dentroT) { if (E.alfombra && Math.abs(wx) < 1.0) texSuelo('alfombra', pAlf, wx, wz, dz); else texSuelo(pPi[1], pPic, wx, wz, dz); }
          else if (pA && enAgua(wx)) { const A = E.agua; const ori = A.lado === 'todo' ? Math.abs(wx) - (E.anchoC || 0.6) : A.lado === 'der' ? wx - A.desde : A.lado === 'izq' ? -wx - A.desde : Math.abs(wx) - A.desde; texAgua(pA, wx, wz, dz, A.t === 'abismo' ? 9 : ori); if (A.t === 'abismo') { CR *= 0.7; CG *= 0.75; CB *= 0.85; } }
          else if (pC && Math.abs(wx) < E.anchoC) { texSuelo(pC[1], pCc, wx, wz, dz); if (Math.abs(wx) > E.anchoC - 0.1) { CR *= 0.85; CG *= 0.85; CB *= 0.85; } }
          else texSuelo(pS[1], pSc, wx, wz, dz);
          if (mojado < 1) { CR *= mojado; CG *= mojado; CB *= mojado * 1.05; }
        } else if (sup === 2) { wx = dx * dz; texTecho(E.techo, pT, wx, wz); }
        else if (sup === 3) {
          const wy = camH - (fy * dz) / F; texPared(dentroT ? E.pared : texMuro, dentroT ? pP : pMuro, wz, wy);
          if (dentroT) for (const D of decos) { if (D.pa !== (lado < 0 ? 'i' : 'd') || !D.t) continue; if (wz >= D.a && wz < D.b && wy >= D.y0 && wy < D.y1) { const u = lado < 0 ? (D.b - wz) / (D.b - D.a) : (wz - D.a) / (D.b - D.a); const tx = Math.floor(u * D.t.w), ty = Math.floor((1 - (wy - D.y0) / (D.y1 - D.y0)) * D.t.h); const v = D.t.px[ty * D.t.w + tx]; if (v >>> 24 > 100) { CR = v & 255; CG = (v >> 8) & 255; CB = (v >> 16) & 255; } } }
          const sombra = 0.82 + 0.18 * Math.sin(lado * 0.5 + 1); CR *= sombra; CG *= sombra; CB *= sombra;
        } else {   // pared del fondo
          wx = dx * dz; const wy = camH - (fy * dz) / F; texPared(E.pared, pP, wx + 10, wy);
          for (const D of decos) { if (D.pa !== 'f' || !D.t) continue; if (wx >= D.a && wx < D.b && wy >= D.y0 && wy < D.y1) { const tx = Math.floor(((wx - D.a) / (D.b - D.a)) * D.t.w), ty = Math.floor((1 - (wy - D.y0) / (D.y1 - D.y0)) * D.t.h); const v = D.t.px[ty * D.t.w + tx]; if (v >>> 24 > 100) { CR = v & 255; CG = (v >> 8) & 255; CB = (v >> 16) & 255; } } }
        }
        const f = sat((dz - fz0) / (fz1 - fz0)); if (f > 0) { CR += (fog[0] - CR) * f; CG += (fog[1] - CG) * f; CB += (fog[2] - CB) * f; }
        buf[i] = (255 << 24) | ((CB > 255 ? 255 : CB | 0) << 16) | ((CG > 255 ? 255 : CG | 0) << 8) | (CR > 255 ? 255 : CR | 0);
      }
    }
    // estrellas que titilan, nubes y pájaros (solo donde se ve cielo)
    for (const [x, y, f, s] of estrellas) { const yy = Math.round(y - (hzMeta - hzI)); if (yy < 0 || yy >= H) continue; const i = yy * W + x; if (buf[i] !== cielo32[i]) continue; const a = 0.45 + 0.55 * Math.abs(Math.sin(T * (1 + f * 0.2) + f)); const c = toI([200 + 55 * a, 200 + 55 * a, 180 + 60 * a]); buf[i] = c; if (s > 1 && a > 0.8) { for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = i + oy * W + ox; if (j >= 0 && j < buf.length && buf[j] === cielo32[j]) buf[j] = toI([170, 180, 220]); } } }
    for (const n of nubes) { n.x -= n.v * dt * 1.2; const anchoT = W + n.w * 2; let x0 = ((n.x + sh * 0.3) % anchoT + anchoT) % anchoT - n.w; for (let k = 0; k < 3; k++) { const ccx = x0 + k * n.w * 0.33, ccy = n.y + (k === 1 ? -3 : 0), rx = n.w * (k === 1 ? 0.32 : 0.24), ry = rx * 0.45; for (let yy = Math.floor(ccy - ry); yy <= ccy + ry; yy++) for (let xx = Math.floor(ccx - rx); xx <= ccx + rx; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const nx = (xx - ccx) / rx, ny = (yy - ccy) / ry; if (nx * nx + ny * ny > 1) continue; const i = yy * W + xx; if (buf[i] !== cielo32[i]) continue; buf[i] = toI(ny > 0.35 ? (E.cielo === C.lluvia ? [140, 148, 160] : [222, 232, 246]) : (E.cielo === C.lluvia ? [170, 178, 188] : [250, 252, 255])); } } }
    for (const a of aves) { a.x += a.v * dt; if (a.x > W + 10) { a.x = -20 - h2(a.f * 100 | 0, T | 0) * 30; } const al = Math.sin(T * 8 + a.f) > 0 ? -1 : 0; for (const [ox, oy] of [[-2, al], [-1, 0], [0, 1], [1, 0], [2, al]]) { const xx = Math.round(a.x + ox), yy = Math.round(a.y + oy); if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const i = yy * W + xx; if (buf[i] === cielo32[i]) buf[i] = toI([40, 44, 60]); } }
    gm.putImageData(img, 0, 0);
    // objetos (de lejos a cerca)
    const lista = []; objetos(lista);
    if (E.muebles) for (const [nom, lx, z] of E.muebles) { const dz = z - camZ; if (dz > 0.4) lista.push({ nom, v: 0, lx, dz, op: {} }); }
    if (E.meta) { const [nom, base, min, lx, v] = E.meta; const dz = Math.max(min, base - (camZ - iniZ) * 0.22); lista.push({ nom, v: v || 0, lx, dz, op: {}, meta: true }); }
    lista.sort((a, b) => b.dz - a.dz);
    const luces = [];
    for (const o of lista) {
      const def = SPR[o.nom]; const opc = def[4] || {}; const f = opc.anim ? Math.floor(T * 7) % opc.anim : 0; const s = F / o.dz, hpx = (o.meta && o.nom === 'arbol' ? 9 : def[2]) * s; if (hpx < 1.2) continue;
      const wpx = hpx * (def[0] / def[1]), x = W / 2 + (o.lx + off(o.dz)) * s; if (x + wpx / 2 < -2 || x - wpx / 2 > W + 2) continue;
      let yb = hzI + camH * s; if (opc.techo) yb = hzI - ((techoAlto || 6) - camH) * s + hpx; else if (opc.elev) yb = hzI + (camH - opc.elev) * s;
      if (opc.agua) yb += 0.12 * s;
      const sp = sprite(o.nom, o.v, f, o.op); if (!sp) continue;
      const X = Math.round(x - wpx / 2), Y = Math.round(yb - hpx), Wd = Math.max(1, Math.round(wpx)), Hd = Math.max(1, Math.round(hpx));
      if (!opc.techo && !opc.elev && hpx > 3 && E.tipo !== 'dentro') { gm.globalAlpha = 0.18; gm.fillStyle = '#000'; gm.beginPath(); gm.ellipse(x, yb, wpx * 0.42, Math.max(1, s * 0.12), 0, 0, 7); gm.fill(); gm.globalAlpha = 1; }
      gm.drawImage(sp, X, Y, Wd, Hd);
      const fz = sat((o.dz - E.niebla[1]) / (E.niebla[2] - E.niebla[1])); if (fz > 0.02) { gm.globalAlpha = fz; gm.drawImage(silueta(sp, E.niebla[0]), X, Y, Wd, Hd); gm.globalAlpha = 1; }
      if (opc.luz) luces.push([x, opc.techo ? yb : yb - Math.abs(opc.luz[0]) * s, opc.luz[2] * s * 0.5, opc.luz[1], o.dz]);
    }
    // personajes: sombra en el mundo
    const pos = posiciones(hzI, camH);
    for (const p of pos) { gm.globalAlpha = 0.25; gm.fillStyle = '#000'; gm.beginPath(); gm.ellipse(p.x, p.y, p.h * 0.32, Math.max(1, p.h * 0.06), 0, 0, 7); gm.fill(); gm.globalAlpha = 1; }
    // luces del lugar (chimenea, focos)
    if (E.luces) for (const [pa, lx, y, col, r] of E.luces) { if (pa === 'f' && fondo > 0) { const s = F / fondo; luces.push([W / 2 + lx * s, hzI + (camH - y) * s, r * s, col, fondo]); } }
    if (E.foco) luces.push([W / 2, hzI + H * 0.2, W * 0.45, '#fff1d0', 3]);
    // oscuridad y luces
    const no = E.noche || 0;
    if (no > 0) { gm.globalCompositeOperation = 'multiply'; gm.fillStyle = css(mezcla([255, 255, 255], [40, 50, 110], no)); gm.fillRect(0, 0, W, H); gm.globalCompositeOperation = 'source-over'; }
    if (luces.length) {
      gm.globalCompositeOperation = 'lighter';
      for (const [x, y, r, col, dz] of luces) { const rr = Math.max(2, r * (1 + Math.sin(T * 9 + x) * 0.05)); const g = gm.createRadialGradient(x, y, 0, x, y, rr); const c = hx(col); const a = (0.32 + no * 0.4) * (dz > 30 ? 0.6 : 1); g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); gm.fillStyle = g; gm.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
      gm.globalCompositeOperation = 'source-over';
    }
    if (E.rayos) { gm.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const x0 = ((k * 0.27 + 0.1 + Math.sin(T * 0.1 + k) * 0.03) * W) | 0; gm.fillStyle = 'rgba(255,240,190,0.07)'; gm.beginPath(); gm.moveTo(x0, 0); gm.lineTo(x0 + W * 0.06, 0); gm.lineTo(x0 + W * 0.2, H); gm.lineTo(x0 + W * 0.1, H); gm.fill(); } gm.globalCompositeOperation = 'source-over'; }
    // transición pixelada (se deshace en cuadritos)
    if (transicion) { transicion.t += dt / 0.7; if (transicion.t >= 1) transicion = null; else { const nuevo = gm.getImageData(0, 0, W, H), n32 = new Uint32Array(nuevo.data.buffer), v = transicion.img; if (v.length === n32.length) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const b = BAYER[(y & 3) * 4 + (x & 3)]; if (b > transicion.t) n32[y * W + x] = v[y * W + x]; } gm.putImageData(nuevo, 0, 0); } }
    // al lienzo grande
    gd.imageSmoothingEnabled = false; gd.drawImage(mundo, 0, 0, W * P, H * P);
    personajes(pos, no);
    particulas(dt, hzI, camH);
    gd.drawImage(part, 0, 0, W * P, H * P);
  }
  // ---------- personajes ----------
  function posiciones(hzI, camH) {
    if (!quien.length) return [];
    const pieY = Math.min(cajaTop * H - 4, H * 0.86), dzBase = Math.min(dzMaxPj, Math.max((camH * F) / Math.max(4, pieY - hzI), (0.8 * F) / ((W < H ? 0.13 : 0.17) * H), 2.2), 9);
    const andando = vel > 0.25; const n = quien.length, sep = Math.min(0.8, (0.8 * W * dzBase) / F / Math.max(1, n));
    // Peach al centro, los demás alrededor
    const orden = [...quien]; const iP = orden.indexOf('peach'); if (iP > 0) { orden.splice(iP, 1); orden.splice(Math.floor(n / 2), 0, 'peach'); }
    return orden.map((k, i) => {
      const lx = (i - (n - 1) / 2) * sep * (n > 3 ? 0.92 : 1), dz = Math.min(dzMaxPj + 0.3, dzBase + (andando ? 0.6 : 0) + (i % 2) * 0.35 - (k === 'peach' ? 0.1 : 0));
      const s = F / dz, alto = k === 'peach' ? 0.66 : (PJD[k] ? PJD[k].alto : 0.9);
      return { k, x: W / 2 + (lx + off(dz)) * s, y: hzI + camH * s, h: alto * s, s, dz, i };
    });
  }
  const tinte = [], rects = {};
  M.rectPj = (k) => { const r = rects[k], b = cv && cv.getBoundingClientRect(); if (!r || !b) return null; const e = b.width / cv.width; return { x: b.left + r[0] * e, y: b.top + r[1] * e, w: r[2] * e, h: r[3] * e }; };
  function personajes(pos, no) {
    const andando = vel > 0.25;
    pos.sort((a, b) => b.dz - a.dz);
    for (const p of pos) {
      const hablaYo = habla.k === p.k && T < habla.hasta, emo = emociones[p.k] || null;
      const salto = hablaYo && T - habla.ini < 0.3 ? Math.sin(((T - habla.ini) / 0.3) * Math.PI) * 0.06 : 0;
      const paseo = andando ? Math.abs(Math.sin(paso * 3.2 + p.i * 1.3)) * 0.03 : 0, resp = Math.sin(T * 2.2 + p.i) * 0.006;
      const yPies = (p.y - (salto + paseo + resp) * p.s) * P;
      let c = null, alto = p.h * P;
      if (p.k === 'peach') c = dibujoPeach(andando && !hablaYo, emo, hablaYo, p);
      else { const parp = (T + p.i * 1.7) % 3.7 < 0.12; const abre = hablaYo ? (Math.floor(T * 9) % 3 === 0 ? 0 : 1 + (Math.floor(T * 9) % 2)) : 0; c = dibujoPj(p.k, andando && !hablaYo ? 'e' : 'f', emo, parp, abre, andando ? Math.floor(paso * 3.2 / Math.PI * 2 + p.i) : 0); }
      if (!c) continue;
      let w, h, x0, y0;
      if (p.k === 'peach' && c.peach) { const u = c.u, k = alto / (u.y1 - u.y0); w = c.c.width * k; h = c.c.height * k; x0 = p.x * P - c.cab * k; y0 = yPies - (u.y1) * k; c = c.c; }
      else { const k = alto / 84; w = 64 * k; h = 84 * k; x0 = p.x * P - w / 2; y0 = yPies - h; }
      // tinte de noche (más suave que el mundo para que se vean)
      if (no > 0.05 || (E.niebla && p.dz > E.niebla[1])) {
        const tc = tinte[p.i] || (tinte[p.i] = document.createElement('canvas')); tc.width = c.width; tc.height = c.height; const td = tc.getContext('2d'); td.globalCompositeOperation = 'source-over'; td.globalAlpha = 1; td.drawImage(c, 0, 0); td.globalCompositeOperation = 'source-atop';
        if (no > 0.05) { td.fillStyle = `rgba(30,40,100,${no * 0.55})`; td.fillRect(0, 0, c.width, c.height); }
        const fz = sat((p.dz - E.niebla[1]) / (E.niebla[2] - E.niebla[1])) * 0.8; if (fz > 0.02) { td.fillStyle = E.niebla[0]; td.globalAlpha = fz; td.fillRect(0, 0, c.width, c.height); }
        c = tc;
      }
      gd.drawImage(c, Math.round(x0), Math.round(y0), Math.round(w), Math.round(h));
      rects[p.k] = [x0, y0, w, h];
      // globito de emoción
      if (burbuja.k === p.k && T < burbuja.hasta && EMO_ICO[emo]) {
        const [nom, col] = EMO_ICO[emo], m = ICO[nom], px = Math.max(2, Math.round(P * 0.9)), bw = (m[0].length + 4) * px, bh = (m.length + 4) * px;
        const bx = Math.round(x0 + w * 0.72), by = Math.round(y0 - bh * 0.6 + Math.sin(T * 5) * px * 0.6);
        gd.fillStyle = '#24120a'; gd.fillRect(bx - px, by - px, bw + px * 2, bh + px * 2); gd.fillStyle = '#ffffff'; gd.fillRect(bx, by, bw, bh); gd.fillRect(bx + px, by + bh, px * 2, px * 2);
        gd.fillStyle = col; m.forEach((fila, j) => [...fila].forEach((b, i) => { if (b === '1') gd.fillRect(bx + (i + 2) * px, by + (j + 2) * px, px, px); }));
      }
    }
  }
  // Peach: el GIF del cuarto, igualito (de frente, de espaldas al caminar, bailando cuando se ríe)
  const peachCache = new Map();
  function dibujoPeach(espalda, emo, hablando, p) {
    const mio = peach; if (!mio || !mio.p) return null;
    const pp = mio.p; let q = pp.frente, tipo = 'f';
    if (emo === 'risa' && !espalda) { let t = T % mio.total; for (const f of mio.cuadros) { q = f; if ((t -= f.dur) < 0) break; } tipo = 'baile'; }
    else if (espalda && pp.vuelta && pp.vuelta.length > 2) { q = pp.vuelta[Math.floor(pp.vuelta.length / 2)]; tipo = 'e'; }
    const parp = tipo === 'f' && (T + 0.6) % 3.6 < 0.13;
    const abre = tipo === 'f' && hablando ? (Math.floor(T * 9) % 3 === 0 ? 0 : 1 + (Math.floor(T * 9) % 2)) : 0;
    const e = tipo === 'f' ? mapEmo(emo) || animoPeach : '';
    const key = `${mio.cuadros.indexOf(q)}|${tipo}|${e}|${parp ? 1 : 0}|${abre}|${emo === 'llora' ? Math.floor(T * 6) % 3 : 0}`;
    let r = peachCache.get(key);
    if (!r) {
      const M2 = 8, [c, d] = lienzo(q.c.width + M2 * 2, q.c.height + M2 * 2); d.drawImage(q.c, M2, M2);
      if (tipo === 'f' && q.ojos) {
        try { if (window.peachCara) window.peachCara(d, q, e, M2, M2, abre); } catch (er) { /* sin cara */ }
        const { a, b, sep } = q.ojos, piel = `rgb(${pp.piel})`, borde = `rgb(${pp.borde})`;
        if (parp && /^(tranquilo|serio|preocupado|curioso|enojado|triste)$/.test(e)) for (const o of [a, b]) { d.fillStyle = piel; d.fillRect(o.x0 + M2, o.y0 + M2, o.x1 - o.x0, o.y1 - o.y0); d.fillStyle = '#000'; d.fillRect(o.x0 + M2, o.y0 + M2 + Math.floor((o.y1 - o.y0) / 2), o.x1 - o.x0, 1); }
      }
      r = { peach: true, c, u: { y1: mio.u.y1 + M2, y0: mio.u.y0 + M2 }, cab: (q.cabeza || (q.x0 + q.x1) / 2) + M2 };
      peachCache.set(key, r); if (peachCache.size > 300) peachCache.delete(peachCache.keys().next().value);
    }
    return r;
  }
  const mapEmo = (e) => ({ feliz: 'feliz', risa: 'feliz', triste: 'triste', pena: 'preocupado', sorpresa: 'sorpresa', miedo: 'asustado', enojo: 'enojado', amor: 'amor', duda: 'curioso', orgullo: 'orgulloso', sueno: 'dormido', llora: 'llorando', calma: 'tranquilo', serio: 'serio', emocion: 'emocionado', verguenza: 'avergonzado', decidido: 'decidido', preocupa: 'preocupado' }[e] || '');
  // el ánimo de Peach cambia con lo que va pasando (si la línea no dice uno, se adivina por el texto)
  let animoPeach = 'tranquilo';
  const PISTAS = [['llora', /llor|lagrim|sollo/], ['risa', /\bja\b|jaja|se rio|se rieron|carcaj|risa/], ['miedo', /miedo|temblab|asust|terror|panico|grit/], ['enojo', /enoj|furios|rabia|harto|frunci|grun/], ['triste', /triste|bajo la cabeza|bajo las orejas|perdon|lo siento|extran|nunca volv/], ['amor', /abraz|te quiero|carino|gracias|amig/], ['verguenza', /verguenz|se sonroj|\bups\b|chueco/], ['emocion', /increible|wow|genial|aventura|emocion/], ['duda', /\?|no se|quiza|tal vez|a lo mejor|hmm/], ['feliz', /!|sonri|feliz|listo/], ['decidido', /prometo|vamos a|lo haremos|no me rindo|voy a/], ['preocupa', /cuidado|peligro|tarde|no hay tiempo/]];
  const adivina = (t) => { t = (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const a = PISTAS.find(([, re]) => re.test(t)); return a ? a[0] : null; };
  M.adivina = adivina;
  // ---------- partículas en 3D ----------
  let pv = [], pTipo = '';
  function iniPart() { pv = []; pTipo = E.part || ''; const n = { polen: 50, luciernagas: 40, lluvia: 220, lluvia_lejos: 90, gotas: 60, nieve: 160, brasas: 40, niebla: 14, hojas: 30, polvo: 50, vapor: 16, viento: 30, luces: 60 }[pTipo] || 0; for (let i = 0; i < n; i++) pv.push(nuevaP(true)); }
  function nuevaP(inicio) { const r = Math.random; return { lx: (r() - 0.5) * 9, y: r() * 4, dz: inicio ? 0.6 + r() * 14 : 8 + r() * 8, f: r() * 6.28, v: 0.5 + r() }; }
  function particulas(dt, hzI, camH) {
    gp.clearRect(0, 0, W, H); const k = pTipo; if (!k) return;
    for (const q of pv) {
      q.dz -= vel * dt;
      if (k === 'lluvia' || k === 'lluvia_lejos') { q.y -= dt * 9 * q.v; if (q.y < 0) { q.y = 4 + Math.random(); } }
      else if (k === 'gotas') { q.y -= dt * 4 * q.v; if (q.y < 0) q.y = 3.5; }
      else if (k === 'nieve') { q.y -= dt * 0.7 * q.v; q.lx += Math.sin(T + q.f) * dt * 0.3; if (q.y < 0) q.y = 4; }
      else if (k === 'hojas') { q.y -= dt * 0.5 * q.v; q.lx += Math.sin(T * 1.3 + q.f) * dt * 0.6; if (q.y < 0) q.y = 4.5; }
      else if (k === 'brasas') { q.y += dt * 0.6 * q.v; if (q.y > 3.5) { q.y = 0.3; q.lx = (Math.random() - 0.5) * 0.6; q.dz = 3.4 + Math.random() * 0.6; } }
      else if (k === 'vapor') { q.y += dt * 0.4 * q.v; if (q.y > 2.8) { q.y = 0.8; q.lx = -0.6 + (Math.random() - 0.5) * 0.3; q.dz = 4.6; } }
      else { q.y += Math.sin(T * 0.7 + q.f) * dt * 0.15; q.lx += Math.cos(T * 0.5 + q.f) * dt * 0.15; }
      if (k === 'viento') q.lx += dt * 3 * q.v;
      if (q.dz < 0.4 || q.dz > 18 || Math.abs(q.lx) > 6) Object.assign(q, nuevaP(false), k === 'brasas' ? { y: 0.3, lx: (Math.random() - 0.5) * 0.6, dz: 3.4 + Math.random() * 0.8 } : {});
      const s = F / q.dz, x = W / 2 + (q.lx + off(q.dz)) * s, y = hzI + (camH - q.y) * s; if (x < -2 || x > W + 2 || y < -4 || y > H + 2) continue;
      const tam = Math.max(1, Math.round(s * 0.035));
      if (k === 'lluvia' || k === 'lluvia_lejos') { gp.fillStyle = k === 'lluvia' ? 'rgba(210,225,255,.55)' : 'rgba(210,225,255,.3)'; gp.fillRect(Math.round(x), Math.round(y), 1, Math.max(2, Math.round(s * 0.25))); }
      else if (k === 'gotas') { gp.fillStyle = 'rgba(190,230,255,.7)'; gp.fillRect(Math.round(x), Math.round(y), 1, 2); }
      else if (k === 'nieve') { gp.fillStyle = '#ffffff'; gp.fillRect(Math.round(x), Math.round(y), tam, tam); }
      else if (k === 'polen') { gp.fillStyle = `rgba(255,240,150,${0.5 + 0.4 * Math.sin(T * 2 + q.f)})`; gp.fillRect(Math.round(x), Math.round(y), 1, 1); }
      else if (k === 'luciernagas') { const a = Math.max(0, Math.sin(T * 1.5 * q.v + q.f)); if (a < 0.05) continue; gp.fillStyle = `rgba(230,255,120,${a})`; gp.fillRect(Math.round(x), Math.round(y), tam, tam); gp.fillStyle = `rgba(230,255,120,${a * 0.3})`; gp.fillRect(Math.round(x) - 1, Math.round(y) - 1, tam + 2, tam + 2); }
      else if (k === 'brasas') { const a = sat(1 - q.y / 3.5); gp.fillStyle = `rgba(255,${130 + 90 * a | 0},40,${a})`; gp.fillRect(Math.round(x), Math.round(y), 1, 1); }
      else if (k === 'hojas') { gp.fillStyle = q.f > 3 ? '#d08a2e' : '#6aa84a'; gp.fillRect(Math.round(x), Math.round(y), tam + 1, tam); }
      else if (k === 'polvo') { gp.fillStyle = `rgba(255,236,190,${0.25 + 0.25 * Math.sin(T + q.f)})`; gp.fillRect(Math.round(x), Math.round(y), 1, 1); }
      else if (k === 'niebla') { gp.fillStyle = 'rgba(255,255,255,0.05)'; const r = Math.round(s * 0.9); gp.fillRect(Math.round(x - r), Math.round(y - r * 0.4), r * 2, Math.round(r * 0.8)); }
      else if (k === 'vapor') { gp.fillStyle = `rgba(255,255,255,${0.18 * sat(1 - (q.y - 0.8) / 2)})`; const r = Math.round(s * 0.12) + 1; gp.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2); }
      else if (k === 'viento') { gp.fillStyle = 'rgba(255,255,255,.25)'; gp.fillRect(Math.round(x), Math.round(y), Math.max(2, Math.round(s * 0.3)), 1); }
      else if (k === 'luces') { const cs = ['255,210,120', '255,140,200', '140,200,255', '255,255,200']; gp.fillStyle = `rgba(${cs[(q.f * 10 | 0) % 4]},${0.4 + 0.4 * Math.abs(Math.sin(T * q.v + q.f))})`; gp.fillRect(Math.round(x), Math.round(y - s * 1.5), tam, tam); }
    }
  }
  // ---------- bucle ----------
  function cuadro(ahora) {
    raf = encendido ? requestAnimationFrame(cuadro) : 0; if (!encendido) return;
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016); antes = ahora; T += dt;
    try { pintar(dt); } catch (e) { if (!BAJA.err) { BAJA.err = 1; console.error('mundo3d', e); } }
  }
  // ================== API ==================
  M.montar = (canvas) => {
    if (cv === canvas) return; cv = canvas; gd = cv.getContext('2d'); [mundo, gm] = lienzo(4, 4); [part, gp] = lienzo(4, 4);
    new ResizeObserver(medir).observe(cv); medir();
  };
  M.encender = (si) => { encendido = !!si; if (si && !raf) { antes = performance.now(); raf = requestAnimationFrame(cuadro); } if (si) cargarPeach(); };
  M.lugar = (k) => {
    if (!LUG[k]) return false; if (k === Ek && E) return true;
    if (E && img && W) { try { transicion = { t: 0, img: new Uint32Array(gm.getImageData(0, 0, W, H).data.buffer.slice(0)) }; } catch { transicion = null; } }
    Ek = k; E = LUG[k]; E._deco = null; camZ = E.tipo === 'dentro' && E.fondo ? 0 : (h2(k.length, k.charCodeAt(1) || 3) * 200) | 0; iniZ = camZ; vel = E.quieto ? 0 : E.vel * 0.5; prepCielo(); iniPart(); return true;
  };
  M.quien = (l) => { quien = (l || []).filter((k) => k === 'peach' || PJD[k]); };
  M.habla = (k, emo, ms = 1500, texto = '') => {
    if (k && k !== 'yo') { habla = { k, hasta: T + ms / 1000, ini: T }; const e = emo || adivina(texto); if (e) { emociones[k] = e; if (emo) burbuja = { k, hasta: T + 2.4 }; } else delete emociones[k]; }
    else if (!k) { const e = adivina(texto); if (e && /peach|el mono/i.test(texto)) emociones.peach = e; }
    if (emociones.peach) animoPeach = mapEmo(emociones.peach) || animoPeach;
  };
  M.calma = () => { animoPeach = 'tranquilo'; emociones = {}; };
  M.emocion = (k, emo) => { if (emo) emociones[k] = emo; else delete emociones[k]; };
  M.caminar = (si) => { caminar = !!si; };
  M.caja = (frac) => { if (frac > 0.2 && frac <= 1) cajaTop = frac; };
  M.reinicia = () => { emociones = {}; burbuja = { k: null, hasta: 0 }; };
  // el GIF de Peach: el mismo del cuarto (si aún no llegó, lo trae igual que el botón «Traer a Peach»)
  let cargando = null;
  function cargarPeach() { if (peach || cargando) return; cargando = (async () => { try { if (window.peachGif) peach = await window.peachGif(); } catch (e) { console.error('peach gif', e); } cargando = null; if (!peach) setTimeout(cargarPeach, 4000); })(); }
  M.peachListo = () => !!peach;
})();
