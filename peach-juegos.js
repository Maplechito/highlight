// 🕹️ Sala de juegos de Peach: 15 minijuegos clásicos + ajedrez contra Peach (peach-ajedrez.js).
// Cada juego tiene 🟢 fácil, 🟡 medio y 🔴 difícil, todos ganables. Ganar da 🪙 monedas (1, 2 y 5) para la tiendita.
// Se abre con el botón «🕹️ Jugar» (en la sala de juegos) o con window.JUEGOS.abrir(id). Peach comenta (y habla) mientras juegas.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), al = (l) => l[Math.floor(Math.random() * l.length)], rnd = (n) => Math.floor(Math.random() * n);
  const sfx = (n, op) => { try { window.SFX?.play(n, op); } catch { /* sin sonido */ } };
  const REC_K = 'peach-juegos-rec', recs = (() => { try { return JSON.parse(localStorage.getItem(REC_K) || '{}'); } catch { return {}; } })();
  const guardaRec = () => { try { localStorage.setItem(REC_K, JSON.stringify(recs)); } catch { /* nada */ } };
  const MONEDAS = [1, 2, 5], DIF = [['🟢', 'Fácil'], ['🟡', 'Medio'], ['🔴', 'Difícil']];

  // sonido de madera y tonos propios (suenan aunque el efecto no exista en sonidos.js)
  function tono(tipo) {
    try {
      if (window.SFX && window.SFX.on === false) return; const a = window.SFX?.contexto?.(); if (!a) return; const t = a.currentTime + 0.005;
      const nota = (f, d, v, forma = 'sine', t0 = t) => { const o = a.createOscillator(), g = a.createGain(); o.type = forma; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02); };
      if (tipo === 'toc') { nota(880, 0.07, 0.22, 'triangle'); nota(420, 0.09, 0.18, 'sine'); }
      else if (tipo === 'moneda') { nota(988, 0.09, 0.16, 'square'); nota(1319, 0.28, 0.14, 'square', t + 0.08); }
      else if (tipo === 'bip') nota(660, 0.08, 0.1, 'square');
      else if (tipo === 'bop') nota(330, 0.1, 0.12, 'square');
      else if (tipo === 'gana') [523, 659, 784, 1047].forEach((f, i) => nota(f, 0.22, 0.13, 'square', t + i * 0.11));
      else if (tipo === 'pierde') [392, 330, 262].forEach((f, i) => nota(f, 0.25, 0.12, 'triangle', t + i * 0.16));
    } catch { /* sin audio */ }
  }

  const css = document.createElement('style');
  css.textContent = `#juegos{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 0,#3a2470,#140e2a 70%);color:#fff;font-family:system-ui;-webkit-user-select:none;user-select:none}
#juegos[hidden]{display:none}
#juegos .jBar{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px}
#juegos button{all:unset;cursor:pointer;box-sizing:border-box;background:#ffe9bd;color:#3b2314;border:3px solid #3b2314;border-radius:12px;padding:7px 11px;font:800 13px system-ui;box-shadow:0 3px 0 #3b2314;text-align:center;touch-action:manipulation}
#juegos button:active{transform:translateY(2px);box-shadow:0 1px 0 #3b2314}
#juegos h1{flex:1;margin:0;font:900 17px system-ui;text-shadow:0 2px 0 #ff4fd8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#juegos .jMon{background:#ffe14d;color:#3b2314;border:3px solid #3b2314;border-radius:12px;padding:4px 9px;font:900 14px system-ui;box-shadow:0 3px 0 #3b2314}
#juegos .jPeach{display:flex;align-items:center;gap:6px;padding:0 10px 6px;min-height:58px}
#juegos .jPeach canvas{width:54px;height:54px;image-rendering:pixelated;flex:none}
#juegos .jDice{position:relative;background:#fff;color:#3b2314;border:3px solid #3b2314;border-radius:14px;padding:6px 10px;font:700 13.5px system-ui;max-width:calc(100% - 70px);min-height:18px}
#juegos .jDice:before{content:'';position:absolute;left:-9px;top:14px;border:6px solid transparent;border-right-color:#3b2314}
#juegos .jCuerpo{flex:1;min-height:0;overflow:auto;padding:4px 10px calc(14px + env(safe-area-inset-bottom));position:relative}
#juegos .jGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(102px,1fr));gap:9px;max-width:720px;margin:0 auto}
#juegos .jCard{display:flex;flex-direction:column;align-items:center;gap:3px;background:linear-gradient(#2a1d50,#1d1537);color:#fff;border:3px solid #ff4fd8;box-shadow:0 4px 0 #8a2b7a;border-radius:16px;padding:10px 4px;position:relative}
#juegos .jCard b{font-size:30px;line-height:1.1;filter:drop-shadow(0 2px 0 rgba(0,0,0,.4))}#juegos .jCard span{font:800 12.5px system-ui}#juegos .jCard small{font:600 10.5px system-ui;opacity:.7}
#juegos .jCard .est{position:absolute;top:4px;right:6px;font-size:10px;letter-spacing:-1px}
#juegos .jCard.ajedrez{grid-column:1/-1;flex-direction:row;justify-content:center;gap:12px;border-color:#ffe14d;box-shadow:0 4px 0 #a08a20;background:linear-gradient(#4a3a10,#2a2008)}
#juegos .jInfo{display:flex;justify-content:center;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px;font:800 12.5px system-ui}
#juegos .jInfo i{font-style:normal;background:rgba(255,255,255,.12);border-radius:10px;padding:5px 8px}
#juegos .jInfo .jMeta{background:rgba(255,225,77,.2);color:#ffe14d}
#juegos .jEsc{display:flex;justify-content:center;align-items:center;position:relative}
#juegos .jEsc canvas{display:block;max-width:100%;border-radius:12px;border:3px solid #3ef0ff;box-shadow:0 0 22px rgba(62,240,255,.4);touch-action:none;background:#05040c}
#juegos .jCtl{display:flex;justify-content:center;gap:8px;margin-top:8px;flex-wrap:wrap}
#juegos .jCtl button{min-width:54px;font-size:18px;padding:9px 10px}
#juegos .jFin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fffaf0;color:#3b2314;border:4px solid #3b2314;border-radius:18px;padding:16px 18px;text-align:center;z-index:3;min-width:230px;box-shadow:0 8px 0 rgba(0,0,0,.35);animation:jFin .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes jFin{from{transform:translate(-50%,-50%) scale(.6);opacity:0}}
#juegos .jFin h2{margin:0 0 6px;font-size:21px}#juegos .jFin p{margin:4px 0 10px;font-weight:700}#juegos .jFin div{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#juegos .jFin .gan{font:900 22px system-ui;color:#b8860b;margin:4px 0 10px;animation:jMon 1s ease-in-out infinite}
@keyframes jMon{50%{transform:scale(1.12)}}
#juegos .jDif{display:grid;gap:10px;max-width:360px;margin:10px auto 0}
#juegos .jDif button{display:flex;align-items:center;gap:10px;text-align:left;padding:12px 14px;font-size:15px}
#juegos .jDif button b{font-size:28px}#juegos .jDif button small{display:block;font:600 12px system-ui;opacity:.75}
#juegos .jDif button .m{margin-left:auto;font:900 15px system-ui;white-space:nowrap}
#juegos .jDif h2{text-align:center;margin:6px 0 0;font-size:30px}#juegos .jDif p{text-align:center;margin:0 0 4px;opacity:.85;font-weight:700}
#juegos .tab{display:grid;gap:6px;margin:0 auto}#juegos .tab button{font-size:26px;padding:0;display:flex;align-items:center;justify-content:center}
#juegos .carta{perspective:400px}#juegos .carta button{transition:transform .28s,background .28s}#juegos .carta button.vuelta{transform:rotateY(180deg)}
#juegos .globos span{display:inline-block;animation:jGlobo 2s ease-in-out infinite}#juegos .globos span:nth-child(2n){animation-delay:-.7s}#juegos .globos span:nth-child(3n){animation-delay:-1.3s}
@keyframes jGlobo{50%{transform:translateY(-7px) rotate(4deg)}}
#juegosBtn{position:absolute;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2;font:900 16px system-ui;padding:10px 18px;background:#ff4fd8;color:#fff;border:3px solid #3b2314;border-radius:16px;box-shadow:0 4px 0 #3b2314;animation:jLate 1.6s ease-in-out infinite}
#juegosBtn[hidden]{display:none}@keyframes jLate{50%{transform:translateX(-50%) scale(1.06)}}`;
  document.head.append(css);

  const raiz = document.createElement('div'); raiz.id = 'juegos'; raiz.hidden = true;
  raiz.innerHTML = `<div class="jBar"><button class="jAtras">← Salir</button><h1>🕹️ Sala de juegos</h1><span class="jMon">🪙 0</span></div>
<div class="jPeach"><canvas width="64" height="64"></canvas><div class="jDice">¡Elige un juego!</div></div><div class="jCuerpo"></div>`;
  const cuerpo = $('.jCuerpo', raiz), dice = $('.jDice', raiz), cvP = $('.jPeach canvas', raiz), gP = cvP.getContext('2d');
  const pintaMon = () => { $('.jMon', raiz).textContent = `🪙 ${window.PEACH_VIDA?.v?.monedas ?? 0}`; };

  // ---------- Peach chiquito que habla (con voz) ----------
  let mio = null, hablaHasta = 0, emoP = 'feliz', ultimaVoz = 0;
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
  // voz: lo importante siempre (fuerte); los comentarios rápidos solo si no habló hace poco
  function peach(t, emo = 'feliz', fuerte = false, voz) {
    dice.textContent = t; emoP = emo; hablaHasta = performance.now() + Math.min(3500, 300 + t.length * 45);
    if (fuerte || Date.now() - ultimaVoz > 4200) { ultimaVoz = Date.now(); try { window.vozPeach?.(voz || t); } catch { /* sin voz */ } }
  }
  const EMO = { bien: 'feliz', mal: 'triste', susto: 'asustado', piensa: 'curioso', gana: 'emocionado', enojo: 'enojado' };

  // ---------- utilidades para cada juego ----------
  let actual = null, teclaFn = null, salidas = [], rafs = new Set(), timers = new Set();
  function contexto(def, dif) {
    const parts = [];
    const c = {
      dif, D: (a, b, d) => [a, b, d][dif],
      peach: (t, e, fuerte) => peach(t, EMO[e] || e || 'feliz', fuerte), s: sfx, tono, al, rnd, mio: () => mio,
      pts: 0, puntos(n) { c.pts = n; const p = $('.jPts', cuerpo); if (p) p.textContent = `Puntos: ${n}`; },
      meta(t) { const m = $('.jMeta', cuerpo); if (m) m.textContent = `🎯 ${t}`; },
      lienzo(w, h) { const cv = document.createElement('canvas'), dpr = 2; cv.width = w * dpr; cv.height = h * dpr; cv.dataset.w = w; cv.dataset.h = h; const esc = $('.jEsc', cuerpo); esc.replaceChildren(cv); ajusta(cv); const g = cv.getContext('2d'); g.scale(dpr, dpr); return [cv, g]; },
      zona() { const z = $('.jEsc', cuerpo); z.replaceChildren(); return z; },
      botones(lista) { const z = $('.jCtl', cuerpo); z.replaceChildren(); for (const [txt, fn] of lista) { const b = document.createElement('button'); b.textContent = txt; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); z.append(b); } },
      tecla(fn) { teclaFn = fn; },
      loop(fn) { let t0 = performance.now(); const id = {}; const paso = (t) => { if (!rafs.has(id)) return; const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; fn(dt); requestAnimationFrame(paso); }; rafs.add(id); requestAnimationFrame(paso); return () => rafs.delete(id); },
      cada(ms, fn) { const id = setInterval(fn, ms); timers.add(id); return () => { clearInterval(id); timers.delete(id); }; },
      luego(ms, fn) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); },
      alSalir(fn) { salidas.push(fn); },
      desliza(el, fn) { let x0 = 0, y0 = 0, on = false; el.addEventListener('pointerdown', (e) => { on = true; x0 = e.clientX; y0 = e.clientY; }); el.addEventListener('pointerup', (e) => { if (!on) return; on = false; const dx = e.clientX - x0, dy = e.clientY - y0; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return fn('toque', e); fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : (dy > 0 ? 'abajo' : 'arriba'), e); }); },
      // chispitas de colores
      chispas(x, y, cols, n = 12, vel = 140) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = vel * (0.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - vel * 0.3, vida: 0.5 + Math.random() * 0.5, c: Array.isArray(cols) ? al(cols) : cols, r: 1.5 + Math.random() * 2.5 }); } },
      pintaChispas(g, dt) { for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vida -= dt; } for (let i = parts.length - 1; i >= 0; i--) if (parts[i].vida <= 0) parts.splice(i, 1); for (const p of parts) { g.globalAlpha = Math.min(1, p.vida * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } g.globalAlpha = 1; },
      peachImg(g, x, y, alto, emo = 'feliz', abre = 0) {
        if (!mio?.p) { g.font = `${alto}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐵', x, y); return; }
        const q = mio.p.frente, cc = q.c, tmp = c._tmp || (c._tmp = document.createElement('canvas')); tmp.width = cc.width + 8; tmp.height = cc.height + 8;
        const d = tmp.getContext('2d'); d.clearRect(0, 0, tmp.width, tmp.height); d.drawImage(cc, 4, 4); try { window.peachCara?.(d, q, emo, 4, 4, abre); } catch { /* nada */ }
        const k = alto / cc.height; g.imageSmoothingEnabled = false; g.drawImage(tmp, x - (tmp.width * k) / 2, y - (tmp.height * k) / 2, tmp.width * k, tmp.height * k); g.imageSmoothingEnabled = true;
      },
      gana(titulo, texto) { cierra(def, dif, true, titulo, texto); },
      fin(titulo, texto, mejorMenor) { cierra(def, dif, false, titulo, texto, mejorMenor); },
    };
    function cierra(def2, d, gano, titulo, texto, mejorMenor) {
      if (c._cerrado) return; c._cerrado = true;
      const p = c.pts, k = def2.id, r = recs[k]; let nuevo = false;
      if (p > 0 && (r == null || (mejorMenor ? p < r : p > r))) { recs[k] = p; nuevo = true; }
      if (gano) { recs[`${k}_g`] = Math.max(recs[`${k}_g`] ?? -1, d); }
      guardaRec();
      try { window.PEACH_VIDA?.hizo('juego', '', [-1, -2, 0, -1]); } catch { /* nada */ }
      const mon = gano ? MONEDAS[d] : 0; if (mon) { try { window.PEACH_VIDA?.monedas(mon); } catch { /* nada */ } pintaMon(); }
      pintaRec(); tono(gano ? 'gana' : 'pierde'); if (gano) sfx('fanfarria'); if (mon) setTimeout(() => tono('moneda'), 500);
      const f = document.createElement('div'); f.className = 'jFin';
      const sig = gano && d < 2 ? `<button class="s">${DIF[d + 1][0]} Probar ${DIF[d + 1][1].toLowerCase()}</button>` : '';
      f.innerHTML = `<h2>${titulo}</h2><p>${texto}${nuevo ? '<br>🏆 ¡Nuevo récord!' : ''}</p>${mon ? `<div class="gan">+${mon} 🪙</div>` : ''}<div><button class="o">🔄 Otra vez</button>${sig}<button class="m">📋 Juegos</button></div>`;
      $('.o', f).onclick = () => jugar(def2.id, d); $('.m', f).onclick = menu; if (sig) $('.s', f).onclick = () => jugar(def2.id, d + 1);
      $('.jEsc', cuerpo).append(f);
      if (gano) peach(mon ? al(['¡Ganaste! Toma tus monedas.', '¡Eso! Ganaste. Vamos a la tiendita, ¿no?', '¡Bien jugado! Te ganaste tus monedas.']) : '¡Ganaste!', 'emocionado', true);
      else peach(al(['Casi… ¡la próxima la ganas!', 'Uy, no se pudo. ¿Otra vez?', 'No pasa nada, yo también pierdo.']), 'triste', true);
    }
    return c;
  }
  function ajusta(cv) { const w = +cv.dataset.w, h = +cv.dataset.h, alto = Math.max(200, cuerpo.clientHeight - 120), ancho = Math.min(cuerpo.clientWidth - 20, 520), k = Math.min(ancho / w, alto / h); cv.style.width = Math.floor(w * k) + 'px'; cv.style.height = Math.floor(h * k) + 'px'; }
  const pos = (cv, e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * +cv.dataset.w, y: ((e.clientY - r.top) / r.height) * +cv.dataset.h }; };
  function limpia() { for (const f of salidas) try { f(); } catch { /* nada */ } salidas = []; rafs.clear(); for (const id of timers) { clearInterval(id); clearTimeout(id); } timers.clear(); teclaFn = null; actual = null; }
  function pintaRec() { const r = $('.jRec', cuerpo); if (r && actual) r.textContent = `Récord: ${recs[actual.id] ?? '—'}`; }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const brillo = (g, x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };

  // ======================= LOS 15 JUEGOS =======================
  // juego(id, emoji, nombre, descripción, metas por dificultad, función)
  const J = [];
  const juego = (id, emoji, nombre, desc, metas, fn) => J.push({ id, emoji, nombre, desc, metas, fn });

  // 1 🐍 Viborita
  juego('vibora', '🐍', 'Viborita', 'Come plátanos y crece', ['Come 10 plátanos (las paredes no matan)', 'Come 18 plátanos', 'Come 28 plátanos, rápido'], (c) => {
    const N = 15, Z = 20, [cv, g] = c.lienzo(N * Z, N * Z), META = c.D(10, 18, 28), PARED = c.dif > 0;
    let cuerpoV = [[7, 7], [6, 7], [5, 7]], dir = [1, 0], cola = [], vivo = true, acc = 0, vel = c.D(0.19, 0.15, 0.12), comida, t = 0;
    const nueva = () => { do comida = [rnd(N), rnd(N)]; while (cuerpoV.some(([x, y]) => x === comida[0] && y === comida[1])); };
    nueva(); c.puntos(0); c.meta(`${META} plátanos`); c.peach(PARED ? '¡Come los plátanos! Y no choques con las paredes.' : '¡Come los plátanos! En fácil puedes cruzar las paredes.', 'feliz', true);
    const gira = (d) => { const u = cola.length ? cola[cola.length - 1] : dir; if (cola.length < 3 && (d[0] !== -u[0] || d[1] !== -u[1]) && (d[0] !== u[0] || d[1] !== u[1])) cola.push(d); };
    const D = { izq: [-1, 0], der: [1, 0], arriba: [0, -1], abajo: [0, 1] };
    c.desliza(cv, (d) => D[d] && gira(D[d])); c.tecla((k, ab) => { if (!ab) return; const m = { ArrowLeft: 'izq', a: 'izq', ArrowRight: 'der', d: 'der', ArrowUp: 'arriba', w: 'arriba', ArrowDown: 'abajo', s: 'abajo' }[k]; if (m) gira(D[m]); });
    c.botones([['⬅️', () => gira(D.izq)], ['⬆️', () => gira(D.arriba)], ['⬇️', () => gira(D.abajo)], ['➡️', () => gira(D.der)]]);
    c.loop((dt) => {
      t += dt;
      if (vivo && (acc += dt) >= vel) {
        acc = 0; if (cola.length) dir = cola.shift(); let h = [cuerpoV[0][0] + dir[0], cuerpoV[0][1] + dir[1]];
        if (!PARED) h = [(h[0] + N) % N, (h[1] + N) % N];
        if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || cuerpoV.slice(0, -1).some(([x, y]) => x === h[0] && y === h[1])) { vivo = false; c.s('boom'); c.chispas(cuerpoV[0][0] * Z + 10, cuerpoV[0][1] * Z + 10, ['#7cff6b', '#4cc25a', '#fff'], 24); c.fin('🐍 ¡Chocaste!', `Comiste ${c.pts} de ${META} plátanos.`); return; }
        cuerpoV.unshift(h);
        if (h[0] === comida[0] && h[1] === comida[1]) {
          c.puntos(c.pts + 1); c.s('comer'); c.chispas(h[0] * Z + 10, h[1] * Z + 10, ['#ffe14d', '#fff3a8', '#ff8a3d'], 14); nueva(); vel = Math.max(c.D(0.12, 0.09, 0.07), vel - 0.004);
          if (c.pts >= META) { vivo = false; c.gana('🏆 ¡Ganaste!', `¡${META} plátanos! La viborita está llenísima.`); return; }
          if (c.pts % 5 === 0) c.peach(al(['¡Ya está enorme!', '¡Eso! Sigue así.', `¡${c.pts} plátanos! Me da envidia.`]), 'bien');
        } else cuerpoV.pop();
      }
      // pasto con cuadritos y florecitas
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.fillStyle = (x + y) % 2 ? '#2f8a3c' : '#28783a'; g.fillRect(x * Z, y * Z, Z, Z); }
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(255,225,77,.4)'; g.fillRect((i * 97) % (N * Z), (i * 53) % (N * Z), 2, 2); }
      if (PARED) { g.strokeStyle = '#7a4a28'; g.lineWidth = 4; g.strokeRect(2, 2, N * Z - 4, N * Z - 4); }
      // plátano que brilla y rebota
      const bx = comida[0] * Z + Z / 2, by = comida[1] * Z + Z / 2 + Math.sin(t * 5) * 2; brillo(g, bx, by, 18, 'rgba(255,225,77,.55)');
      g.font = `${Z}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🍌', bx, by + 1);
      // cuerpo redondito con degradado y panza
      for (let i = cuerpoV.length - 1; i >= 0; i--) { const [x, y] = cuerpoV[i], k = 1 - (i / cuerpoV.length) * 0.35, cx = x * Z + Z / 2, cy = y * Z + Z / 2; g.fillStyle = i % 2 ? '#5fd36b' : '#4cc25a'; g.beginPath(); g.arc(cx, cy, (Z / 2) * k, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(cx - 3, cy - 3, 3 * k, 0, 7); g.fill(); }
      const [hx, hy] = cuerpoV[0], cx = hx * Z + Z / 2, cy = hy * Z + Z / 2; g.fillStyle = '#8af07a'; g.beginPath(); g.arc(cx, cy, Z / 2 + 1, 0, 7); g.fill();
      if (Math.sin(t * 8) > 0.3) { g.strokeStyle = '#ff4f6a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + dir[0] * 9, cy + dir[1] * 9); g.lineTo(cx + dir[0] * 15, cy + dir[1] * 15); g.stroke(); }
      for (const s of [-1, 1]) { const ex = cx + dir[0] * 3 + dir[1] * s * 5, ey = cy + dir[1] * 3 + dir[0] * s * 5; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 3.5, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(ex + dir[0], ey + dir[1], 1.8, 0, 7); g.fill(); }
      c.pintaChispas(g, dt);
    });
  });

  // 2 🟪 Bloques que caen
  juego('bloques', '🟪', 'Bloques', 'Completa líneas', ['Haz 5 líneas, cae lento', 'Haz 10 líneas', 'Haz 18 líneas, cae rápido'], (c) => {
    const CW = 10, CH = 18, Z = 20, [cv, g] = c.lienzo(CW * Z + 92, CH * Z), tab = Array.from({ length: CH }, () => Array(CW).fill(0)), META = c.D(5, 10, 18);
    const PZ = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]];
    const COL = ['#3ef0ff', '#ffe14d', '#a77bff', '#3b6cff', '#ff8a3d', '#ff4f6a', '#7cff6b'];
    let pz, sig = rnd(7), lineas = 0, acc = 0, vivo = true, flash = [];
    const choca = (m, x, y) => m.some((r, j) => r.some((v, i) => v && (x + i < 0 || x + i >= CW || y + j >= CH || (y + j >= 0 && tab[y + j][x + i]))));
    const nueva = () => { const t = sig; sig = rnd(7); pz = { m: PZ[t].map((r) => r.slice()), t, x: 3, y: 0 }; if (choca(pz.m, pz.x, pz.y)) { vivo = false; c.s('boom'); c.fin('🟪 Se llenó', `${lineas} de ${META} líneas.`); } };
    const rota = () => { const m = pz.m[0].map((_, i) => pz.m.map((r) => r[i]).reverse()); for (const k of [0, -1, 1, -2, 2]) if (!choca(m, pz.x + k, pz.y)) { pz.m = m; pz.x += k; tono('bip'); return; } };
    const mueve = (dx) => { if (!choca(pz.m, pz.x + dx, pz.y)) { pz.x += dx; tono('toc'); } };
    const fija = () => {
      pz.m.forEach((r, j) => r.forEach((v, i) => { if (v && pz.y + j >= 0) tab[pz.y + j][pz.x + i] = pz.t + 1; }));
      let n = 0; for (let y = CH - 1; y >= 0; y--) if (tab[y].every((v) => v)) { flash.push({ y: y + n, t: 0.35 }); for (let x = 0; x < CW; x++) c.chispas(x * Z + 10, (y + n) * Z + 10, COL[tab[y][x] - 1], 3, 90); tab.splice(y, 1); tab.unshift(Array(CW).fill(0)); n++; y++; }
      if (n) { lineas += n; c.puntos(c.pts + [0, 100, 300, 500, 800][n]); c.s(n >= 4 ? 'fanfarria' : 'acierto'); if (n >= 2) c.peach(n >= 4 ? '¡CUATRO LÍNEAS! ¡Increíble!' : al(['¡Doble!', '¡Muy bien acomodado!']), 'gana'); if (lineas >= META) { vivo = false; c.gana('🏆 ¡Ganaste!', `¡${lineas} líneas completas!`); return; } } else tono('toc');
      nueva();
    };
    const baja = () => { if (!choca(pz.m, pz.x, pz.y + 1)) { pz.y++; return true; } fija(); return false; };
    const suelta = () => { while (vivo && baja()); };
    nueva(); c.puntos(0); c.meta(`${META} líneas`); c.peach('Acomoda los bloques y completa filas. Yo soy malísimo para esto.', 'feliz', true);
    c.tecla((k, ab) => { if (!vivo || !ab) return; if (k === 'ArrowLeft') mueve(-1); if (k === 'ArrowRight') mueve(1); if (k === 'ArrowUp') rota(); if (k === 'ArrowDown') baja(); if (k === ' ') suelta(); });
    c.desliza(cv, (d) => { if (!vivo) return; if (d === 'izq') mueve(-1); if (d === 'der') mueve(1); if (d === 'toque' || d === 'arriba') rota(); if (d === 'abajo') suelta(); });
    c.botones([['⬅️', () => vivo && mueve(-1)], ['🔄', () => vivo && rota()], ['⬇️', () => vivo && baja()], ['⏬', () => vivo && suelta()], ['➡️', () => vivo && mueve(1)]]);
    const cuadro = (x, y, col, a = 1) => { g.globalAlpha = a; const gr = g.createLinearGradient(x, y, x, y + Z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = col; rr(g, x + 1, y + 1, Z - 2, Z - 2, 4); g.fill(); g.fillStyle = gr; g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x + 3, y + 3, Z - 8, 3); g.globalAlpha = 1; };
    c.loop((dt) => {
      const caida = c.D(0.85, 0.62, 0.42) - Math.min(0.3, lineas * 0.012);
      if (vivo && (acc += dt) > caida) { acc = 0; baja(); }
      const fondo = g.createLinearGradient(0, 0, 0, CH * Z); fondo.addColorStop(0, '#1a1440'); fondo.addColorStop(1, '#0a0818'); g.fillStyle = '#0a0818'; g.fillRect(0, 0, CW * Z + 92, CH * Z); g.fillStyle = fondo; g.fillRect(0, 0, CW * Z, CH * Z);
      g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; for (let x = 0; x <= CW; x++) { g.beginPath(); g.moveTo(x * Z, 0); g.lineTo(x * Z, CH * Z); g.stroke(); } for (let y = 0; y <= CH; y++) { g.beginPath(); g.moveTo(0, y * Z); g.lineTo(CW * Z, y * Z); g.stroke(); }
      tab.forEach((r, y) => r.forEach((v, x) => v && cuadro(x * Z, y * Z, COL[v - 1])));
      for (const f of flash) { f.t -= dt; g.fillStyle = `rgba(255,255,255,${Math.max(0, f.t * 2)})`; g.fillRect(0, f.y * Z, CW * Z, Z); } flash = flash.filter((f) => f.t > 0);
      if (vivo) { let gy = pz.y; while (!choca(pz.m, pz.x, gy + 1)) gy++; pz.m.forEach((r, j) => r.forEach((v, i) => { if (v) { cuadro((pz.x + i) * Z, (gy + j) * Z, COL[pz.t], 0.2); if (pz.y + j >= 0) cuadro((pz.x + i) * Z, (pz.y + j) * Z, COL[pz.t]); } })); }
      const px = CW * Z + 8; g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, px - 2, 6, 84, 70, 8); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 13px system-ui'; g.textAlign = 'left'; g.fillText('Sigue:', px + 4, 22); PZ[sig].forEach((r, j) => r.forEach((v, i) => v && cuadro(px + 8 + i * Z, 30 + j * Z, COL[sig])));
      g.fillText(`Líneas ${lineas}/${META}`, px, 100); g.fillStyle = 'rgba(255,255,255,.15)'; rr(g, px, 108, 78, 8, 4); g.fill(); g.fillStyle = '#7cff6b'; rr(g, px, 108, 78 * Math.min(1, lineas / META), 8, 4); g.fill();
      c.pintaChispas(g, dt);
    });
  });

  // 3 🏓 Ping-pong contra Peach
  juego('pong', '🏓', 'Ping-pong', 'Contra Peach', ['A 3 puntos; Peach anda dormido', 'A 5 puntos', 'A 5 puntos; Peach juega en serio'], (c) => {
    const [cv, g] = c.lienzo(300, 420), META = c.D(3, 5, 5), ANCHO = c.D(84, 68, 58), VEL_PEACH = c.D(95, 150, 215), V0 = c.D(170, 215, 255), VMAX = c.D(330, 430, 520), ERROR = c.D(46, 26, 12);
    let yo = 150, el = 150, b, pts = [0, 0], vivo = true, espera = 1, rastro = [], t = 0, puntoDe = null, mira = 150;
    const saque = (haciaYo) => { b = { x: 150, y: 210, vx: (Math.random() - 0.5) * 120, vy: haciaYo ? V0 : -V0 }; espera = 1; rastro = []; mira = 150 + (Math.random() - 0.5) * ERROR * 2; };
    saque(true); c.puntos(0); c.meta(`primero a ${META}`); c.peach(`¡A ver quién gana! Primero a ${META}. Mueve tu paleta con el dedo.`, 'feliz', true);
    const mueveYo = (e) => { yo = pos(cv, e).x; }; cv.addEventListener('pointermove', mueveYo); cv.addEventListener('pointerdown', mueveYo);
    const teclas = {}; c.tecla((k, abajo) => { teclas[k] = abajo; });
    c.loop((dt) => {
      t += dt; if (teclas.ArrowLeft) yo -= 330 * dt; if (teclas.ArrowRight) yo += 330 * dt; yo = Math.max(ANCHO / 2, Math.min(300 - ANCHO / 2, yo));
      if (vivo && (espera -= dt) <= 0) {
        b.x += b.vx * dt; b.y += b.vy * dt; rastro.push([b.x, b.y]); if (rastro.length > 10) rastro.shift();
        if (b.x < 8 || b.x > 292) { b.vx *= -1; b.x = Math.max(8, Math.min(292, b.x)); tono('toc'); }
        // Peach persigue la pelota con su error (más error en fácil) y vuelve al centro cuando la pelota se aleja
        const meta = b.vy < 0 ? b.x + (mira - 150) : 150; el += Math.max(-VEL_PEACH * dt, Math.min(VEL_PEACH * dt, meta - el)); el = Math.max(30, Math.min(270, el));
        const pega = (px, py, dirY, ancho) => { if (Math.abs(b.y - py) < 9 && Math.abs(b.x - px) < ancho / 2 + 6 && Math.sign(b.vy) === -dirY) { b.vy = dirY * Math.min(VMAX, Math.abs(b.vy) * 1.06); b.vx = Math.max(-260, Math.min(260, (b.x - px) * 5.5)); b.y = py + dirY * 9; tono('bip'); c.chispas(b.x, py, dirY < 0 ? '#3ef0ff' : '#ffd23f', 8, 90); if (dirY > 0) mira = 150 + (Math.random() - 0.5) * ERROR * 2; return true; } return false; };
        pega(yo, 392, -1, ANCHO); pega(el, 28, 1, 60);
        if (b.y < -12 || b.y > 432) {
          const gano = b.y < 0 ? 0 : 1; pts[gano]++; c.puntos(pts[0]); c.s(gano ? 'ooh' : 'gol'); puntoDe = { quien: gano, t: 1 };
          c.peach(gano ? al(['¡Punto para mí!', '¡Ja! No la viste venir.', 'Uff, me salió de suerte.']) : al(['¡Buen tiro!', 'No alcancé…', '¡Eres rapidísimo!']), gano ? 'bien' : 'piensa');
          if (pts[0] >= META) { vivo = false; c.gana('🏆 ¡Ganaste!', `${pts[0]} a ${pts[1]}. ¡Le ganaste a Peach!`); }
          else if (pts[1] >= META) { vivo = false; c.fin('🐵 Ganó Peach', `${pts[0]} a ${pts[1]}`); }
          else saque(gano === 1);
        }
      }
      // mesa con degradado, red y líneas
      const mesa = g.createLinearGradient(0, 0, 0, 420); mesa.addColorStop(0, '#1f6e45'); mesa.addColorStop(1, '#155535'); g.fillStyle = '#05140e'; g.fillRect(0, 0, 300, 420); g.fillStyle = mesa; rr(g, 6, 6, 288, 408, 10); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.strokeRect(12, 12, 276, 396); g.beginPath(); g.moveTo(150, 12); g.lineTo(150, 408); g.stroke();
      g.fillStyle = '#ddd'; g.fillRect(6, 207, 288, 6); for (let x = 8; x < 292; x += 6) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 208, 1, 4); }
      g.font = '900 54px system-ui'; g.fillStyle = 'rgba(255,255,255,.14)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pts[1], 150, 150); g.fillText(pts[0], 150, 280);
      if (puntoDe && (puntoDe.t -= dt) > 0) { g.font = '900 26px system-ui'; g.fillStyle = `rgba(255,255,255,${puntoDe.t})`; g.fillText(puntoDe.quien ? '¡Punto de Peach!' : '¡Punto tuyo!', 150, 210 - (1 - puntoDe.t) * 30); }
      // Peach y su paleta
      c.peachImg(g, el, 11, 26, puntoDe?.quien === 1 && puntoDe.t > 0 ? 'emocionado' : b.vy < 0 ? 'curioso' : 'feliz');
      g.fillStyle = '#c0392b'; rr(g, el - 30, 22, 60, 11, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(el - 26, 24, 52, 2);
      g.fillStyle = '#3ef0ff'; rr(g, yo - ANCHO / 2, 386, ANCHO, 12, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(yo - ANCHO / 2 + 4, 388, ANCHO - 8, 3);
      // pelota con estela y sombra
      rastro.forEach(([x, y], i) => { g.fillStyle = `rgba(255,255,255,${(i / rastro.length) * 0.35})`; g.beginPath(); g.arc(x, y, 2 + i * 0.4, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(b.x + 4, b.y + 6, 6, 3, 0, 0, 7); g.fill(); brillo(g, b.x, b.y, 16, 'rgba(255,255,255,.5)'); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 6.5, 0, 7); g.fill();
      if (espera > 0 && vivo) { g.font = '900 30px system-ui'; g.fillStyle = '#ffe14d'; g.fillText(Math.ceil(espera * 3), 150, 250); }
      c.pintaChispas(g, dt);
    });
  });

  // 4 🧱 Rompe-ladrillos
  juego('ladrillos', '🧱', 'Rompe-ladrillos', 'No dejes caer la bola', ['Rompe 1 muro con 5 vidas', 'Rompe 2 muros', 'Rompe 3 muros'], (c) => {
    const [cv, g] = c.lienzo(300, 420), META = c.D(1, 2, 3), ANCHO = c.D(84, 66, 56), VB = c.D(240, 285, 330);
    let pal = 150, b, lad = [], vidas = c.D(5, 3, 3), nivel = 1, pegada = true, vivo = true, rastro = [], sacude = 0;
    const COL = ['#ff4f6a', '#ff8a3d', '#ffe14d', '#7cff6b', '#3ef0ff', '#a77bff'];
    const arma = () => { lad = []; const filas = c.D(4, 5, 5) + Math.min(2, nivel - 1); for (let f = 0; f < filas; f++) for (let i = 0; i < 8; i++) lad.push({ x: 8 + i * 36, y: 46 + f * 17, v: 1 + (c.dif === 2 && f === 0 ? 1 : 0), c: COL[f % 6] }); };
    const nueva = () => { pegada = true; b = { x: pal, y: 380, vx: 110, vy: -(VB + nivel * 15) }; rastro = []; };
    arma(); nueva(); c.puntos(0); c.meta(`${META} ${META > 1 ? 'muros' : 'muro'}`); c.peach('Toca para lanzar la bola. ¡Rompe todos los ladrillos!', 'feliz', true);
    const lanza = () => { if (pegada) { pegada = false; c.s('salto'); } };
    cv.addEventListener('pointermove', (e) => { pal = pos(cv, e).x; }); cv.addEventListener('pointerdown', (e) => { pal = pos(cv, e).x; lanza(); });
    const teclas = {}; c.tecla((k, ab) => { teclas[k] = ab; if (k === ' ' && ab) lanza(); });
    c.loop((dt) => {
      if (teclas.ArrowLeft) pal -= 340 * dt; if (teclas.ArrowRight) pal += 340 * dt; pal = Math.max(ANCHO / 2, Math.min(300 - ANCHO / 2, pal)); sacude = Math.max(0, sacude - dt);
      if (vivo) {
        if (pegada) { b.x = pal; b.y = 380; } else {
          b.x += b.vx * dt; b.y += b.vy * dt; rastro.push([b.x, b.y]); if (rastro.length > 8) rastro.shift();
          if (b.x < 6 || b.x > 294) { b.vx *= -1; b.x = Math.max(6, Math.min(294, b.x)); tono('toc'); } if (b.y < 30) { b.vy = Math.abs(b.vy); tono('toc'); }
          if (b.vy > 0 && b.y > 382 && b.y < 396 && Math.abs(b.x - pal) < ANCHO / 2 + 5) { b.vy = -Math.abs(b.vy); b.vx = (b.x - pal) * 7; tono('bip'); }
          for (const l of lad) if (l.v && b.x > l.x - 5 && b.x < l.x + 37 && b.y > l.y - 5 && b.y < l.y + 17) { l.v--; b.vy *= -1; c.puntos(c.pts + 10); tono('bop'); if (!l.v) { c.chispas(l.x + 16, l.y + 7, l.c, 12, 120); sacude = 0.12; } break; }
          if (b.y > 430) { vidas--; c.s('ooh'); if (vidas <= 0) { vivo = false; c.fin('🧱 Fin del juego', `Rompiste ${nivel - 1} de ${META} muros.`); } else { c.peach(al([`¡Ups! Te quedan ${vidas}.`, 'Se te fue… ¡tú puedes!']), 'piensa'); nueva(); } }
          if (lad.every((l) => !l.v)) { if (nivel >= META) { vivo = false; c.gana('🏆 ¡Ganaste!', `¡Rompiste ${META} ${META > 1 ? 'muros' : 'muro'}!`); } else { nivel++; c.s('fanfarria'); c.peach(`¡Muro ${nivel}! Ahora va un poquito más rápido.`, 'gana'); arma(); nueva(); } }
        }
      }
      g.save(); if (sacude) g.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
      const fondo = g.createLinearGradient(0, 0, 0, 420); fondo.addColorStop(0, '#1a1440'); fondo.addColorStop(1, '#05040c'); g.fillStyle = fondo; g.fillRect(-4, -4, 308, 428);
      for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect((i * 83) % 300, (i * 137) % 420, 1, 1); }
      for (const l of lad) if (l.v) { const gr = g.createLinearGradient(0, l.y, 0, l.y + 13); gr.addColorStop(0, l.c); gr.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = l.c; rr(g, l.x, l.y, 33, 13, 3); g.fill(); g.fillStyle = gr; g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(l.x + 3, l.y + 2, 27, 2); if (l.v > 1) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(l.x + 1, l.y + 1, 31, 11); } }
      const pg = g.createLinearGradient(0, 386, 0, 398); pg.addColorStop(0, '#fff3d6'); pg.addColorStop(1, '#d9a44a'); g.fillStyle = pg; rr(g, pal - ANCHO / 2, 386, ANCHO, 11, 5); g.fill();
      rastro.forEach(([x, y], i) => { g.fillStyle = `rgba(255,240,200,${(i / rastro.length) * 0.4})`; g.beginPath(); g.arc(x, y, 2 + i * 0.4, 0, 7); g.fill(); });
      brillo(g, b.x, b.y, 14, 'rgba(255,255,255,.5)'); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 5.5, 0, 7); g.fill();
      g.font = '14px serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('❤️'.repeat(Math.max(0, vidas)), 6, 16); g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'right'; g.fillText(`Muro ${nivel}/${META}`, 294, 16);
      if (pegada && vivo) { g.textAlign = 'center'; g.font = 'bold 15px system-ui'; g.fillStyle = '#ffe14d'; g.fillText('Toca para lanzar', 150, 300); }
      c.pintaChispas(g, dt); g.restore();
    });
  });

  // 5 💣 Buscaminas
  juego('minas', '💣', 'Buscaminas', 'Encuentra las minas', ['Tablero 7×7 con 6 minas', 'Tablero 8×8 con 10 minas', 'Tablero 9×9 con 15 minas'], (c) => {
    const N = c.D(7, 8, 9), MINAS = c.D(6, 10, 15), z = c.zona(), tab = [], bot = []; let primero = true, vivo = true, bandera = false, abiertas = 0, t0 = 0;
    for (let y = 0; y < N; y++) { tab.push([]); bot.push([]); for (let x = 0; x < N; x++) tab[y].push({ m: 0, n: 0, a: 0, f: 0 }); }
    const lado = `min(${Math.floor(86 / N)}vw, ${Math.floor(380 / N)}px)`;
    const box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = `repeat(${N}, ${lado})`; box.style.gap = '4px'; box.style.padding = '8px'; box.style.background = '#2a5a2a'; box.style.borderRadius = '14px'; box.style.border = '3px solid #3ef0ff'; z.append(box);
    const vec = (x, y, f) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = x + i, b = y + j; if ((i || j) && a >= 0 && b >= 0 && a < N && b < N) f(a, b); } };
    const pon = (sx, sy) => { let n = 0; while (n < MINAS) { const x = rnd(N), y = rnd(N); if (tab[y][x].m || (Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1)) continue; tab[y][x].m = 1; n++; } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) vec(x, y, (a, b) => { tab[y][x].n += tab[b][a].m; }); };
    const COL = ['', '#3b6cff', '#2e9e4a', '#e8473b', '#7a3bd8', '#a0522d', '#18a0a0', '#000', '#777'];
    const pinta = (x, y) => { const k = tab[y][x], bt = bot[y][x]; if (k.a) { bt.style.background = k.m ? '#ff6b6b' : (x + y) % 2 ? '#ecd9b6' : '#e2cca3'; bt.style.boxShadow = 'inset 0 2px 0 rgba(0,0,0,.15)'; bt.style.borderColor = '#b89a6a'; bt.textContent = k.m ? '💣' : k.n || ''; bt.style.color = COL[k.n]; bt.style.fontSize = '18px'; bt.style.fontWeight = '900'; } else bt.textContent = k.f ? '🚩' : ''; };
    const abre = (x, y) => { const k = tab[y][x]; if (k.a || k.f) return; k.a = 1; abiertas++; pinta(x, y); if (!k.n && !k.m) vec(x, y, abre); };
    const toca = (x, y, larga) => {
      if (!vivo) return; const k = tab[y][x];
      if (bandera || larga) { if (!k.a) { k.f ^= 1; pinta(x, y); tono('bip'); } return; }
      if (primero) { primero = false; pon(x, y); t0 = Date.now(); }
      if (k.f || k.a) return;
      if (k.m) { vivo = false; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (tab[j][i].m) { tab[j][i].a = 1; pinta(i, j); } c.s('boom'); c.peach('¡BUM! Bueno… a la próxima.', 'susto'); c.puntos(0); c.fin('💣 ¡Explotó!', 'Inténtalo otra vez.'); return; }
      const antes = abiertas; abre(x, y); if (abiertas - antes > 4) c.s('pop'); else tono('toc');
      if (abiertas === N * N - MINAS) { vivo = false; const s = Math.round((Date.now() - t0) / 1000); c.puntos(s); c.gana('🏆 ¡Ganaste!', `Encontraste todas las minas en ${s} segundos.`); }
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const b = document.createElement('button'); b.style.cssText = `width:${lado};height:${lado};padding:0;border-radius:7px;border-width:2px;border-color:#2a6a2a;box-shadow:0 3px 0 #1d4a1d;background:${(x + y) % 2 ? '#8fdc6b' : '#7fcf5c'}`; let lp = 0, larga = false;
      b.addEventListener('pointerdown', () => { larga = false; lp = setTimeout(() => { larga = true; toca(x, y, true); }, 420); }); b.addEventListener('pointerup', () => { clearTimeout(lp); if (!larga) toca(x, y, false); }); b.addEventListener('contextmenu', (e) => e.preventDefault());
      bot[y][x] = b; box.append(b);
    }
    c.puntos(0); c.meta(`${MINAS} minas escondidas`); c.peach('Toca para abrir. Mantén presionado (o usa 🚩) para marcar una mina. El primer toque nunca explota.', 'feliz', true);
    c.botones([['🚩 Marcar: no', () => { bandera = !bandera; $('.jCtl button', cuerpo).textContent = `🚩 Marcar: ${bandera ? 'sí' : 'no'}`; tono('bip'); }]]);
  });

  // 6 🔢 2048
  juego('2048', '🔢', '2048', 'Junta números iguales', ['Llega al 128', 'Llega al 256', 'Llega al 512'], (c) => {
    const [cv, g] = c.lienzo(320, 320), META = c.D(128, 256, 512); let t = Array.from({ length: 4 }, () => Array(4).fill(0)), vivo = true, nuevos = new Map();
    const nuevo = () => { const v = []; t.forEach((r, y) => r.forEach((x, i) => !x && v.push([y, i]))); if (v.length) { const [y, i] = al(v); t[y][i] = Math.random() < 0.9 ? 2 : 4; nuevos.set(y * 4 + i, 0); } };
    const COL = { 0: '#3a3350', 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
    const fila = (r) => { const a = r.filter((x) => x), out = []; let s = 0; for (let i = 0; i < a.length; i++) { if (a[i] === a[i + 1]) { out.push(a[i] * 2); s += a[i] * 2; i++; } else out.push(a[i]); } while (out.length < 4) out.push(0); return [out, s]; };
    const mueve = (d) => {
      if (!vivo) return; let s = 0; const rot = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
      let m = t.map((r) => r.slice()), k = { izq: 0, abajo: 1, der: 2, arriba: 3 }[d]; for (let i = 0; i < k; i++) m = rot(m);
      m = m.map((r) => { const [o, p] = fila(r); s += p; return o; }); for (let i = 0; i < (4 - k) % 4; i++) m = rot(m);
      if (JSON.stringify(m) === JSON.stringify(t)) return;
      t = m; nuevo(); c.puntos(c.pts + s); if (s) { c.s('pop'); } else tono('toc'); const mx = Math.max(...t.flat());
      if (mx >= META) { vivo = false; c.chispas(160, 160, ['#edc22e', '#fff', '#f59563'], 40, 200); c.gana('🏆 ¡Ganaste!', `¡Llegaste al ${mx}!`); return; }
      if (s >= 32) c.peach(al([`¡Un ${mx}!`, '¡Qué combo!', 'Eso estuvo bien pensado.']), 'bien');
      const puede = t.some((r, y) => r.some((x, i) => !x || x === r[i + 1] || x === t[y + 1]?.[i]));
      if (!puede) { vivo = false; c.fin('🔢 Sin movimientos', `Llegaste al ${mx}. La meta era ${META}.`); }
    };
    nuevo(); nuevo(); c.puntos(0); c.meta(`llegar al ${META}`); c.peach(`Desliza para juntar números iguales. ¡Llega al ${META}!`, 'feliz', true);
    c.desliza(cv, (d) => d !== 'toque' && mueve(d)); c.tecla((k, ab) => { if (!ab) return; const m = { ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arriba', ArrowDown: 'abajo' }[k]; if (m) mueve(m); });
    c.botones([['⬅️', () => mueve('izq')], ['⬆️', () => mueve('arriba')], ['⬇️', () => mueve('abajo')], ['➡️', () => mueve('der')]]);
    c.loop((dt) => {
      g.fillStyle = '#241d3a'; g.fillRect(0, 0, 320, 320);
      t.forEach((r, y) => r.forEach((v, x) => {
        const px = 8 + x * 78, py = 8 + y * 78, key = y * 4 + x; let k = 1; if (nuevos.has(key)) { const u = nuevos.get(key) + dt * 5; nuevos.set(key, u); k = Math.min(1, u); if (u >= 1) nuevos.delete(key); }
        g.fillStyle = '#3a3350'; rr(g, px, py, 70, 70, 9); g.fill(); if (!v) return;
        const w = 70 * k, o = (70 - w) / 2; if (v >= 128) brillo(g, px + 35, py + 35, 50, 'rgba(237,194,46,.35)');
        g.fillStyle = COL[v] || '#3c3a32'; rr(g, px + o, py + o, w, w, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; rr(g, px + o + 4, py + o + 4, w - 8, 8 * k, 4); g.fill();
        g.fillStyle = v <= 4 ? '#776e65' : '#fff'; g.font = `900 ${(v < 100 ? 30 : v < 1000 ? 24 : 18) * k}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v, px + 35, py + 37);
      }));
      c.pintaChispas(g, dt);
    });
  });

  // 7 ⭕ Gato contra Peach
  juego('gato', '⭕', 'Gato', 'Tres en línea vs Peach', ['Peach se distrae mucho', 'Peach a veces se equivoca', 'Peach casi no falla'], (c) => {
    const z = c.zona(), box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = 'repeat(3, min(24vw, 96px))'; box.style.gap = '8px'; z.append(box);
    let t = Array(9).fill(''), turno = 'X', vivo = true; const bt = [], L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], ERR = c.D(0.6, 0.32, 0.14);
    const linea = (b) => { for (const l of L3) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return l; return null; };
    const gana = (b) => { const l = linea(b); if (l) return b[l[0]]; return b.every((x) => x) ? 'empate' : null; };
    const mm = (b, p) => { const w = gana(b); if (w === 'O') return [10]; if (w === 'X') return [-10]; if (w) return [0]; let mejor = [p === 'O' ? -99 : 99]; b.forEach((v, i) => { if (v) return; b[i] = p; const [s] = mm(b, p === 'O' ? 'X' : 'O'); b[i] = ''; if (p === 'O' ? s > mejor[0] : s < mejor[0]) mejor = [s, i]; }); return mejor; };
    const pinta = () => t.forEach((v, i) => { bt[i].textContent = v === 'X' ? '❌' : v === 'O' ? '🐵' : ''; });
    const termina = () => { const w = gana(t); if (!w) return false; vivo = false; const l = linea(t); if (l) for (const i of l) { bt[i].style.background = w === 'X' ? '#9be59b' : '#ffb3b3'; bt[i].style.transform = 'scale(1.08)'; }
      if (w === 'X') { c.puntos(1); c.gana('🏆 ¡Ganaste!', 'Le ganaste a Peach en el gato.'); } else if (w === 'O') { c.puntos(0); c.peach('¡Tres en línea! Gané yo 😎', 'gana', true); c.fin('🐵 Ganó Peach', 'La próxima es tuya.'); } else { c.puntos(0); c.peach('Empate. Somos igual de buenos.', 'piensa', true); c.fin('🤝 Empate', 'Nadie ganó. ¡Gánale para llevarte monedas!'); } return true; };
    const juegaPeach = () => { const libres = t.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); const i = Math.random() < ERR ? al(libres) : mm(t.slice(), 'O')[1]; t[i] = 'O'; c.s('pop'); pinta(); if (!termina()) { turno = 'X'; c.peach(al(['Tu turno.', 'Mmm… a ver qué haces.', 'Aquí puse el mío.']), 'piensa'); } };
    for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.style.cssText = 'width:min(24vw,96px);height:min(24vw,96px);font-size:44px;background:linear-gradient(#fffaf0,#f3e2c4);transition:transform .2s,background .2s'; b.onclick = () => { if (!vivo || turno !== 'X' || t[i]) return; t[i] = 'X'; tono('toc'); pinta(); if (termina()) return; turno = 'O'; c.peach('Mmm… déjame pensar.', 'piensa'); c.luego(650, juegaPeach); }; bt.push(b); box.append(b); }
    c.puntos(0); c.meta('gánale a Peach'); c.peach('Tú eres ❌ y yo 🐵. Empiezas tú.', 'feliz', true);
  });

  // 8 🃏 Memorama
  juego('memo', '🃏', 'Memorama', 'Encuentra las parejas', ['6 parejas, sin límite', '8 parejas en 22 intentos', '10 parejas en 28 intentos'], (c) => {
    const PARES = c.D(6, 8, 10), LIMITE = c.D(999, 22, 28), COLS = c.D(4, 4, 5), z = c.zona(), box = document.createElement('div'); box.className = 'tab carta'; box.style.gridTemplateColumns = `repeat(${COLS}, min(${Math.floor(88 / COLS)}vw, 78px))`; z.append(box);
    const caras = ['🍌', '🐵', '🦊', '🦝', '🐈‍⬛', '🐢', '🌳', '⭐', '🍎', '🎈'].slice(0, PARES), mazo = [...caras, ...caras].sort(() => Math.random() - 0.5);
    let abiertas = [], pares = 0, mov = 0, bloq = false, vivo = true;
    const tapa = (b) => { b.textContent = '❓'; b.style.background = 'linear-gradient(135deg,#ff4fd8,#a77bff)'; b.classList.remove('vuelta'); };
    mazo.forEach((cara) => {
      const b = document.createElement('button'); b.style.cssText = `width:min(${Math.floor(88 / COLS)}vw,78px);height:min(${Math.floor(88 / COLS)}vw,78px);font-size:32px`; tapa(b);
      b.onclick = () => {
        if (!vivo || bloq || b.dataset.ok || abiertas.includes(b)) return; b.classList.add('vuelta'); setTimeout(() => { b.textContent = cara; b.style.background = '#fffaf0'; b.classList.remove('vuelta'); }, 140); tono('toc'); abiertas.push(b);
        if (abiertas.length === 2) {
          mov++; const [a, d] = abiertas; const ca = mazo[[...box.children].indexOf(a)], cd = mazo[[...box.children].indexOf(d)];
          if (ca === cd) { a.dataset.ok = d.dataset.ok = 1; abiertas = []; pares++; c.s('acierto'); setTimeout(() => { a.style.background = d.style.background = '#c9f7c0'; }, 200); c.peach(al(['¡Pareja!', '¡Qué memoria!', `¡Encontraste ${cara}!`]), 'bien');
            if (pares === PARES) { vivo = false; c.puntos(mov); c.gana('🏆 ¡Completo!', `Todas las parejas en ${mov} intentos.`); return; } }
          else { bloq = true; c.luego(850, () => { tapa(a); tapa(d); abiertas = []; bloq = false; }); if (mov % 4 === 0) c.peach(al(['Casi…', 'Yo tampoco me acuerdo dónde estaba.', 'Fíjate bien.']), 'piensa'); }
          c.puntos(mov); c.meta(LIMITE < 999 ? `${PARES} parejas · intentos ${mov}/${LIMITE}` : `${PARES} parejas`);
          if (mov >= LIMITE && pares < PARES) { vivo = false; c.fin('🃏 Se acabaron los intentos', `Encontraste ${pares} de ${PARES} parejas.`); }
        }
      }; box.append(b);
    });
    c.puntos(0); c.meta(LIMITE < 999 ? `${PARES} parejas · ${LIMITE} intentos` : `${PARES} parejas`); c.peach('Voltea dos cartas. Si son iguales, ¡pareja!', 'feliz', true);
  });

  // 9 🪽 Peach vuela
  juego('vuela', '🪽', 'Peach vuela', 'Pasa entre los troncos', ['Pasa 8 troncos (hueco grande)', 'Pasa 15 troncos', 'Pasa 25 troncos'], (c) => {
    const [cv, g] = c.lienzo(300, 420), META = c.D(8, 15, 25), HUECO = c.D(150, 128, 112), VEL = c.D(100, 120, 140), CADA = c.D(1.9, 1.65, 1.45);
    let y = 200, vy = 0, tubos = [], vivo = true, emp = false, acc = 1, fondo = 0, plumas = [];
    const salta = () => { if (!vivo) return; emp = true; vy = -255; tono('bip'); for (let i = 0; i < 3; i++) plumas.push({ x: 64, y: y + 8, vx: -40 - Math.random() * 40, vy: 20 + Math.random() * 30, v: 0.8 }); };
    cv.addEventListener('pointerdown', salta); c.tecla((k, ab) => { if (ab && (k === ' ' || k === 'ArrowUp')) salta(); });
    c.puntos(0); c.meta(`${META} troncos`); c.peach('Toca para volar. ¡No choques con los troncos!', 'feliz', true);
    const nubes = Array.from({ length: 5 }, (_, i) => ({ x: i * 70, y: 30 + (i * 37) % 120, r: 14 + (i % 3) * 6 }));
    c.loop((dt) => {
      fondo += dt * 30;
      if (vivo && emp) {
        vy += 760 * dt; y += vy * dt; if ((acc += dt) > CADA) { acc = 0; tubos.push({ x: 320, h: 50 + rnd(400 - HUECO - 100), ok: false }); }
        for (const t of tubos) { t.x -= VEL * dt; if (!t.ok && t.x < 46) { t.ok = true; c.puntos(c.pts + 1); tono('moneda'); c.chispas(70, y, ['#ffe14d', '#fff'], 8, 80); if (c.pts >= META) { vivo = false; c.gana('🏆 ¡Ganaste!', `¡Pasaste ${META} troncos volando!`); } else if (c.pts % 5 === 0) c.peach(al(['¡Soy un pájaro!', `¡${c.pts}! ¡Sigue!`, 'Wiii, ¡estoy volando!']), 'gana'); } if (vivo && t.x > 46 && t.x < 92 && (y - 12 < t.h || y + 12 > t.h + HUECO)) vivo = false; }
        tubos = tubos.filter((t) => t.x > -60); if (vivo && (y > 398 || y < -20)) vivo = false;
        if (!vivo && c.pts < META) { c.s('boom'); c.chispas(70, y, ['#c98a4a', '#fff', '#7a4a28'], 18); c.fin('🪽 ¡Chocaste!', `Pasaste ${c.pts} de ${META} troncos.`); }
      }
      const cielo = g.createLinearGradient(0, 0, 0, 420); cielo.addColorStop(0, '#5fb4ff'); cielo.addColorStop(0.7, '#bfe9ff'); cielo.addColorStop(1, '#fff3d6'); g.fillStyle = cielo; g.fillRect(0, 0, 300, 420);
      brillo(g, 250, 60, 50, 'rgba(255,240,150,.7)'); g.fillStyle = '#fff3a8'; g.beginPath(); g.arc(250, 60, 16, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; for (const n of nubes) { const x = ((n.x - fondo * 0.3) % 380 + 380) % 380 - 40; g.beginPath(); g.arc(x, n.y, n.r, 0, 7); g.arc(x + n.r, n.y + 3, n.r * 0.8, 0, 7); g.arc(x - n.r, n.y + 4, n.r * 0.7, 0, 7); g.fill(); }
      g.fillStyle = '#9fd99a'; for (let i = 0; i < 7; i++) { const x = ((i * 70 - fondo * 0.5) % 490 + 490) % 490 - 70; g.beginPath(); g.arc(x, 405, 55, 0, 7); g.fill(); }
      g.fillStyle = '#6fbf6a'; for (let i = 0; i < 9; i++) { const x = ((i * 45 - fondo) % 405 + 405) % 405 - 45; g.beginPath(); g.moveTo(x, 410); g.lineTo(x + 14, 370); g.lineTo(x + 28, 410); g.fill(); }
      for (const t of tubos) {
        const tronco = (y0, h) => { const gr = g.createLinearGradient(t.x, 0, t.x + 50, 0); gr.addColorStop(0, '#8a5a35'); gr.addColorStop(0.5, '#b07a4a'); gr.addColorStop(1, '#6b4424'); g.fillStyle = gr; g.fillRect(t.x, y0, 46, h); g.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = y0 + 8; yy < y0 + h; yy += 18) g.fillRect(t.x + 8 + (yy % 3) * 8, yy, 12, 2); };
        tronco(0, t.h); tronco(t.h + HUECO, 420 - t.h - HUECO);
        g.fillStyle = '#3fa857'; rr(g, t.x - 6, t.h - 14, 58, 14, 6); g.fill(); rr(g, t.x - 6, t.h + HUECO, 58, 14, 6); g.fill(); g.fillStyle = '#5fd36b'; g.fillRect(t.x - 2, t.h - 12, 50, 3); g.fillRect(t.x - 2, t.h + HUECO + 2, 50, 3);
      }
      for (const p of plumas) { p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt; g.globalAlpha = Math.max(0, p.v); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(p.x, p.y, 4, 2, p.v * 4, 0, 7); g.fill(); } g.globalAlpha = 1; plumas = plumas.filter((p) => p.v > 0);
      g.save(); g.translate(70, y); g.rotate(Math.max(-0.5, Math.min(1, vy / 500)));
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-12, -2 + Math.sin(fondo) * 4, 10, 5, -0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(12, -2 + Math.sin(fondo) * 4, 10, 5, 0.5, 0, 7); g.fill();
      c.peachImg(g, 0, 0, 34, vivo ? (vy < 0 ? 'emocionado' : 'feliz') : 'asustado'); g.restore();
      g.fillStyle = '#c98a4a'; g.fillRect(0, 410, 300, 10); g.fillStyle = '#a8723f'; for (let x = -(fondo % 20); x < 300; x += 20) g.fillRect(x, 412, 10, 3);
      if (!emp) { g.fillStyle = '#3b2314'; g.font = 'bold 18px system-ui'; g.textAlign = 'center'; g.fillText('Toca para empezar', 150, 140); }
      g.font = '900 30px system-ui'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = '#3b2314'; g.lineWidth = 4; g.strokeText(`${c.pts}/${META}`, 150, 40); g.fillText(`${c.pts}/${META}`, 150, 40);
      c.pintaChispas(g, dt);
    });
  });

  // 10 🔴 Conecta 4 contra Peach
  juego('conecta', '🔴', 'Conecta 4', 'Cuatro en línea vs Peach', ['Peach piensa poquito', 'Peach piensa más', 'Peach piensa en serio'], (c) => {
    const CO = 7, FI = 6, Z = 44, [cv, g] = c.lienzo(CO * Z, FI * Z + 44), PROF = c.D(1, 2, 4), AZAR = c.D(0.35, 0.18, 0.06);
    let t = Array.from({ length: FI }, () => Array(CO).fill(0)), turno = 1, vivo = true, sel = 3, cae = null, gan = null, tt = 0;
    const fila = (b, x) => { for (let y = FI - 1; y >= 0; y--) if (!b[y][x]) return y; return -1; };
    const cuatro = (b, p) => { for (let y = 0; y < FI; y++) for (let x = 0; x < CO; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let k = 0; while (k < 4 && b[y + dy * k]?.[x + dx * k] === p) k++; if (k === 4) return [0, 1, 2, 3].map((i) => [x + dx * i, y + dy * i]); } return null; };
    const evalua = (b) => { let s = 0; for (let y = 0; y < FI; y++) for (let x = 0; x < CO; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let a = 0, h = 0, ok = true; for (let k = 0; k < 4; k++) { const v = b[y + dy * k]?.[x + dx * k]; if (v === undefined) { ok = false; break; } if (v === 2) a++; else if (v === 1) h++; } if (!ok || (a && h)) continue; s += [0, 1, 6, 30, 1000][a] - [0, 1, 7, 40, 1000][h]; } for (let y = 0; y < FI; y++) s += b[y][3] === 2 ? 3 : b[y][3] === 1 ? -3 : 0; return s; };
    const busca = (b, prof, p, a = -1e9, be = 1e9) => {
      if (cuatro(b, 2)) return [100000 + prof]; if (cuatro(b, 1)) return [-100000 - prof]; if (!prof) return [evalua(b)];
      let mejor = [p === 2 ? -1e9 : 1e9, -1]; for (const x of [3, 2, 4, 1, 5, 0, 6]) { const y = fila(b, x); if (y < 0) continue; b[y][x] = p; const [s] = busca(b, prof - 1, 3 - p, a, be); b[y][x] = 0; if (p === 2 ? s > mejor[0] : s < mejor[0]) mejor = [s, x]; if (p === 2) a = Math.max(a, s); else be = Math.min(be, s); if (a >= be) break; }
      return mejor[1] < 0 ? [0] : mejor;
    };
    const tira = (x, p) => { const y = fila(t, x); if (y < 0) return false; cae = { x, y, p, yy: -1, v: 0 }; tono('bip'); return true; };
    const despues = () => {
      const { x, y, p } = cae; t[y][x] = p; cae = null; tono('toc');
      const l = cuatro(t, p);
      if (l) { vivo = false; gan = l; for (const [a, b] of l) c.chispas(a * Z + Z / 2, 44 + b * Z + Z / 2, p === 1 ? '#ff4f6a' : '#ffd23f', 8); c.puntos(p === 1 ? 1 : 0); if (p === 1) c.gana('🏆 ¡Ganaste!', 'Conectaste cuatro. Le ganaste a Peach.'); else { c.peach('¡Conecté cuatro! 😎', 'gana', true); c.fin('🐵 Ganó Peach', 'Revancha, ¿va?'); } return; }
      if (t[0].every((v) => v)) { vivo = false; c.puntos(0); c.fin('🤝 Empate', 'Tablero lleno.'); return; }
      turno = 3 - p; if (turno === 2) { c.peach(al(['Mmm…', 'Déjame pensar…', 'Ajá…']), 'piensa'); c.luego(550, () => { let [, x2] = busca(t.map((r) => r.slice()), PROF, 2); if (Math.random() < AZAR || x2 < 0) { const ok = [...Array(CO).keys()].filter((i) => fila(t, i) >= 0); x2 = al(ok); } tira(x2, 2); }); }
    };
    cv.addEventListener('pointermove', (e) => { sel = Math.max(0, Math.min(CO - 1, Math.floor(pos(cv, e).x / Z))); });
    cv.addEventListener('pointerup', (e) => { if (!vivo || turno !== 1 || cae) return; sel = Math.max(0, Math.min(CO - 1, Math.floor(pos(cv, e).x / Z))); tira(sel, 1); });
    c.tecla((k, ab) => { if (!ab || !vivo || turno !== 1 || cae) return; if (k === 'ArrowLeft') sel = Math.max(0, sel - 1); if (k === 'ArrowRight') sel = Math.min(CO - 1, sel + 1); if (k === ' ' || k === 'Enter' || k === 'ArrowDown') tira(sel, 1); });
    c.puntos(0); c.meta('gánale a Peach'); c.peach('Tú eres 🔴 y yo 🟡. Toca una columna para soltar tu ficha.', 'feliz', true);
    const ficha = (x, y, p, r = Z / 2 - 5) => { const gr = g.createRadialGradient(x - 5, y - 5, 2, x, y, r); gr.addColorStop(0, p === 1 ? '#ff9aa8' : '#fff0a0'); gr.addColorStop(1, p === 1 ? '#d8283f' : '#e0a800'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r - 5, 0, 7); g.stroke(); };
    c.loop((dt) => {
      tt += dt; if (cae) { cae.v += dt * 40; cae.yy += cae.v * dt; if (cae.yy >= cae.y) despues(); }
      g.fillStyle = '#140e2a'; g.fillRect(0, 0, cv.width, cv.height);
      if (vivo && turno === 1 && !cae) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(sel * Z, 44, Z, FI * Z); ficha(sel * Z + Z / 2, 22 + Math.sin(tt * 5) * 2, 1, 16); }
      if (turno === 2 && vivo && !cae) c.peachImg(g, CO * Z - 22, 20, 34, 'curioso');
      if (cae) ficha(cae.x * Z + Z / 2, 44 + Math.min(cae.y, cae.yy) * Z + Z / 2, cae.p);
      const tb = g.createLinearGradient(0, 44, 0, 44 + FI * Z); tb.addColorStop(0, '#3b6cff'); tb.addColorStop(1, '#1f45b8'); g.fillStyle = tb; rr(g, 0, 44, CO * Z, FI * Z, 10); g.fill();
      for (let y = 0; y < FI; y++) for (let x = 0; x < CO; x++) { const v = t[y][x], cx = x * Z + Z / 2, cy = 44 + y * Z + Z / 2; if (v) ficha(cx, cy, v); else { g.fillStyle = '#140e2a'; g.beginPath(); g.arc(cx, cy, Z / 2 - 5, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(cx, cy + 2, Z / 2 - 6, 0, 3.14); g.fill(); } }
      if (gan) { g.strokeStyle = `rgba(255,255,255,${0.6 + Math.sin(tt * 8) * 0.4})`; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(gan[0][0] * Z + Z / 2, 44 + gan[0][1] * Z + Z / 2); g.lineTo(gan[3][0] * Z + Z / 2, 44 + gan[3][1] * Z + Z / 2); g.stroke(); }
      c.pintaChispas(g, dt);
    });
  });

  // 11 🎵 Simón dice
  juego('simon', '🎵', 'Simón dice', 'Repite la secuencia', ['Llega a 5 colores (lento)', 'Llega a 8 colores', 'Llega a 11 colores (rápido)'], (c) => {
    const META = c.D(5, 8, 11), PASO = c.D(720, 560, 430), z = c.zona(), box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = 'repeat(2, min(38vw, 150px))'; box.style.gap = '10px'; box.style.position = 'relative'; z.append(box);
    const COL = ['#3fbf5a', '#e8473b', '#ffd23f', '#3b6cff'], NOTA = [0, 4, 7, 12], bt = []; let sec = [], paso = 0, yo = false;
    const centro = document.createElement('div'); centro.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:76px;height:76px;border-radius:50%;background:#1d1537;border:4px solid #3b2314;display:flex;align-items:center;justify-content:center;font:900 22px system-ui;color:#fff;pointer-events:none;z-index:2;box-shadow:0 0 0 4px #2a1d50';
    const brilla = (i, ms = 380) => { const b = bt[i]; b.style.filter = 'brightness(1.7) saturate(1.3)'; b.style.transform = 'scale(.95)'; b.style.boxShadow = `0 0 30px ${COL[i]}`; c.s('xilofono', { nota: NOTA[i] }); c.luego(ms, () => { b.style.filter = ''; b.style.transform = ''; b.style.boxShadow = '0 3px 0 #3b2314'; }); };
    const ronda = () => { yo = false; paso = 0; sec.push(rnd(4)); centro.textContent = `${sec.length}/${META}`; c.peach(sec.length === 1 ? 'Mira bien y repite…' : al(['Ahí va otra…', `Ronda ${sec.length}.`, 'Esta está más larga.']), 'piensa'); sec.forEach((n, k) => c.luego(700 + k * PASO, () => brilla(n, PASO * 0.65))); c.luego(700 + sec.length * PASO, () => { yo = true; c.peach('¡Tu turno!'); }); };
    COL.forEach((col, i) => { const b = document.createElement('button'); b.style.cssText = `width:min(38vw,150px);height:min(38vw,150px);background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.35),transparent 60%),${col};border-radius:${['90px 14px 14px 14px', '14px 90px 14px 14px', '14px 14px 14px 90px', '14px 14px 90px 14px'][i]};transition:all .12s`; b.onclick = () => {
      if (!yo) return; brilla(i, 220);
      if (i !== sec[paso]) { yo = false; c.s('denegado'); c.puntos(sec.length - 1); c.fin('🎵 Te equivocaste', `Recordaste ${sec.length - 1} de ${META} colores.`); return; }
      if (++paso === sec.length) { c.puntos(sec.length); yo = false; if (sec.length >= META) { c.gana('🏆 ¡Ganaste!', `¡Repetiste ${META} colores seguidos!`); return; } tono('moneda'); c.luego(700, ronda); }
    }; bt.push(b); box.append(b); });
    box.append(centro); c.puntos(0); c.meta(`${META} colores`); c.luego(400, ronda);
  });

  // 12 🔨 Pégale al topo
  juego('topo', '🔨', 'Pégale al topo', '30 segundos', ['Haz 12 puntos en 30 s', 'Haz 18 puntos en 30 s', 'Haz 26 puntos en 30 s'], (c) => {
    const META = c.D(12, 18, 26), DURA = c.D(1500, 1150, 900), SALE = c.D(700, 560, 450), BOMBA = c.D(0.08, 0.12, 0.16);
    const z = c.zona(), box = document.createElement('div'); box.className = 'tab'; box.style.gridTemplateColumns = 'repeat(3, min(27vw, 104px))'; box.style.gap = '8px'; box.style.padding = '10px'; box.style.borderRadius = '18px'; box.style.background = 'linear-gradient(#7cc86b,#4f9a45)'; box.style.border = '3px solid #3ef0ff'; z.append(box);
    const hoyos = [], hay = Array(9).fill(null); let tiempo = 30, vivo = true;
    for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.style.cssText = 'width:min(27vw,104px);height:min(27vw,104px);font-size:46px;background:radial-gradient(ellipse at 50% 78%,#2a1a0c 34%,#5a3a1e 36%,#5a3a1e 44%,#8fdc6b 46%);border-color:#2a6a2a;box-shadow:0 3px 0 #1d4a1d;transition:transform .08s'; b.onclick = () => {
      if (!vivo || !hay[i]) return; const q = hay[i]; hay[i] = null; b.textContent = q === '💣' ? '💥' : '⭐'; b.style.transform = 'scale(.9)'; c.luego(220, () => { b.style.transform = ''; if (!hay[i]) b.textContent = ''; });
      if (q === '💣') { c.puntos(Math.max(0, c.pts - 3)); c.s('boom'); c.peach('¡Esa era una bomba! −3', 'susto'); } else { c.puntos(c.pts + (q === '🐵' ? 3 : 1)); if (q === '🐵') { c.s('fanfarria'); c.peach('¡Auch! ¿Por qué me pegas a mí? Bueno, +3.', 'enojo'); } else tono('bop'); }
      if (c.pts >= META) { vivo = false; c.gana('🏆 ¡Ganaste!', `¡${c.pts} puntos! Los hámsters se rinden.`); }
    }; hoyos.push(b); box.append(b); }
    const sale = () => { if (!vivo) return; const libres = hay.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (!libres.length) return; const i = al(libres), r = Math.random(), q = r < BOMBA ? '💣' : r < BOMBA + 0.1 ? '🐵' : '🐹'; hay[i] = q; hoyos[i].textContent = q; c.luego(DURA, () => { if (hay[i] === q) { hay[i] = null; hoyos[i].textContent = ''; } }); };
    c.cada(SALE, sale); c.cada(1000, () => { if (!vivo) return; tiempo--; $('.jCtl', cuerpo).textContent = `⏱️ ${tiempo} s · ${c.pts}/${META}`; if (tiempo === 10) c.peach('¡Diez segundos!', 'susto'); if (tiempo <= 0) { vivo = false; if (c.pts >= META) c.gana('🏆 ¡Ganaste!', `${c.pts} puntos`); else c.fin('🔨 ¡Tiempo!', `${c.pts} de ${META} puntos.`); } });
    c.puntos(0); c.meta(`${META} puntos`); $('.jCtl', cuerpo).textContent = `⏱️ 30 s · 0/${META}`; c.peach('¡Pégale a los hámsters! Las bombas no. Y a mí… mejor no.', 'feliz', true);
  });

  // 13 🎈 Adivina la palabra (con globos, nadie sale lastimado)
  juego('palabra', '🎈', 'Adivina la palabra', 'Antes de que se vuelen los globos', ['Palabra corta con 8 globos', 'Con 6 globos', 'Palabra larga con 5 globos'], (c) => {
    const PAL = [['PLATANO', 'fruta'], ['MANZANA', 'fruta'], ['SANDIA', 'fruta'], ['DURAZNO', 'fruta'], ['JAGUAR', 'animal'], ['TORTUGA', 'animal'], ['MAPACHE', 'animal'], ['ZORRO', 'animal'], ['GARZA', 'animal'], ['ARDILLA', 'animal'], ['BRUJULA', 'objeto'], ['CUADERNO', 'objeto'], ['MOCHILA', 'objeto'], ['LINTERNA', 'objeto'], ['BOSQUE', 'lugar'], ['MONTAÑA', 'lugar'], ['CIUDAD', 'lugar'], ['ALBERGUE', 'lugar'], ['CASCADA', 'lugar'], ['ESTRELLA', 'cielo'], ['NUBE', 'cielo'], ['ARCOIRIS', 'cielo'], ['GUITARRA', 'música'], ['TAMBOR', 'música'], ['PELOTA', 'juguete'], ['COHETE', 'juguete'], ['AVENTURA', 'idea'], ['AMISTAD', 'idea'], ['PROMESA', 'idea'], ['VOLCAN', 'lugar'], ['GATO', 'animal'], ['SOL', 'cielo'], ['LUNA', 'cielo'], ['MONO', 'animal'], ['PATO', 'animal'], ['MESA', 'objeto']];
    const GLOBOS = c.D(8, 6, 5), lista = PAL.filter(([p]) => (c.dif === 0 ? p.length <= 6 : c.dif === 2 ? p.length >= 7 : true));
    const [pal, pista] = al(lista); let usadas = new Set(), fallos = 0, vivo = true; const z = c.zona();
    z.innerHTML = `<div style="text-align:center"><div class="gl globos" style="font-size:34px;min-height:48px"></div><div class="pa" style="font:900 30px monospace;letter-spacing:6px;margin:10px 0;text-shadow:0 3px 0 #ff4fd8"></div><div style="opacity:.85;font-weight:700">Pista: ${pista} · ${pal.length} letras</div><div class="te" style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:420px;margin:12px auto 0"></div></div>`;
    const pinta = () => { $('.gl', z).innerHTML = '<span>🎈</span>'.repeat(GLOBOS - fallos) + '<span>💨</span>'.repeat(fallos); $('.pa', z).textContent = [...pal].map((l) => (usadas.has(l) ? l : '_')).join(''); };
    for (const l of 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ') { const b = document.createElement('button'); b.textContent = l; b.style.cssText = 'width:34px;padding:7px 0;font-size:15px'; b.onclick = () => {
      if (!vivo || usadas.has(l)) return; usadas.add(l); b.style.opacity = '.4';
      if (pal.includes(l)) { c.s('acierto'); b.style.background = '#9be59b'; if ([...pal].every((x) => usadas.has(x))) { vivo = false; pinta(); c.puntos(GLOBOS - fallos); c.gana('🏆 ¡Adivinaste!', `Era ${pal}. Te sobraron ${GLOBOS - fallos} globos.`); return; } c.peach(al(['¡Esa sí va!', '¡Bien!', 'Ajá, ¡ahí está!']), 'bien'); }
      else { fallos++; c.s('reventar'); b.style.background = '#ffb3b3'; if (fallos >= GLOBOS) { vivo = false; usadas = new Set(pal); pinta(); c.puntos(0); c.fin('🎈 Se volaron', `La palabra era ${pal}.`); return; } c.peach(al(['Esa no…', '¡Pum! Se fue un globo.', 'Mmm, piensa en la pista.']), 'piensa'); }
      pinta();
    }; $('.te', z).append(b); }
    pinta(); c.puntos(0); c.meta(`${GLOBOS} globos`); c.peach('Adivina la palabra letra por letra. Cada error suelta un globo.', 'feliz', true);
  });

  // 14 ✊ Piedra, papel o tijera
  juego('ppt', '✊', 'Piedra, papel o tijera', 'A varias victorias', ['Gana 2 antes que Peach', 'Gana 3 antes que Peach', 'Gana 4; Peach aprende tus mañas'], (c) => {
    const META = c.D(2, 3, 4), APRENDE = c.D(0, 0.3, 0.45), z = c.zona(), OP = ['✊', '✋', '✌️'], NOM = ['piedra', 'papel', 'tijera'], hist = []; let yo = 0, el = 0, bloq = false;
    z.innerHTML = `<div style="text-align:center"><div class="mar" style="font:900 22px system-ui;margin-bottom:8px">Tú 0 · Peach 0</div><div style="display:flex;justify-content:center;align-items:center;gap:18px"><div class="m1" style="font-size:70px;transition:transform .15s">✊</div><b style="font-size:26px">VS</b><div class="m2" style="font-size:70px;transform:scaleX(-1);transition:transform .15s">✊</div></div><div class="res" style="font:900 18px system-ui;min-height:26px;margin-top:6px"></div></div>`;
    const elige = (i) => {
      if (bloq) return; bloq = true; const cuenta = ['Piedra…', 'papel…', 'o tijera…']; $('.res', z).textContent = '';
      cuenta.forEach((t, k) => c.luego(k * 330, () => { $('.m1', z).textContent = '✊'; $('.m2', z).textContent = '✊'; $('.m1', z).style.transform = 'translateY(-14px)'; $('.m2', z).style.transform = 'scaleX(-1) translateY(-14px)'; c.luego(150, () => { $('.m1', z).style.transform = ''; $('.m2', z).style.transform = 'scaleX(-1)'; }); c.peach(t, 'piensa'); tono('toc'); }));
      c.luego(1050, () => {
        let p = rnd(3); if (hist.length >= 3 && Math.random() < APRENDE) { const f = [0, 1, 2].sort((a, b) => hist.filter((x) => x === b).length - hist.filter((x) => x === a).length)[0]; p = (f + 1) % 3; }
        hist.push(i); $('.m1', z).textContent = OP[i]; $('.m2', z).textContent = OP[p]; const r = (i - p + 3) % 3;
        if (r === 1) { yo++; c.s('acierto'); $('.res', z).textContent = '¡Punto tuyo!'; c.peach(`¡${NOM[i]} le gana a ${NOM[p]}! Punto tuyo.`, 'mal'); } else if (r === 2) { el++; c.s('ooh'); $('.res', z).textContent = 'Punto de Peach'; c.peach(`¡Ja! ${NOM[p]} le gana a ${NOM[i]}.`, 'gana'); } else { $('.res', z).textContent = 'Empate'; c.peach('¡Empate! Pensamos igual.', 'piensa'); }
        $('.mar', z).textContent = `Tú ${yo} · Peach ${el}`; c.puntos(yo); bloq = false;
        if (yo >= META) { bloq = true; c.gana('🏆 ¡Ganaste!', `${yo} a ${el}`); } else if (el >= META) { bloq = true; c.fin('🐵 Ganó Peach', `${yo} a ${el}`); }
      });
    };
    c.botones(OP.map((o, i) => [o, () => elige(i)])); c.puntos(0); c.meta(`a ${META} victorias`); c.peach(`¡A ${META} victorias! Elige abajo.`, 'feliz', true);
  });

  // 15 👾 Invasores
  juego('invasores', '👾', 'Invasores', 'Defiende el bosque', ['Aguanta 1 ola con 5 vidas', 'Gana 2 olas', 'Gana 3 olas'], (c) => {
    const [cv, g] = c.lienzo(300, 420), META = c.D(1, 2, 3), FILAS = c.D(3, 4, 4); let x = 150, balas = [], bombas = [], al2 = [], dx = 30, vidas = c.D(5, 3, 3), ola = 1, vivo = true, recarga = 0, inv = 0, tt = 0;
    const arma = () => { al2 = []; for (let f = 0; f < FILAS; f++) for (let i = 0; i < 7; i++) al2.push({ x: 30 + i * 34, y: 50 + f * 28, v: 1, t: f }); dx = c.D(18, 24, 30) + ola * 6; };
    arma(); c.puntos(0); c.meta(`${META} ${META > 1 ? 'olas' : 'ola'}`); c.peach('¡Mueve tu nave y dispara solito! Que no lleguen al bosque.', 'feliz', true);
    cv.addEventListener('pointermove', (e) => { x = pos(cv, e).x; }); cv.addEventListener('pointerdown', (e) => { x = pos(cv, e).x; });
    const teclas = {}; c.tecla((k, ab) => { teclas[k] = ab; });
    c.loop((dt) => {
      tt += dt; if (teclas.ArrowLeft) x -= 260 * dt; if (teclas.ArrowRight) x += 260 * dt; x = Math.max(14, Math.min(286, x));
      if (vivo) {
        if ((recarga -= dt) <= 0) { recarga = c.D(0.3, 0.36, 0.4); balas.push({ x, y: 382 }); tono('bip'); }
        balas.forEach((b) => { b.y -= 380 * dt; }); bombas.forEach((b) => { b.y += (c.D(110, 140, 165) + ola * 12) * dt; });
        const vivos = al2.filter((a) => a.v); let borde = false;
        for (const a of vivos) { a.x += dx * dt; if (a.x < 12 || a.x > 288) borde = true; }
        if (borde) { dx *= -1; for (const a of vivos) a.y += c.D(8, 10, 12); }
        if (Math.random() < dt * (c.D(0.5, 0.8, 1.1) + ola * 0.2) && vivos.length) { const a = al(vivos); bombas.push({ x: a.x, y: a.y + 10 }); }
        for (const b of balas) for (const a of vivos) if (a.v && !b.f && Math.abs(b.x - a.x) < 14 && Math.abs(b.y - a.y) < 12) { a.v = 0; b.f = 1; c.puntos(c.pts + 10 * (4 - a.t)); tono('bop'); c.chispas(a.x, a.y, ['#7cff6b', '#ff4fd8', '#ffe14d', '#3ef0ff'], 12, 110); }
        balas = balas.filter((b) => !b.f && b.y > -10); inv = Math.max(0, inv - dt);
        for (const b of bombas) if (!b.f && !inv && Math.abs(b.x - x) < 14 && b.y > 378 && b.y < 400) { b.f = 1; vidas--; inv = 1.4; c.s('boom'); c.chispas(x, 390, ['#ff4f6a', '#ffe14d'], 16); c.peach(vidas ? `¡Te dieron! Quedan ${vidas}.` : 'Nooo…', 'susto'); }
        bombas = bombas.filter((b) => !b.f && b.y < 430);
        if (!al2.some((a) => a.v)) { if (ola >= META) { vivo = false; c.gana('🏆 ¡Ganaste!', `¡Salvaste el bosque! ${META} ${META > 1 ? 'olas' : 'ola'}.`); } else { ola++; c.s('fanfarria'); c.peach(`¡Ola ${ola}! Vienen más rápido.`, 'gana'); arma(); } }
        if (vivo && (vidas <= 0 || vivos.some((a) => a.y > 365))) { vivo = false; c.fin('👾 Llegaron al bosque', `Aguantaste ${ola - 1} de ${META} olas.`); }
      }
      const esp = g.createLinearGradient(0, 0, 0, 420); esp.addColorStop(0, '#0b0730'); esp.addColorStop(1, '#05040c'); g.fillStyle = esp; g.fillRect(0, 0, 300, 420);
      for (let i = 0; i < 50; i++) { const cap = i % 3; g.fillStyle = `rgba(255,255,255,${0.25 + cap * 0.25})`; g.fillRect((i * 73) % 300, (i * 131 + tt * (12 + cap * 18)) % 420, cap ? 2 : 1, cap ? 2 : 1); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '21px serif'; for (const a of al2) if (a.v) g.fillText(['👾', '👽', '🛸', '🐛'][a.t], a.x, a.y + Math.sin(tt * 4 + a.x) * 1.5);
      for (const b of balas) { brillo(g, b.x, b.y, 8, 'rgba(124,255,107,.6)'); g.fillStyle = '#c8ffb8'; g.fillRect(b.x - 1.5, b.y - 7, 3, 10); }
      for (const b of bombas) { brillo(g, b.x, b.y, 8, 'rgba(255,79,106,.6)'); g.fillStyle = '#ff4f6a'; rr(g, b.x - 2.5, b.y - 5, 5, 10, 2); g.fill(); }
      if (!inv || Math.floor(inv * 10) % 2) { g.fillStyle = 'rgba(255,160,60,.8)'; g.beginPath(); g.moveTo(x - 5, 402); g.lineTo(x, 412 + Math.random() * 6); g.lineTo(x + 5, 402); g.fill(); g.font = '28px serif'; g.fillText('🚀', x, 390); }
      g.fillStyle = '#2f8a3c'; g.fillRect(0, 410, 300, 10); for (let i = 0; i < 12; i++) { g.font = '16px serif'; g.fillText('🌲', 12 + i * 25, 408); }
      g.font = '13px serif'; g.textAlign = 'left'; g.fillText('❤️'.repeat(Math.max(0, vidas)), 6, 16); g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'right'; g.fillText(`Ola ${ola}/${META}`, 294, 16);
      c.pintaChispas(g, dt);
    });
  });

  // ======================= MENÚ Y NAVEGACIÓN =======================
  function menu() {
    limpia(); pintaMon(); $('h1', raiz).textContent = '🕹️ Sala de juegos'; cuerpo.innerHTML = '<div class="jGrid"></div>'; const grid = $('.jGrid', cuerpo);
    const aj = document.createElement('button'); aj.className = 'jCard ajedrez'; aj.innerHTML = `<b>♟️</b><div style="text-align:left"><span>Ajedrez con Peach</span><br><small>Tablero 3D · Peach mueve las piezas · 3 niveles · ganar da 2, 5 o 10 🪙${recs.ajedrez ? ' · ' + recs.ajedrez + ' victorias' : ''}</small></div>`; aj.onclick = () => difAjedrez(); grid.append(aj);
    for (const d of J) { const g2 = recs[`${d.id}_g`] ?? -1, b = document.createElement('button'); b.className = 'jCard'; b.innerHTML = `<span class="est">${[0, 1, 2].map((i) => (i <= g2 ? '⭐' : '☆')).join('')}</span><b>${d.emoji}</b><span>${d.nombre}</span><small>${recs[d.id] != null ? '🏆 ' + recs[d.id] : d.desc}</small>`; b.onclick = () => elegirDif(d.id); grid.append(b); }
    peach(al(['¿A qué jugamos?', '¡Elige uno! Yo te echo porras.', 'Mi favorito es Peach vuela. Por razones obvias.', 'Gana en difícil y te llevas cinco monedas.']), 'feliz', true);
  }
  function elegirDif(id) {
    const d = J.find((x) => x.id === id); if (!d) return menu(); limpia(); actual = d; sfx('abrir');
    $('h1', raiz).textContent = `${d.emoji} ${d.nombre}`;
    cuerpo.innerHTML = `<div class="jDif"><h2>${d.emoji}</h2><p>${d.desc}</p></div>`; const z = $('.jDif', cuerpo);
    DIF.forEach(([e, n], i) => { const b = document.createElement('button'); b.innerHTML = `<b>${e}</b><span>${n}<small>${d.metas[i]}</small></span><span class="m">+${MONEDAS[i]} 🪙</span>`; b.onclick = () => jugar(id, i); z.append(b); });
    peach(al(['¿Qué tan difícil? Entre más difícil, más monedas.', 'Fácil, medio o difícil. Todos se pueden ganar.']), 'curioso', true);
  }
  // ♟️ tres niveles: fácil (~500 de elo), medio (~800) y difícil (~1200)
  const NIVEL_AJ = [['🟢', 'Fácil', 'Unos 500 de elo: Peach se distrae seguido', 2], ['🟡', 'Medio', 'Unos 800 de elo', 5], ['🔴', 'Difícil', 'Unos 1200 de elo: piensa varias jugadas', 10]];
  function difAjedrez() {
    limpia(); actual = { id: 'ajedrez' }; sfx('abrir'); pintaMon(); $('h1', raiz).textContent = '♟️ Ajedrez con Peach';
    cuerpo.innerHTML = '<div class="jDif"><h2>♟️</h2><p>¿Qué tan fuerte juego? Mientras jugamos puedes platicar conmigo.</p></div>'; const z = $('.jDif', cuerpo);
    NIVEL_AJ.forEach(([e, n, d, m], i) => { const b = document.createElement('button'); b.innerHTML = `<b>${e}</b><span>${n}<small>${d}</small></span><span class="m">+${m} 🪙</span>`; b.onclick = () => jugar('ajedrez', i); z.append(b); });
    peach(al(['¿En qué nivel jugamos? Fácil, medio o difícil.', 'Elige mi nivel. En difícil sí me pongo serio.']), 'curioso', true);
  }
  function jugar(id, dif = 0) {
    limpia(); sfx('abrir'); pintaMon();
    if (id === 'ajedrez') {
      dif = Math.max(0, Math.min(2, dif || 0)); $('h1', raiz).textContent = `♟️ Ajedrez · ${NIVEL_AJ[dif][0]} ${NIVEL_AJ[dif][1]}`; cuerpo.innerHTML = '<div class="jAj" style="height:100%"></div>';
      actual = { id: 'ajedrez' };
      if (window.AJEDREZ) { const fin = window.AJEDREZ.abrir($('.jAj', cuerpo), { nivel: dif, peach: (t, e, fuerte, voz) => peach(t, EMO[e] || e || 'feliz', fuerte, voz), s: sfx, tono, gane: () => { recs.ajedrez = (recs.ajedrez || 0) + 1; guardaRec(); try { window.PEACH_VIDA?.monedas(NIVEL_AJ[dif][3]); } catch { /* nada */ } pintaMon(); tono('moneda'); }, menu, tecla: (fn) => { teclaFn = fn; } }); if (typeof fin === 'function') salidas.push(fin); }
      else peach('El ajedrez todavía se está armando…', 'triste');
      return;
    }
    const d = J.find((x) => x.id === id); if (!d) return menu(); actual = d;
    $('h1', raiz).textContent = `${d.emoji} ${d.nombre} · ${DIF[dif][0]}`;
    cuerpo.innerHTML = `<div class="jInfo"><i class="jMeta">🎯</i><i class="jPts">Puntos: 0</i><i class="jRec"></i><button class="jOtra">🔄</button><button class="jMenu">📋</button></div><div class="jEsc"></div><div class="jCtl"></div>`;
    $('.jOtra', cuerpo).onclick = () => jugar(id, dif); $('.jMenu', cuerpo).onclick = menu; pintaRec();
    const v = window.PEACH_VIDA?.v; if (v && v.energia < 15) peach('Estoy cansadísimo… pero te veo jugar.', 'triste');
    try { d.fn(contexto(d, dif)); } catch (e) { console.error('juego', id, e); peach('Uy, este juego se trabó.', 'triste'); }
  }
  const teclas = (e, ab) => { if (raiz.hidden || !teclaFn) return; if (/^Arrow/.test(e.key) || e.key === ' ') e.preventDefault(); teclaFn(e.key, ab); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !raiz.hidden) return cerrar(); teclas(e, true); });
  document.addEventListener('keyup', (e) => teclas(e, false));
  function abrir(id, dif) { if (!raiz.isConnected) document.body.append(raiz); raiz.hidden = false; cargaPeach(); try { window.SFX?.musica?.(null); } catch { /* nada */ } if (id === 'ajedrez' && dif == null) difAjedrez(); else if (id === 'ajedrez' || dif != null) jugar(id, dif); else if (id) elegirDif(id); else menu(); }
  function cerrar() { limpia(); raiz.hidden = true; sfx('cerrar'); try { window.callarPeach?.(); window.LUGAR?.sonidos?.(); window.PEACH_ANIMO?.regreso?.(); } catch { /* nada */ } }
  $('.jAtras', raiz).onclick = () => (actual ? menu() : cerrar());
  window.addEventListener('resize', () => { const cv = $('.jEsc canvas', cuerpo); if (cv) ajusta(cv); });

  // botón «🕹️ Jugar» que aparece en la sala de juegos
  const boton = document.createElement('button'); boton.id = 'juegosBtn'; boton.type = 'button'; boton.textContent = '🕹️ Jugar'; boton.hidden = true;
  boton.onclick = (e) => { e.stopPropagation(); try { window.audio?.(); } catch { /* nada */ } abrir(); };
  const monta = () => { const c2 = document.getElementById('caja'); if (!c2) return setTimeout(monta, 300); c2.append(boton); setInterval(() => { boton.hidden = window.LUGAR?.id !== 'arcade' || !!window.HISTORIA_ON; }, 400); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta); else monta();

  window.JUEGOS = { abrir, cerrar, lista: () => J.map((d) => d.id), get abierto() { return !raiz.hidden; }, get actual() { return raiz.hidden ? null : actual?.id || null; }, peach: (t, e) => peach(t, e), get mio() { return mio; }, cargaPeach, tono };
})();
