// 🕹️ Sala de juegos de Peach: 15 minijuegos clásicos + ajedrez contra Peach (peach-ajedrez.js).
// Se abre con el botón «🕹️ Jugar» (en la sala de juegos) o con window.JUEGOS.abrir(id). Peach comenta mientras juegas.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), al = (l) => l[Math.floor(Math.random() * l.length)], rnd = (n) => Math.floor(Math.random() * n);
  const sfx = (n, op) => { try { window.SFX?.play(n, op); } catch { /* sin sonido */ } };
  const REC_K = 'peach-juegos-rec', recs = (() => { try { return JSON.parse(localStorage.getItem(REC_K) || '{}'); } catch { return {}; } })();
  const guardaRec = () => { try { localStorage.setItem(REC_K, JSON.stringify(recs)); } catch { /* nada */ } };

  const css = document.createElement('style');
  css.textContent = `#juegos{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 0,#3a2470,#140e2a 70%);color:#fff;font-family:system-ui;-webkit-user-select:none;user-select:none}
#juegos[hidden]{display:none}
#juegos .jBar{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px}
#juegos button{all:unset;cursor:pointer;box-sizing:border-box;background:#ffe9bd;color:#3b2314;border:3px solid #3b2314;border-radius:12px;padding:7px 11px;font:800 13px system-ui;box-shadow:0 3px 0 #3b2314;text-align:center;touch-action:manipulation}
#juegos button:active{transform:translateY(2px);box-shadow:0 1px 0 #3b2314}
#juegos h1{flex:1;margin:0;font:900 17px system-ui;text-shadow:0 2px 0 #ff4fd8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#juegos .jPeach{display:flex;align-items:center;gap:6px;padding:0 10px 6px;min-height:58px}
#juegos .jPeach canvas{width:54px;height:54px;image-rendering:pixelated;flex:none}
#juegos .jDice{position:relative;background:#fff;color:#3b2314;border:3px solid #3b2314;border-radius:14px;padding:6px 10px;font:700 13.5px system-ui;max-width:calc(100% - 70px);min-height:18px}
#juegos .jDice:before{content:'';position:absolute;left:-9px;top:14px;border:6px solid transparent;border-right-color:#3b2314}
#juegos .jCuerpo{flex:1;min-height:0;overflow:auto;padding:4px 10px calc(14px + env(safe-area-inset-bottom))}
#juegos .jGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(102px,1fr));gap:9px;max-width:720px;margin:0 auto}
#juegos .jCard{display:flex;flex-direction:column;align-items:center;gap:3px;background:linear-gradient(#2a1d50,#1d1537);color:#fff;border:3px solid #ff4fd8;box-shadow:0 4px 0 #8a2b7a;border-radius:16px;padding:10px 4px}
#juegos .jCard b{font-size:30px;line-height:1.1}#juegos .jCard span{font:800 12.5px system-ui}#juegos .jCard small{font:600 10.5px system-ui;opacity:.7}
#juegos .jCard.ajedrez{grid-column:1/-1;flex-direction:row;justify-content:center;gap:12px;border-color:#ffe14d;box-shadow:0 4px 0 #a08a20;background:linear-gradient(#4a3a10,#2a2008)}
#juegos .jInfo{display:flex;justify-content:center;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px;font:800 13px system-ui}
#juegos .jInfo i{font-style:normal;background:rgba(255,255,255,.12);border-radius:10px;padding:5px 9px}
#juegos .jEsc{display:flex;justify-content:center;align-items:center}
#juegos .jEsc canvas{display:block;max-width:100%;border-radius:10px;border:3px solid #3ef0ff;box-shadow:0 0 18px rgba(62,240,255,.35);image-rendering:pixelated;touch-action:none;background:#05040c}
#juegos .jCtl{display:flex;justify-content:center;gap:8px;margin-top:8px;flex-wrap:wrap}
#juegos .jCtl button{min-width:54px;font-size:18px;padding:9px 10px}
#juegos .jFin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fffaf0;color:#3b2314;border:4px solid #3b2314;border-radius:18px;padding:16px 18px;text-align:center;z-index:3;min-width:220px;box-shadow:0 8px 0 rgba(0,0,0,.35)}
#juegos .jFin h2{margin:0 0 6px;font-size:20px}#juegos .jFin p{margin:4px 0 10px;font-weight:700}#juegos .jFin div{display:flex;gap:8px;justify-content:center}
#juegos .tab{display:grid;gap:6px;margin:0 auto}#juegos .tab button{font-size:26px;padding:0;display:flex;align-items:center;justify-content:center}
#juegosBtn{position:absolute;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2;font:900 16px system-ui;padding:10px 18px;background:#ff4fd8;color:#fff;border:3px solid #3b2314;border-radius:16px;box-shadow:0 4px 0 #3b2314;animation:jLate 1.6s ease-in-out infinite}
#juegosBtn[hidden]{display:none}@keyframes jLate{50%{transform:translateX(-50%) scale(1.06)}}`;
  document.head.append(css);

  const raiz = document.createElement('div'); raiz.id = 'juegos'; raiz.hidden = true;
  raiz.innerHTML = `<div class="jBar"><button class="jAtras">← Salir</button><h1>🕹️ Sala de juegos</h1></div>
<div class="jPeach"><canvas width="64" height="64"></canvas><div class="jDice">¡Elige un juego!</div></div><div class="jCuerpo"></div>`;
  const cuerpo = $('.jCuerpo', raiz), dice = $('.jDice', raiz), cvP = $('.jPeach canvas', raiz), gP = cvP.getContext('2d');

  // ---------- Peach chiquito que habla ----------
  let mio = null, hablaHasta = 0, emoP = 'feliz';
  async function cargaPeach() { try { mio = mio || (await window.peachGif?.()); } catch { /* sin gif */ } }
  function pintaPeach() {
    gP.clearRect(0, 0, 64, 64);
    if (!mio?.p) { gP.font = '44px serif'; gP.textAlign = 'center'; gP.fillText('🐵', 32, 48); return; }
    const q = mio.p.frente, c = q.c, k = Math.min(60 / c.width, 60 / c.height), M2 = 4;
    const tmp = pintaPeach.tmp || (pintaPeach.tmp = document.createElement('canvas')); tmp.width = c.width + M2 * 2; tmp.height = c.height + M2 * 2;
    const d = tmp.getContext('2d'); d.clearRect(0, 0, tmp.width, tmp.height); d.drawImage(c, M2, M2);
    const t = performance.now() / 1000, abre = performance.now() < hablaHasta ? (Math.floor(t * 9) % 3 === 0 ? 0 : 1 + (Math.floor(t * 9) % 2)) : 0;
    try { window.peachCara?.(d, q, emoP, M2, M2, abre); } catch { /* sin cara */ }
    gP.imageSmoothingEnabled = false; const w = tmp.width * k, h = tmp.height * k; gP.drawImage(tmp, (64 - w) / 2, 64 - h + Math.sin(t * 3) * 1);
  }
  setInterval(() => { if (!raiz.hidden) pintaPeach(); }, 90);
  function peach(t, emo = 'feliz') { dice.textContent = t; emoP = emo; hablaHasta = performance.now() + Math.min(3500, 300 + t.length * 45); }
  const EMO = { bien: 'feliz', mal: 'triste', susto: 'asustado', piensa: 'curioso', gana: 'emocionado', enojo: 'enojado' };

  // ---------- utilidades para cada juego ----------
  let actual = null, teclaFn = null, salidas = [], rafs = new Set(), timers = new Set();
  function contexto(def) {
    const c = {
      peach: (t, e) => peach(t, EMO[e] || e || 'feliz'), s: sfx, al, rnd,
      pts: 0, puntos(n) { c.pts = n; $('.jPts', cuerpo).textContent = `Puntos: ${n}`; },
      lienzo(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const esc = $('.jEsc', cuerpo); esc.replaceChildren(cv); ajusta(cv); return [cv, cv.getContext('2d')]; },
      zona() { const z = $('.jEsc', cuerpo); z.replaceChildren(); return z; },
      botones(lista) { const z = $('.jCtl', cuerpo); z.replaceChildren(); for (const [txt, fn] of lista) { const b = document.createElement('button'); b.textContent = txt; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); z.append(b); } },
      tecla(fn) { teclaFn = fn; },
      loop(fn) { let t0 = performance.now(); const paso = (t) => { if (!rafs.has(id)) return; const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; fn(dt); requestAnimationFrame(paso); }; const id = {}; rafs.add(id); requestAnimationFrame(paso); return () => rafs.delete(id); },
      cada(ms, fn) { const id = setInterval(fn, ms); timers.add(id); return () => { clearInterval(id); timers.delete(id); }; },
      luego(ms, fn) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); },
      alSalir(fn) { salidas.push(fn); },
      desliza(el, fn) { let x0 = 0, y0 = 0, on = false; el.addEventListener('pointerdown', (e) => { on = true; x0 = e.clientX; y0 = e.clientY; }); el.addEventListener('pointerup', (e) => { if (!on) return; on = false; const dx = e.clientX - x0, dy = e.clientY - y0; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return fn('toque', e); fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : (dy > 0 ? 'abajo' : 'arriba'), e); }); },
      fin(titulo, texto, mejorMenor) {
        const p = c.pts, r = recs[def.id]; let nuevo = false;
        if (p > 0 && (r == null || (mejorMenor ? p < r : p > r))) { recs[def.id] = p; guardaRec(); nuevo = true; }
        try { window.PEACH_VIDA?.hizo('juego', '', [-1, -2, 0]); } catch { /* nada */ }
        pintaRec(); sfx(nuevo ? 'fanfarria' : 'ding');
        const f = document.createElement('div'); f.className = 'jFin'; f.innerHTML = `<h2>${titulo}</h2><p>${texto}${nuevo ? '<br>🏆 ¡Nuevo récord!' : ''}</p><div><button class="o">🔄 Otra vez</button><button class="m">📋 Juegos</button></div>`;
        $('.o', f).onclick = () => jugar(def.id); $('.m', f).onclick = menu; $('.jEsc', cuerpo).style.position = 'relative'; $('.jEsc', cuerpo).append(f);
        if (nuevo) peach(al(['¡Récord nuevo! Eres una leyenda.', '¡Wow! Nadie había llegado tan lejos.', '¡Récord! Lo voy a anotar en mi cuaderno.']), 'emocionado');
      },
    };
    return c;
  }
  function ajusta(cv) { const alto = Math.max(200, cuerpo.clientHeight - 120), ancho = Math.min(cuerpo.clientWidth - 20, 520), k = Math.min(ancho / cv.width, alto / cv.height); cv.style.width = Math.floor(cv.width * k) + 'px'; cv.style.height = Math.floor(cv.height * k) + 'px'; }
  const pos = (cv, e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * cv.width, y: ((e.clientY - r.top) / r.height) * cv.height }; };
  function limpia() { for (const f of salidas) try { f(); } catch { /* nada */ } salidas = []; rafs.clear(); for (const id of timers) { clearInterval(id); clearTimeout(id); } timers.clear(); teclaFn = null; actual = null; }
  function pintaRec() { const r = $('.jRec', cuerpo); if (r && actual) r.textContent = `Récord: ${recs[actual.id] ?? '—'}`; }

  // ======================= LOS 15 JUEGOS =======================
  const J = [];
  const juego = (id, emoji, nombre, desc, fn) => J.push({ id, emoji, nombre, desc, fn });

  // 1 🐍 Viborita
  juego('vibora', '🐍', 'Viborita', 'Come plátanos y crece', (c) => {
    const N = 16, Z = 20, [cv, g] = c.lienzo(N * Z, N * Z); let cuerpoV = [[8, 8], [7, 8], [6, 8]], dir = [1, 0], sig = [1, 0], comida, vivo = true, acc = 0, vel = 0.14;
    const nueva = () => { do comida = [rnd(N), rnd(N)]; while (cuerpoV.some(([x, y]) => x === comida[0] && y === comida[1])); };
    nueva(); c.puntos(0); c.peach('¡Come los plátanos! Y no te muerdas la cola.');
    const gira = (d) => { if (d[0] !== -dir[0] || d[1] !== -dir[1]) sig = d; };
    const D = { izq: [-1, 0], der: [1, 0], arriba: [0, -1], abajo: [0, 1] };
    c.desliza(cv, (d) => D[d] && gira(D[d])); c.tecla((k) => { const m = { ArrowLeft: 'izq', a: 'izq', ArrowRight: 'der', d: 'der', ArrowUp: 'arriba', w: 'arriba', ArrowDown: 'abajo', s: 'abajo' }[k]; if (m) gira(D[m]); });
    c.botones([['⬅️', () => gira(D.izq)], ['⬆️', () => gira(D.arriba)], ['⬇️', () => gira(D.abajo)], ['➡️', () => gira(D.der)]]);
    c.loop((dt) => {
      if (vivo && (acc += dt) >= vel) {
        acc = 0; dir = sig; const h = [cuerpoV[0][0] + dir[0], cuerpoV[0][1] + dir[1]];
        if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || cuerpoV.some(([x, y]) => x === h[0] && y === h[1])) { vivo = false; c.s('boom'); c.peach(al(['¡Auch! Chocaste.', 'Uy… la viborita se mareó.']), 'mal'); c.fin('🐍 Fin del juego', `Comiste ${c.pts} plátanos.`); return; }
        cuerpoV.unshift(h); if (h[0] === comida[0] && h[1] === comida[1]) { c.puntos(c.pts + 1); c.s('comer'); nueva(); vel = Math.max(0.065, vel - 0.003); if (c.pts % 5 === 0) c.peach(al(['¡Ya está enorme!', '¡Eso! Sigue así.', `¡${c.pts} plátanos! Me da envidia.`]), 'bien'); } else cuerpoV.pop();
      }
      g.fillStyle = '#123a1c'; g.fillRect(0, 0, cv.width, cv.height);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) { g.fillStyle = '#16442a'; g.fillRect(x * Z, y * Z, Z, Z); }
      g.font = `${Z - 2}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🍌', comida[0] * Z + Z / 2, comida[1] * Z + Z / 2 + 1);
      cuerpoV.forEach(([x, y], i) => { g.fillStyle = i ? (i % 2 ? '#5fd36b' : '#4cc25a') : '#8af07a'; g.fillRect(x * Z + 1, y * Z + 1, Z - 2, Z - 2); });
      const [hx, hy] = cuerpoV[0]; g.fillStyle = '#000'; g.fillRect(hx * Z + 5 + dir[0] * 3, hy * Z + 5 + dir[1] * 3, 3, 3); g.fillRect(hx * Z + 12 + dir[0] * 3, hy * Z + 5 + dir[1] * 3, 3, 3);
    });
  });

  // 2 🧱 Bloques que caen
  juego('bloques', '🟪', 'Bloques', 'Completa líneas', (c) => {
    const CW = 10, CH = 20, Z = 18, [cv, g] = c.lienzo(CW * Z + 90, CH * Z), tab = Array.from({ length: CH }, () => Array(CW).fill(0));
    const PZ = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]];
    const COL = ['#3ef0ff', '#ffe14d', '#a77bff', '#3b6cff', '#ff8a3d', '#ff4f6a', '#7cff6b'];
    let pz, sig = rnd(7), lineas = 0, nivel = 1, acc = 0, vivo = true;
    const nueva = () => { const t = sig; sig = rnd(7); pz = { m: PZ[t].map((r) => r.slice()), t, x: 3, y: 0 }; if (choca(pz.m, pz.x, pz.y)) { vivo = false; c.s('boom'); c.peach('¡Se llenó hasta arriba!', 'susto'); c.fin('🟪 Fin del juego', `${lineas} líneas · nivel ${nivel}`); } };
    const choca = (m, x, y) => m.some((r, j) => r.some((v, i) => v && (x + i < 0 || x + i >= CW || y + j >= CH || (y + j >= 0 && tab[y + j][x + i]))));
    const rota = () => { const m = pz.m[0].map((_, i) => pz.m.map((r) => r[i]).reverse()); for (const k of [0, -1, 1, -2, 2]) if (!choca(m, pz.x + k, pz.y)) { pz.m = m; pz.x += k; c.s('tic'); return; } };
    const mueve = (dx) => { if (!choca(pz.m, pz.x + dx, pz.y)) pz.x += dx; };
    const fija = () => {
      pz.m.forEach((r, j) => r.forEach((v, i) => { if (v && pz.y + j >= 0) tab[pz.y + j][pz.x + i] = pz.t + 1; }));
      let n = 0; for (let y = CH - 1; y >= 0; y--) if (tab[y].every((v) => v)) { tab.splice(y, 1); tab.unshift(Array(CW).fill(0)); n++; y++; }
      if (n) { lineas += n; c.puntos(c.pts + [0, 100, 300, 500, 800][n] * nivel); c.s(n >= 4 ? 'fanfarria' : 'acierto'); nivel = 1 + Math.floor(lineas / 10); if (n >= 4) c.peach('¡CUATRO LÍNEAS! ¡Increíble!', 'gana'); else if (n >= 2) c.peach(al(['¡Doble!', '¡Muy bien acomodado!']), 'bien'); } else c.s('golpecito');
      nueva();
    };
    const baja = () => { if (!choca(pz.m, pz.x, pz.y + 1)) { pz.y++; return true; } fija(); return false; };
    const suelta = () => { while (vivo && baja()); };
    nueva(); c.puntos(0); c.peach('Acomoda los bloques y completa filas. Yo soy malísimo para esto.');
    c.tecla((k) => { if (!vivo) return; if (k === 'ArrowLeft') mueve(-1); if (k === 'ArrowRight') mueve(1); if (k === 'ArrowUp') rota(); if (k === 'ArrowDown') baja(); if (k === ' ') suelta(); });
    c.desliza(cv, (d) => { if (!vivo) return; if (d === 'izq') mueve(-1); if (d === 'der') mueve(1); if (d === 'toque' || d === 'arriba') rota(); if (d === 'abajo') suelta(); });
    c.botones([['⬅️', () => vivo && mueve(-1)], ['🔄', () => vivo && rota()], ['⬇️', () => vivo && baja()], ['⏬', () => vivo && suelta()], ['➡️', () => vivo && mueve(1)]]);
    const cuadro = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, Z - 1, Z - 1); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, Z - 1, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + Z - 4, Z - 1, 3); };
    c.loop((dt) => {
      if (vivo && (acc += dt) > Math.max(0.08, 0.7 - (nivel - 1) * 0.06)) { acc = 0; baja(); }
      g.fillStyle = '#0a0818'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#120f28'; g.fillRect(0, 0, CW * Z, CH * Z);
      tab.forEach((r, y) => r.forEach((v, x) => v && cuadro(x * Z, y * Z, COL[v - 1])));
      if (vivo) { let gy = pz.y; while (!choca(pz.m, pz.x, gy + 1)) gy++; pz.m.forEach((r, j) => r.forEach((v, i) => { if (v) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect((pz.x + i) * Z, (gy + j) * Z, Z - 1, Z - 1); if (pz.y + j >= 0) cuadro((pz.x + i) * Z, (pz.y + j) * Z, COL[pz.t]); } })); }
      g.fillStyle = '#fff'; g.font = 'bold 13px system-ui'; g.textAlign = 'left'; g.fillText('Sigue:', CW * Z + 10, 20); PZ[sig].forEach((r, j) => r.forEach((v, i) => v && cuadro(CW * Z + 14 + i * Z, 30 + j * Z, COL[sig])));
      g.fillText(`Nivel ${nivel}`, CW * Z + 10, 100); g.fillText(`Líneas ${lineas}`, CW * Z + 10, 120);
    });
  });

  // 3 🏓 Ping-pong contra Peach
  juego('pong', '🏓', 'Ping-pong', 'Contra Peach, a 5', (c) => {
    const [cv, g] = c.lienzo(300, 420); let yo = 150, el = 150, b, pts = [0, 0], vivo = true, espera = 1;
    const saque = (haciaYo) => { b = { x: 150, y: 210, vx: (Math.random() - 0.5) * 160, vy: haciaYo ? 200 : -200 }; espera = 0.8; };
    saque(true); c.puntos(0); c.peach('¡A ver quién gana! Primero a 5.');
    cv.addEventListener('pointermove', (e) => { yo = pos(cv, e).x; }); cv.addEventListener('pointerdown', (e) => { yo = pos(cv, e).x; });
    const teclas = {}; c.tecla((k, abajo) => { teclas[k] = abajo; });
    c.loop((dt) => {
      if (teclas.ArrowLeft) yo -= 320 * dt; if (teclas.ArrowRight) yo += 320 * dt; yo = Math.max(30, Math.min(270, yo));
      if (vivo) {
        if ((espera -= dt) <= 0) {
          b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 6 || b.x > 294) { b.vx *= -1; b.x = Math.max(6, Math.min(294, b.x)); c.s('tic'); }
          const meta = b.vy < 0 ? b.x + Math.sin(performance.now() / 300) * 22 : 150; el += Math.max(-170 * dt, Math.min(170 * dt, meta - el)); el = Math.max(30, Math.min(270, el));
          const pega = (px, py, dirY) => { if (Math.abs(b.y - py) < 8 && Math.abs(b.x - px) < 34 && Math.sign(b.vy) === -dirY) { b.vy = dirY * Math.min(520, Math.abs(b.vy) * 1.07); b.vx = (b.x - px) * 6; c.s('rebote'); return true; } return false; };
          pega(yo, 395, -1); pega(el, 25, 1);
          if (b.y < -10 || b.y > 430) {
            const gano = b.y < 0 ? 0 : 1; pts[gano]++; c.puntos(pts[0]); c.s(gano ? 'ooh' : 'gol');
            c.peach(gano ? al(['¡Punto para mí!', '¡Ja! No la viste venir.', 'Uff, me salió de suerte.']) : al(['¡Buen tiro!', 'No alcancé…', '¡Eres rapidísimo!']), gano ? 'bien' : 'piensa');
            if (pts[0] >= 5 || pts[1] >= 5) { vivo = false; c.fin(pts[0] >= 5 ? '🏆 ¡Ganaste!' : '🐵 Ganó Peach', `${pts[0]} a ${pts[1]}`); if (pts[0] >= 5) c.peach('¡Me ganaste! La revancha, ¿eh?', 'gana'); } else saque(gano === 1);
          }
        }
      }
      g.fillStyle = '#05140e'; g.fillRect(0, 0, 300, 420); g.fillStyle = '#1b5e3a'; g.fillRect(8, 8, 284, 404); g.fillStyle = '#fff'; for (let x = 8; x < 292; x += 12) g.fillRect(x, 209, 7, 2);
      g.font = 'bold 40px system-ui'; g.fillStyle = 'rgba(255,255,255,.18)'; g.textAlign = 'center'; g.fillText(pts[1], 150, 180); g.fillText(pts[0], 150, 270);
      g.fillStyle = '#ffd23f'; g.fillRect(el - 30, 18, 60, 9); g.font = '18px serif'; g.fillText('🐵', el, 16);
      g.fillStyle = '#3ef0ff'; g.fillRect(yo - 30, 393, 60, 9); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 6, 0, 7); g.fill();
    });
  });

  // 4 🧱 Rompe-ladrillos
  juego('ladrillos', '🧱', 'Rompe-ladrillos', 'No dejes caer la bola', (c) => {
    const [cv, g] = c.lienzo(300, 420); let pal = 150, b, lad = [], vidas = 3, nivel = 1, pegada = true, vivo = true;
    const COL = ['#ff4f6a', '#ff8a3d', '#ffe14d', '#7cff6b', '#3ef0ff', '#a77bff'];
    const arma = () => { lad = []; for (let f = 0; f < 5 + Math.min(3, nivel - 1); f++) for (let i = 0; i < 8; i++) lad.push({ x: 8 + i * 36, y: 40 + f * 16, v: 1, c: COL[f % 6] }); };
    const nueva = () => { pegada = true; b = { x: pal, y: 380, vx: 120, vy: -260 - nivel * 20 }; };
    arma(); nueva(); c.puntos(0); c.peach('Toca para lanzar la bola. ¡Rompe todos los ladrillos!');
    const lanza = () => { if (pegada) { pegada = false; c.s('salto'); } };
    cv.addEventListener('pointermove', (e) => { pal = pos(cv, e).x; }); cv.addEventListener('pointerdown', (e) => { pal = pos(cv, e).x; lanza(); });
    const teclas = {}; c.tecla((k, ab) => { teclas[k] = ab; if (k === ' ' && ab) lanza(); });
    c.loop((dt) => {
      if (teclas.ArrowLeft) pal -= 340 * dt; if (teclas.ArrowRight) pal += 340 * dt; pal = Math.max(28, Math.min(272, pal));
      if (vivo) {
        if (pegada) { b.x = pal; b.y = 382; } else {
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < 5 || b.x > 295) { b.vx *= -1; b.x = Math.max(5, Math.min(295, b.x)); } if (b.y < 5) { b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && b.y > 384 && b.y < 396 && Math.abs(b.x - pal) < 32) { b.vy = -Math.abs(b.vy); b.vx = (b.x - pal) * 8; c.s('rebote'); }
          for (const l of lad) if (l.v && b.x > l.x - 4 && b.x < l.x + 36 && b.y > l.y - 4 && b.y < l.y + 16) { l.v = 0; b.vy *= -1; c.puntos(c.pts + 10); c.s('pop'); break; }
          if (b.y > 430) { vidas--; c.s('ooh'); if (vidas <= 0) { vivo = false; c.peach('Se acabaron las bolas…', 'mal'); c.fin('🧱 Fin del juego', `${c.pts} puntos · nivel ${nivel}`); } else { c.peach(al(['¡Ups! Te quedan ' + vidas + '.', 'Se te fue… ¡tú puedes!']), 'piensa'); nueva(); } }
          if (lad.every((l) => !l.v)) { nivel++; c.s('fanfarria'); c.peach(`¡Nivel ${nivel}! Ahora va más rápido.`, 'gana'); arma(); nueva(); }
        }
      }
      g.fillStyle = '#0b0a1e'; g.fillRect(0, 0, 300, 420);
      for (const l of lad) if (l.v) { g.fillStyle = l.c; g.fillRect(l.x, l.y, 32, 12); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(l.x, l.y, 32, 3); }
      g.fillStyle = '#ffe9bd'; g.fillRect(pal - 30, 388, 60, 8); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 5, 0, 7); g.fill();
      g.font = '14px serif'; g.textAlign = 'left'; g.fillText('❤️'.repeat(Math.max(0, vidas)), 6, 20); g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'right'; g.fillText(`Nivel ${nivel}`, 294, 20);
    });
  });

  // 5 💣 Buscaminas
  juego('minas', '💣', 'Buscaminas', 'Encuentra las minas', (c) => {
    const N = 9, MINAS = 10, z = c.zona(), tab = [], bot = []; let primero = true, vivo = true, bandera = false, abiertas = 0, t0 = 0;
    for (let y = 0; y < N; y++) { tab.push([]); bot.push([]); for (let x = 0; x < N; x++) tab[y].push({ m: 0, n: 0, a: 0, f: 0 }); }
    const box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = `repeat(${N}, min(9vw, 40px))`; z.append(box);
    const vec = (x, y, f) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = x + i, b = y + j; if ((i || j) && a >= 0 && b >= 0 && a < N && b < N) f(a, b); } };
    const pon = (sx, sy) => { let n = 0; while (n < MINAS) { const x = rnd(N), y = rnd(N); if (tab[y][x].m || (Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1)) continue; tab[y][x].m = 1; n++; } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) vec(x, y, (a, b) => { tab[y][x].n += tab[b][a].m; }); };
    const COL = ['', '#3b6cff', '#2e9e4a', '#e8473b', '#7a3bd8', '#a0522d', '#18a0a0', '#000', '#777'];
    const pinta = (x, y) => { const k = tab[y][x], bt = bot[y][x]; if (k.a) { bt.style.background = k.m ? '#ff6b6b' : '#e8dcc6'; bt.style.boxShadow = 'none'; bt.textContent = k.m ? '💣' : k.n || ''; bt.style.color = COL[k.n]; bt.style.fontSize = '18px'; bt.style.fontWeight = '900'; } else bt.textContent = k.f ? '🚩' : ''; };
    const abre = (x, y) => { const k = tab[y][x]; if (k.a || k.f) return; k.a = 1; abiertas++; pinta(x, y); if (!k.n && !k.m) vec(x, y, abre); };
    const toca = (x, y, larga) => {
      if (!vivo) return; const k = tab[y][x];
      if (bandera || larga) { if (!k.a) { k.f ^= 1; pinta(x, y); c.s('tic'); } return; }
      if (primero) { primero = false; pon(x, y); t0 = Date.now(); }
      if (k.f || k.a) return;
      if (k.m) { vivo = false; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (tab[j][i].m) { tab[j][i].a = 1; pinta(i, j); } c.s('boom'); c.peach('¡BUM! Bueno… era una de diez.', 'susto'); c.puntos(0); c.fin('💣 ¡Explotó!', 'Inténtalo otra vez.'); return; }
      abre(x, y); c.s('pop');
      if (abiertas === N * N - MINAS) { vivo = false; const s = Math.round((Date.now() - t0) / 1000); c.puntos(s); c.peach(`¡Lo resolviste en ${s} segundos! Eres un genio.`, 'gana'); c.fin('🏆 ¡Ganaste!', `Tiempo: ${s} s`, true); }
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const b = document.createElement('button'); b.style.cssText = 'width:min(9vw,40px);height:min(9vw,40px);padding:0;border-radius:6px;border-width:2px;box-shadow:0 2px 0 #3b2314;background:#9fd0ff'; let lp = 0, larga = false;
      b.addEventListener('pointerdown', () => { larga = false; lp = setTimeout(() => { larga = true; toca(x, y, true); }, 450); }); b.addEventListener('pointerup', () => { clearTimeout(lp); if (!larga) toca(x, y, false); }); b.addEventListener('contextmenu', (e) => e.preventDefault());
      bot[y][x] = b; box.append(b);
    }
    c.puntos(0); c.peach('Toca para abrir. Mantén presionado (o usa 🚩) para marcar una mina.');
    c.botones([['🚩 Marcar: no', () => { bandera = !bandera; $('.jCtl button', cuerpo).textContent = `🚩 Marcar: ${bandera ? 'sí' : 'no'}`; }]]);
  });

  // 6 🔢 2048
  juego('2048', '🔢', '2048', 'Junta números iguales', (c) => {
    const [cv, g] = c.lienzo(320, 320); let t = Array.from({ length: 4 }, () => Array(4).fill(0)), vivo = true, gano = false;
    const nuevo = () => { const v = []; t.forEach((r, y) => r.forEach((x, i) => !x && v.push([y, i]))); if (v.length) { const [y, i] = al(v); t[y][i] = Math.random() < 0.9 ? 2 : 4; } };
    const COL = { 0: '#3a3350', 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
    const fila = (r) => { const a = r.filter((x) => x), out = []; let s = 0; for (let i = 0; i < a.length; i++) { if (a[i] === a[i + 1]) { out.push(a[i] * 2); s += a[i] * 2; i++; } else out.push(a[i]); } while (out.length < 4) out.push(0); return [out, s]; };
    const mueve = (d) => {
      if (!vivo) return; let s = 0, cambio = false; const rot = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
      let m = t.map((r) => r.slice()), k = { izq: 0, abajo: 1, der: 2, arriba: 3 }[d]; for (let i = 0; i < k; i++) m = rot(m);
      m = m.map((r) => { const [o, p] = fila(r); s += p; return o; }); for (let i = 0; i < (4 - k) % 4; i++) m = rot(m);
      if (JSON.stringify(m) !== JSON.stringify(t)) cambio = true; if (!cambio) return;
      t = m; nuevo(); c.puntos(c.pts + s); c.s(s ? 'pop' : 'tic'); const mx = Math.max(...t.flat());
      if (mx >= 2048 && !gano) { gano = true; c.peach('¡¡2048!! Lo lograste. Puedes seguir si quieres.', 'gana'); } else if (s >= 64) c.peach(al([`¡Un ${mx}!`, '¡Qué combo!', 'Eso estuvo bien pensado.']), 'bien');
      const puede = t.some((r, y) => r.some((x, i) => !x || x === r[i + 1] || x === t[y + 1]?.[i]));
      if (!puede) { vivo = false; c.peach('Ya no hay movimientos…', 'mal'); c.fin('🔢 Fin del juego', `Llegaste a ${mx}.`); }
    };
    nuevo(); nuevo(); c.puntos(0); c.peach('Desliza para juntar números iguales. ¡Llega al 2048!');
    c.desliza(cv, (d) => d !== 'toque' && mueve(d)); c.tecla((k, ab) => { if (!ab) return; const m = { ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arriba', ArrowDown: 'abajo' }[k]; if (m) mueve(m); });
    c.botones([['⬅️', () => mueve('izq')], ['⬆️', () => mueve('arriba')], ['⬇️', () => mueve('abajo')], ['➡️', () => mueve('der')]]);
    c.loop(() => {
      g.fillStyle = '#241d3a'; g.fillRect(0, 0, 320, 320);
      t.forEach((r, y) => r.forEach((v, x) => { g.fillStyle = COL[v] || '#3c3a32'; const px = 8 + x * 78, py = 8 + y * 78; g.beginPath(); g.roundRect(px, py, 70, 70, 8); g.fill(); if (v) { g.fillStyle = v <= 4 ? '#776e65' : '#fff'; g.font = `900 ${v < 100 ? 30 : v < 1000 ? 24 : 18}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v, px + 35, py + 37); } }));
    });
  });

  // 7 ❌⭕ Gato contra Peach
  juego('gato', '⭕', 'Gato', 'Tres en línea vs Peach', (c) => {
    const z = c.zona(), box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = 'repeat(3, min(24vw, 96px))'; z.append(box);
    let t = Array(9).fill(''), turno = 'X', vivo = true; const bt = [], L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const gana = (b) => { for (const [a, b2, c2] of L3) if (b[a] && b[a] === b[b2] && b[a] === b[c2]) return b[a]; return b.every((x) => x) ? 'empate' : null; };
    const mm = (b, p) => { const w = gana(b); if (w === 'O') return [10]; if (w === 'X') return [-10]; if (w) return [0]; let mejor = [p === 'O' ? -99 : 99]; b.forEach((v, i) => { if (v) return; b[i] = p; const [s] = mm(b, p === 'O' ? 'X' : 'O'); b[i] = ''; if (p === 'O' ? s > mejor[0] : s < mejor[0]) mejor = [s, i]; }); return mejor; };
    const pinta = () => t.forEach((v, i) => { bt[i].textContent = v === 'X' ? '❌' : v === 'O' ? '🐵' : ''; });
    const termina = () => { const w = gana(t); if (!w) return false; vivo = false; if (w === 'X') { c.puntos(1); c.peach('¡Me ganaste! No lo vi venir.', 'mal'); c.fin('🏆 ¡Ganaste!', 'Le ganaste a Peach.'); } else if (w === 'O') { c.puntos(0); c.peach('¡Tres en línea! Gané yo 😎', 'gana'); c.fin('🐵 Ganó Peach', 'La próxima es tuya.'); } else { c.puntos(0); c.peach('Empate. Somos igual de buenos.', 'piensa'); c.fin('🤝 Empate', 'Nadie ganó.'); } return true; };
    const juegaPeach = () => { const libres = t.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); const i = Math.random() < 0.25 ? al(libres) : mm(t.slice(), 'O')[1]; t[i] = 'O'; c.s('pop'); pinta(); if (!termina()) { turno = 'X'; c.peach(al(['Tu turno.', 'Mmm… a ver qué haces.', 'Aquí puse el mío.']), 'piensa'); } };
    for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.style.cssText = 'width:min(24vw,96px);height:min(24vw,96px);font-size:44px;background:#fffaf0'; b.onclick = () => { if (!vivo || turno !== 'X' || t[i]) return; t[i] = 'X'; c.s('tic'); pinta(); if (termina()) return; turno = 'O'; c.peach('Mmm… déjame pensar.', 'piensa'); c.luego(650, juegaPeach); }; bt.push(b); box.append(b); }
    c.puntos(0); c.peach('Tú eres ❌ y yo 🐵. Empiezas tú.');
  });

  // 8 🃏 Memorama
  juego('memo', '🃏', 'Memorama', 'Encuentra las parejas', (c) => {
    const z = c.zona(), box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = 'repeat(4, min(20vw, 78px))'; z.append(box);
    const caras = ['🍌', '🐵', '🦊', '🦝', '🐈‍⬛', '🐢', '🌳', '⭐'], mazo = [...caras, ...caras].sort(() => Math.random() - 0.5);
    let abiertas = [], pares = 0, mov = 0, bloq = false;
    mazo.forEach((cara, i) => {
      const b = document.createElement('button'); b.style.cssText = 'width:min(20vw,78px);height:min(20vw,78px);font-size:34px;background:#ff4fd8;transition:transform .2s'; b.textContent = '❓';
      b.onclick = () => {
        if (bloq || b.dataset.ok || abiertas.includes(b)) return; b.textContent = cara; b.style.background = '#fffaf0'; c.s('tic'); abiertas.push(b);
        if (abiertas.length === 2) {
          mov++; const [a, d] = abiertas;
          if (a.textContent === d.textContent) { a.dataset.ok = d.dataset.ok = 1; abiertas = []; pares++; c.s('acierto'); c.peach(al(['¡Pareja!', '¡Qué memoria!', `¡Encontraste ${cara}!`]), 'bien');
            if (pares === 8) { c.puntos(Math.max(1, 100 - (mov - 8) * 5)); c.peach(`¡Todas en ${mov} intentos!`, 'gana'); c.fin('🏆 ¡Completo!', `${mov} intentos`); } }
          else { bloq = true; c.luego(800, () => { a.textContent = d.textContent = '❓'; a.style.background = d.style.background = '#ff4fd8'; abiertas = []; bloq = false; }); if (mov % 4 === 0) c.peach(al(['Casi…', 'Yo tampoco me acuerdo dónde estaba.', 'Fíjate bien.']), 'piensa'); }
          c.puntos(Math.max(1, 100 - Math.max(0, mov - 8) * 5));
        }
      }; box.append(b);
    });
    c.puntos(100); c.peach('Voltea dos cartas. Si son iguales, ¡pareja!');
  });

  // 9 🐦 Peach vuela
  juego('vuela', '🪽', 'Peach vuela', 'Pasa entre los troncos', (c) => {
    const [cv, g] = c.lienzo(300, 420); let y = 200, vy = 0, tubos = [], vivo = true, emp = false, acc = 0, fondo = 0;
    const salta = () => { if (!vivo) return; emp = true; vy = -270; c.s('salto'); };
    cv.addEventListener('pointerdown', salta); c.tecla((k, ab) => { if (ab && (k === ' ' || k === 'ArrowUp')) salta(); });
    c.puntos(0); c.peach('Toca para volar. ¡No choques con los troncos!');
    c.loop((dt) => {
      fondo += dt * 30;
      if (vivo && emp) {
        vy += 800 * dt; y += vy * dt; if ((acc += dt) > 1.5) { acc = 0; tubos.push({ x: 320, h: 70 + rnd(200), ok: false }); }
        for (const t of tubos) { t.x -= 120 * dt; if (!t.ok && t.x < 60) { t.ok = true; c.puntos(c.pts + 1); c.s('ding'); if (c.pts % 5 === 0) c.peach(al(['¡Soy un pájaro!', `¡${c.pts}! ¡Sigue!`, 'Wiii, ¡estoy volando!']), 'gana'); } if (t.x > 40 && t.x < 100 && (y - 14 < t.h || y + 14 > t.h + 120)) vivo = false; }
        tubos = tubos.filter((t) => t.x > -60); if (y > 405 || y < -20) vivo = false;
        if (!vivo) { c.s('boom'); c.peach('¡Auch! Me di un trancazo.', 'mal'); c.fin('🪽 ¡Chocaste!', `Pasaste ${c.pts} troncos.`); }
      }
      const cielo = g.createLinearGradient(0, 0, 0, 420); cielo.addColorStop(0, '#7ec8ff'); cielo.addColorStop(1, '#c9f0ff'); g.fillStyle = cielo; g.fillRect(0, 0, 300, 420);
      g.fillStyle = '#9fd99a'; for (let i = 0; i < 6; i++) { const x = ((i * 70 - fondo * 0.5) % 420 + 420) % 420 - 60; g.beginPath(); g.arc(x, 400, 60, 0, 7); g.fill(); }
      for (const t of tubos) { g.fillStyle = '#7a4a28'; g.fillRect(t.x, 0, 50, t.h); g.fillRect(t.x, t.h + 120, 50, 420); g.fillStyle = '#3fa857'; g.fillRect(t.x - 4, t.h - 12, 58, 12); g.fillRect(t.x - 4, t.h + 120, 58, 12); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(t.x + 36, 0, 14, t.h); g.fillRect(t.x + 36, t.h + 132, 14, 420); }
      g.save(); g.translate(70, y); g.rotate(Math.max(-0.5, Math.min(1, vy / 500)));
      if (mio?.p) { const q = mio.p.frente.c, k = 34 / q.height; g.imageSmoothingEnabled = false; g.drawImage(q, -q.width * k / 2, -17, q.width * k, 34); } else { g.font = '30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐵', 0, 0); }
      g.restore(); g.fillStyle = '#c98a4a'; g.fillRect(0, 410, 300, 10);
      if (!emp) { g.fillStyle = '#3b2314'; g.font = 'bold 18px system-ui'; g.textAlign = 'center'; g.fillText('Toca para empezar', 150, 140); }
    });
  });

  // 10 🔴 Conecta 4 contra Peach
  juego('conecta', '🔴', 'Conecta 4', 'Cuatro en línea vs Peach', (c) => {
    const CO = 7, FI = 6, Z = 44, [cv, g] = c.lienzo(CO * Z, FI * Z + 40); let t = Array.from({ length: FI }, () => Array(CO).fill(0)), turno = 1, vivo = true, sel = 3, cae = null;
    const fila = (b, x) => { for (let y = FI - 1; y >= 0; y--) if (!b[y][x]) return y; return -1; };
    const gana = (b, p) => { for (let y = 0; y < FI; y++) for (let x = 0; x < CO; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let k = 0; while (k < 4 && b[y + dy * k]?.[x + dx * k] === p) k++; if (k === 4) return true; } return false; };
    const evalua = (b) => { let s = 0; for (let y = 0; y < FI; y++) for (let x = 0; x < CO; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let a = 0, h = 0, ok = true; for (let k = 0; k < 4; k++) { const v = b[y + dy * k]?.[x + dx * k]; if (v === undefined) { ok = false; break; } if (v === 2) a++; else if (v === 1) h++; } if (!ok || (a && h)) continue; s += [0, 1, 6, 30, 1000][a] - [0, 1, 7, 40, 1000][h]; } for (let y = 0; y < FI; y++) s += b[y][3] === 2 ? 3 : b[y][3] === 1 ? -3 : 0; return s; };
    const busca = (b, prof, p, a = -1e9, be = 1e9) => {
      if (gana(b, 2)) return [100000 + prof]; if (gana(b, 1)) return [-100000 - prof]; if (!prof) return [evalua(b)];
      let mejor = [p === 2 ? -1e9 : 1e9, -1]; for (const x of [3, 2, 4, 1, 5, 0, 6]) { const y = fila(b, x); if (y < 0) continue; b[y][x] = p; const [s] = busca(b, prof - 1, 3 - p, a, be); b[y][x] = 0; if (p === 2 ? s > mejor[0] : s < mejor[0]) mejor = [s, x]; if (p === 2) a = Math.max(a, s); else be = Math.min(be, s); if (a >= be) break; }
      return mejor[1] < 0 ? [0] : mejor;
    };
    const tira = (x, p) => { const y = fila(t, x); if (y < 0) return false; cae = { x, y, p, yy: -1 }; c.s('pop'); return true; };
    const despues = () => {
      const { x, y, p } = cae; t[y][x] = p; cae = null;
      if (gana(t, p)) { vivo = false; c.puntos(p === 1 ? 1 : 0); if (p === 1) { c.peach('¡Cuatro en línea! Me ganaste.', 'mal'); c.fin('🏆 ¡Ganaste!', 'Le ganaste a Peach.'); } else { c.peach('¡Conecté cuatro! 😎', 'gana'); c.fin('🐵 Ganó Peach', 'Revancha, ¿va?'); } return; }
      if (t[0].every((v) => v)) { vivo = false; c.puntos(0); c.fin('🤝 Empate', 'Tablero lleno.'); return; }
      turno = 3 - p; if (turno === 2) { c.peach(al(['Mmm…', 'Déjame pensar…', 'Ajá…']), 'piensa'); c.luego(500, () => { let [, x2] = busca(t.map((r) => r.slice()), 4, 2); if (Math.random() < 0.18 || x2 < 0) { const ok = [...Array(CO).keys()].filter((i) => fila(t, i) >= 0); x2 = al(ok); } tira(x2, 2); }); }
    };
    cv.addEventListener('pointermove', (e) => { sel = Math.max(0, Math.min(CO - 1, Math.floor(pos(cv, e).x / Z))); });
    cv.addEventListener('pointerup', (e) => { if (!vivo || turno !== 1 || cae) return; sel = Math.max(0, Math.min(CO - 1, Math.floor(pos(cv, e).x / Z))); tira(sel, 1); });
    c.tecla((k, ab) => { if (!ab || !vivo || turno !== 1 || cae) return; if (k === 'ArrowLeft') sel = Math.max(0, sel - 1); if (k === 'ArrowRight') sel = Math.min(CO - 1, sel + 1); if (k === ' ' || k === 'Enter' || k === 'ArrowDown') tira(sel, 1); });
    c.puntos(0); c.peach('Tú eres 🔴 y yo 🟡. Toca una columna para soltar tu ficha.');
    c.loop((dt) => {
      if (cae) { cae.yy += dt * 14; if (cae.yy >= cae.y) despues(); }
      g.fillStyle = '#140e2a'; g.fillRect(0, 0, cv.width, cv.height); if (vivo && turno === 1 && !cae) { g.fillStyle = '#ff4f6a'; g.beginPath(); g.arc(sel * Z + Z / 2, 20, 16, 0, 7); g.fill(); }
      g.fillStyle = '#2f5bd8'; g.fillRect(0, 40, CO * Z, FI * Z);
      for (let y = 0; y < FI; y++) for (let x = 0; x < CO; x++) { const v = t[y][x]; g.fillStyle = v === 1 ? '#ff4f6a' : v === 2 ? '#ffd23f' : '#140e2a'; g.beginPath(); g.arc(x * Z + Z / 2, 40 + y * Z + Z / 2, Z / 2 - 5, 0, 7); g.fill(); }
      if (cae) { g.fillStyle = cae.p === 1 ? '#ff4f6a' : '#ffd23f'; g.beginPath(); g.arc(cae.x * Z + Z / 2, 40 + Math.min(cae.y, cae.yy) * Z + Z / 2, Z / 2 - 5, 0, 7); g.fill(); }
    });
  });

  // 11 🎵 Simón dice
  juego('simon', '🎵', 'Simón dice', 'Repite la secuencia', (c) => {
    const z = c.zona(), box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = 'repeat(2, min(38vw, 150px))'; z.append(box);
    const COL = ['#3fbf5a', '#e8473b', '#ffd23f', '#3b6cff'], NOTA = [0, 4, 7, 12], bt = []; let sec = [], paso = 0, yo = false;
    const brilla = (i, ms = 380) => { const b = bt[i]; b.style.filter = 'brightness(1.8)'; b.style.transform = 'scale(.95)'; c.s('xilofono', { nota: NOTA[i] }); c.luego(ms, () => { b.style.filter = ''; b.style.transform = ''; }); };
    const ronda = () => { yo = false; paso = 0; sec.push(rnd(4)); c.peach(sec.length === 1 ? 'Mira bien y repite…' : al(['Ahí va otra…', `Ronda ${sec.length}.`, 'Esta está más larga.']), 'piensa'); sec.forEach((n, k) => c.luego(700 + k * 560, () => brilla(n))); c.luego(700 + sec.length * 560, () => { yo = true; c.peach('¡Tu turno!'); }); };
    COL.forEach((col, i) => { const b = document.createElement('button'); b.style.cssText = `width:min(38vw,150px);height:min(38vw,150px);background:${col};border-radius:${['80px 12px 12px 12px', '12px 80px 12px 12px', '12px 12px 12px 80px', '12px 12px 80px 12px'][i]};transition:all .12s`; b.onclick = () => {
      if (!yo) return; brilla(i, 220);
      if (i !== sec[paso]) { yo = false; c.s('denegado'); c.puntos(sec.length - 1); c.peach(`¡Uy! Llegaste a ${sec.length - 1}.`, 'mal'); c.fin('🎵 Fin del juego', `Recordaste ${sec.length - 1} colores seguidos.`); return; }
      if (++paso === sec.length) { c.puntos(sec.length); c.s('acierto'); yo = false; c.luego(700, ronda); }
    }; bt.push(b); box.append(b); });
    c.puntos(0); c.luego(300, ronda);
  });

  // 12 🔨 Pégale al topo
  juego('topo', '🔨', 'Pégale al topo', '30 segundos', (c) => {
    const z = c.zona(), box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = 'repeat(3, min(27vw, 104px))'; z.append(box);
    const hoyos = [], hay = Array(9).fill(null); let tiempo = 30, vivo = true;
    for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.style.cssText = 'width:min(27vw,104px);height:min(27vw,104px);font-size:46px;background:radial-gradient(circle at 50% 70%,#3a2414 38%,#7cc86b 40%)'; b.onclick = () => {
      if (!vivo || !hay[i]) return; const q = hay[i]; hay[i] = null; b.textContent = q === '💣' ? '💥' : '⭐'; c.luego(220, () => { if (!hay[i]) b.textContent = ''; });
      if (q === '💣') { c.puntos(Math.max(0, c.pts - 3)); c.s('boom'); c.peach('¡Esa era una bomba! −3', 'susto'); } else { c.puntos(c.pts + (q === '🐵' ? 3 : 1)); c.s(q === '🐵' ? 'fanfarria' : 'golpecito'); if (q === '🐵') c.peach('¡Auch! ¿Por qué me pegas a mí? Bueno, +3.', 'enojo'); }
    }; hoyos.push(b); box.append(b); }
    const sale = () => { if (!vivo) return; const libres = hay.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (!libres.length) return; const i = al(libres), r = Math.random(), q = r < 0.12 ? '💣' : r < 0.2 ? '🐵' : '🐹'; hay[i] = q; hoyos[i].textContent = q; c.luego(Math.max(450, 1100 - (30 - tiempo) * 22), () => { if (hay[i] === q) { hay[i] = null; hoyos[i].textContent = ''; } }); };
    c.cada(520, sale); c.cada(1000, () => { if (!vivo) return; tiempo--; $('.jCtl', cuerpo).textContent = `⏱️ ${tiempo} s`; if (tiempo === 10) c.peach('¡Diez segundos!', 'susto'); if (tiempo <= 0) { vivo = false; c.peach(`¡Se acabó! Le pegaste a ${c.pts}.`, 'gana'); c.fin('🔨 ¡Tiempo!', `${c.pts} puntos`); } });
    c.puntos(0); $('.jCtl', cuerpo).textContent = '⏱️ 30 s'; c.peach('¡Pégale a los hámsters! Las bombas no. Y a mí… mejor no.');
  });

  // 13 🎈 Ahorcado (con globos, nadie sale lastimado)
  juego('palabra', '🎈', 'Adivina la palabra', 'Antes de que se vuelen los globos', (c) => {
    const PAL = [['PLATANO', 'fruta'], ['MANZANA', 'fruta'], ['SANDIA', 'fruta'], ['DURAZNO', 'fruta'], ['JAGUAR', 'animal'], ['TORTUGA', 'animal'], ['MAPACHE', 'animal'], ['ZORRO', 'animal'], ['GARZA', 'animal'], ['ARDILLA', 'animal'], ['BRUJULA', 'objeto'], ['CUADERNO', 'objeto'], ['MOCHILA', 'objeto'], ['LINTERNA', 'objeto'], ['BOSQUE', 'lugar'], ['MONTAÑA', 'lugar'], ['CIUDAD', 'lugar'], ['ALBERGUE', 'lugar'], ['CASCADA', 'lugar'], ['ESTRELLA', 'cielo'], ['NUBE', 'cielo'], ['ARCOIRIS', 'cielo'], ['GUITARRA', 'música'], ['TAMBOR', 'música'], ['PELOTA', 'juguete'], ['COHETE', 'juguete'], ['AVENTURA', 'idea'], ['AMISTAD', 'idea'], ['PROMESA', 'idea'], ['VOLCAN', 'lugar']];
    const [pal, pista] = al(PAL); let usadas = new Set(), fallos = 0, vivo = true; const z = c.zona();
    z.innerHTML = '<div style="text-align:center"><div class="gl" style="font-size:34px;min-height:44px"></div><div class="pa" style="font:900 30px monospace;letter-spacing:6px;margin:10px 0"></div><div style="opacity:.8;font-weight:700">Pista: ' + pista + '</div><div class="te" style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:420px;margin:12px auto 0"></div></div>';
    const pinta = () => { $('.gl', z).textContent = '🎈'.repeat(6 - fallos) + '💨'.repeat(fallos); $('.pa', z).textContent = [...pal].map((l) => (usadas.has(l) ? l : '_')).join(''); };
    for (const l of 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ') { const b = document.createElement('button'); b.textContent = l; b.style.cssText = 'width:34px;padding:7px 0;font-size:15px'; b.onclick = () => {
      if (!vivo || usadas.has(l)) return; usadas.add(l); b.style.opacity = '.35';
      if (pal.includes(l)) { c.s('acierto'); b.style.background = '#9be59b'; if ([...pal].every((x) => usadas.has(x))) { vivo = false; c.puntos(6 - fallos); c.peach(`¡Sí! Era ${pal}.`, 'gana'); c.fin('🏆 ¡Adivinaste!', `${pal} · te sobraron ${6 - fallos} globos`); } else c.peach(al(['¡Esa sí va!', '¡Bien!', 'Ajá, ¡ahí está!']), 'bien'); }
      else { fallos++; c.s('reventar'); b.style.background = '#ffb3b3'; if (fallos >= 6) { vivo = false; usadas = new Set(pal); pinta(); c.puntos(0); c.peach(`Se volaron los globos… era ${pal}.`, 'mal'); c.fin('🎈 Se volaron', `La palabra era ${pal}.`); return; } c.peach(al(['Esa no…', '¡Pum! Se fue un globo.', 'Mmm, piensa en la pista.']), 'piensa'); }
      pinta();
    }; $('.te', z).append(b); }
    pinta(); c.puntos(0); c.peach('Adivina la palabra letra por letra. Cada error suelta un globo.');
  });

  // 14 ✊ Piedra, papel o tijera
  juego('ppt', '✊', 'Piedra, papel o tijera', 'A 3 victorias', (c) => {
    const z = c.zona(), OP = ['✊', '✋', '✌️'], NOM = ['piedra', 'papel', 'tijera'], hist = []; let yo = 0, el = 0, bloq = false;
    z.innerHTML = '<div style="text-align:center"><div class="mar" style="font:900 22px system-ui;margin-bottom:8px">Tú 0 · Peach 0</div><div class="duelo" style="font-size:64px;min-height:80px">❔ vs ❔</div></div>';
    const elige = (i) => {
      if (bloq) return; bloq = true; const cuenta = ['Piedra…', 'papel…', 'o tijera…'];
      cuenta.forEach((t, k) => c.luego(k * 330, () => { $('.duelo', z).textContent = '✊ vs ✊'; c.peach(t, 'piensa'); c.s('tic'); }));
      c.luego(1050, () => {
        // Peach aprende un poquito: a veces juega lo que le gana a tu jugada favorita
        let p = rnd(3); if (hist.length >= 3 && Math.random() < 0.4) { const f = [0, 1, 2].sort((a, b) => hist.filter((x) => x === b).length - hist.filter((x) => x === a).length)[0]; p = (f + 1) % 3; }
        hist.push(i); $('.duelo', z).textContent = `${OP[i]} vs ${OP[p]}`; const r = (i - p + 3) % 3;
        if (r === 1) { yo++; c.s('acierto'); c.peach(`¡${NOM[i]} le gana a ${NOM[p]}! Punto tuyo.`, 'mal'); } else if (r === 2) { el++; c.s('ooh'); c.peach(`¡Ja! ${NOM[p]} le gana a ${NOM[i]}.`, 'gana'); } else c.peach('¡Empate! Pensamos igual.', 'piensa');
        $('.mar', z).textContent = `Tú ${yo} · Peach ${el}`; c.puntos(yo); bloq = false;
        if (yo >= 3 || el >= 3) { bloq = true; c.fin(yo >= 3 ? '🏆 ¡Ganaste!' : '🐵 Ganó Peach', `${yo} a ${el}`); }
      });
    };
    c.botones(OP.map((o, i) => [o, () => elige(i)])); c.puntos(0); c.peach('¡A tres victorias! Elige abajo.');
  });

  // 15 👾 Invasores
  juego('invasores', '👾', 'Invasores', 'Defiende el bosque', (c) => {
    const [cv, g] = c.lienzo(300, 420); let x = 150, balas = [], bombas = [], al2 = [], dx = 30, vidas = 3, ola = 1, vivo = true, recarga = 0, inv = 0;
    const arma = () => { al2 = []; for (let f = 0; f < 4; f++) for (let i = 0; i < 7; i++) al2.push({ x: 30 + i * 34, y: 40 + f * 28, v: 1, t: f }); dx = 24 + ola * 8; };
    arma(); c.puntos(0); c.peach('¡Mueve tu nave y dispara solito! Que no lleguen al bosque.');
    cv.addEventListener('pointermove', (e) => { x = pos(cv, e).x; }); cv.addEventListener('pointerdown', (e) => { x = pos(cv, e).x; });
    const teclas = {}; c.tecla((k, ab) => { teclas[k] = ab; });
    c.loop((dt) => {
      if (teclas.ArrowLeft) x -= 260 * dt; if (teclas.ArrowRight) x += 260 * dt; x = Math.max(14, Math.min(286, x));
      if (vivo) {
        if ((recarga -= dt) <= 0) { recarga = 0.38; balas.push({ x, y: 385 }); c.s('tic', { vol: 0.25 }); }
        balas.forEach((b) => { b.y -= 360 * dt; }); bombas.forEach((b) => { b.y += (150 + ola * 15) * dt; });
        const vivos = al2.filter((a) => a.v); let borde = false;
        for (const a of vivos) { a.x += dx * dt; if (a.x < 12 || a.x > 288) borde = true; }
        if (borde) { dx *= -1; for (const a of vivos) a.y += 12; }
        if (Math.random() < dt * (0.8 + ola * 0.3) && vivos.length) { const a = al(vivos); bombas.push({ x: a.x, y: a.y + 10 }); }
        for (const b of balas) for (const a of vivos) if (a.v && !b.f && Math.abs(b.x - a.x) < 13 && Math.abs(b.y - a.y) < 11) { a.v = 0; b.f = 1; c.puntos(c.pts + 10 * (4 - a.t)); c.s('pop'); }
        balas = balas.filter((b) => !b.f && b.y > -10); inv = Math.max(0, inv - dt);
        for (const b of bombas) if (!b.f && !inv && Math.abs(b.x - x) < 14 && b.y > 380 && b.y < 400) { b.f = 1; vidas--; inv = 1.2; c.s('boom'); c.peach(vidas ? `¡Te dieron! Quedan ${vidas}.` : 'Nooo…', 'susto'); }
        bombas = bombas.filter((b) => !b.f && b.y < 430);
        if (!al2.some((a) => a.v)) { ola++; c.s('fanfarria'); c.peach(`¡Ola ${ola}! Vienen más rápido.`, 'gana'); arma(); }
        if (vidas <= 0 || vivos.some((a) => a.y > 370)) { vivo = false; c.fin('👾 Fin del juego', `${c.pts} puntos · ola ${ola}`); }
      }
      g.fillStyle = '#05040c'; g.fillRect(0, 0, 300, 420); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect((i * 73) % 300, (i * 131 + performance.now() / 40) % 420, 1, 1); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '20px serif'; for (const a of al2) if (a.v) g.fillText(['👾', '👽', '🛸', '🐛'][a.t], a.x, a.y);
      g.fillStyle = '#7cff6b'; for (const b of balas) g.fillRect(b.x - 1, b.y - 6, 3, 8); g.fillStyle = '#ff4f6a'; for (const b of bombas) g.fillRect(b.x - 2, b.y - 4, 4, 8);
      if (!inv || Math.floor(inv * 10) % 2) { g.font = '26px serif'; g.fillText('🚀', x, 392); }
      g.fillStyle = '#3fa857'; g.fillRect(0, 408, 300, 12); g.font = '13px serif'; g.textAlign = 'left'; g.fillText('❤️'.repeat(Math.max(0, vidas)), 6, 16);
    });
  });

  // ======================= MENÚ Y NAVEGACIÓN =======================
  function menu() {
    limpia(); $('h1', raiz).textContent = '🕹️ Sala de juegos'; cuerpo.innerHTML = '<div class="jGrid"></div>'; const grid = $('.jGrid', cuerpo);
    const aj = document.createElement('button'); aj.className = 'jCard ajedrez'; aj.innerHTML = `<b>♟️</b><div style="text-align:left"><span>Ajedrez con Peach</span><br><small>Tablero 3D · Peach mueve las piezas · ${recs.ajedrez ? recs.ajedrez + ' victorias' : 'nivel principiante'}</small></div>`; aj.onclick = () => jugar('ajedrez'); grid.append(aj);
    for (const d of J) { const b = document.createElement('button'); b.className = 'jCard'; b.innerHTML = `<b>${d.emoji}</b><span>${d.nombre}</span><small>${recs[d.id] != null ? '🏆 ' + recs[d.id] : d.desc}</small>`; b.onclick = () => jugar(d.id); grid.append(b); }
    peach(al(['¿A qué jugamos?', '¡Elige uno! Yo te echo porras.', 'Mi favorito es Peach vuela. Por razones obvias.', `Tenemos ${J.length + 1} juegos. ¿Cuál primero?`]), 'feliz');
  }
  function jugar(id) {
    limpia(); sfx('abrir');
    if (id === 'ajedrez') {
      $('h1', raiz).textContent = '♟️ Ajedrez con Peach'; cuerpo.innerHTML = '<div class="jAj" style="height:100%"></div>';
      actual = { id: 'ajedrez' };
      if (window.AJEDREZ) { const fin = window.AJEDREZ.abrir($('.jAj', cuerpo), { peach: (t, e) => peach(t, EMO[e] || e || 'feliz'), s: sfx, gane: () => { recs.ajedrez = (recs.ajedrez || 0) + 1; guardaRec(); }, menu, tecla: (fn) => { teclaFn = fn; } }); if (typeof fin === 'function') salidas.push(fin); }
      else peach('El ajedrez todavía se está armando…', 'triste');
      return;
    }
    const d = J.find((x) => x.id === id); if (!d) return menu(); actual = d;
    $('h1', raiz).textContent = `${d.emoji} ${d.nombre}`;
    cuerpo.innerHTML = `<div class="jInfo"><i class="jPts">Puntos: 0</i><i class="jRec"></i><button class="jOtra">🔄</button><button class="jMenu">📋</button></div><div class="jEsc"></div><div class="jCtl"></div>`;
    $('.jOtra', cuerpo).onclick = () => jugar(id); $('.jMenu', cuerpo).onclick = menu; pintaRec();
    const v = window.PEACH_VIDA?.v; if (v && v.energia < 15) peach('Estoy cansadísimo… pero te veo jugar.', 'triste');
    try { d.fn(contexto(d)); } catch (e) { console.error('juego', id, e); peach('Uy, este juego se trabó.', 'triste'); }
  }
  const teclas = (e, ab) => { if (raiz.hidden || !teclaFn) return; if (/^Arrow| $/.test(e.key) || e.key === ' ') e.preventDefault(); teclaFn(e.key, ab); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !raiz.hidden) return cerrar(); teclas(e, true); });
  document.addEventListener('keyup', (e) => teclas(e, false));
  function abrir(id) { if (!raiz.isConnected) document.body.append(raiz); raiz.hidden = false; cargaPeach(); try { window.SFX?.musica?.(null); } catch { /* nada */ } if (id) jugar(id); else menu(); }
  function cerrar() { limpia(); raiz.hidden = true; sfx('cerrar'); try { window.LUGAR?.sonidos?.(); } catch { /* nada */ } }
  $('.jAtras', raiz).onclick = () => (actual ? menu() : cerrar());
  window.addEventListener('resize', () => { const cv = $('.jEsc canvas', cuerpo); if (cv) ajusta(cv); });

  // botón «🕹️ Jugar» que aparece en la sala de juegos
  const boton = document.createElement('button'); boton.id = 'juegosBtn'; boton.type = 'button'; boton.textContent = '🕹️ Jugar'; boton.hidden = true;
  boton.onclick = (e) => { e.stopPropagation(); try { window.audio?.(); } catch { /* nada */ } abrir(); };
  const monta = () => { const c2 = document.getElementById('caja'); if (!c2) return setTimeout(monta, 300); c2.append(boton); setInterval(() => { boton.hidden = window.LUGAR?.id !== 'arcade' || !!window.HISTORIA_ON; }, 400); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta); else monta();

  window.JUEGOS = { abrir, cerrar, lista: () => J.map((d) => d.id), get abierto() { return !raiz.hidden; }, peach: (t, e) => peach(t, e), get mio() { return mio; }, cargaPeach };
})();
