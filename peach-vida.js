// 🍌⚡❤️🧼 Peach tiene hambre, energía, salud y limpieza. Bajan con el tiempo (aunque cierres la app) y suben con lo que hace.
// 🪙 Monedas: se ganan en los minijuegos (fácil 1, medio 2, difícil 5) y se gastan en la 🏪 tiendita: comida, pociones y jabones.
// 🎒 Mochila: lo que compras se guarda y se usa cuando quieras. 🛁 Baño: tú lo tallas con el jabón hasta que quede limpio.
(() => {
  'use strict';
  const K = 'peach-vida', $ = (id) => document.getElementById(id), lim = (x) => Math.max(0, Math.min(100, x)), al = (l) => l[Math.floor(Math.random() * l.length)];
  const lee = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch { return null; } };
  const v = Object.assign({ hambre: 80, energia: 85, salud: 95, limpieza: 90, monedas: 5, inv: {}, jabon: null, t: Date.now() }, lee() || {});
  v.inv = v.inv || {}; v.ropa = v.ropa || {}; v.puesto = v.puesto || {};
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify(v)); } catch { /* sin espacio */ } };
  const sfx = (n, op) => { try { window.SFX?.play(n, op); } catch { /* sin sonido */ } };
  const habla = (t) => { try { window.di?.(t); } catch { /* nada */ } };

  // ---------- lo que hay en la tiendita ----------
  // tipo: comida (se la come), pocion (se la toma), jabon (se usa al bañarlo). ef = [hambre, energía, salud, limpieza]
  const TIENDA = [
    { id: 'platano', tipo: 'comida', e: '🍌', n: 'Plátano', d: 'Su comida favorita del universo', p: 3, it: 'platano', ef: [20, 2, 1, 0], dice: '¡Ñam! El plátano es la mejor comida del universo.' },
    { id: 'manzana', tipo: 'comida', e: '🍎', n: 'Manzana', d: 'Crujiente y sana', p: 3, it: 'manzana', ef: [14, 1, 5, 0], dice: 'Crunch. Una manzana al día y el doctor ni se entera.' },
    { id: 'durazno', tipo: 'comida', e: '🍑', n: 'Durazno', d: 'Dulcecito y jugoso', p: 3, it: 'durazno', ef: [13, 2, 3, 0], dice: '¡Qué dulce! Me escurre por la barbilla.' },
    { id: 'galleta', tipo: 'comida', e: '🍪', n: 'Galletas', d: 'Para el antojo', p: 4, it: 'galleta', ef: [10, 4, -1, 0], dice: 'Solo una. Bueno, dos. Bueno, tres.' },
    { id: 'sandwich', tipo: 'comida', e: '🥪', n: 'Sándwich', d: 'Llena mucho la panza', p: 6, it: 'sandwich', ef: [30, 3, 2, 0], dice: 'Pan, plátano y más plátano. Receta secreta.' },
    { id: 'sandia', tipo: 'comida', e: '🍉', n: 'Sandía', d: 'Fresca para el calor', p: 6, it: 'sandia', ef: [18, 3, 3, -3], dice: '¡Qué jugosa! Me escurre por toda la cara.' },
    { id: 'coco', tipo: 'comida', e: '🥥', n: 'Coco', d: 'Agua de coco y pulpa', p: 6, it: 'coco', ef: [16, 6, 4, 0], dice: '¡Agua de coco! Me siento en la playa.' },
    { id: 'palomitas', tipo: 'comida', e: '🍿', n: 'Palomitas', d: 'Para ver una peli', p: 5, it: 'palomitas', ef: [12, 2, 0, -2], dice: '¡Pop, pop, pop! Las palomitas son maíz que se asustó.' },
    { id: 'helado', tipo: 'comida', e: '🍦', n: 'Helado', d: 'Se le congela el cerebro', p: 7, it: 'helado', ef: [12, 4, -1, -2], dice: '¡Brr! Se me congeló el cerebro.' },
    { id: 'pastel', tipo: 'comida', e: '🎂', n: 'Pastel', d: 'Para celebrar', p: 12, it: 'pastel', ef: [28, 8, 0, -3], dice: '¡Pastel! ¿Es mi cumpleaños? No importa, ¡a comer!' },
    { id: 'racimo', tipo: 'comida', e: '🍌', n: 'Racimo de plátanos', d: 'Llena la panza al tope', p: 10, it: 'platano', ef: [60, 6, 4, 0], dice: '¡Un racimo entero! Este es el mejor día de mi vida.' },
    { id: 'pocion', tipo: 'pocion', e: '❤️', n: 'Poción de salud', d: '+40 de salud', p: 15, it: 'frasco', ef: [0, 0, 40, 0], dice: '¡Guácala! Pero ya me siento mucho mejor.' },
    { id: 'superpocion', tipo: 'pocion', e: '💖', n: 'Súper poción', d: 'Salud al cien y +20 energía', p: 35, it: 'frasco', ef: [0, 20, 100, 0], dice: '¡Wow! Me siento como un súper mono.' },
    { id: 'energia', tipo: 'pocion', e: '⚡', n: 'Bebida de energía', d: '+35 de energía', p: 12, it: 'botella', ef: [2, 35, 0, 0], dice: '¡Ya desperté! ¡Tengo energía para mil juegos!' },
    { id: 'te', tipo: 'pocion', e: '🍵', n: 'Té de manzanilla', d: '+15 energía y +10 salud', p: 8, it: 'taza', ef: [2, 15, 10, 0], dice: 'Mmm, calientito. Como el que hace Oldo.' },
    { id: 'jabon_platano', tipo: 'jabon', e: '🧼', n: 'Jabón de plátano', d: 'Limpio el doble de tiempo (1 día)', p: 12, x: 2, col: ['#fff3a8', '#ffe14d', '#fffbe0'], dice: 'Huelo a plátano. O sea, huelo perfecto.' },
    { id: 'jabon_flores', tipo: 'jabon', e: '🌸', n: 'Jabón de flores', d: 'Limpio el doble y +15 de salud', p: 18, x: 2, salud: 15, col: ['#ffd0e6', '#ff9fc9', '#fff0f7'], dice: 'Huelo a jardín. Las abejas me van a perseguir.' },
    { id: 'jabon_arcoiris', tipo: 'jabon', e: '🫧', n: 'Jabón arcoíris', d: 'Burbujas de colores; limpio el triple (1 día)', p: 30, x: 3, col: ['#ff9fc9', '#9fe3ff', '#c8ff9f', '#fff3a8', '#d7b8ff'], dice: '¡Burbujas de colores! Soy un mono arcoíris.' },
    // 👕 ropa: se compra una vez y se queda; cuesta caro para que valga la pena jugar mucho
    { id: 'gorra', tipo: 'ropa', lugar: 'cabeza', e: '🧢', n: 'Gorra roja', d: 'Para verse deportista', p: 40, dice: '¡Me veo muy deportista!' },
    { id: 'mono', tipo: 'ropa', lugar: 'cabeza', e: '🎀', n: 'Moño rosa', d: 'Coqueto y bonito', p: 35, dice: '¡Qué bonito moño! Me siento muy elegante.' },
    { id: 'lentes', tipo: 'ropa', lugar: 'cara', e: '🕶️', n: 'Lentes de sol', d: 'El mono más cool del mundo', p: 60, dice: 'Ahora soy el mono más cool del mundo.' },
    { id: 'audifonos', tipo: 'ropa', lugar: 'cabeza', e: '🎧', n: 'Audífonos', d: 'Para escuchar música todo el día', p: 80, dice: '¡Música todo el día! Esto suena increíble.' },
    { id: 'vaquero', tipo: 'ropa', lugar: 'cabeza', e: '🤠', n: 'Sombrero vaquero', d: 'Yiijaa', p: 100, dice: '¡Yiijaa! Soy el vaquero más peludo del oeste.' },
    { id: 'capa', tipo: 'ropa', lugar: 'espalda', e: '🦸', n: 'Capa de héroe', d: 'Ondea cuando camina', p: 150, dice: '¡Súper Peach al rescate!' },
    { id: 'corona', tipo: 'ropa', lugar: 'cabeza', e: '👑', n: 'Corona de oro', d: 'Solo para los que juegan muchísimo', p: 250, dice: '¡Una corona! Ahora soy el rey de los plátanos.' },
  ];
  const DEF = Object.fromEntries(TIENDA.map((x) => [x.id, x]));
  const JABON0 = { id: 'normal', e: '🧴', n: 'Jabón normal', x: 1, col: ['#ffffff', '#e8f6ff', '#d6efff'] };

  // ---------- cuánto baja por minuto ----------
  // lleno a vacío en ~12 h, energía en ~15 h, limpieza en ~10 h (más lento con jabón especial); la salud baja si está mal
  function pasa(min) {
    const x = v.jabon && v.jabon.hasta > Date.now() ? v.jabon.x : 1;
    v.hambre = lim(v.hambre - min / 7.2);
    v.energia = lim(v.energia - min / 9);
    v.limpieza = lim(v.limpieza - min / (6 * x));
    const mal = (v.hambre < 20 ? 1 : 0) + (v.energia < 15 ? 1 : 0) + (v.limpieza < 15 ? 1 : 0);
    v.salud = lim(v.salud + (mal ? (-min / 14) * mal : min / 40));
    if (v.jabon && v.jabon.hasta < Date.now()) v.jabon = null;
  }
  pasa(Math.min(3 * 24 * 60, Math.max(0, (Date.now() - v.t) / 60000))); v.t = Date.now(); guarda();

  // ---------- lo que hace cada cosa ----------
  // [hambre, energía, salud, limpieza] por id de función u orden
  const EF = {
    come: [14, 0, 1, 0], duerme: [0, 22, 2, 0], baila: [0, -3, 1, -2], corre: [0, -3, 1, -3], salta: [0, -2, 0, -1], vueltas: [0, -2, 0, -1],
    cama_dormir: [0, 45, 4, 0], rec_dormir: [-2, 45, 4, 0], siesta: [0, 25, 2, 0], helado: [10, 0, 0, 0], agua_deportiva: [3, 4, 1, 0],
    ban_banarse: [0, 6, 10, 70], ban_ducha: [0, 5, 6, 50], ban_manos: [0, 0, 3, 8], ban_dientes: [0, 0, 5, 6], ban_secarse: [0, 0, 1, 3], ban_peinarse: [0, 0, 1, 4],
  };
  const comida = (g) => /p:comer|s:comer/.test(g), bebida = (g) => /p:beber/.test(g);
  const activo = /p:(patada|lagartijas|cuerda|hula|trepar|surf|bici|chilena|rabona|estirada|portero|caballito|taquito|saque)|x:(resbaladilla|trampolin|alberca)|b:/;
  const calma = /p:(meditar|yoga|sentado|acostado|leer|sentado_tele)|ronquido/;
  let ultimaMoneda = 0;
  function efecto(id, guion = '', propio) {
    let e = EF[id] || propio;
    if (!e) {
      if (comida(guion)) e = [13, 1, 1, -1];
      else if (bebida(guion)) e = [4, 1, 1, 0];
      else if (/ronquido|h:duerme/.test(guion)) e = [0, 18, 1, 0];
      else if (calma.test(guion)) e = [0, 3, 0, 0];
      else if (activo.test(guion)) e = [-1, -4, 1, -5];
      else e = [0, -1, 0, 0];
    }
    if (e.length < 4) e = [...e, activo.test(guion) ? -5 : comida(guion) ? -1 : 0];
    const antes = { ...v };
    v.hambre = lim(v.hambre + e[0]); v.energia = lim(v.energia + e[1]); v.salud = lim(v.salud + e[2]); v.limpieza = lim(v.limpieza + e[3]);
    if (id === 'arc_moneda' && Date.now() - ultimaMoneda > 4 * 60000) { ultimaMoneda = Date.now(); monedas(1); }
    guarda(); pinta(antes);
  }
  function monedas(n, x, y) {
    v.monedas = Math.max(0, (v.monedas || 0) + n); guarda(); pinta();
    if (n > 0) { flota(`+${n} 🪙`, '#b8860b'); sfx('ding'); }
    const m = $('vMon'); if (m) { m.classList.remove('brinca'); void m.offsetWidth; m.classList.add('brinca'); }
  }

  // ---------- quejas y reacciones ----------
  let ultimaQueja = Date.now() - 60000;
  const QUEJA = {
    hambre: ['Humano… tengo hambre. ¿Vamos a la cocina? 🍌', 'Mi panza está haciendo ruidos raros… creo que tengo hambre.', '¿Ya es hora de comer? Porque mi panza dice que sí.', 'Estoy triste… tengo mucha hambre 😢'],
    energia: ['Estoy muy cansado… ¿me llevas a mi cama? 😴', '*bostezo* Creo que necesito una siesta.', 'Se me cierran los ojitos… tengo sueño.'],
    salud: ['No me siento bien… me duele la panza 🤒 ¿Me das medicina? Está en el baño.', 'Estoy malito… creo que necesito un baño y descansar.', 'Brr… me siento mal. ¿Me cuidas?'],
    limpieza: ['Huelo raro… creo que necesito un baño 🛁', 'Ya hasta las moscas me siguen. ¿Me bañas?', 'Estoy todo lleno de lodo… ¿me tallas con jabón?'],
  };
  function quejarse() {
    if (window.HISTORIA_ON || document.hidden || Date.now() - ultimaQueja < 150000 || window.JUEGOS?.abierto || !banoUI.hidden) return;
    if (window.LUGAR?.ocupado?.() || (typeof window.di !== 'function')) return;
    const k = v.salud < 30 ? 'salud' : v.hambre < 22 ? 'hambre' : v.energia < 18 ? 'energia' : v.limpieza < 20 ? 'limpieza' : null; if (!k) return;
    ultimaQueja = Date.now(); habla(al(QUEJA[k]));
    pinta(null, k);
  }
  // lo que dice en voz (grabado): lo más importante de cómo está
  function estadoVoz() {
    if (v.salud < 30) return 'Me siento malito.'; if (v.hambre < 22) return 'Tengo mucha hambre.'; if (v.energia < 18) return 'Estoy agotado.'; if (v.limpieza < 25) return 'Necesito un baño.';
    if (v.hambre < 50) return 'Ya me está dando hambre.'; if (v.energia < 45) return 'Tengo un poco de sueño.'; if (v.salud < 60) return 'No me siento al cien.';
    return 'Estoy al cien, humano.';
  }
  function estado() {
    const n = (x) => Math.round(x), cosas = [];
    if (v.hambre < 22) cosas.push('tengo mucha hambre'); else if (v.hambre < 50) cosas.push('ya me está dando hambre'); else if (v.hambre > 85) cosas.push('estoy llenito');
    if (v.energia < 18) cosas.push('estoy agotado'); else if (v.energia < 45) cosas.push('tengo un poco de sueño'); else if (v.energia > 80) cosas.push('tengo mucha energía');
    if (v.limpieza < 25) cosas.push('necesito un baño'); else if (v.limpieza > 85) cosas.push('estoy limpiecito');
    if (v.salud < 30) cosas.push('me siento malito'); else if (v.salud < 60) cosas.push('no me siento al cien'); else cosas.push('estoy sano');
    return `${cosas.join(', ').replace(/^./, (c) => c.toUpperCase())}. 🍌 ${n(v.hambre)}% · ⚡ ${n(v.energia)}% · ❤️ ${n(v.salud)}% · 🧼 ${n(v.limpieza)}%`;
  }

  // ---------- estilos ----------
  const css = document.createElement('style');
  css.textContent = `#vida{position:absolute;left:10px;top:calc(110px + env(safe-area-inset-top));z-index:1;display:grid;gap:3px;background:rgba(255,255,255,.92);border:3px solid #3b2314;border-radius:12px;padding:5px 6px;box-shadow:0 3px 0 #3b2314;cursor:pointer;width:86px}
#vida u{text-decoration:none;font:800 9px system-ui;min-width:24px;text-align:right}
#vida div{display:flex;align-items:center;gap:3px;font:800 10px system-ui;color:#3b2314}
#vida i{flex:1;height:7px;border-radius:4px;background:#e9dcc8;overflow:hidden;display:block;position:relative}
#vida i b{position:absolute;left:0;top:0;bottom:0;border-radius:4px;transition:width .6s}
#vida .mon{justify-content:center;margin-top:2px;background:#ffe9a8;border-radius:8px;padding:2px 0;font:900 11px system-ui}
#vida .mon.brinca{animation:vMon .5s}@keyframes vMon{40%{transform:scale(1.35)}}
#vida.mal{animation:vidaLate 1s ease-in-out infinite}
@keyframes vidaLate{50%{transform:scale(1.07)}}
#vidaHoja{position:absolute;left:10px;top:calc(200px + env(safe-area-inset-top));z-index:4;width:min(300px,calc(100% - 20px));background:#fffaf0;border:3px solid #3b2314;border-radius:16px;padding:12px;box-shadow:0 6px 0 rgba(59,35,20,.35);color:#3b2314;font:600 13.5px system-ui}
#vidaHoja[hidden]{display:none}#vidaHoja h3{margin:0 0 6px;font-size:16px}#vidaHoja p{margin:4px 0}
#vidaHoja .b{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#vidaHoja .b button{font-size:12.5px;padding:7px 9px}
.vidaMas{position:absolute;z-index:5;font:900 15px system-ui;pointer-events:none;animation:vidaMas 1.4s ease-out forwards;text-shadow:0 2px 0 #fff}
@keyframes vidaMas{to{transform:translateY(-36px);opacity:0}}
#tienda,#banoTu{position:fixed;inset:0;z-index:62;display:flex;flex-direction:column;color:#3b2314;font-family:system-ui;-webkit-user-select:none;user-select:none}
#tienda{background:linear-gradient(#ffe7c2,#ffd3a1)}
#tienda[hidden],#banoTu[hidden]{display:none}
#tienda .tBar,#banoTu .tBar{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px}
#tienda button,#banoTu button{all:unset;cursor:pointer;box-sizing:border-box;background:#fff3d6;color:#3b2314;border:3px solid #3b2314;border-radius:12px;padding:7px 11px;font:800 13px system-ui;box-shadow:0 3px 0 #3b2314;text-align:center;touch-action:manipulation}
#tienda button:active,#banoTu button:active{transform:translateY(2px);box-shadow:0 1px 0 #3b2314}
#tienda button[disabled]{opacity:.45}
#tienda h1,#banoTu h1{flex:1;margin:0;font:900 18px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tienda .tMon{background:#ffe14d;border:3px solid #3b2314;border-radius:12px;padding:5px 10px;font:900 15px system-ui;box-shadow:0 3px 0 #3b2314}
#tienda .toldo{height:22px;background:repeating-linear-gradient(90deg,#e8473b 0 26px,#fff 26px 52px);border-bottom:3px solid #3b2314;border-radius:0 0 14px 14px;margin:0 6px}
#tienda .tPeach{display:flex;align-items:center;gap:8px;padding:8px 12px}
#tienda .tPeach b{font-size:34px}#tienda .tPeach div{background:#fff;border:3px solid #3b2314;border-radius:14px;padding:6px 10px;font:700 13.5px system-ui}
#tienda .tTabs{display:flex;gap:6px;padding:0 10px 8px;overflow-x:auto}
#tienda .tTabs button.on{background:#3b2314;color:#ffe9bd}
#tienda .tLista{flex:1;overflow:auto;padding:4px 10px calc(16px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px;align-content:start}
#tienda .tIt{background:#fffaf0;border:3px solid #3b2314;border-radius:16px;padding:9px;display:flex;flex-direction:column;gap:4px;box-shadow:0 4px 0 rgba(59,35,20,.3)}
#tienda .tIt b{font-size:30px}#tienda .tIt span{font:900 13.5px system-ui}#tienda .tIt small{font:600 11.5px system-ui;opacity:.75;min-height:28px}
#tienda .tIt .fila{display:flex;align-items:center;justify-content:space-between;gap:6px}
#tienda .tIt .p{font:900 14px system-ui}
#tienda .vacio{grid-column:1/-1;text-align:center;opacity:.7;font-weight:700;padding:30px}
#banoTu{background:linear-gradient(#cdeffd,#9fd9f0)}
#banoTu .bZona{flex:1;min-height:0;position:relative;touch-action:none}
#banoTu canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#banoTu .bAbajo{display:flex;flex-direction:column;gap:8px;align-items:center;padding:8px 10px calc(14px + env(safe-area-inset-bottom))}
#banoTu .bBarra{width:min(320px,90%);height:16px;border:3px solid #3b2314;border-radius:10px;background:#fff;overflow:hidden}
#banoTu .bBarra i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7ec8ff,#3fbf5a);transition:width .3s}
#banoTu .bJab{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
#banoTu .bJab button.on{background:#3b2314;color:#fff}
#banoTu .bDice{font:800 14px system-ui;text-align:center;min-height:20px}`;
  document.head.append(css);

  // ---------- barritas en pantalla ----------
  const caja = document.createElement('div'); caja.id = 'vida'; caja.title = 'Cómo está Peach';
  caja.innerHTML = '<div>🍌<i><b id="vH"></b></i><u id="vHp"></u></div><div>⚡<i><b id="vE"></b></i><u id="vEp"></u></div><div>❤️<i><b id="vS"></b></i><u id="vSp"></u></div><div>🧼<i><b id="vL"></b></i><u id="vLp"></u></div><div class="mon" id="vMon">🪙 0</div>';
  const hoja = document.createElement('div'); hoja.id = 'vidaHoja'; hoja.hidden = true;
  const col = (x) => (x < 22 ? '#e8473b' : x < 50 ? '#f5a524' : '#3fbf5a');
  const BARRAS = [['vH', 'hambre', '🍌', 'Panza'], ['vE', 'energia', '⚡', 'Energía'], ['vS', 'salud', '❤️', 'Salud'], ['vL', 'limpieza', '🧼', 'Limpieza']];
  function pinta(antes) {
    if (!$('vH')) return;
    for (const [id, k] of BARRAS) { const b = $(id); b.style.width = v[k] + '%'; $(id + 'p').textContent = Math.round(v[k]) + '%'; b.style.background = k === 'limpieza' && v[k] >= 50 ? '#4fb6ff' : col(v[k]); }
    $('vMon').textContent = `🪙 ${v.monedas}`;
    caja.classList.toggle('mal', v.hambre < 22 || v.energia < 18 || v.salud < 30 || v.limpieza < 20);
    if (antes) for (const [, k, e] of BARRAS) { const d = Math.round(v[k] - antes[k]); if (Math.abs(d) >= 2) flota(`${d > 0 ? '+' : ''}${d} ${e}`, d > 0 ? '#1f8a3a' : '#c0392b'); }
    if (!hoja.hidden) pintaHoja();
    if (!tienda.hidden) pintaTienda();
  }
  let flotan = 0;
  function flota(txt, c) { const s = document.createElement('div'); s.className = 'vidaMas'; s.textContent = txt; s.style.color = c; s.style.left = '78px'; s.style.top = `calc(${112 + (flotan++ % 4) * 16}px + env(safe-area-inset-top))`; $('caja')?.append(s); setTimeout(() => s.remove(), 1500); }
  const ve = (k) => { hoja.hidden = true; try { window.pedir?.([{ lugar: k, veces: 1 }]); } catch { /* nada */ } };
  function pintaHoja() {
    const n = (x) => Math.round(x), barra = (e, nom, x) => `<p>${e} <b>${nom}:</b> ${n(x)}% <span style="display:inline-block;width:86px;height:8px;border-radius:4px;background:#e9dcc8;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${x}%;background:${col(x)}"></span></span></p>`;
    const jab = v.jabon && v.jabon.hasta > Date.now() ? `<p style="font-size:12px">${DEF[v.jabon.id]?.e || '🧼'} Le dura el baño ×${v.jabon.x} (quedan ${Math.ceil((v.jabon.hasta - Date.now()) / 3600000)} h)</p>` : '';
    hoja.innerHTML = `<h3>🐵 Cómo está Peach</h3>${BARRAS.map(([, k, e, nom]) => barra(e, nom, v[k])).join('')}${jab}<p>🪙 <b>${v.monedas}</b> monedas</p><p style="opacity:.8;margin-top:6px">«${estado().split('.')[0]}.»</p>
<p style="font-size:12px;opacity:.7">Gana monedas en la 🕹️ sala de juegos (fácil 1, medio 2, difícil 5) y gástalas en la tiendita.</p>
<div class="b"><button data-k="cocina">🍳 A comer</button><button data-k="recamara">🛏️ A dormir</button><button data-k="banar">🛁 Bañarlo</button><button data-k="tienda">🏪 Tiendita</button><button data-k="mochila">🎒 Mochila</button><button data-k="x">✕</button></div>`;
    hoja.querySelectorAll('button').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); try { window.audio?.(); } catch { /* nada */ } const k = b.dataset.k; hoja.hidden = true; if (k === 'x') return; if (k === 'tienda') return abrirTienda('comida'); if (k === 'mochila') return abrirTienda('mochila'); if (k === 'banar') return irABanar(); ve(k); }; });
  }
  caja.onclick = (e) => { e.stopPropagation(); if (e.target.closest('#vMon')) { try { window.audio?.(); } catch { /* nada */ } return abrirTienda('comida'); } hoja.hidden = !hoja.hidden; if (!hoja.hidden) pintaHoja(); sfx(hoja.hidden ? 'cerrar' : 'abrir'); };
  document.addEventListener('pointerdown', (e) => { if (!hoja.contains(e.target) && !caja.contains(e.target)) hoja.hidden = true; }, true);

  // ======================= 🏪 TIENDITA Y 🎒 MOCHILA =======================
  const tienda = document.createElement('div'); tienda.id = 'tienda'; tienda.hidden = true;
  tienda.innerHTML = `<div class="tBar"><button class="tX">← Salir</button><h1>🧊 El refri-tiendita</h1><span class="tMon">🪙 0</span></div><div class="toldo"></div>
<div class="tPeach"><b>🐵</b><div class="tDice">¡Bienvenido! Todo fresquecito.</div></div>
<div class="tTabs"><button data-t="comida">🍌 Comida</button><button data-t="pocion">🧪 Pociones</button><button data-t="jabon">🧼 Jabones</button><button data-t="ropa">👕 Ropa</button><button data-t="mochila">🎒 Mochila</button></div><div class="tLista"></div>`;
  let tab = 'comida';
  const tDice = (t) => { tienda.querySelector('.tDice').textContent = t; try { window.vozPeach?.(t); } catch { /* nada */ } };
  function abrirTienda(t) { if (!tienda.isConnected) document.body.append(tienda); tab = t || 'comida'; tienda.hidden = false; sfx('abrir'); tDice(tab === 'mochila' ? '¿Qué sacamos de la mochila?' : al(['¡Bienvenido! Todo fresquecito.', '¿Qué se te antoja? Yo invito… bueno, tú invitas.', 'Los plátanos están en oferta. Siempre.'])); pintaTienda(); }
  function pintaTienda() {
    tienda.querySelector('.tMon').textContent = `🪙 ${v.monedas}`;
    tienda.querySelectorAll('.tTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    const L = tienda.querySelector('.tLista'); L.replaceChildren();
    if (tab === 'mochila') {
      const hay = TIENDA.filter((x) => v.inv[x.id] > 0);
      if (!hay.length) { L.innerHTML = '<div class="vacio">🎒 La mochila está vacía.<br>Compra algo en la tiendita.</div>'; return; }
      for (const x of hay) L.append(tarjeta(x, `×${v.inv[x.id]}`, x.tipo === 'jabon' ? '🛁 Bañarlo' : x.tipo === 'pocion' ? '🧪 Tomar' : '😋 Comer', () => usar(x.id)));
      return;
    }
    if (tab === 'ropa') {
      for (const x of TIENDA.filter((y) => y.tipo === 'ropa')) {
        const tiene = v.ropa[x.id], puesto = v.puesto[x.lugar] === x.id;
        L.append(tiene ? tarjeta(x, puesto ? '✅ Puesto' : '👕 Es tuyo', puesto ? 'Quitárselo' : 'Ponérselo', () => ponerRopa(x.id)) : tarjeta(x, `🪙 ${x.p}`, 'Comprar', () => comprar(x.id), v.monedas < x.p));
      }
      return;
    }
    for (const x of TIENDA.filter((y) => y.tipo === tab)) {
      const b = tarjeta(x, `🪙 ${x.p}`, 'Comprar', () => comprar(x.id), v.monedas < x.p);
      if (v.inv[x.id]) b.querySelector('small').textContent += ` · tienes ${v.inv[x.id]}`;
      L.append(b);
    }
  }
  function tarjeta(x, precio, txt, fn, off) {
    const d = document.createElement('div'); d.className = 'tIt';
    d.innerHTML = `<b>${x.e}</b><span>${x.n}</span><small>${x.d}</small><div class="fila"><span class="p">${precio}</span><button>${txt}</button></div>`;
    const b = d.querySelector('button'); if (off) b.disabled = true; b.onclick = (e) => { e.stopPropagation(); if (!b.disabled) fn(); };
    return d;
  }
  function comprar(id) {
    const x = DEF[id]; if (!x) return;
    if (v.monedas < x.p) { sfx('denegado'); tDice('No te alcanza… ¡gana monedas en la sala de juegos!'); return; }
    if (x.tipo === 'ropa') { if (v.ropa[id]) return; v.monedas -= x.p; v.ropa[id] = 1; v.puesto[x.lugar] = id; guarda(); sfx('fanfarria'); pinta(); tDice(x.dice); return; }
    v.monedas -= x.p; v.inv[id] = (v.inv[id] || 0) + 1; guarda(); sfx('ding'); pinta();
    tDice(al(['¡Lo guardé en la mochila!', '¡Gracias por su compra!', '¡Buena elección!']));
  }
  function ponerRopa(id) {
    const x = DEF[id]; if (!x || !v.ropa[id]) return;
    if (v.puesto[x.lugar] === id) { delete v.puesto[x.lugar]; sfx('pop'); tDice('Listo, me lo quité.'); } else { v.puesto[x.lugar] = id; sfx('magia'); tDice(x.dice); }
    guarda(); pinta();
  }
  function usar(id) {
    const x = DEF[id]; if (!x || !(v.inv[id] > 0)) return;
    if (x.tipo === 'jabon') { tienda.hidden = true; irABanar(id); return; }
    v.inv[id]--; guarda(); tienda.hidden = true; sfx('cerrar');
    const g = x.tipo === 'pocion'
      ? `i:${x.it}|p:beber:2|s:beber|i:-|fx:magia:10:cabeza|s:magia|d:${x.dice}`
      : `i:${x.it}|p:comer:2.5|s:comer:3:0.4|i:-|fx:corazones:4:cabeza|d:${x.dice}`;
    const ef = [...x.ef];
    try { window.LUGAR.correr([`usar_${id}`, x.e, x.n, '', g, ef]); } catch { efecto(`usar_${id}`, '', ef); habla(x.dice); }
  }
  tienda.querySelector('.tX').onclick = () => { tienda.hidden = true; sfx('cerrar'); try { window.callarPeach?.(); window.PEACH_ANIMO?.regreso?.(); } catch { /* nada */ } };
  tienda.querySelectorAll('.tTabs button').forEach((b) => { b.onclick = () => { tab = b.dataset.t; sfx('tic'); pintaTienda(); }; });

  // ======================= 🛁 BAÑARLO TÚ =======================
  const banoUI = document.createElement('div'); banoUI.id = 'banoTu'; banoUI.hidden = true;
  banoUI.innerHTML = `<div class="tBar"><button class="bX">← Salir</button><h1>🛁 Bañar a Peach</h1></div><div class="bZona"><canvas></canvas></div>
<div class="bAbajo"><div class="bDice">Talla con el jabón donde está sucio.</div><div class="bBarra"><i></i></div><div class="bJab"></div></div>`;
  const cvB = banoUI.querySelector('canvas'), gB = cvB.getContext('2d');
  let B = null;
  function irABanar(jab) {
    if (window.LUGAR?.id !== 'bano') { try { window.pedir?.([{ lugar: 'bano', veces: 1 }]); } catch { /* nada */ } setTimeout(() => banar(jab), 2600); } else banar(jab);
  }
  function banar(jab) {
    if (!banoUI.isConnected) document.body.append(banoUI);
    banoUI.hidden = false; sfx('agua'); try { window.callarPeach?.(); window.JUEGOS?.cargaPeach?.(); } catch { /* nada */ }
    const sucio = 100 - v.limpieza, n = Math.round(9 + sucio / 6);
    B = { jab: jab && v.inv[jab] > 0 ? jab : 'normal', manchas: [], burbujas: [], gotas: [], fase: 'tallar', x: -99, y: -99, abajo: false, t: 0, listo: 0, dicho: 0 };
    // manchas de lodo por todo el cuerpo (en coordenadas 0..1 del cuerpo de Peach)
    for (let i = 0; i < n; i++) B.manchas.push({ u: 0.12 + Math.random() * 0.5, w: 0.14 + Math.random() * 0.72, r: 0.045 + Math.random() * 0.05, a: 1, c: al(['#7a5230', '#6b4424', '#8f5c34', '#5e3b1c']) });
    pintaJabones(); dicho('¡Al agua! Talla donde veas lodo.'); requestAnimationFrame(cuadro);
  }
  function pintaJabones() {
    const z = banoUI.querySelector('.bJab'); z.replaceChildren();
    const lista = [JABON0, ...TIENDA.filter((x) => x.tipo === 'jabon' && v.inv[x.id] > 0)];
    for (const x of lista) { const b = document.createElement('button'); b.textContent = `${x.e} ${x.n}${x.id !== 'normal' ? ' ×' + v.inv[x.id] : ''}`; b.classList.toggle('on', B.jab === x.id); b.onclick = () => { if (B.fase !== 'tallar') return; B.jab = x.id; sfx('pop'); pintaJabones(); }; z.append(b); }
    if (!TIENDA.some((x) => x.tipo === 'jabon' && v.inv[x.id] > 0)) { const s = document.createElement('small'); s.style.cssText = 'font-weight:700;opacity:.7;align-self:center'; s.textContent = '🏪 Compra jabones especiales en la tiendita'; z.append(s); }
  }
  const dicho = (t) => { banoUI.querySelector('.bDice').textContent = t; try { window.vozPeach?.(t); } catch { /* nada */ } };
  const jabonDe = () => (B.jab === 'normal' ? JABON0 : DEF[B.jab]);
  function medidas() {
    const r = cvB.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (cvB.width !== Math.round(r.width * dpr) || cvB.height !== Math.round(r.height * dpr)) { cvB.width = Math.round(r.width * dpr); cvB.height = Math.round(r.height * dpr); }
    const W = cvB.width, H = cvB.height, alto = Math.min(H * 0.62, W * 0.78), cx = W / 2, pies = H * 0.84, bob = B ? Math.sin(B.t * 2.2) * 3 * dpr : 0;
    const q = window.JUEGOS?.mio?.p?.frente, cw = q ? q.c.width / q.c.height : 0.84;
    return { W, H, dpr, alto, cx, pies, x0: cx - (alto * cw) / 2, y0: pies - alto + bob, w: alto * cw, h: alto, bob };
  }
  const posB = (e) => { const r = cvB.getBoundingClientRect(), dpr = cvB.width / r.width; return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }; };
  cvB.addEventListener('pointerdown', (e) => { cvB.setPointerCapture?.(e.pointerId); B && (B.abajo = true, Object.assign(B, posB(e))); });
  // tallar: lo que limpia depende de cuánto mueves el jabón encima del lodo (no del tiempo)
  cvB.addEventListener('pointermove', (e) => {
    if (!B) return; const p = posB(e), m = B.m, ant = { x: B.x, y: B.y }; Object.assign(B, p);
    if (!B.abajo || B.fase !== 'tallar' || !m || ant.x < 0) return;
    const d = Math.hypot(p.x - ant.x, p.y - ant.y), brocha = m.h * 0.11; if (!d) return;
    for (const s of B.manchas) { const sx = m.x0 + s.w * m.w, sy = m.y0 + s.u * m.h; if (s.a > 0 && Math.hypot(p.x - sx, p.y - sy) < s.r * m.h + brocha) { s.a = Math.max(0, s.a - d / (m.h * 0.35)); B.tallo = true; } }
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) cvB.addEventListener(ev, () => { if (B) B.abajo = false; });
  banoUI.querySelector('.bX').onclick = () => { banoUI.hidden = true; B = null; sfx('cerrar'); };
  let tAnt = 0;
  function cuadro(t) {
    if (!B || banoUI.hidden) return;
    const dt = Math.min(0.05, (t - (tAnt || t)) / 1000); tAnt = t; B.t += dt;
    const m = medidas(), { W, H, dpr } = m, j = jabonDe();
    // ---- lógica ----
    B.m = m;
    if (B.fase === 'tallar' && B.abajo) {
      const limpio = B.tallo; B.tallo = false;
      if (Math.random() < dt * 30) B.burbujas.push({ x: B.x + (Math.random() - 0.5) * 40 * dpr, y: B.y + (Math.random() - 0.5) * 40 * dpr, r: (4 + Math.random() * 10) * dpr, c: al(j.col), vy: -10 - Math.random() * 20, vida: 4 + Math.random() * 3 });
      if (limpio && (B.ruido = (B.ruido || 0) - dt) <= 0) { B.ruido = 0.18; sfx('burbujas', { vol: 0.4 }); }
      const quedan = B.manchas.filter((s) => s.a > 0.02).length;
      if (quedan <= B.manchas.length * 0.5 && !B.dicho) { B.dicho = 1; dicho(al(['¡Jiji, me haces cosquillas!', '¡Ya casi! Me falta la espalda… digo, la panza.', '¡Más burbujas!'])); }
      if (!quedan) { B.fase = 'enjuagar'; dicho('¡Limpiecito! Ahora toca 🚿 para enjuagar.'); sfx('acierto'); botonEnjuagar(); }
    }
    if (B.fase === 'enjuagando') {
      for (let i = 0; i < 8; i++) B.gotas.push({ x: m.cx + (Math.random() - 0.5) * m.w * 1.2, y: m.y0 - 40 * dpr, vy: 400 * dpr + Math.random() * 200 * dpr });
      B.burbujas.forEach((b) => { b.vida -= dt * 2.5; }); B.listo += dt;
      if (B.listo > 2.2) terminaBano();
    }
    for (const b of B.burbujas) { b.y += b.vy * dt * dpr; b.x += Math.sin(B.t * 3 + b.r) * 0.3; b.vida -= dt; }
    B.burbujas = B.burbujas.filter((b) => b.vida > 0).slice(-160);
    for (const g of B.gotas) g.y += g.vy * dt; B.gotas = B.gotas.filter((g) => g.y < H);
    // ---- dibujo ----
    const g = gB; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    // azulejos del fondo
    const az = 34 * dpr; for (let y = 0; y < H * 0.62; y += az) for (let x = 0; x < W; x += az) { g.fillStyle = ((x + y) / az) % 2 ? '#d6f2ec' : '#c3e9e1'; g.fillRect(x, y, az - 2 * dpr, az - 2 * dpr); }
    g.fillStyle = '#9fd6cc'; g.fillRect(0, H * 0.62, W, H * 0.38);
    // regadera
    g.fillStyle = '#9aa3ad'; g.fillRect(m.cx - 3 * dpr, 0, 6 * dpr, m.y0 - 60 * dpr); g.beginPath(); g.ellipse(m.cx, m.y0 - 56 * dpr, 30 * dpr, 12 * dpr, 0, 0, 7); g.fill();
    // Peach en la tina
    const mio = window.JUEGOS?.mio, q = mio?.p?.frente;
    if (q) {
      const c = q.c, k = m.h / c.height; g.imageSmoothingEnabled = false;
      const tmp = cuadro.tmp || (cuadro.tmp = document.createElement('canvas')); tmp.width = c.width + 8; tmp.height = c.height + 8;
      const d = tmp.getContext('2d'); d.clearRect(0, 0, tmp.width, tmp.height); d.drawImage(c, 4, 4);
      const emo = B.fase === 'listo' ? 'emocionado' : B.abajo ? 'feliz' : 'tranquilo'; try { window.peachCara?.(d, q, emo, 4, 4, B.abajo && Math.sin(B.t * 12) > 0 ? 1 : 0); } catch { /* sin cara */ }
      g.drawImage(tmp, m.x0 - 4 * k, m.y0 - 4 * k, tmp.width * k, tmp.height * k);
    } else { g.font = `${m.h * 0.8}px serif`; g.textAlign = 'center'; g.fillText('🐵', m.cx, m.pies - m.h * 0.1); }
    // manchas de lodo
    for (const s of B.manchas) if (s.a > 0) { g.globalAlpha = s.a * 0.92; g.fillStyle = s.c; const sx = m.x0 + s.w * m.w, sy = m.y0 + s.u * m.h, r = s.r * m.h; g.beginPath(); g.ellipse(sx, sy, r, r * 0.8, s.u * 5, 0, 7); g.fill(); g.beginPath(); g.ellipse(sx + r * 0.6, sy + r * 0.4, r * 0.45, r * 0.35, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    // moscas si está muy sucio
    const quedan = B.manchas.filter((s) => s.a > 0.02).length;
    for (let i = 0; i < Math.min(4, Math.floor(quedan / 4)); i++) { const a = B.t * (3 + i) + i * 2; g.fillStyle = '#222'; g.beginPath(); g.arc(m.cx + Math.cos(a) * m.w * 0.55, m.y0 + m.h * 0.2 + Math.sin(a * 1.7) * m.h * 0.15, 3 * dpr, 0, 7); g.fill(); }
    // la tina tapa las piernas
    const ty = m.pies - m.h * 0.3, tw = Math.max(m.w * 1.5, m.h * 1.2);
    g.fillStyle = '#3b2314'; g.beginPath(); g.roundRect(m.cx - tw / 2 - 4 * dpr, ty - 4 * dpr, tw + 8 * dpr, m.pies - ty + 26 * dpr, 30 * dpr); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(m.cx - tw / 2, ty, tw, m.pies - ty + 18 * dpr, 26 * dpr); g.fill();
    g.fillStyle = '#e8f4fa'; g.fillRect(m.cx - tw / 2 + 10 * dpr, ty + 6 * dpr, tw - 20 * dpr, 6 * dpr);
    g.fillStyle = '#ffd23f'; for (const s of [-1, 1]) g.fillRect(m.cx + s * tw * 0.38 - 8 * dpr, m.pies + 16 * dpr, 16 * dpr, 12 * dpr);
    // espuma en el borde de la tina
    for (let i = 0; i < 18; i++) { g.fillStyle = al(j.col); g.beginPath(); g.arc(m.cx - tw / 2 + (i / 17) * tw, ty + Math.sin(i * 2.3 + B.t) * 3 * dpr, (8 + (i % 3) * 4) * dpr, 0, 7); g.fill(); }
    // patito
    const px = m.cx + tw * 0.32, py = ty - 10 * dpr + Math.sin(B.t * 2) * 3 * dpr; g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(px, py, 16 * dpr, 10 * dpr, 0, 0, 7); g.fill(); g.beginPath(); g.arc(px + 9 * dpr, py - 12 * dpr, 8 * dpr, 0, 7); g.fill(); g.fillStyle = '#ff8a3d'; g.fillRect(px + 15 * dpr, py - 13 * dpr, 7 * dpr, 4 * dpr); g.fillStyle = '#3b2314'; g.fillRect(px + 10 * dpr, py - 15 * dpr, 3 * dpr, 3 * dpr);
    // burbujas y gotas
    for (const b of B.burbujas) { g.globalAlpha = Math.min(1, b.vida); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5 * dpr; g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = '#7ec8ff'; for (const gt of B.gotas) g.fillRect(gt.x, gt.y, 2 * dpr, 9 * dpr);
    // el jabón sigue a tu dedo
    if (B.fase === 'tallar' && B.x > 0) {
      g.save(); g.translate(B.x, B.y); g.rotate(Math.sin(B.t * 10) * (B.abajo ? 0.3 : 0.05));
      g.fillStyle = '#3b2314'; g.beginPath(); g.roundRect(-24 * dpr, -15 * dpr, 48 * dpr, 30 * dpr, 10 * dpr); g.fill();
      g.fillStyle = j.col[1] || j.col[0]; g.beginPath(); g.roundRect(-21 * dpr, -12 * dpr, 42 * dpr, 24 * dpr, 8 * dpr); g.fill();
      g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-15 * dpr, -8 * dpr, 20 * dpr, 4 * dpr);
      g.font = `${16 * dpr}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(j.e, 0, 2 * dpr); g.restore();
    }
    banoUI.querySelector('.bBarra i').style.width = `${Math.round(100 * (1 - quedan / B.manchas.length))}%`;
    requestAnimationFrame(cuadro);
  }
  function botonEnjuagar() {
    const z = banoUI.querySelector('.bJab'); z.replaceChildren(); const b = document.createElement('button'); b.textContent = '🚿 Enjuagar'; b.style.fontSize = '16px';
    b.onclick = () => { if (B.fase !== 'enjuagar') return; B.fase = 'enjuagando'; sfx('agua'); dicho('¡Brr! ¡Agüita!'); }; z.append(b);
  }
  function terminaBano() {
    if (B.fase === 'listo') return; B.fase = 'listo';
    const j = jabonDe(), antes = { ...v };
    if (j.id !== 'normal' && v.inv[j.id] > 0) { v.inv[j.id]--; v.jabon = { id: j.id, x: j.x, hasta: Date.now() + 24 * 3600000 }; }
    v.limpieza = 100; v.salud = lim(v.salud + 6 + (j.salud || 0)); v.energia = lim(v.energia + 3); guarda(); pinta(antes);
    sfx('fanfarria'); const t = j.id === 'normal' ? al(['¡Limpiecito y oliendo a plátano!', '¡Gracias! Quedé brillante.', '¡Qué rico baño! Ya no huelo a lodo.']) : j.dice;
    dicho(t); const z = banoUI.querySelector('.bJab'); z.replaceChildren(); const b = document.createElement('button'); b.textContent = '✨ ¡Listo!'; b.onclick = () => { banoUI.hidden = true; B = null; }; z.append(b);
    setTimeout(() => { if (B && B.fase === 'listo') { banoUI.hidden = true; B = null; } }, 3200);
  }

  // ---------- manchas sobre Peach en el cuarto (las dibuja monito.html con el mismo acomodo que su cuerpo) ----------
  const PUNTOS = [[0.3, 0.55], [0.62, 0.7], [0.45, 0.82], [0.7, 0.4], [0.25, 0.3], [0.55, 0.25], [0.38, 0.68], [0.75, 0.82], [0.2, 0.78]];
  function sucio(g, x, y, k, u) {
    if (v.limpieza >= 55 || !u) return;
    const n = Math.min(PUNTOS.length, Math.ceil((55 - v.limpieza) / 6)), w = u.x1 - u.x0, h = u.y1 - u.y0;
    g.fillStyle = 'rgba(110,70,35,.75)';
    for (let i = 0; i < n; i++) { const [a, b] = PUNTOS[i]; const px = x + (u.x0 + a * w) * k, py = y + (u.y0 + b * h) * k, r = Math.max(1.2, 3 * k); g.beginPath(); g.ellipse(px, py, r, r * 0.7, i, 0, 7); g.fill(); }
    if (v.limpieza < 25) { const t = performance.now() / 1000; g.fillStyle = '#1b1b1b'; for (let i = 0; i < 3; i++) { const a = t * (4 + i) + i * 2.1; g.fillRect(Math.round(x + (u.x0 + w / 2) * k + Math.cos(a) * w * k * 0.6), Math.round(y + (u.y0 + h * 0.15) * k + Math.sin(a * 1.6) * h * k * 0.18), 1, 1); } }
  }

  // 👕 la ropa puesta, dibujada en cuadritos sobre la cabeza/cara/espalda de Peach
  function ropa(g, x, y, k, u, q, atras) {
    if (!q || !v.puesto) return; const P = v.puesto;
    const r = (fx, fy, w, h, c) => { g.fillStyle = c; g.fillRect(x + fx * k, y + fy * k, w * k, h * k); };
    const cx = q.cabeza ?? (u.x0 + u.x1) / 2, hw = q.ancha || (u.x1 - u.x0) * 0.9, ty = q.y0 ?? u.y0, t = performance.now() / 1000;
    if (atras) {
      if (P.espalda === 'capa') { const ola = Math.sin(t * 5) * 1.2, alto = (u.y1 - ty) * 0.62; r(cx - hw * 0.42, ty + hw * 0.45, hw * 0.84, alto, '#8f1d2c'); r(cx - hw * 0.46 + ola, ty + hw * 0.5, hw * 0.92, alto, '#e63946'); r(cx - hw * 0.46 + ola, ty + hw * 0.5 + alto - 2, hw * 0.92, 2, '#ffd23f'); }
      return;
    }
    const c = P.cabeza;
    if (c === 'gorra') { r(cx - hw * 0.4, ty - 6, hw * 0.8, 7, '#7a1020'); r(cx - hw * 0.38, ty - 5, hw * 0.76, 6, '#e63946'); r(cx - hw * 0.28, ty - 8, hw * 0.56, 3, '#e63946'); r(cx - 1, ty - 9, 2, 1.5, '#fff'); r(cx - hw * 0.05, ty, hw * 0.6, 2.5, '#b3202f'); r(cx - hw * 0.05, ty + 2, hw * 0.6, 0.8, '#7a1020'); }
    if (c === 'mono') { const bx = cx + hw * 0.12, by = ty - 3; r(bx, by, 6, 6, '#c2185b'); r(bx + 0.8, by + 0.8, 4.4, 4.4, '#ff5fa2'); r(bx + 8, by, 6, 6, '#c2185b'); r(bx + 8.8, by + 0.8, 4.4, 4.4, '#ff5fa2'); r(bx + 5.5, by + 1.5, 3, 3, '#ad1457'); r(bx + 1.5, by + 1.5, 1.5, 1.5, '#ffc1dc'); }
    if (c === 'vaquero') { r(cx - hw * 0.66, ty - 1, hw * 1.32, 3, '#5a3415'); r(cx - hw * 0.64, ty - 1, hw * 1.28, 2, '#8b5a2b'); r(cx - hw * 0.32, ty - 10, hw * 0.64, 10, '#5a3415'); r(cx - hw * 0.3, ty - 9, hw * 0.6, 9, '#a0692f'); r(cx - hw * 0.3, ty - 3, hw * 0.6, 1.6, '#3b2314'); r(cx - 1, ty - 10, 2, 2, '#5a3415'); r(cx - hw * 0.25, ty - 8, 2, 4, '#c08a4f'); }
    if (c === 'corona') { const w = hw * 0.62, x0 = cx - w / 2; r(x0, ty - 5, w, 5, '#b8860b'); r(x0 + 0.6, ty - 4.4, w - 1.2, 4, '#ffd23f'); for (const f of [0, 0.5, 1]) { const px = x0 + f * (w - 3); r(px, ty - 9, 3, 4, '#b8860b'); r(px + 0.6, ty - 8.4, 1.8, 3.4, '#ffd23f'); r(px + 0.7, ty - 10.5, 1.6, 1.6, f === 0.5 ? '#e63946' : '#4fb6ff'); } r(cx - 1, ty - 3.4, 2, 2, '#e63946'); if (Math.sin(t * 3) > 0.7) r(x0 + 2, ty - 4, 1, 1, '#fff'); }
    if (c === 'audifonos') { r(cx - hw * 0.5, ty - 3, hw, 2.5, '#2d2d36'); r(cx - hw * 0.46, ty - 2.6, hw * 0.92, 1, '#5a5a6a'); for (const l of [-1, 1]) { const ex = cx + l * hw * 0.5 - (l < 0 ? 3 : 2); r(ex, ty - 1, 5, 4, '#2d2d36'); r(ex - 0.5, ty + hw * 0.28, 6, 10, '#2d2d36'); r(ex, ty + hw * 0.28 + 1, 5, 8, '#ff4f6d'); r(ex + 1, ty + hw * 0.28 + 2, 1.5, 3, '#ff9fb0'); } }
    if (P.cara === 'lentes' && q.ojos) { const { a, b } = q.ojos; for (const o of [a, b]) { r(o.x0 - 2.5, o.y0 - 1.5, o.x1 - o.x0 + 5, o.y1 - o.y0 + 3, '#111'); r(o.x0 - 1.5, o.y0 - 0.5, 1.5, 1.5, '#8ad4ff'); } r(a.x1 + 2.5, a.y0 - 0.5, Math.max(1, b.x0 - a.x1 - 5), 1.2, '#111'); }
  }
  function montar() {
    const c = $('caja'); if (!c) return setTimeout(montar, 300);
    c.append(caja, hoja); pinta();
    const L = window.LUGAR;
    if (L && !L._vida) {
      L._vida = true;
      const dir = L.directo, pre = L.prefijo;
      L.directo = (t) => {
        if (/(tienes|tiene|traes) hambre|como (estas|te sientes)|te sientes bien|tu (salud|energia|panza|limpieza)|(estas|andas) (cansado|enfermo|malito|sucio)|tienes sueno|como esta tu/.test(t)) { try { window.apunta?.(t, true); } catch { /* nada */ } try { window.di?.(estado(), undefined, estadoVoz()); } catch { /* nada */ } return true; }
        if (/\b(tienda|tiendita|comprar|compra)\b/.test(t)) { try { window.apunta?.(t, true); } catch { /* nada */ } abrirTienda('comida'); habla('¡Vamos a la tiendita!'); return true; }
        if (/\b(mochila|inventario)\b/.test(t)) { try { window.apunta?.(t, true); } catch { /* nada */ } abrirTienda('mochila'); return true; }
        if (/(te|lo) (bano|banare|voy a banar)|bano yo|enjabon|tallar/.test(t)) { try { window.apunta?.(t, true); } catch { /* nada */ } irABanar(); return true; }
        return dir(t);
      };
      L.prefijo = () => `${pre()}[Peach: panza ${Math.round(v.hambre)}%, energía ${Math.round(v.energia)}%, salud ${Math.round(v.salud)}%, limpieza ${Math.round(v.limpieza)}%, monedas ${v.monedas}] `;
    }
    if (typeof window.hacer === 'function' && !window.hacer._vida) { const h = window.hacer; window.hacer = function (a) { try { if (EF[a]) efecto(a); } catch { /* nada */ } return h.apply(this, arguments); }; window.hacer._vida = true; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  setInterval(() => { pasa((Date.now() - v.t) / 60000); v.t = Date.now(); guarda(); pinta(); quejarse(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pasa((Date.now() - v.t) / 60000); v.t = Date.now(); guarda(); pinta(); } });

  const FRASES = [...Object.values(QUEJA).flat(), ...TIENDA.map((x) => x.dice), '¡Limpiecito y oliendo a plátano!', '¡Gracias! Quedé brillante.', '¡Qué rico baño! Ya no huelo a lodo.', '¡Vamos a la tiendita!'];
  window.PEACH_VIDA = { hizo: efecto, estado, get v() { return { ...v, inv: { ...v.inv } }; }, poner: (k, x) => { v[k] = k === 'monedas' ? Math.max(0, x) : lim(x); guarda(); pinta(); }, EF, monedas, tienda: abrirTienda, banar: irABanar, sucio, ropa, ponerRopa, estadoVoz, TIENDA, FRASES: [...FRASES, 'Me siento malito.', 'Tengo mucha hambre.', 'Estoy agotado.', 'Necesito un baño.', 'Ya me está dando hambre.', 'Tengo un poco de sueño.', 'No me siento al cien.', 'Estoy al cien, humano.'], _bano: () => B };
})();
