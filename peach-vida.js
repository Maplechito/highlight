// 🍌❤️⚡ Peach tiene hambre, energía y salud. Bajan con el tiempo (aunque cierres la app) y suben con lo que hace:
// comer en la cocina, dormir en su cama, bañarse o tomar medicina en el baño. Si está mal, lo dice y se le nota.
(() => {
  'use strict';
  const K = 'peach-vida', $ = (id) => document.getElementById(id), lim = (x) => Math.max(0, Math.min(100, x)), al = (l) => l[Math.floor(Math.random() * l.length)];
  const lee = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch { return null; } };
  const v = Object.assign({ hambre: 80, energia: 85, salud: 95, t: Date.now() }, lee() || {});
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify(v)); } catch { /* sin espacio */ } };

  // cuánto baja por minuto: lleno a vacío en ~12 h, energía en ~15 h; la salud baja solo si tiene hambre o está agotado
  function pasa(min) {
    v.hambre = lim(v.hambre - min / 7.2);
    v.energia = lim(v.energia - min / 9);
    const mal = (v.hambre < 20 ? 1 : 0) + (v.energia < 15 ? 1 : 0);
    v.salud = lim(v.salud + (mal ? (-min / 14) * mal : min / 40));
  }
  pasa(Math.min(3 * 24 * 60, Math.max(0, (Date.now() - v.t) / 60000))); v.t = Date.now(); guarda();

  // ---------- lo que hace cada cosa ----------
  // [hambre, energía, salud] por id de función u orden (las de los cuartos nuevos y algunas de siempre)
  const EF = {
    come: [14, 0, 1], duerme: [0, 22, 2], baila: [0, -3, 1], corre: [0, -3, 1], salta: [0, -2, 0], vueltas: [0, -2, 0],
    cama_dormir: [0, 45, 4], siesta: [0, 25, 2], helado: [10, 0, 0], agua_deportiva: [3, 4, 1],
  };
  const comida = (g) => /p:comer|s:comer/.test(g), bebida = (g) => /p:beber/.test(g);
  const activo = /p:(patada|lagartijas|cuerda|hula|trepar|surf|bici|chilena|rabona|estirada|portero|caballito)|x:(resbaladilla|trampolin|alberca)|b:/;
  const calma = /p:(meditar|yoga|sentado|acostado|leer|sentado_tele)|ronquido/;
  function efecto(id, guion = '', propio) {
    let e = propio || EF[id];
    if (!e) {
      if (comida(guion)) e = [13, 1, 1];
      else if (bebida(guion)) e = [4, 1, 1];
      else if (/ronquido|h:duerme/.test(guion)) e = [0, 18, 1];
      else if (calma.test(guion)) e = [0, 3, 0];
      else if (activo.test(guion)) e = [-1, -4, 1];
      else e = [0, -1, 0];
    }
    const antes = { ...v };
    v.hambre = lim(v.hambre + e[0]); v.energia = lim(v.energia + e[1]); v.salud = lim(v.salud + e[2]);
    guarda(); pinta(antes);
  }

  // ---------- quejas y reacciones ----------
  let ultimaQueja = Date.now() - 60000;
  const QUEJA = {
    hambre: ['Humano… tengo hambre. ¿Vamos a la cocina? 🍌', 'Mi panza está haciendo ruidos raros… creo que tengo hambre.', '¿Ya es hora de comer? Porque mi panza dice que sí.', 'Estoy triste… tengo mucha hambre 😢'],
    energia: ['Estoy muy cansado… ¿me llevas a mi cama? 😴', '*bostezo* Creo que necesito una siesta.', 'Se me cierran los ojitos… tengo sueño.'],
    salud: ['No me siento bien… me duele la panza 🤒 ¿Me das medicina? Está en el baño.', 'Estoy malito… creo que necesito un baño y descansar.', 'Brr… me siento mal. ¿Me cuidas?'],
  };
  function quejarse() {
    if (window.HISTORIA_ON || document.hidden || Date.now() - ultimaQueja < 150000) return;
    if (window.LUGAR?.ocupado?.() || (typeof window.di !== 'function')) return;
    const k = v.salud < 30 ? 'salud' : v.hambre < 22 ? 'hambre' : v.energia < 18 ? 'energia' : null; if (!k) return;
    ultimaQueja = Date.now(); try { window.di(al(QUEJA[k])); } catch { /* nada */ }
    pinta(null, k);
  }
  function estado() {
    const n = (x) => Math.round(x), cosas = [];
    if (v.hambre < 22) cosas.push('tengo mucha hambre'); else if (v.hambre < 50) cosas.push('ya me está dando hambre'); else if (v.hambre > 85) cosas.push('estoy llenito');
    if (v.energia < 18) cosas.push('estoy agotado'); else if (v.energia < 45) cosas.push('tengo un poco de sueño'); else if (v.energia > 80) cosas.push('tengo mucha energía');
    if (v.salud < 30) cosas.push('me siento malito'); else if (v.salud < 60) cosas.push('no me siento al cien'); else cosas.push('estoy sano');
    return `${cosas.join(', ').replace(/^./, (c) => c.toUpperCase())}. 🍌 ${n(v.hambre)}% · ⚡ ${n(v.energia)}% · ❤️ ${n(v.salud)}%`;
  }

  // ---------- barritas en pantalla ----------
  const css = document.createElement('style');
  css.textContent = `#vida{position:absolute;left:10px;top:calc(110px + env(safe-area-inset-top));z-index:1;display:grid;gap:3px;background:rgba(255,255,255,.92);border:3px solid #3b2314;border-radius:12px;padding:5px 6px;box-shadow:0 3px 0 #3b2314;cursor:pointer;width:64px}
#vida div{display:flex;align-items:center;gap:3px;font:800 10px system-ui;color:#3b2314}
#vida i{flex:1;height:7px;border-radius:4px;background:#e9dcc8;overflow:hidden;display:block;position:relative}
#vida i b{position:absolute;left:0;top:0;bottom:0;border-radius:4px;transition:width .6s}
#vida.mal{animation:vidaLate 1s ease-in-out infinite}
@keyframes vidaLate{50%{transform:scale(1.07)}}
#vidaHoja{position:absolute;left:10px;top:calc(190px + env(safe-area-inset-top));z-index:4;width:min(290px,calc(100% - 20px));background:#fffaf0;border:3px solid #3b2314;border-radius:16px;padding:12px;box-shadow:0 6px 0 rgba(59,35,20,.35);color:#3b2314;font:600 13.5px system-ui}
#vidaHoja[hidden]{display:none}#vidaHoja h3{margin:0 0 6px;font-size:16px}#vidaHoja p{margin:4px 0}
#vidaHoja .b{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#vidaHoja .b button{font-size:12.5px;padding:7px 9px}
.vidaMas{position:absolute;z-index:5;font:900 15px system-ui;pointer-events:none;animation:vidaMas 1.4s ease-out forwards;text-shadow:0 2px 0 #fff}
@keyframes vidaMas{to{transform:translateY(-36px);opacity:0}}`;
  document.head.append(css);
  const caja = document.createElement('div'); caja.id = 'vida'; caja.title = 'Cómo está Peach';
  caja.innerHTML = '<div>🍌<i><b id="vH"></b></i></div><div>⚡<i><b id="vE"></b></i></div><div>❤️<i><b id="vS"></b></i></div>';
  const hoja = document.createElement('div'); hoja.id = 'vidaHoja'; hoja.hidden = true;
  const col = (x) => (x < 22 ? '#e8473b' : x < 50 ? '#f5a524' : '#3fbf5a');
  function pinta(antes, mal) {
    if (!$('vH')) return;
    for (const [id, k] of [['vH', 'hambre'], ['vE', 'energia'], ['vS', 'salud']]) { const b = $(id); b.style.width = v[k] + '%'; b.style.background = col(v[k]); }
    caja.classList.toggle('mal', v.hambre < 22 || v.energia < 18 || v.salud < 30);
    if (antes) for (const [k, e] of [['hambre', '🍌'], ['energia', '⚡'], ['salud', '❤️']]) { const d = Math.round(v[k] - antes[k]); if (Math.abs(d) >= 2) flota(`${d > 0 ? '+' : ''}${d} ${e}`, d > 0 ? '#1f8a3a' : '#c0392b'); }
    if (!hoja.hidden) pintaHoja();
  }
  let flotan = 0;
  function flota(txt, c) { const s = document.createElement('div'); s.className = 'vidaMas'; s.textContent = txt; s.style.color = c; s.style.left = '78px'; s.style.top = `calc(${112 + (flotan++ % 3) * 16}px + env(safe-area-inset-top))`; $('caja')?.append(s); setTimeout(() => s.remove(), 1500); }
  const ve = (k) => { hoja.hidden = true; try { window.pedir?.([{ lugar: k, veces: 1 }]); } catch { /* nada */ } };
  function pintaHoja() {
    const n = (x) => Math.round(x), barra = (e, nom, x) => `<p>${e} <b>${nom}:</b> ${n(x)}% <span style="display:inline-block;width:90px;height:8px;border-radius:4px;background:#e9dcc8;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${x}%;background:${col(x)}"></span></span></p>`;
    hoja.innerHTML = `<h3>🐵 Cómo está Peach</h3>${barra('🍌', 'Panza', v.hambre)}${barra('⚡', 'Energía', v.energia)}${barra('❤️', 'Salud', v.salud)}<p style="opacity:.8;margin-top:8px">«${estado().split('.')[0]}.»</p>
<p style="font-size:12px;opacity:.7">Come en la 🍳 cocina, duerme en la 🛏️ habitación y se cura en el 🛁 baño. Jugar mucho lo cansa.</p>
<div class="b"><button data-k="cocina">🍳 A comer</button><button data-k="habitacion">🛏️ A dormir</button><button data-k="bano">🛁 Al baño</button><button data-k="x">✕</button></div>`;
    hoja.querySelectorAll('button').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); try { window.audio?.(); } catch { /* nada */ } if (b.dataset.k === 'x') { hoja.hidden = true; return; } ve(b.dataset.k); }; });
  }
  caja.onclick = (e) => { e.stopPropagation(); hoja.hidden = !hoja.hidden; if (!hoja.hidden) pintaHoja(); try { window.SFX?.play(hoja.hidden ? 'cerrar' : 'abrir'); } catch { /* nada */ } };
  document.addEventListener('pointerdown', (e) => { if (!hoja.contains(e.target) && !caja.contains(e.target)) hoja.hidden = true; }, true);

  function montar() {
    const c = $('caja'); if (!c) return setTimeout(montar, 300);
    c.append(caja, hoja); pinta();
    // Peach contesta cómo está, sin esperar a la compu
    const L = window.LUGAR;
    if (L && !L._vida) {
      L._vida = true;
      const dir = L.directo, pre = L.prefijo;
      L.directo = (t) => {
        if (/(tienes|tiene|traes) hambre|como (estas|te sientes)|te sientes bien|tu (salud|energia|panza)|(estas|andas) (cansado|enfermo|malito)|tienes sueno|como esta tu/.test(t)) { try { window.apunta?.(t, true); } catch { /* nada */ } window.di(estado()); return true; }
        return dir(t);
      };
      L.prefijo = () => `${pre()}[Peach: panza ${Math.round(v.hambre)}%, energía ${Math.round(v.energia)}%, salud ${Math.round(v.salud)}%] `;
    }
    // las órdenes de siempre (come, duerme, baila…) también cuentan
    if (typeof window.hacer === 'function' && !window.hacer._vida) { const h = window.hacer; window.hacer = function (a, callado) { try { if (EF[a]) efecto(a); } catch { /* nada */ } return h.apply(this, arguments); }; window.hacer._vida = true; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  setInterval(() => { pasa((Date.now() - v.t) / 60000); v.t = Date.now(); guarda(); pinta(); quejarse(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pasa((Date.now() - v.t) / 60000); v.t = Date.now(); guarda(); pinta(); } });

  window.PEACH_VIDA = { hizo: efecto, estado, get v() { return { ...v }; }, poner: (k, x) => { v[k] = lim(x); guarda(); pinta(); }, EF };
})();
