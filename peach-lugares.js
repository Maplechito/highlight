// 🗺️ Peach en sus 5 lugares: cambia de lugar, corre los guiones de sus funciones, carga cosas en la mano y dibuja cada cuadro.
// Se carga antes del código principal de monito.html y usa sus variables (mono, pelota, W, H, SUELO, anim, di…) solo dentro de funciones.
(() => {
  'use strict';
  const M = window.MUNDO, C = window.CUARTOS, P = window.PEACH, $ = (id) => document.getElementById(id), al = M.al;
  const ORDENL = P.ORDEN;
  const ALIAS_ITEM = { corona_flores: 'corona', burbujero: 'lupa' };
  const ALIAS_FX = { tierra: ['polvo', { c: ['#8f5c34', '#6b4424', '#a8703f'] }], copos: ['nieve', {}] };
  const X_PORTATIL = new Set(['hora', 'regalo', 'avion_vuela', 'pajarito', 'trompo', 'carrito', 'conejo', 'globo', 'volado', 'var']);
  const SITIOS = new Set(['mano', 'cabeza', 'pies', 'cielo', 'todo']);
  const lee = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin espacio */ } };
  const sfx = (n, op) => { try { window.SFX?.play(n, op); } catch { /* sin sonido */ } };

  // ---------- estado ----------
  let lugar = ORDENL.includes(lee('peach-lugar')) ? lee('peach-lugar') : ORDENL[0];
  const est = {}, viejo = (() => { try { return JSON.parse(lee('peach-estado') || '{}'); } catch { return {}; } })();
  for (const k of ORDENL) est[k] = { ...C[k].estado0, ...(viejo[k] || {}) };
  let Y = {}, cosas = {}, anims = {}, item = null, quitaItem = 0, dibujos = [], recorte = null, porCuadro = [], esperas = [], limpias = [];
  let turno = 0, enGuion = false, trans = null, musicaOn = lee('peach-musica') === '1', tema, ambAct, atenuado = false, pasoT = 0, sucio = 0;
  let ultimoGol = null, pegado = false, camara = null, ancla = null, entro = false, despierto = false;
  const ctx = { t: 0, fase: M.faseReal(), mono: null, peach: { x: 60, pies: 150, cabeza: 90 }, est: est[lugar], tramp: 0, huellas: [], an: (o) => animDe(o) };
  const E0 = () => est[lugar];
  const PB = () => window.PELOTAS[C[lugar].pelota];
  function animDe(o) { const a = anims[o]; if (!a) return null; const u = (M.t - a.t0) / a.dur; if (u >= 1) { delete anims[o]; return null; } return { n: a.n, u: Math.max(0, u) }; }
  function guardaEstado() { const out = {}; for (const k of ORDENL) out[k] = Object.fromEntries(Object.entries(est[k]).filter(([n]) => n[0] !== '_')); guarda('peach-estado', JSON.stringify(out)); }
  addEventListener('pagehide', guardaEstado);

  // ---------- medidas y fondo ----------
  function medida() {
    const L = C[lugar]; Y = L.lay(W, H, SUELO); cosas = L.cosas(Y, SUELO, W); TX = L.trampolin ? Y.tx : -999; pintaFondo();
    if (!entro) { entro = true; L.alEntrar?.(W, H, SUELO, E0(), Y); }
  }
  function pintaFondo() { fondo = M.lienzo(W, H); const d = fondo.getContext('2d'); d.imageSmoothingEnabled = false; C[lugar].fondo(d, W, H, SUELO, E0(), Y); }

  // ---------- sonido del lugar ----------
  function ambiente() { const L = C[lugar], a = !L.interior && ctx.fase === 'noche' && L.amb !== 'futbol' ? 'noche' : L.amb; if (a !== ambAct) { ambAct = a; try { window.SFX?.ambiente(a || null); } catch { /* nada */ } } }
  function musica(temp) { const q = temp || (musicaOn ? C[lugar].tema : null); if (q !== tema) { tema = q; try { window.SFX?.musica(q); } catch { /* nada */ } } }
  function sonidos() { ambAct = undefined; tema = undefined; ambiente(); musica(null); }
  function despierta() { if (despierto) return; despierto = true; sonidos(); }
  const s = (n, op) => sfx(n, { x: Math.max(0, Math.min(1, mono.x / W)), ...op });

  // ---------- cambiar de lugar (con cortina redonda) ----------
  function cambiar(nuevo, mudo) {
    if (!C[nuevo]) return false;
    if (nuevo === lugar) { if (!mudo) di(al(P.DICE.yaEstamos)); return false; }
    if (trans) return true;
    trans = { t: 0, b: nuevo, hecho: false, mudo }; sfx('whoosh'); return true;
  }
  function aplicar(nuevo, mudo) {
    const resto = cola.slice(); guardaEstado(); limpiar(); cola = resto; M.limpiarEfectos(); M.bichos.length = 0; anims = {}; item = null; quitaItem = 0; ctx.huellas = []; dibujos = [];
    lugar = nuevo; guarda('peach-lugar', nuevo); ctx.est = E0(); entro = false;
    medir();
    const pb = PB(); pelota.r = pb.r; pelota.estado = 'libre'; pelota.vx = pelota.vy = 0; pelota.dentro = false; pelota.x = Math.max(14, Math.min(W - 26, pelota.x)); pelota.y = SUELO - pelota.r;
    mono.x = dentro(mono.x); mono.vuela = false; mono.alto = 0; mono.fuera = false;
    sonidos(); pintaBoton(); sfx('campanita', { nota: 7 });
    if (!mudo) di(al(P.LUGARES[nuevo].hola));
  }

  // ---------- dónde está cada parte de Peach (para la mano, el sombrero y las partículas) ----------
  function anclas(T0) {
    const D = dibujado; if (!D || !mio) { ancla = null; return; }
    const Lm = T0.inverse().multiply(D.m), q = D.q || mio.p.frente, h = mio.p.hombros, k = D.k;
    const pt = (px, py) => { const p = Lm.transformPoint(new DOMPoint(D.x - MARGEN * k + px * k, D.y - MARGEN * k + py * k)); return { x: p.x, y: p.y }; };
    const mano = (lado, ang) => { const r = (ang * Math.PI) / 180; return pt((lado < 0 ? h.izq : h.der) + MARGEN + lado * Math.sin(r) * h.largo, h.y + MARGEN + Math.cos(r) * h.largo); };
    const cx = (q.cabeza ?? (q.x0 + q.x1) / 2) + MARGEN, ojosY = (q.ojos ? (q.ojos.a.y0 + q.ojos.a.y1) / 2 : q.y0 + (q.y1 - q.y0) * 0.3) + MARGEN;
    ancla = { mano: mano(1, mono.der), mano2: mano(-1, mono.izq), cabeza: pt(cx, q.y0 + MARGEN), ojos: pt(cx, ojosY), cintura: pt(cx, h.y + MARGEN + h.largo * 0.75), pies: Lm.transformPoint(new DOMPoint(0, 0)).y };
  }
  function sitio(d) {
    if (d && typeof d === 'object') return d;
    const a = ancla, S = SUELO;
    if (d === 'cabeza') return a ? { x: a.cabeza.x, y: a.cabeza.y - 2 } : { x: mono.x, y: mono.hy - 16 };
    if (d === 'mano') return a ? a.mano : { x: mono.x + 6, y: mono.hy + 14 };
    if (d === 'pies') return { x: a ? a.cintura.x : mono.x, y: a ? a.pies : S + 2 };
    if (d === 'cielo') return { x: W / 2, y: -4, todo: true };
    if (d === 'todo') return { x: W / 2, y: H * 0.45, todo: true };
    if (d === 'mar') return { x: W / 2, y: Y.hz ? (Y.hz + Y.orilla) / 2 : S - 30, todo: true };
    if (cosas[d]) { const c = cosas[d]; return { x: c.x, y: c.y + c.h * 0.3 }; }
    return { x: a ? a.cintura.x : mono.x, y: (mono.hy + S) / 2 };
  }
  function fx(tipo, n, donde, op = {}) {
    let t = tipo, o = { ...op }; if (ALIAS_FX[t]) { o = { ...ALIAS_FX[t][1], ...o }; t = ALIAS_FX[t][0]; }
    const p = sitio(donde); if (p.todo) o = { ancho: W * 0.9, alto: H * 0.5, ...o };
    M.fx(t, n, p.x, p.y, o);
  }

  // ---------- el guion de cada función ----------
  function espera(seg, mi) { return new Promise((ok) => esperas.push({ hasta: M.t + seg, ok, mi })); }
  function hasta(cond, max = 10, mi) { return new Promise((ok) => esperas.push({ hasta: M.t + max, cond, ok, mi })); }
  const viejoOcupado = () => anim || mono.meta || mono.cargado || mono.vuela || mono.salto > 0 || mono.gira > 0 || mono.saludo > 0 || mono.aplaude > 0 || mono.come > 0 || mono.beso > 0 || mono.risa > 0 || mono.baile > 0 || mono.duerme > 0;
  async function ir(v, mi) {
    if (mi !== turno) return;
    let x;
    if (typeof v === 'string' && cosas[v]) x = cosas[v].x;
    else if (typeof v === 'string' && /^[+-]\d/.test(v)) x = mono.x + parseFloat(v);
    else { const n = parseFloat(v); x = n >= 0 && n <= 1 ? 24 + (W - 48) * n : isNaN(n) ? W / 2 : n; }
    x = dentro(x); if (Math.abs(x - mono.x) < 3) return;
    mono.meta = { x }; await hasta(() => !mono.meta, 9, mi);
  }
  function poseFn(p) { return typeof p === 'function' ? p : P.POSES[p] || DEF[p]?.pose || null; }
  async function posa(p, dur = 1.5, mi) {
    if (mi !== turno) return;
    const fn = poseFn(p); if (!fn) return espera(Math.min(dur, 0.5), mi);
    const a = { d: { dur, pose: fn }, t: 0 }; anim = a;
    await hasta(() => anim !== a, dur + 0.5, mi);
  }
  async function orden(id, mi, callado) {
    if (mi !== turno || !DEF[id]) return;
    if (id === 'trampolin' && !C[lugar].trampolin) return;
    ejecutar({ id, lado: 0 }, callado); await espera(0.05, mi); await hasta(() => !viejoOcupado(), 20, mi);
  }
  function sonido(n, op = {}, veces = 1, cada = 0.3, mi = turno) {
    s(n, op);
    if (veces > 1) (async () => { for (let i = 1; i < veces; i++) { await espera(cada, mi); if (mi !== turno) return; s(n, op); } })();
  }
  function cambiaEst(k, v) {
    const e = E0(), ant = e[k];
    if (v === '!') e[k] = ant ? 0 : 1; else if (v === '+') e[k] = (+ant || 0) + 1; else if (v === '-') e[k] = Math.max(0, (+ant || 0) - 1); else e[k] = v === '' || isNaN(+v) ? v : +v;
    const tope = { castillo: 3, flores: 2, brotes: 3, torre: 8, zanahorias: 3, frutas: 7, cocos: 3 };
    if (tope[k] != null) e[k] = Math.min(tope[k], e[k]);
    if (k === 'canal') e.canal %= window.CANALES.length;
    if (k === 'pared') pintaFondo();
    sucio = sucio || 0.01;
  }
  function ponItem(i) { item = !i || i === '-' ? null : i; quitaItem = 0; if (item) s('pop', { vol: 0.35 }); }
  function bicho(tipo, op = {}) { return M.bicho(tipo, { W, ...op }) || { x: 0, y: 0 }; }
  function balon(x, y, vx, vy, q) { const p = pelota; p.estado = 'libre'; p.mia = false; p.x = x; p.y = y; p.vx = vx || 0; p.vy = vy || 0; p.ultimo = q || 'peach'; p.dentro = false; pegado = false; }
  function tiro(tx, ty, T, quien) { const p = pelota, g0 = PB().gravedad; p.estado = 'libre'; p.mia = false; p.dentro = false; p.ultimo = quien || 'peach'; pegado = false; p.vx = (tx - p.x) / T; p.vy = (ty - p.y) / T - 0.5 * g0 * T; }
  async function alBalon(mi) {
    const p = pelota; p.estado = 'libre'; pegado = false;
    if (lugar === 'futbol' && (p.x > Y.px - 14 || p.dentro)) { p.x = W * (0.32 + Math.random() * 0.2); p.y = SUELO - p.r; p.vx = p.vy = 0; p.dentro = false; M.fx('polvo', 5, p.x, SUELO); }
    await ir(p.x - 10, mi); if (mi !== turno) return;
    balon(Math.min(W - p.r - 2, mono.x + 10), SUELO - p.r, 0, 0);
  }
  async function esperaGol(max, mi) { const t0 = M.t; await hasta(() => ultimoGol && ultimoGol.t >= t0, max, mi); return ultimoGol && ultimoGol.t >= t0 ? ultimoGol.que : null; }
  function grito(seg = 3) { if (lugar === 'futbol') E0()._grito = M.t + seg; }
  function ola(seg = 5) { if (lugar === 'futbol') E0()._ola = { t0: M.t, hasta: M.t + seg }; }
  function marcar(quien) { const e = est.futbol, k = quien === 'humano' ? 'humano' : 'peach'; e[k] = (+e[k] || 0) + 1; anims.marcador = { n: 'brilla', t0: M.t, dur: 1.5 }; sucio = sucio || 0.01; }
  function avisa(que, quien) {
    ultimoGol = { t: M.t, que, quien };
    if (que === 'poste') { sfx('golpecito'); M.efecto('tiembla', 0.25); return; }
    marcar(quien); anims.red = { n: 'gol', t0: M.t, dur: 1.2 }; grito(3.5); sfx('gol'); M.efecto('tiembla', 0.4, { fuerza: 0.7 }); M.fx('confeti', 26, W - 14, Y.pt + 8, { ancho: 20 });
    if (!enGuion) { if (quien === 'humano') di(al(P.DICE.golTuyo)); else di(al(P.DICE.gol)); }
  }
  async function festejo(A, sinGrito) {
    if (!sinGrito) grito(4); A.di(al(P.DICE.gol)); A.fx('confeti', 16, 'cabeza');
    await A.pose(al(['rodillas', 'avion', 'copa', 'saltar_aqui']), 2);
  }
  async function balonPaso(a, arg, mi) {
    const p = pelota, d = mono.x < W / 2 ? 1 : -1;
    if (a === 'aqui') { if (p.estado !== 'libre') p.estado = 'libre'; if (Math.abs(p.x - mono.x) > 16) await ir(p.x - 10 * d, mi); if (mi === turno) balon(Math.max(p.r, Math.min(W - p.r, mono.x + 9 * d)), SUELO - p.r, 0, 0); return; }
    if (a === 'agarra') { p.estado = 'agarrada'; s('pop'); return; }
    if (a === 'lanza') { soltar(d * (40 + Math.random() * 40), -240); s('whoosh'); return; }
    if (a === 'arriba') { balon(mono.x + 4 * d, mono.hy - 30, d * 10, -260); s('rebote'); return; }
    if (a === 'patea') { soltar(d * 190, -140); s('patada'); return; }
    if (a === 'pase') { soltar(-d * 120, -40); s('patada', { vol: 0.6 }); return; }
    if (a === 'largo') { soltar(-d * 230, -220); s('patada'); return; }
    if (a === 'despeje') { soltar(d * 260, -300); s('patada'); return; }
    if (a === 'rebota') { soltar(d * 90, -60); return; }
    if (a === 'a' && cosas[arg]) { const c = cosas[arg], T = 0.9, g0 = PB().gravedad; p.estado = 'libre'; p.vx = (c.x - p.x) / T; p.vy = (c.y - p.y) / T - 0.5 * g0 * T; s('whoosh'); }
  }
  function api(mi, texto) {
    const vivo = () => mi === turno && enGuion;
    const A = {
      get t() { return M.t; }, get W() { return W; }, get S() { return SUELO; }, get H() { return H; }, get Y() { return Y; }, get est() { return E0(); }, get mono() { return mono; }, get pelota() { return pelota; },
      texto, vivo, fase: () => M.fase(),
      espera: (seg) => espera(seg, mi), hasta: (cond, max) => hasta(cond, max, mi),
      ir: (v) => ir(v, mi), irA: (n) => ir(n, mi),
      pose: (p, dur) => posa(p, dur, mi), poseYa: (p, dur) => { posa(p, dur, mi); },
      di: (t, voz) => { if (vivo()) di(t, undefined, voz); }, s: (n, op) => { if (vivo()) s(n, op); },
      fx: (t, n, d, op) => { if (vivo()) fx(t, n, d, op); }, o: (k, v) => { if (vivo()) cambiaEst(k, String(v)); },
      an: (o, n, dur) => { if (vivo()) anims[o] = { n, t0: M.t, dur: dur || 1 }; }, cam: (e, dur, op) => { if (vivo()) M.efecto(e, dur, op); },
      item: (i) => { if (vivo()) ponItem(i); }, cosa: (n) => cosas[n] || { x: W / 2, y: SUELO - 20, w: 10, h: 10 },
      bicho, bichos: (tipo) => M.bichos.filter((b) => b.tipo === tipo),
      estado: (k, v) => { mono[k] = v; limpias.push(() => { mono[k] = null; }); },
      recorte: (n) => { recorte = n; }, dibuja: (fn, dur) => dibujos.push({ fn, t0: M.t, dur, mi }), alCuadro: (fn) => porCuadro.push({ fn, mi }),
      manoX: () => (ancla ? ancla.mano.x : mono.x + 6), manoY: () => (ancla ? ancla.mano.y : mono.hy + 14), cabezaY: () => (ancla ? ancla.cabeza.y : mono.hy - 14),
      h: (o) => orden(o, mi, true),
      porteria: () => ({ x: Y.px, y: Y.pt, travesano: Y.pt, penal: Y.pen }),
      alBalon: () => alBalon(mi), tiro, esperaGol: (max) => esperaGol(max, mi), festejo: (sin) => festejo(A, sin),
      balon, agarra: () => { pelota.estado = 'agarrada'; }, soltarBalon: (vx, vy) => soltar(vx, vy),
      grito, ola, marcar, pegada: (si) => { pegado = !!si; }, tecla: (i) => { E0()._tecla = { i, t: M.t }; },
    };
    return A;
  }
  async function correr(f, texto, mi, mudo) {
    const pasos = f[4].split('|'), habla = pasos.some((p) => p.startsWith('d:'));
    try { window.PEACH_VIDA?.hizo(f[0], f[4], f[5]); } catch { /* nada */ }
    for (const crudo of pasos) {
      if (mi !== turno) return;
      const sigue = crudo.endsWith('&'), paso = sigue ? crudo.slice(0, -1) : crudo, i = paso.indexOf(':');
      const k = i < 0 ? paso : paso.slice(0, i), r = i < 0 ? '' : paso.slice(i + 1), a = r.split(':');
      let pr = null;
      try {
        if (k === 'ir') pr = ir(a[0], mi);
        else if (k === 'p') pr = posa(a[0], +a[1] || 1.5, mi);
        else if (k === 'h') pr = orden(a[0], mi, habla || mudo);
        else if (k === 'i') ponItem(a[0]);
        else if (k === 'fx') fx(a[0], +a[1] || 8, a[2], a[3] === 'chorro' ? { vx: (mono.dir || 1) * 70, abre: 0.35 } : {});
        else if (k === 'o') cambiaEst(a[0], a.slice(1).join(':'));
        else if (k === 'an') anims[a[0]] = { n: a[1], t0: M.t, dur: +a[2] || 1 };
        else if (k === 's') sonido(a[0], {}, +a[1] || 1, +a[2] || 0.3, mi);
        else if (k === 'd') { if (!mudo) di(al(r.split('/')).trim()); }
        else if (k === 'cam') M.efecto(a[0], +a[1] || 4, a[0] === 'zoom' ? { cuanto: 0.8 } : a[0] === 'tiembla' ? { fuerza: 1 } : {});
        else if (k === 'm') musica(a[0] === '-' ? null : a[0]);
        else if (k === 'e') pr = espera(+a[0] || 1, mi);
        else if (k === 'b') pr = balonPaso(a[0], a[1], mi);
        else if (k === 'x') { const fn = P.ESPECIALES[a[0]]; if (fn) pr = fn(api(mi, texto), a[1]); }
      } catch (e) { console.warn('Peach paso', paso, e); }
      if (pr) { if (sigue) pr.catch?.(() => {}); else { try { await pr; } catch (e) { console.warn('Peach paso', paso, e); } } }
    }
  }
  function terminar(aborto) {
    enGuion = false;
    for (const l of limpias.splice(0)) { try { l(); } catch { /* nada */ } }
    recorte = null; porCuadro = []; pegado = false; mono.inclina = 0;
    if (aborto) { dibujos = []; item = null; quitaItem = 0; } else if (item) quitaItem = M.t + 2.2;
    musica(null);
  }
  function abortar() { const habia = enGuion; turno++; if (habia) terminar(true); }
  function buscaFn(id) {
    for (const k of [lugar, ...ORDENL]) { const f = P.FUNCIONES[k].find((x) => x[0] === id); if (f) return { f, lugar: k }; }
    return null;
  }
  function portatil(f) {
    return f[4].split('|').every((crudo) => {
      const [k, a, , c] = crudo.replace(/&$/, '').split(':');
      if (k === 'ir') return /^[+-]?[\d.]+$/.test(a);
      if (k === 'an' || k === 'o') return false;
      if (k === 'x') return X_PORTATIL.has(a);
      if (k === 'fx') return !c || SITIOS.has(c);
      if (k === 'b') return a !== 'a';
      if (k === 'h') return a !== 'trampolin';
      return true;
    });
  }
  function hacerFn(id, texto = '', mudo = false) {
    const b = buscaFn(id); if (!b) return false;
    if (b.lugar !== lugar && !portatil(b.f)) { cola.unshift({ fn: id, texto, mudo }); cambiar(b.lugar, true); return true; }
    abortar(); const mi = turno; enGuion = true;
    correr(b.f, texto, mi, mudo).catch((e) => console.warn('Peach guion', id, e)).finally(() => { if (mi === turno && enGuion) terminar(false); });
    return true;
  }

  // ---------- entender: lugares, funciones del lugar, órdenes de siempre y funciones de otros lugares ----------
  const VERBO = /\b(vamos|vayamos|ve|vete|ir|irnos|llevame|llevanos|lleva|cambia|cambiate|cambianos|cambiar|pasa|pasate|pasemos|regresa|regresemos|vuelve|volvamos|entra|entremos|juega|jugar|juguemos|visita|visitemos)\b/;
  const RELL = /\b(a|al|la|el|en|tu|tus|mi|su|de|del|los|las|lugar|otra|vez|porfa|favor|por|vamonos|quiero|ahi|alla)\b/g;
  const RE = new Map(), re = (f) => { let r = RE.get(f); if (!r) { r = new RegExp(f[3]); RE.set(f, r); } return r; };
  function pideLugar(c) {
    for (const k of ORDENL) {
      const m = c.match(new RegExp(P.LUGARES[k].re)); if (!m) continue;
      const resto = c.replace(m[0], ' ').replace(VERBO, ' ').replace(RELL, ' ').replace(/\s+/g, ' ').trim();
      if (VERBO.test(c) || !resto) return { k, resto };
    }
    return null;
  }
  function mejor(lista, c) { let f = null, n = 0; for (const x of lista) { const m = c.match(re(x)); if (m && m[0].length > n) { n = m[0].length; f = x; } } return f ? { f, n } : null; }
  function mejorOrden(c) { let id = null, n = 0; for (const [o] of ORDENES) { const m = c.match(DEF[o].re); if (m && m[0].length > n) { n = m[0].length; id = o; } } return id ? { id, n } : null; }
  function entiende(c, veces = 1, lado = 0) {
    const out = [], lg = pideLugar(c); let aqui = lugar;
    if (lg && lg.k !== lugar) { out.push({ lugar: lg.k, veces: 1 }); aqui = lg.k; }
    const fr = mejor(P.FUNCIONES[aqui], c), fo = mejorOrden(c);
    if (fr && (!fo || fr.n >= fo.n)) out.push({ fn: fr.f[0], texto: c, veces: 1 });
    else if (lg && !lg.resto) { if (!out.length) out.push({ lugar: lg.k, veces: 1 }); }
    else if (fo) out.push({ id: fo.id, veces, lado });
    else {
      let otro = null;
      for (const k of ORDENL) if (k !== aqui) { const m = mejor(P.FUNCIONES[k], c); if (m && m.n >= 4 && (!otro || m.n > otro.n)) otro = { ...m, k }; }
      if (otro) { if (!portatil(otro.f) && !out.length) out.push({ lugar: otro.k, veces: 1 }); out.push({ fn: otro.f[0], texto: c, veces: 1 }); }
    }
    if (out.length > 1 && out[0].lugar) out[0].mudo = true;
    return out.length ? out : null;
  }
  // lo que manda la IA entre corchetes: [orden], [orden:3], [funcion] y [lugar:playa]
  function marcas(txt) {
    const out = [];
    for (const m of txt.matchAll(/\[(\w+)(?::(\w+))?\]/g)) {
      if (m[1] === 'lugar') { if (C[m[2]]) out.push({ lugar: m[2], veces: 1, mudo: true }); continue; }
      if (DEF[m[1]]) { out.push({ id: m[1], veces: Math.min(10, +m[2] || 1), lado: 0 }); continue; }
      const b = buscaFn(m[1]); if (b) out.push({ fn: m[1], veces: 1, texto: '' });
    }
    return out;
  }
  // el trampolín solo está en el jardín: si lo piden en otro lado, primero van para allá
  function arregla(pasos) {
    const out = [];
    for (const p of pasos) { out.push(p); }
    return out;
  }
  function paso(p) {
    if (p.lugar) { cambiar(p.lugar, p.mudo); return; }
    if (p.fn) hacerFn(p.fn, p.texto || '', p.mudo);
  }
  function directo(t) {
    if (/\b(que hora|hora es|la hora)\b/.test(t)) { pedir([{ fn: 'que_hora', veces: 1 }]); return true; }
    return false;
  }
  function ocio() { const l = P.LUGARES[lugar].ocio; if (l?.length) pedir([{ fn: al(l), veces: 1, mudo: Math.random() < 0.6 }], true); }
  function prefijo() { const d = new Date(), f = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return `[Lugar: ${P.LUGARES[lugar].nombre}. Fecha: ${f} (${['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][d.getDay()]}). Hora: ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}${window.PEACH_CLIMA ? '. Clima: ' + window.PEACH_CLIMA : ''}] `; }

  // ---------- tocar cosas del lugar ----------
  function toque(q) {
    let mejorN = null, area = Infinity;
    for (const [n, c] of Object.entries(cosas)) if (Math.abs(q.x - c.x) <= c.w / 2 + 2 && q.y >= c.y - 2 && q.y <= c.y + c.h + 2 && c.w * c.h < area) { area = c.w * c.h; mejorN = n; }
    const fn = mejorN && C[lugar].toca[mejorN]; if (!fn) return false;
    sfx('tic', { x: q.x / W }); M.fx('ondas', 2, q.x, q.y); ultimoTrato = reloj; pedir([DEF[fn] && !buscaFn(fn) ? { id: fn, veces: 1, lado: 0 } : { fn, veces: 1 }]); return true;
  }
  function desCamara(q) { if (!camara) return q; const p = camara.inverse().transformPoint(new DOMPoint(q.x, q.y)); return { ...q, x: p.x, y: p.y }; }

  // ---------- la pelota de cada lugar ----------
  function bote(p) { const n = PB().sonido; sfx(n === 'patada' ? 'golpecito' : n, { x: p.x / W, vol: Math.min(1, Math.abs(p.vy) / 260) }); }
  function fisicaPelota(p, dt) { C[lugar].fisica?.(p, dt, W, SUELO, E0(), Y, avisa); }

  // ---------- voz: un poquito más clara y pareja ----------
  let cadena = null;
  function voz(a) {
    if (cadena && cadena.a === a) return cadena.entrada;
    const hp = a.createBiquadFilter(), pk = a.createBiquadFilter(), hs = a.createBiquadFilter(), co = a.createDynamicsCompressor(), ga = a.createGain();
    hp.type = 'highpass'; hp.frequency.value = 90; pk.type = 'peaking'; pk.frequency.value = 3000; pk.Q.value = 0.9; pk.gain.value = 2.5; hs.type = 'highshelf'; hs.frequency.value = 9000; hs.gain.value = -2;
    co.threshold.value = -20; co.knee.value = 10; co.ratio.value = 3.5; co.attack.value = 0.004; co.release.value = 0.18; ga.gain.value = 1.12;
    hp.connect(pk); pk.connect(hs); hs.connect(co); co.connect(ga); ga.connect(a.destination);
    cadena = { a, entrada: hp }; return hp;
  }
  function vozCel() {
    const vs = (window.speechSynthesis?.getVoices() || []).filter((v) => /^es/i.test(v.lang)); if (!vs.length) return null;
    const pts = (v) => (/MX|US|419/i.test(v.lang) ? 3 : 0) + (/paulina|sabina|dalia|helena|monica|google|female|mujer|lupe|ximena|elvira/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
    return vs.sort((a, b) => pts(b) - pts(a))[0];
  }

  // ---------- cada cuadro ----------
  function pintaMano() {
    const po = pose(), dir = po.q === 'i' ? -1 : po.q === 'd' ? 1 : mono.meta ? mono.dir || 1 : 1;
    M.pintaItem(g, ALIAS_ITEM[item] || item, { dir, mano: ancla.mano, mano2: ancla.mano2, cabeza: ancla.cabeza, ojos: ancla.ojos, cintura: ancla.cintura, pies: ancla.pies, boya: mono.boya, cometa: mono.cometa, globo: mono.globo ? mono.globo.k : undefined, inclina: mono.inclina }, M.t);
  }
  function pintaDibujos(frente) {
    for (let i = 0; i < dibujos.length; i++) {
      const d = dibujos[i], u = (M.t - d.t0) / d.dur;
      if (u >= 1) { dibujos.splice(i--, 1); continue; }
      if (!!d.frente !== frente) continue;
      try { d.fn(g, M, M.t, Math.max(0, u)); } catch (e) { console.warn('Peach dibujo', e); dibujos.splice(i--, 1); }
    }
  }
  function pinta(real, dt) {
    const L = C[lugar], e = E0(), S = SUELO;
    M.tic(real); ctx.t = M.t; ctx.mono = mono; ctx.est = e;
    const f = M.fase(); if (f !== ctx.fase) { ctx.fase = f; if (despierto) ambiente(); }
    for (let i = esperas.length - 1; i >= 0; i--) { const w = esperas[i]; let listo = M.t >= w.hasta || w.mi !== turno; if (!listo && w.cond) { try { listo = !!w.cond(); } catch { listo = true; } } if (listo) { esperas.splice(i, 1); w.ok(); } }
    for (const c of porCuadro) if (c.mi === turno) { try { c.fn(); } catch { /* nada */ } }
    if (trans) { trans.t += real; if (!trans.hecho && trans.t >= 0.42) { trans.hecho = true; aplicar(trans.b, trans.mudo); } if (trans.t >= 0.84) trans = null; }
    if (quitaItem && M.t > quitaItem) { item = null; quitaItem = 0; }
    if (pegado) { pelota.estado = 'libre'; pelota.x = Math.max(pelota.r, Math.min(W - pelota.r, mono.x + 9 * (mono.dir || 1))); pelota.y = S - pelota.r; pelota.vx = pelota.vy = 0; pelota.giro += (mono.dir || 1) * dt * 8; }
    ctx.tramp = TX > 0 && mono.vuela && Math.abs(mono.x - TX) < 17 && (mono.alto || 0) < 14 ? 3 : 0;
    L.tic?.(dt, W, H, S, e, ctx, Y);
    M.clima(real, W, H, S); M.moverFx(dt, S); M.moverBichos(dt, { t: M.t, W, S, peach: ctx.peach, objetivo: ancla ? ancla.mano : null });
    if (mono.meta && !mono.vuela && !mono.fuera && !mono.cargado) { pasoT -= dt; if (pasoT <= 0) { pasoT = 0.27; s(L.paso || 'paso', { vol: 0.28 }); if (L.arena && Math.random() < 0.5) M.fx('arena', 1, mono.x, S + 2); } } else pasoT = 0;
    const calla = hablando() || escuchando; if (calla !== atenuado) { atenuado = calla; try { window.SFX?.atenuar(calla); } catch { /* nada */ } }
    if (sucio && (sucio += real) > 1.5) { sucio = 0; guardaEstado(); }
    // ---- dibujo, de atrás para adelante ----
    g.setTransform(ZOOM, 0, 0, ZOOM, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#1b1020'; g.fillRect(0, 0, W, H);
    const tb = M.temblor(), z = M.zoom();
    if (z !== 1 || tb.x || tb.y) { const cx = ctx.peach.x, cy = S - 30; camara = new DOMMatrix().translate(cx + tb.x, cy + tb.y).scale(z).translate(-cx, -cy); g.transform(camara.a, camara.b, camara.c, camara.d, camara.e, camara.f); } else camara = null;
    L.cielo(g, W, H, S, e, ctx, Y); if (!L.interior) M.pintaCieloExtra(g, W, H, S, 0);
    g.drawImage(fondo, 0, 0);
    L.vivo(g, W, H, S, e, ctx, Y);
    pintaDibujos(false); M.pintaBichos(g, 'atras', M.t);
    const T0 = g.getTransform();
    const peach = () => {
      if (recorte) { g.save(); g.beginPath(); g.rect(-60, -80, W + 120, recorte.y + 80); g.clip(); }
      dibujaPeach(); if (mio) { pegar(capaBrazos); anclas(T0); if (item && ancla) pintaMano(); }
      if (recorte) g.restore();
    };
    if (pelota.estado === 'agarrada') { peach(); dibujaPelota(); } else { dibujaPelota(); peach(); }
    ctx.peach = ancla ? { x: ancla.cintura.x, pies: ancla.pies, cabeza: ancla.cabeza.y } : { x: mono.x, pies: S + 3 - (mono.alto || 0), cabeza: mono.hy - 14 };
    L.frente?.(g, W, H, S, e, ctx, Y);
    pintaDibujos(true); M.pintaBichos(g, 'frente', M.t); M.pintaFx(g);
    const [osc, tono] = L.luz(W, H, S, e, ctx, Y); M.pintaLuces(g, W, H, osc, tono);
    M.pintaPantalla(g, W, H, { x: ctx.peach.x, y: (ctx.peach.cabeza + ctx.peach.pies) / 2 - 8 });
    g.setTransform(ZOOM, 0, 0, ZOOM, 0, 0);
    if (trans) { const k = trans.t < 0.42 ? 1 - trans.t / 0.42 : (trans.t - 0.42) / 0.42; M.iris(g, W, H, ctx.peach.x, (ctx.peach.cabeza + ctx.peach.pies) / 2, Math.hypot(W, H) * Math.max(0, Math.min(1, k))); }
  }

  // ---------- botones: lugar (arriba a la derecha), funciones ✨ y dado 🎲 ----------
  function pintaBoton() { const L = P.LUGARES[lugar], b = $('lugar'); if (b) b.textContent = `${L.emoji} ${L.corto} ▾`; }
  function pintaMenu() {
    const menu = $('lugares'); menu.replaceChildren();
    for (const k of ORDENL) {
      const L = P.LUGARES[k], bt = document.createElement('button'); bt.type = 'button'; bt.textContent = `${L.emoji}  ${L.corto}`; if (k === lugar) bt.className = 'ya';
      bt.onclick = () => { menu.hidden = true; audio(); ultimoTrato = reloj; pedir([{ lugar: k, veces: 1 }]); }; menu.append(bt);
    }
    const mu = document.createElement('button'); mu.type = 'button'; mu.className = 'chico';
    const txt = () => { mu.textContent = musicaOn ? '🎵 Música: sí' : '🔇 Música: no'; }; txt();
    mu.onclick = () => { audio(); musicaOn = !musicaOn; guarda('peach-musica', musicaOn ? '1' : '0'); musica(null); txt(); }; menu.append(mu);
  }
  function pintaHoja() {
    const L = P.LUGARES[lugar], chips = $('chips'), lista = P.FUNCIONES[lugar]; $('hojaT').textContent = `${L.emoji} ${lista.length} cosas para hacer en ${L.corto.toLowerCase()}`; chips.replaceChildren();
    for (const f of lista) { const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = `${f[1]} ${f[2]}`; bt.onclick = () => { $('hoja').hidden = true; audio(); apunta(`${f[1]} ${f[2]}`, true); ultimoTrato = reloj; pedir([{ fn: f[0], veces: 1 }]); }; chips.append(bt); }
  }
  function montarUI() {
    const b = $('lugar'), menu = $('lugares'), hoja = $('hoja'); if (!b) return;
    b.onclick = (e) => { e.stopPropagation(); audio(); menu.hidden = !menu.hidden; hoja.hidden = true; if (!menu.hidden) pintaMenu(); sfx(menu.hidden ? 'cerrar' : 'abrir'); };
    $('magia').onclick = (e) => { e.stopPropagation(); audio(); hoja.hidden = !hoja.hidden; menu.hidden = true; if (!hoja.hidden) pintaHoja(); sfx(hoja.hidden ? 'cerrar' : 'abrir'); };
    $('dado').onclick = (e) => { e.stopPropagation(); audio(); const f = al(P.FUNCIONES[lugar]); apunta(`🎲 ${f[1]} ${f[2]}`, true); ultimoTrato = reloj; sfx('xilofono'); pedir([{ fn: f[0], veces: 1 }]); };
    $('cerrarHoja').onclick = () => { hoja.hidden = true; };
    document.addEventListener('pointerdown', (e) => { if (!menu.contains(e.target) && !b.contains(e.target)) menu.hidden = true; if (!hoja.contains(e.target) && !$('magia').contains(e.target)) hoja.hidden = true; }, true);
    pintaBoton();
  }
  montarUI();

  window.LUGAR = {
    medida, pinta, entiende, marcas, arregla, paso, directo, ocio, prefijo, toque, desCamara, bote, fisicaPelota, voz, vozCel, despierta, musica, abortar, s, sonidos: () => { if (despierto) sonidos(); },
    ocupado: () => enGuion || !!trans, sostiene: () => !!item, sombra: () => C[lugar].sombra || 'rgba(0,0,0,.25)',
    sinSombra: () => !!(recorte || mono.enCama || mono.enterrado || mono.enMar || mono.enAlberca || mono.columpio),
    pelota: () => C[lugar].pelota, fisica: () => PB(), get id() { return lugar; }, hacer: (id) => pedir([{ fn: id, veces: 1 }]),
    // corre un guion suelto (comer algo de la mochila, etc.) aquí mismo, sin buscarlo en los cuartos
    correr: (f) => { abortar(); const mi = turno; enGuion = true; correr(f, '', mi, false).catch((e) => console.warn('Peach guion', f[0], e)).finally(() => { if (mi === turno && enGuion) terminar(false); }); },
  };
})();
