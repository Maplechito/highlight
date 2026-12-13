// 📖 Peach: Más allá del bosque — modo historia (novela visual con decisiones).
//   Es obligatorio la primera vez; se puede omitir y seguir después con el botón 📖. Mientras está abierta, el monito se queda quieto.
//   Las escenas viven en peach-hist-1/2/3.js (window.HIST_ESC). Aquí: motor, escenarios, personajes, guardado y música.
(() => {
  'use strict';
  const ESC = window.HIST_ESC = window.HIST_ESC || {};
  const META_K = 'peach-hist-meta', EST_K = 'peach-hist-estado', TOTAL_FINALES = 21;
  const REL = ['peach', 'finn', 'mimo', 'nox', 'oldo', 'bruna', 'lumo'];
  const SUMA = new Set([...REL, 'pistas', 'luego', 'crece', 'separados']);
  const lee = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
  const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio */ } };
  const sfx = (n, o) => { try { window.SFX && window.SFX.play(n, o); } catch { /* nada */ } };
  const nombreGuardado = () => { try { return localStorage.getItem('peach-nombre') || ''; } catch { return ''; } };
  let meta = Object.assign({ desbloqueado: false, terminada: false, finales: [] }, lee(META_K, {}));
  const nuevo = () => ({ nodo: 'c1_cap', peach: 0, finn: 0, mimo: 0, nox: 0, oldo: 0, bruna: 0, lumo: 0, pistas: 0, luego: 0, crece: 0, separados: 0, f: {}, nombre: nombreGuardado() });
  let S = lee(EST_K, null);
  const guardaMeta = () => pon(META_K, meta);

  // ---------- personajes ----------
  const PJ = {
    peach: { n: 'Peach', e: '🐵', c: '#e0912f', x: '🧣' }, finn: { n: 'Finn', e: '🦊', c: '#2f6fd6', x: '🦺' }, mimo: { n: 'Mimo', e: '🦝', c: '#7c4dcc', x: '🥽' },
    nox: { n: 'Nox', e: '🐈‍⬛', c: '#4b5563' }, oldo: { n: 'Oldo', e: '🐢', c: '#1f8a4c', x: '👓' }, urraca: { n: 'La urraca', e: '🐦‍⬛', c: '#334155' },
    tejona: { n: 'La tejona', e: '🦡', c: '#6b4f2a' }, jaguar: { n: 'El jaguar', e: '🐆', c: '#b7791f' }, topo: { n: 'El topo', e: '🐭', c: '#7c6f64' },
    lumo: { n: 'Lumo', e: '🐇', c: '#a16207', x: '👒' }, bruna: { n: 'Bruna', e: '🦩', c: '#64748b', gris: true }, tejedor: { n: 'El tejedor', e: '🐐', c: '#92400e' },
    marinero: { n: 'El marinero', e: '🦭', c: '#0e7490', x: '⚓' }, ardilla: { n: 'La ardilla', e: '🐿️', c: '#b45309' }, garceta: { n: 'La garceta', e: '🕊️', c: '#64748b' },
    topoc: { n: 'El topo cocinero', e: '🐭', c: '#7c6f64', x: '🍲' }, crias: { n: 'Las crías', e: '🦡', c: '#6b4f2a', chico: true }, guardia: { n: 'Un guardia', e: '🐗', c: '#7f1d1d' },
    yo: { n: '', e: '', c: '#0f766e' },
  };
  const EMO = { feliz: '😊', risa: '😆', triste: '😢', sorpresa: '😮', miedo: '😨', enojo: '😠', pena: '😔', amor: '💛', duda: '🤔', orgullo: '😤', sueno: '💤', llora: '🥹', calma: '🙂', serio: '😐', emocion: '🤩', verguenza: '😳', decidido: '😤', preocupa: '😟' };

  // ---------- escenarios: cielo, suelo, sol/luna, decoración (emoji x% y% tamaño), bloques, agua y partículas ----------
  const L = {
    arroyo: { c: ['#8fd0ff', '#cfeeff', '#f4ffe0'], s: ['#74c464', '#4f9a45'], sol: '☀️ 84 13 46', agua: [67, '#7cc8f0'], p: 'polen', d: '🌳 6 60 170|🌳 95 59 190|🌲 22 57 110|🌲 76 56 120|🌿 13 74 46|🌸 31 75 30|🍄 63 73 28|🪨 86 76 44|🐦 70 19 22|🌼 45 78 24' },
    cruce: { c: ['#ffd8a8', '#ffeacc', '#f8f4d8'], s: ['#7cbf5a', '#5a9a41'], sol: '☀️ 18 16 40', p: 'polen', d: '🌳 4 60 160|🌲 92 58 140|🪧 52 70 74|🪻 20 76 30|🪻 30 79 34|🪻 70 77 30|🪻 80 80 36|🪻 60 82 26|🪻 40 82 28|🌿 88 74 40' },
    cascada: { c: ['#a9e3ff', '#e2f7ff'], s: ['#5fae6a', '#3f8550'], b: [[36, 18, 28, 46, 'linear-gradient(#cfefff,#8fd3ff)', 6]], p: 'niebla', d: '🪨 30 66 90|🪨 70 66 96|💦 50 66 60|🌈 50 22 70|🌿 16 74 40|🌿 86 74 46|⭐ 52 40 18' },
    roca: { c: ['#ffd9a6', '#fff2d6'], s: ['#83c15f', '#5d9b44'], p: 'polen', d: '🪨 50 70 190|⭐ 51 41 22|🌲 10 58 130|🌳 90 58 150|🌼 30 78 22' },
    descanso: { c: ['#ffcf9e', '#ffe9c8'], s: ['#7fbe5c', '#5a9a41'], p: 'polen', d: '🌳 30 60 210|🍂 60 78 22|🌲 88 58 120|🌼 70 80 22|🐞 40 80 16' },
    red: { c: ['#bfe6ff', '#eaf8ff'], s: ['#6fb85f', '#4f9545'], d: '🌳 50 60 220|🕸️ 54 46 70|🐿️ 54 47 30|🌿 20 76 40|🍄 80 76 26' },
    albergue_fuera: { c: ['#ff9f6b', '#ffcf8a', '#ffe7b8'], s: ['#5d8f45', '#456f33'], sol: '🌅 82 40 50', p: 'luciernagas', d: '🌳 50 60 330|🛖 34 63 90|🛖 66 61 80|🏮 26 52 26|🏮 74 50 26|🎒 44 74 30|🌲 6 60 120|🌲 95 60 130' },
    albergue: { int: true, c: ['#6b4423', '#8a5a2f'], s: ['#5a3a1e', '#3f2814'], b: [[44, 0, 12, 64, 'linear-gradient(90deg,#5e3b1c,#8b5a2b,#5e3b1c)', 4], [6, 16, 18, 20, 'linear-gradient(#ffd38a,#ffb05c)', 10], [76, 14, 18, 22, 'linear-gradient(#6fb6ff,#cfe9ff)', 10]], luz: 'rgba(255,190,110,.18)', d: '🗺️ 15 30 40|🗺️ 21 34 34|🗺️ 9 35 30|🪟 85 34 30|🎒 8 74 36|🎒 14 76 30|🍲 66 72 34|🕯️ 30 70 26|🪑 74 78 40' },
    albergue_noche: { int: true, c: ['#3a2512', '#56371b'], s: ['#3c2714', '#2a1b0d'], b: [[44, 0, 12, 64, 'linear-gradient(90deg,#3e2711,#5e3c1c,#3e2711)', 4], [76, 14, 18, 22, 'linear-gradient(#0c1a3a,#1f3566)', 10]], luz: 'rgba(255,170,80,.22)', p: 'polvo', d: '🌙 85 28 22|🕯️ 26 70 28|🕯️ 68 70 28|🍲 60 74 30|🗺️ 16 32 36|🪑 80 78 38' },
    retrato: { int: true, c: ['#2c2418', '#463a28'], s: ['#2a2017', '#1c150e'], luz: 'rgba(255,220,150,.08)', p: 'polvo', d: '🖼️ 50 48 120|📜 24 74 34|📦 78 76 44|🕸️ 88 22 46|🕯️ 30 70 24' },
    cocina: { int: true, c: ['#7a4b26', '#9a6233'], s: ['#5b3a1e', '#43290f'], luz: 'rgba(255,200,120,.2)', p: 'vapor', d: '🍲 50 70 70|🔥 50 78 40|🥄 62 62 30|🧂 30 72 26|🧅 72 74 24|🥕 76 74 24|🫙 22 60 30' },
    ventana: { int: true, c: ['#5c3a1d', '#3f2711'], s: ['#3a2410', '#2a1a0b'], b: [[25, 14, 50, 36, 'linear-gradient(#0c1a3a,#203a70)', 20]], luz: 'rgba(255,190,110,.12)', d: '🌙 62 26 26|✨ 36 24 14|✨ 46 30 12|🕯️ 18 72 26' },
    afuera_noche: { c: ['#0c1733', '#203766', '#2e4a7a'], s: ['#26402a', '#1a2e1d'], p: 'luciernagas', d: '🌳 8 60 170|🌳 92 60 180|🌙 80 14 30|🛖 50 61 80|🏮 40 54 24' },
    cobertizo: { int: true, c: ['#7d6a55', '#a08a70'], s: ['#5e4c39', '#463827'], luz: 'rgba(255,230,170,.12)', d: '📦 50 72 90|🛞 36 78 40|🛞 64 78 44|⛵ 50 52 44|⚙️ 16 40 30|🔧 84 44 30|🔩 76 70 20|🪛 22 70 24' },
    urraca_arbol: { c: ['#a7dcff', '#e6f6ff'], s: ['#79bf63', '#559a46'], d: '🌳 60 62 300|🪺 62 30 50|✨ 58 26 16|✨ 67 28 14|🐦‍⬛ 62 26 30|🛢️ 24 76 30|💧 34 78 14|💧 44 79 12' },
    rio: { c: ['#9fb2c4', '#c8d4de'], s: ['#6d9a6a', '#517b52'], agua: [64, '#5f8fb0'], p: 'niebla', d: '🪨 30 72 60|🪨 72 76 44|🌾 10 72 50|🌾 90 74 54|🌾 50 80 30|🌲 8 56 110|🌲 92 56 120' },
    mirador: { c: ['#ffd3b0', '#ffe9d4', '#f2f6ff'], s: ['#88b56d', '#6a9654'], agua: [43, '#cfe6ff'], p: 'niebla', d: '🏔️ 22 44 80|🏔️ 38 44 110|🏔️ 64 44 90|🏔️ 82 44 70|🌫️ 50 46 60|🪨 50 70 110|🌲 6 60 120|🌲 95 60 130|🏭 88 40 16' },
    cueva_mirador: { c: ['#2b2622', '#3e3630'], s: ['#2a2420', '#1a1613'], luz: 'rgba(255,220,160,.06)', d: '🪨 20 70 80|🪨 80 70 90|💎 52 60 22|🦇 70 26 22|✨ 54 56 12' },
    techo: { c: ['#050b24', '#0f1d48', '#1c2f66'], s: ['#4b3020', '#33200f'], p: 'estrellas', d: '🌙 78 14 34|🌿 4 30 80|🌿 96 26 90|🍃 10 12 50|🍃 90 10 56' },
    juncos: { c: ['#8e9aa6', '#b5bec7'], s: ['#5d7b5e', '#46624a'], agua: [60, '#6c8aa3'], p: 'niebla', d: '🌾 6 74 70|🌾 14 76 60|🌾 84 74 66|🌾 94 76 60|🌾 40 82 40|🪨 66 76 40|🌲 50 52 90' },
    fogata: { c: ['#0d1530', '#1b2647', '#2a2f4a'], s: ['#2e2a22', '#1e1b16'], luz: 'rgba(255,140,60,.16)', p: 'brasas', d: '🔥 50 76 64|🪵 44 80 34|🪵 56 80 34|🌲 6 60 140|🌲 94 60 150|🌳 22 58 120|🌳 80 58 120|🌙 70 12 24' },
    amanecer: { c: ['#ffb38a', '#ffd6a8', '#fff0cc'], s: ['#7aa85e', '#5a8a46'], sol: '🌅 50 44 60', p: 'polen', d: '🌳 50 62 300|🏮 30 54 22|🏮 70 54 22|🎒 40 76 30|🎒 46 77 30|🎒 58 76 30|🚪 50 70 60' },
    amanecer_gris: { c: ['#9ba3ad', '#c3c8ce'], s: ['#6d8063', '#55664d'], p: 'niebla', d: '🌳 50 62 300|🏮 30 54 22|🏮 70 54 22|🎒 44 76 30|🎒 56 76 30|🚪 50 70 60' },
    // capítulo 2
    camino_rayo: { c: ['#9ed6ff', '#e0f4ff'], s: ['#86c066', '#63a04b'], sol: '☀️ 50 10 40', d: '🌳 50 60 200|⚡ 52 22 40|🌼 12 76 30|🌸 20 80 26|🌼 26 78 24|🪨 50 80 34|🪨 56 82 26|🌿 82 76 50|🌿 90 80 46' },
    puente: { c: ['#a6dcff', '#e6f7ff'], s: ['#78ba5e', '#5a9946'], agua: [62, '#4f9ad6'], b: [[22, 60, 18, 3, '#7a5230', 2], [60, 60, 18, 3, '#7a5230', 2]], d: '🌼 8 74 26|🧺 80 56 28|🧺 86 56 24|🌳 94 54 130|🌳 4 56 120|🪵 30 78 40' },
    piedras: { c: ['#b9dcf5', '#eef6fb'], s: ['#a39a88', '#7f7766'], d: '🏔️ 30 50 130|🏔️ 70 50 160|🪨 20 74 70|🪨 56 70 100|🪨 84 78 60|🌱 40 80 20' },
    ruta_vieja: { c: ['#8fb38c', '#c3d8b8'], s: ['#4f7a42', '#3b5e31'], p: 'hojas', d: '🌿 10 74 80|🌿 30 78 60|🌿 70 76 70|🌿 90 74 90|🍂 50 82 24|🌳 20 58 160|🌳 80 58 170|🪨 52 70 80' },
    hueco_roca: { c: ['#3a332c', '#51473d'], s: ['#3a322a', '#27211b'], luz: 'rgba(255,220,160,.07)', d: '𝍸𝍸𝍸𝍸 50 46 40|𝍸𝍸𝍸𝍸𝍸 50 54 40|𝍸𝍸𝍸𝍸𝍸 50 62 40|𝍸𝍸𝍸𝍸𝍸𝍸𝍸𝍸 50 70 40|🕯️ 20 74 24' },
    nocturno_camino: { c: ['#0c1630', '#1c2c56', '#2b3e6e'], s: ['#283c2a', '#1a2a1c'], p: 'estrellas', d: '⛺ 50 70 90|🔥 30 78 34|🌲 8 60 130|🌲 92 60 140|🌙 76 12 26' },
    arroyo2: { c: ['#a3dcff', '#e3f6ff'], s: ['#6fb85f', '#4f9545'], agua: [70, '#7cc8f0'], d: '🌳 8 60 150|🌳 92 60 160|🪨 40 74 40|🪵 70 76 50|🌿 22 78 30' },
    selva: { c: ['#3f6b45', '#5e8f5a', '#7fae6f'], s: ['#3b5e33', '#2b4625'], p: 'gotas', d: '🌴 6 62 190|🌴 94 62 200|🌿 20 76 80|🌿 80 76 90|🦜 72 24 30|🍃 40 30 40|🌺 30 74 24|🐾 54 80 40' },
    ruinas: { c: ['#7f9f7a', '#b6cdb0'], s: ['#5d7a50', '#46603c'], p: 'polvo', d: '🏛️ 50 66 200|⭐ 50 32 26|🌿 30 72 50|🌿 70 72 50|🧱 18 78 40|🧱 82 78 36' },
    deposito: { c: ['#8aa58a', '#c2d3be'], s: ['#6f7a5a', '#545d43'], d: '📦 30 74 70|📦 40 72 50|🛞 66 76 60|⚙️ 74 60 30|🪢 20 76 30|🏛️ 88 64 90|🌱 60 80 20' },
    poza: { c: ['#7fb5a6', '#bfe0d5'], s: ['#5b8a6b', '#44705a'], agua: [66, '#3f8fa3'], d: '🪨 20 70 60|🪨 80 72 70|💎 52 84 18|🌿 6 72 40' },
    pueblo: { c: ['#b8cde6', '#e6eef8'], s: ['#e9eef5', '#cfd8e3'], p: 'nieve', d: '🏔️ 20 46 180|🏔️ 80 46 200|🏠 38 66 70|🏠 56 64 60|🏠 70 67 66|💨 40 50 24|💨 58 48 22|🌲 10 66 70|🌲 92 66 76' },
    casa_tejedor: { int: true, c: ['#6b4430', '#8a5a3d'], s: ['#4a2f1f', '#352115'], luz: 'rgba(255,190,120,.18)', d: '🧶 30 70 40|🧵 36 72 26|🔥 80 74 40|🪑 60 78 40|💧 50 30 14' },
    nieve: { c: ['#c9d6e4', '#eef3f8'], s: ['#f2f6fb', '#dde6ef'], p: 'nieve', d: '🪨 50 72 90|🌲 10 62 120|🌲 90 62 130|🏔️ 50 44 140' },
    cabana: { int: true, c: ['#4f3a28', '#6b4f36'], s: ['#3a2a1c', '#2a1d12'], luz: 'rgba(255,220,160,.08)', p: 'polvo', d: '🪵 50 80 90|🕸️ 86 20 40|🧥 20 50 40|🖼️ 50 40 40' },
    campamento: { c: ['#03060f', '#0b1326', '#141d33'], s: ['#1d1f1a', '#121410'], luz: 'rgba(255,120,50,.1)', p: 'brasas', d: '⛺ 26 68 90|⛺ 74 68 80|🔥 50 78 40|🌲 4 60 140|🌲 96 60 150|🎒 60 80 24' },
    cueva: { c: ['#2c2a2e', '#403d42'], s: ['#2e2b2e', '#1d1b1e'], p: 'lluvia_lejos', b: [[30, 8, 40, 40, 'linear-gradient(#5a6b80,#7d8ea3)', 50]], d: '🪨 14 70 80|🪨 86 70 90|🔥 50 78 30|🎒 64 80 28' },
    acantilado: { c: ['#8892a0', '#aeb6c1'], s: ['#6a6e66', '#51554e'], b: [[62, 56, 40, 50, 'linear-gradient(#6f7c8c,#2f3540)', 0]], p: 'lluvia', d: '🌱 58 60 26|🌿 30 74 40|🪨 20 72 50|☁️ 30 14 60|☁️ 74 10 70' },
    // capítulo 3
    albergue_lluvia: { int: true, c: ['#4a3420', '#634529'], s: ['#3c2714', '#2a1b0d'], b: [[44, 0, 12, 64, 'linear-gradient(90deg,#3e2711,#5e3c1c,#3e2711)', 4], [76, 14, 18, 22, 'linear-gradient(#55606e,#7a8593)', 10]], luz: 'rgba(255,170,80,.16)', p: 'gotas', d: '🪣 24 76 30|🪣 62 78 30|🪣 84 76 30|🗺️ 50 72 50|🕯️ 34 70 24' },
    mar: { c: ['#7cc7ff', '#c8ebff'], s: ['#f1d58e', '#e3c070'], agua: [46, '#2f8fd6', 14], sol: '☀️ 80 12 44', d: '🐚 30 78 24|🦀 70 80 26|🌊 20 52 40|🌊 60 50 34|🌊 86 53 38|⛱️ 10 70 50' },
    puerto: { c: ['#8fd0ff', '#d8f0ff'], s: ['#c9b89a', '#a8977b'], agua: [50, '#2c7fc0', 10], d: '⛵ 24 52 70|🚢 70 52 90|⚓ 50 76 40|🪢 40 78 28|🍞 84 76 24|🐟 16 78 22|🕊️ 60 18 20' },
    faro: { c: ['#9bd1f5', '#e2f3ff'], s: ['#c9b89a', '#a8977b'], agua: [56, '#3b86c4', 8], b: [[44, 12, 12, 52, 'repeating-linear-gradient(#ffffff 0 18%,#e0413c 18% 34%)', 6], [42, 8, 16, 6, '#3b3b3b', 4]], d: '💡 50 12 22|🧰 30 78 34|🕊️ 76 20 20' },
    dunas: { c: ['#140f2b', '#2b2350', '#4a3a6a'], s: ['#b9935d', '#8f6f42'], p: 'estrellas', luz: 'rgba(255,140,60,.1)', d: '🔥 50 78 50|🪵 46 82 26|🌙 20 14 30|🌵 86 68 60' },
    barranco: { c: ['#4b5563', '#6b7280'], s: ['#4b4a3f', '#34332b'], p: 'lluvia', b: [[30, 60, 40, 40, 'linear-gradient(#20242b,#0b0d10)', 0]], d: '🌳 10 60 120|🌳 90 60 130|🪨 26 64 40|🧣 50 58 26' },
    hospital: { int: true, c: ['#eef4f7', '#ffffff'], s: ['#dfe7ea', '#cdd8dc'], b: [[60, 12, 24, 30, 'linear-gradient(#bfe3ff,#e9f6ff)', 6], [10, 60, 40, 10, '#ffffff', 10]], luz: 'rgba(255,255,255,.1)', d: '🕰️ 30 26 34|🪟 72 34 26|🪑 80 78 60|💐 18 56 26|🌫️ 72 22 30' },
    torre: { int: true, c: ['#5a6573', '#7d8896'], s: ['#4a4f57', '#363a40'], p: 'viento', luz: 'rgba(255,255,255,.04)', d: '🗺️ 14 26 46|🗺️ 30 18 40|🗺️ 48 30 50|🗺️ 66 20 42|🗺️ 84 28 48|🗺️ 22 44 36|🗺️ 76 46 36|🪶 50 74 20' },
    barco: { int: true, c: ['#2a2119', '#3c2e22'], s: ['#2e2318', '#1f1710'], luz: 'rgba(255,170,80,.12)', p: 'polvo', d: '⛓️ 20 40 40|⛓️ 80 40 40|📦 24 76 60|📦 78 76 60|🏮 50 26 26|🪢 50 80 26' },
    cima: { c: ['#ffc99a', '#ffe6c8', '#eaf2ff'], s: ['#8ab06e', '#6a9054'], b: [[10, 46, 80, 3, '#6b7280', 2]], d: '✈️ 70 40 26|🏔️ 20 44 70|🗼 86 44 30|🌲 6 60 90' },
    terminal: { int: true, c: ['#101a33', '#1e2c52'], s: ['#3a3f4b', '#2a2e37'], b: [[6, 8, 40, 40, 'linear-gradient(#0a1230,#16245a)', 6], [54, 8, 40, 40, 'linear-gradient(#0a1230,#16245a)', 6], [36, 50, 28, 8, '#0f172a', 4]], luz: 'rgba(120,170,255,.08)', p: 'estrellas_vidrio', d: 'NEW YORK ✈ 06:40 50 56 11|💺 16 78 40|💺 24 78 40|🧳 70 80 34|🎒 80 80 30|✈️ 76 30 30' },
    puerta: { int: true, c: ['#bfe6ff', '#e8f7ff'], s: ['#9aa3ad', '#7d8691'], b: [[4, 6, 92, 50, 'linear-gradient(#8fd3ff,#e3f5ff)', 8]], d: '✈️ 50 44 110|☁️ 20 16 50|☁️ 80 22 40|🧳 20 80 34|💺 80 78 40' },
    avion: { c: ['#5fb4ff', '#bfe4ff'], s: ['#e8eef5', '#cbd5e1'], b: [[30, 10, 40, 44, 'radial-gradient(ellipse,#bfe4ff 60%,#9aa3ad 62%)', 80]], p: 'nubes', d: '☁️ 40 30 40|☁️ 58 36 30' },
    ny: { c: ['#070b1f', '#151c40', '#2b2a5a'], s: ['#22223a', '#151528'], p: 'luces', d: '🏙️ 30 66 160|🏙️ 70 66 180|🗽 88 64 90|🌉 10 66 80|🌙 80 12 24' },
    oscuro: { int: true, c: ['#120d08', '#1e160e'], s: ['#140f0a', '#0b0805'], luz: 'rgba(255,170,80,.06)', d: '🕯️ 50 70 26|🍲 30 76 26' },
    creditos: { c: ['#050816', '#101a3a', '#1d2b5c'], s: ['#0b1026', '#070a1a'], p: 'estrellas', d: '🌳 50 62 220|📓 50 80 30' },
  };

  // ---------- estilos ----------
  const css = `
#hist{position:fixed;inset:0;z-index:60;overflow:hidden;background:#000;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#3b2314;-webkit-user-select:none;user-select:none;touch-action:manipulation;--u:min(1vw,1.6vh)}
#hist[hidden]{display:none}
#hist .hEsc{position:absolute;inset:0;transition:opacity .9s ease}
#hist .hEsc.sale{opacity:0}
#hist .hCielo,#hist .hSuelo,#hist .hLuz{position:absolute;left:0;right:0}
#hist .hCielo{top:0;bottom:0}
#hist .hSuelo{bottom:0;height:42%;border-radius:55% 45% 0 0/9% 7% 0 0}
#hist .hEsc.int .hSuelo{border-radius:0;height:36%}
#hist .hLuz{top:0;bottom:0;pointer-events:none;mix-blend-mode:screen}
#hist .hAgua{position:absolute;left:-5%;right:-5%;border-radius:50%;opacity:.95;animation:hOla 5s ease-in-out infinite;box-shadow:inset 0 3px 0 rgba(255,255,255,.45)}
@keyframes hOla{50%{transform:translateX(1.5%) scaleY(1.06)}}
#hist .hB{position:absolute;box-shadow:0 4px 18px rgba(0,0,0,.18)}
#hist .hD{position:absolute;transform:translate(-50%,-100%);line-height:1;transform-origin:50% 100%;filter:drop-shadow(0 3px 2px rgba(0,0,0,.18));white-space:nowrap}
#hist .hD.mece{animation:hMece 6s ease-in-out infinite}
#hist .hD.txt{font:800 calc(var(--u)*2.6) ui-monospace,monospace;color:#ffd36b;letter-spacing:.1em;filter:drop-shadow(0 0 6px rgba(255,200,80,.7))}
@keyframes hMece{50%{transform:translate(-50%,-100%) rotate(1.6deg)}}
#hist canvas.hPart{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#hist .h3d{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}
#hist .hVin{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,transparent 58%,rgba(0,0,0,.32))}
#hist .hPjs{position:absolute;left:0;right:0;bottom:calc(31% + env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:flex-end;gap:calc(var(--u)*3);pointer-events:none;padding:0 4%;transition:bottom .35s ease-out}
#hist .hPj{position:relative;font-size:calc(var(--u)*13);line-height:1;transition:transform .35s cubic-bezier(.3,1.6,.5,1),filter .35s,opacity .35s;animation:hResp 3.2s ease-in-out infinite;filter:drop-shadow(0 6px 4px rgba(0,0,0,.25));opacity:.92}
#hist .hPj.chico{font-size:calc(var(--u)*8)}
@media (max-aspect-ratio:3/4){#hist .hPjs[data-n="1"] .hPj,#hist .hPjs[data-n="2"] .hPj{font-size:calc(var(--u)*24)}#hist .hPjs[data-n="3"] .hPj{font-size:calc(var(--u)*19)}#hist .hPjs[data-n="4"] .hPj,#hist .hPjs[data-n="5"] .hPj{font-size:calc(var(--u)*15)}#hist .hPjs .hPj.chico{font-size:calc(var(--u)*11)}#hist .hNomPj{font-size:11px}}
#hist .hPj.gris .hCara{filter:grayscale(1) brightness(1.15)}
#hist .hPj.habla{transform:scale(1.16) translateY(calc(var(--u)*-1.5));opacity:1;z-index:2}
#hist .hPj.calla{filter:brightness(.72) drop-shadow(0 6px 4px rgba(0,0,0,.25))}
#hist .hPj .hX{position:absolute;right:-12%;bottom:-4%;font-size:42%}
#hist .hPj .hE{position:absolute;left:50%;top:-34%;transform:translateX(-50%);font-size:38%;animation:hPop .4s cubic-bezier(.3,1.8,.5,1)}
#hist .hPj.e-feliz,#hist .hPj.e-risa,#hist .hPj.e-amor{animation:hBrinca .7s ease-in-out 2}
#hist .hPj.e-triste .hCara,#hist .hPj.e-pena .hCara,#hist .hPj.e-llora .hCara{filter:saturate(.6) brightness(.92);transform:translateY(4%) rotate(-4deg)}
#hist .hPj.e-sorpresa,#hist .hPj.e-miedo{animation:hTiembla .35s linear 3}
#hist .hPj.e-enojo .hCara{filter:sepia(.4) saturate(2) hue-rotate(-20deg)}
#hist .hCara{display:inline-block;transition:transform .3s,filter .3s}
#hist .hNomPj{position:absolute;left:50%;bottom:-26%;transform:translateX(-50%);font:800 calc(var(--u)*1.9) system-ui;color:#fff;background:rgba(0,0,0,.45);padding:2px 8px;border-radius:9px;white-space:nowrap}
@keyframes hResp{50%{transform:translateY(calc(var(--u)*-.6))}}
@keyframes hBrinca{30%{transform:translateY(calc(var(--u)*-4)) scale(1.05)}60%{transform:translateY(0)}}
@keyframes hTiembla{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
@keyframes hPop{from{transform:translateX(-50%) scale(0)}}
#hist .hCaja{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(720px,94%);max-height:62%;display:flex;flex-direction:column;background:rgba(255,250,240,.97);border:3px solid #3b2314;border-radius:20px;box-shadow:0 8px 0 rgba(59,35,20,.35),0 20px 50px rgba(0,0,0,.35);padding:16px 16px 12px;box-sizing:border-box}
#hist .hQuien{position:absolute;top:-17px;left:16px;font:800 14px system-ui;color:#fff;padding:5px 14px;border-radius:12px;border:3px solid #3b2314;box-shadow:0 3px 0 #3b2314}
#hist .hQuien:empty{display:none}
#hist .hTxt{font-size:clamp(15px,2.2vh,19px);line-height:1.45;min-height:3.6em;overflow:auto;font-weight:600;white-space:pre-wrap}
#hist .hTxt.narra{font-style:italic;font-weight:500;color:#4a3426}
#hist .hTxt.chico{min-height:0;font-size:14px;max-height:5.8em;opacity:.8;margin-bottom:8px}
#hist .hSig{align-self:flex-end;font-size:13px;font-weight:800;opacity:.55;animation:hSigA 1s ease-in-out infinite}
@keyframes hSigA{50%{transform:translateY(3px)}}
#hist .hOps{display:flex;flex-direction:column;gap:8px;overflow:auto;padding:2px}
#hist .hOps button{all:unset;cursor:pointer;display:flex;gap:10px;align-items:center;background:#ffe9bd;border:3px solid #3b2314;border-radius:14px;padding:10px 12px;font:700 clamp(14px,2vh,16.5px) system-ui;color:#3b2314;box-shadow:0 4px 0 #3b2314;transition:transform .08s,background .2s;animation:hOpEntra .3s ease-out backwards}
#hist .hOps button:active{transform:translateY(3px);box-shadow:0 1px 0 #3b2314}
#hist .hOps button:hover{background:#ffd98a}
#hist .hOps button b{flex:none;width:26px;height:26px;border-radius:50%;background:#3b2314;color:#ffe9bd;display:grid;place-items:center;font-size:13px}
#hist .hOps button.oc{background:linear-gradient(90deg,#fff3c4,#ffd6f0)}
@keyframes hOpEntra{from{opacity:0;transform:translateY(8px)}}
#hist .hOps form{display:flex;gap:8px}
#hist .hOps input{flex:1;min-width:0;height:46px;border-radius:12px;border:3px solid #3b2314;background:#fff;padding:0 12px;font:700 17px system-ui;color:#3b2314;-webkit-user-select:text;user-select:text}
#hist .hOps form button{flex:none}
#hist .hBarra{position:absolute;top:calc(8px + env(safe-area-inset-top));left:8px;right:8px;display:flex;gap:6px;align-items:center;z-index:5}
#hist .hBarra button,#hist .hBarra a{all:unset;cursor:pointer;background:rgba(255,250,240,.92);border:3px solid #3b2314;border-radius:12px;padding:6px 10px;font:800 12.5px system-ui;color:#3b2314;box-shadow:0 3px 0 #3b2314}
#hist .hDonde{flex:1;text-align:center;font:800 12px system-ui;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hist .hTar{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;color:#fff;background:radial-gradient(ellipse at center,rgba(20,30,20,.55),rgba(0,0,0,.92));animation:hTarE .7s ease-out}
#hist .hTar.sale{animation:hTarS .5s ease-in forwards}
@keyframes hTarE{from{opacity:0}}
@keyframes hTarS{to{opacity:0}}
#hist .hTar small{font:800 13px system-ui;letter-spacing:.3em;text-transform:uppercase;opacity:.75;animation:hSube .9s .1s ease-out backwards}
#hist .hTar h1{margin:10px 0;font:900 clamp(26px,5.6vh,48px) Georgia,serif;text-shadow:0 4px 20px rgba(0,0,0,.6);animation:hSube .9s .3s ease-out backwards;max-width:16em}
#hist .hTar p{max-width:30em;font-size:clamp(14px,2.2vh,17px);line-height:1.5;opacity:.92;animation:hSube .9s .6s ease-out backwards;white-space:pre-wrap}
#hist .hTar .hToca{margin-top:22px;font:700 12px system-ui;opacity:.6;animation:hSigA 1.2s ease-in-out infinite}
#hist .hTar .hBots{display:flex;flex-direction:column;gap:10px;margin-top:18px;width:min(320px,90%)}
#hist .hTar .hBots button{all:unset;cursor:pointer;text-align:center;background:#ffe9bd;border:3px solid #3b2314;color:#3b2314;border-radius:14px;padding:11px;font:800 15px system-ui;box-shadow:0 4px 0 #3b2314}
#hist .hTar .hBots button.sec{background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.5);box-shadow:none}
#hist .hTar.mision{background:linear-gradient(transparent 25%,rgba(0,0,0,.72) 45%,rgba(0,0,0,.72) 60%,transparent 80%)}
#hist .hTar.mision h1{font-size:clamp(22px,4.4vh,36px)}
#hist .hTar.final h1{color:#ffd36b}
#hist .hTar.final.triste{background:radial-gradient(ellipse at center,rgba(10,10,20,.8),#000)}
#hist .hTar.final.triste h1{color:#cbd5e1}
#hist .hTar .hEstrellas{font-size:28px;letter-spacing:6px;animation:hSube .9s .2s ease-out backwards}
@keyframes hSube{from{opacity:0;transform:translateY(16px)}}
#hist .hLog{position:absolute;inset:0;z-index:9;background:rgba(255,250,240,.98);overflow:auto;padding:calc(56px + env(safe-area-inset-top)) 18px 30px;font-size:15px;line-height:1.5}
#hist .hLog p{margin:0 0 10px}
#hist .hLog b{color:#7c2d12}
#hist .hLog button{all:unset;position:fixed;top:calc(10px + env(safe-area-inset-top));right:12px;z-index:2;cursor:pointer;background:#ffe9bd;border:3px solid #3b2314;border-radius:12px;padding:6px 12px;font:800 13px system-ui;box-shadow:0 3px 0 #3b2314}
#hist .hFlash{position:absolute;inset:0;background:#fff;z-index:7;pointer-events:none;animation:hFl .9s ease-out forwards}
@keyframes hFl{from{opacity:.85}to{opacity:0}}
#hist .hNegro{position:absolute;inset:0;background:#000;z-index:7;pointer-events:none;animation:hNe 2.4s ease-in forwards}
@keyframes hNe{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){#hist *{animation:none!important;transition:none!important}}
`;

  // ---------- DOM ----------
  let raiz, escena, part, pjsDiv, caja, quienDiv, txtDiv, sigDiv, opsDiv, dondeDiv, sonBtn;
  function montar() {
    if (raiz) return;
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    raiz = document.createElement('div'); raiz.id = 'hist'; raiz.hidden = true;
    raiz.innerHTML = `<canvas class="h3d"></canvas><div class="hVin"></div>
      <div class="hBarra"><button class="hOmitir" type="button">⏭ Omitir</button><div class="hDonde"></div><button class="hDiarioB" type="button" title="Diario del explorador">📔</button><button class="hLogB" type="button" title="Lo que ya pasó">📜</button><button class="hSon" type="button" title="Sonido">🔊</button></div>
      <div class="hCaja"><div class="hQuien"></div><div class="hTxt"></div><div class="hOps"></div><div class="hSig">toca para seguir ▼</div></div>`;
    document.body.append(raiz);
    caja = raiz.querySelector('.hCaja'); window.MUNDO3D.montar(raiz.querySelector('.h3d')); const mideCaja = () => { const r = raiz.getBoundingClientRect(), b = caja.getBoundingClientRect(); if (r.height) window.MUNDO3D.caja((b.top - r.top) / r.height); }; new ResizeObserver(mideCaja).observe(caja); addEventListener('resize', mideCaja);
    quienDiv = raiz.querySelector('.hQuien'); txtDiv = raiz.querySelector('.hTxt'); sigDiv = raiz.querySelector('.hSig'); opsDiv = raiz.querySelector('.hOps'); dondeDiv = raiz.querySelector('.hDonde'); sonBtn = raiz.querySelector('.hSon');
    raiz.querySelector('.hOmitir').onclick = (e) => { e.stopPropagation(); preguntarOmitir(); };
    raiz.querySelector('.hLogB').onclick = (e) => { e.stopPropagation(); verLog(); };
    raiz.querySelector('.hDiarioB').onclick = (e) => { e.stopPropagation(); verDiario(); };
    sonBtn.onclick = (e) => { e.stopPropagation(); try { window.SFX && window.SFX.toggle(); } catch { /* nada */ } pintaSon(); if (window.SFX && window.SFX.on) { window.SFX.musica(musAct); window.SFX.ambiente(ambAct); } };
    raiz.addEventListener('pointerup', (e) => { if (e.target.closest('button,input,form,a,.hLog,.hTar')) return; tocar(); });
    document.addEventListener('keydown', (e) => {
      if (raiz.hidden) return; if (e.target.tagName === 'INPUT') return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); const t = raiz.querySelector('.hTar'); if (t) t.click(); else tocar(); }
      const n = +e.key; if (n >= 1 && n <= 9) { const b = opsDiv.querySelectorAll('button')[n - 1]; if (b) b.click(); }
    });
  }
  const pintaSon = () => { sonBtn.textContent = window.SFX && window.SFX.on === false ? '🔇' : '🔊'; };

  // ---------- escenario ----------
  let lugarAct = '', tipoPart = '', musAct = null, ambAct = null;
  function ponLugar(k) { if (!k || k === lugarAct || !window.MUNDO3D.tiene(k)) return; lugarAct = k; if (S) S._lugar = k; window.MUNDO3D.lugar(k); }
  function musica(t) { musAct = t ? 'h_' + t : null; if (S) S._mus = t || null; try { window.SFX && window.SFX.musica(musAct); } catch { /* nada */ } }
  function ambiente(a) { ambAct = a || null; if (S) S._amb = ambAct; try { window.SFX && window.SFX.ambiente(ambAct); } catch { /* nada */ } }

  // ---------- personajes en pantalla (los dibuja el mundo 3D) ----------
  let quienes = [];
  function ponQuien(l) { quienes = (l || []).filter((k) => PJ[k] && k !== 'yo'); if (S) S._quien = quienes; window.MUNDO3D.quien(quienes); }
  function resalta(k, emo, ms, t) { if (k && k !== 'yo' && PJ[k] && !quienes.includes(k)) ponQuien([...quienes, k].slice(-5)); window.MUNDO3D.habla(k, emo, ms, t); }

  // ---------- estado y efectos ----------
  const H = window.HIST = window.HIST || {};
  H.grupo = (s) => (s.f.finn_fuera ? 0 : 1) + (s.f.mimo_fuera ? 0 : 1) + (s.f.nox_grupo ? 1 : 0);
  function aplicar(fx) {
    if (!fx) return;
    if (typeof fx === 'function') { try { fx(S); } catch (e) { console.error('historia fx', e); } return; }
    for (const [k, v] of Object.entries(fx)) {
      if (SUMA.has(k)) { S[k] = (S[k] || 0) + v; if (REL.includes(k)) S[k] = Math.max(-5, Math.min(5, S[k])); if (k === 'pistas') S[k] = Math.max(0, Math.min(10, S[k])); }
      else S.f[k] = v;
    }
  }
  const nom = () => S.nombre || 'amigo';
  const sust = (t) => String(t).replace(/\{n\}/g, nom()).replace(/\{miedo\}/g, S.f.miedo || 'algo').replace(/\{N\}/g, nom().toUpperCase());

  // ---------- reproducir líneas ----------
  function expandir(arr, out = []) {
    for (let x of arr || []) {
      if (typeof x === 'function') { try { x = x(S); } catch (e) { console.error('historia línea', e); x = null; } }
      if (x == null || x === false || x === '') continue;
      if (x && x.varias) expandir(x.varias, out);
      else out.push(x);
    }
    return out;
  }
  let cola = [], escribiendo = null, lineaCompleta = '', esperando = null, bloqueo = false, logL = [];
  function reproducir(lineas) { return new Promise((ok) => { cola = expandir(lineas); esperando = ok; siguiente(); }); }
  function siguiente() {
    while (cola.length) {
      const x = cola.shift();
      if (typeof x === 'object' && !Array.isArray(x)) {   // instrucción de escena
        if (x.lugar) ponLugar(x.lugar); if (x.quien) ponQuien(typeof x.quien === 'function' ? x.quien(S) : x.quien);
        if ('mus' in x) musica(x.mus); if ('amb' in x) ambiente(x.amb); if (x.sfx) sfx(x.sfx);
        if (x.fx) aplicar(x.fx); if (x.flash) flash(); if (x.negro) negro();
        continue;
      }
      return mostrarLinea(x);
    }
    const ok = esperando; esperando = null; if (ok) ok();
  }
  function mostrarLinea(x) {
    let k = null, t, emo = null;
    if (Array.isArray(x)) [k, t, emo] = x; else t = x;
    t = sust(t); opsDiv.innerHTML = ''; sigDiv.style.visibility = 'hidden'; txtDiv.className = 'hTxt' + (k ? '' : ' narra');
    const p = k ? PJ[k] : null;
    quienDiv.textContent = k ? (k === 'yo' ? nom() : p ? p.n : k) : ''; quienDiv.style.background = p ? p.c : '#0f766e';
    resalta(k, emo, t.length * 13 + 250, t); window.MUNDO3D.caminar(true);
    if (k && emo && /feliz|risa|amor/.test(emo)) sfx('pop', { vol: 0.35 });
    logL.push(k ? `<b>${quienDiv.textContent}:</b> ${t}` : `<i>${t}</i>`); if (logL.length > 200) logL.shift();
    lineaCompleta = t; let i = 0; txtDiv.textContent = '';
    clearInterval(escribiendo);
    escribiendo = setInterval(() => {
      i += t.length > 220 ? 3 : 2; txtDiv.textContent = t.slice(0, i);
      if (i % 8 === 0 && k) sfx('tecla', { vol: 0.12 });
      if (i >= t.length) { clearInterval(escribiendo); escribiendo = null; sigDiv.style.visibility = 'visible'; }
    }, 26);
  }
  function tocar() {
    if (bloqueo || opsDiv.childElementCount) return;
    if (escribiendo) { clearInterval(escribiendo); escribiendo = null; txtDiv.textContent = lineaCompleta; sigDiv.style.visibility = 'visible'; return; }
    if (esperando) { sfx('tic', { vol: 0.25 }); siguiente(); }
  }
  function flash() { const d = document.createElement('div'); d.className = 'hFlash'; raiz.append(d); setTimeout(() => d.remove(), 1000); }
  function negro() { const d = document.createElement('div'); d.className = 'hNegro'; raiz.append(d); setTimeout(() => d.remove(), 2600); }

  // ---------- tarjetas (capítulo, misión, final, menús) ----------
  function tarjeta(html, clase = '', botones = null, auto = 0) {
    return new Promise((ok) => {
      const t = document.createElement('div'); t.className = 'hTar ' + clase; t.innerHTML = html;
      let hecho = false; const fin = (v) => { if (hecho) return; hecho = true; t.classList.add('sale'); setTimeout(() => t.remove(), 480); ok(v); };
      if (botones) { const b = document.createElement('div'); b.className = 'hBots'; for (const [txt, v, sec] of botones) { const x = document.createElement('button'); x.type = 'button'; x.textContent = txt; if (sec) x.className = 'sec'; x.onclick = (e) => { e.stopPropagation(); sfx('pop'); fin(v); }; b.append(x); } t.append(b); }
      else { const s = document.createElement('div'); s.className = 'hToca'; s.textContent = 'toca para seguir'; t.append(s); let listo = false; setTimeout(() => { listo = true; }, 700); t.onclick = () => { if (listo) fin(); }; if (auto) setTimeout(() => fin(), auto); }
      raiz.append(t);
    });
  }
  const capTitulos = {};
  async function ir(id) {
    const n = ESC[id]; if (!n) { console.error('historia: no existe la escena', id); return terminarHistoria(); }
    S.nodo = id; pon(EST_K, S);
    bloqueo = true; opsDiv.innerHTML = '';
    if (n.cap) {
      capTitulos[n.cap.n] = n.cap.t; S.cap = n.cap.n; musica(null); ambiente(null);
      if (n.lugar) ponLugar(n.lugar); ponQuien([]); quienDiv.textContent = ''; txtDiv.textContent = '';
      sfx('llega'); await tarjeta(`<small>Peach: Más allá del bosque</small><h1>Capítulo ${n.cap.n}</h1><p>${n.cap.t}</p>`, 'cap');
    }
    if (n.lugar) ponLugar(typeof n.lugar === 'function' ? n.lugar(S) : n.lugar);
    if ('mus' in n) musica(n.mus); if ('amb' in n) ambiente(n.amb);
    if (n.quien) ponQuien(typeof n.quien === 'function' ? n.quien(S) : n.quien);
    if (n.mision) { S.mision = n.mision; window.MUNDO3D.calma(); sfx('campanita', { nota: 0 }); await tarjeta(`<small>Capítulo ${S.cap || 1}</small><h1>${n.mision}</h1>`, 'mision', null, 2600); }
    dondeDiv.textContent = `Cap. ${S.cap || 1}${S.mision ? ' · ' + S.mision : ''}`;
    aplicar(n.fx); bloqueo = false;
    await reproducir(n.t);
    await opciones(id, n);
  }
  function opciones(id, n) {
    return new Promise((ok) => {
      if (n.pide === 'nombre') return pedirNombre(n, ok);
      let ops = (n.op || []).map((o, i) => ({ ...o, i }));
      const hechos = n.multi ? (S.f['_' + id] || []) : [];
      ops = ops.filter((o) => !hechos.includes(o.i) && (!o.si || seguro(() => o.si(S))));
      if (n.multi && (hechos.length >= n.multi || !ops.length)) { delete S.f['_' + id]; ok(); return ir(destino(n.ir)); }
      if (!ops.length) { ok(); return despues(n); }
      window.MUNDO3D.caminar(false); sigDiv.style.visibility = 'hidden';
      if (n.pregunta) { txtDiv.className = 'hTxt chico'; txtDiv.textContent = sust(n.pregunta); }
      else txtDiv.classList.add('chico');
      if (n.multi) { const r = n.multi - hechos.length; txtDiv.textContent = (txtDiv.textContent ? txtDiv.textContent + '\n' : '') + `(Te ${r === 1 ? 'queda 1 cosa' : `quedan ${r} cosas`} por elegir)`; }
      ops.forEach((o, j) => {
        const b = document.createElement('button'); b.type = 'button'; if (o.oculta) b.className = 'oc';
        b.innerHTML = `<b>${'ABCDEFGHI'[j]}</b><span></span>`; b.querySelector('span').textContent = (o.oculta ? '✨ ' : '') + sust(typeof o.t === 'function' ? o.t(S) : o.t);
        b.onclick = async (e) => {
          e.stopPropagation(); if (bloqueo) return; bloqueo = true; sfx('pop'); opsDiv.innerHTML = ''; txtDiv.className = 'hTxt';
          logL.push(`<b>➜ Elegiste:</b> ${b.querySelector('span').textContent}`);
          if (n.multi) S.f['_' + id] = [...hechos, o.i];
          aplicar(o.fx); bloqueo = false;
          await reproducir(o.dice);
          ok();
          if (o.ir) ir(destino(o.ir)); else if (n.multi) ir(id); else despues(n);
        };
        opsDiv.append(b);
      });
    });
  }
  const seguro = (f) => { try { return f(); } catch (e) { console.error('historia si', e); return false; } };
  const destino = (d) => (typeof d === 'function' ? seguro(() => d(S)) : d);
  async function despues(n) {
    if (n.final) await mostrarFinal(typeof n.final === 'function' ? n.final(S) : n.final);
    if (n.fin) { if (window.HIST_EPILOGO) { const ep = seguro(() => window.HIST_EPILOGO(S, S.nodo)) || []; if (ep.length) { bloqueo = false; await reproducir(ep); } } return creditos(); }
    const d = destino(n.ir); if (d) ir(d); else terminarHistoria();
  }
  async function mostrarFinal(f) {
    if (!f) return;
    if (!meta.finales.includes(f.id)) { meta.finales.push(f.id); guardaMeta(); }
    const triste = f.tipo === 'triste';
    sfx(triste ? 'cerrar' : 'fanfarria');
    const est = { 'muy bueno': '⭐⭐⭐', bueno: '⭐⭐', esperanza: '⭐', triste: '🌑' }[f.tipo] || '✦';
    await tarjeta(`<div class="hEstrellas">${est}</div><small>${f.cap ? 'Final del capítulo ' + f.cap : 'Final'}${f.tipo ? ' · ' + f.tipo : ''}</small><h1>${f.t}</h1>${f.p ? `<p>${sust(f.p)}</p>` : ''}<p style="opacity:.6;font-size:13px">Finales descubiertos: ${meta.finales.length} de ${TOTAL_FINALES}</p>`, 'final' + (triste ? ' triste' : ''));
  }

  // ---------- nombre ----------
  function pedirNombre(n, ok) {
    txtDiv.className = 'hTxt chico'; sigDiv.style.visibility = 'hidden';
    const f = document.createElement('form'); f.innerHTML = '<input maxlength="24" placeholder="Escribe tu nombre" autocomplete="given-name" aria-label="Tu nombre"><button type="submit">Listo</button>';
    const inp = f.querySelector('input'); inp.value = S.nombre || nombreGuardado();
    f.onsubmit = (e) => {
      e.preventDefault(); let v = inp.value.replace(/[^\p{L} '-]/gu, '').trim().slice(0, 24);
      if (v.length < 2) { inp.placeholder = 'Escríbelo bien, porfa'; inp.value = ''; return; }
      v = v.charAt(0).toUpperCase() + v.slice(1); S.nombre = v;
      try { if (!nombreGuardado()) localStorage.setItem('peach-nombre', v); } catch { /* nada */ }
      sfx('acierto'); opsDiv.innerHTML = ''; ok(); despues(n);
    };
    opsDiv.append(f); setTimeout(() => inp.focus(), 200);
  }

  // ---------- omitir, abrir, cerrar ----------
  async function preguntarOmitir() {
    if (raiz.querySelector('.hTar')) return;
    const r = await tarjeta('<small>Omitir</small><h1>¿Omitir la historia?</h1><p>Se guarda justo donde vas. Peach se desbloquea en su cuarto y puedes seguir la historia cuando quieras con el botón 📖.</p>', '', [['Seguir jugando la historia', 0], ['Sí, omitir por ahora', 1, true]]);
    if (r) { meta.desbloqueado = true; guardaMeta(); cerrar(); }
  }
  function verLog() {
    const d = document.createElement('div'); d.className = 'hLog';
    d.innerHTML = '<button type="button">✕ Cerrar</button>' + (logL.length ? logL.map((l) => `<p>${l}</p>`).join('') : '<p>Todavía no pasa nada.</p>');
    d.querySelector('button').onclick = (e) => { e.stopPropagation(); d.remove(); };
    raiz.append(d); d.scrollTop = d.scrollHeight;
  }
  // 📔 Diario del explorador: el mundo, los personajes y los secretos (se desbloquean al avanzar)
  const FINALES = [['1A', 'Cap. 1 · El camino de la confianza'], ['1B', 'Cap. 1 · El mapa robado'], ['1C', 'Cap. 1 · El error que no se puede deshacer'], ['2-familia', 'Cap. 2 · Una familia de exploradores'], ['2-precio', 'Cap. 2 · El precio de la verdad'], ['2-rescate', 'Cap. 2 · El rescate'], ['2-separados', 'Cap. 2 · Caminos separados'], ['2-perdida', 'Cap. 2 · La expedición perdida'], ['2-ultima', 'Cap. 2 · La última oportunidad'],
    ['3-1', '⭐⭐⭐ Nuestro nuevo hogar'], ['3-2', '⭐⭐⭐ La promesa cumplida'], ['3-3', '⭐⭐⭐ Una familia para siempre'], ['3-4', '⭐⭐⭐ El refugio'], ['3-5', '⭐⭐ El último rescate'], ['3-6', '⭐⭐ Los amigos nunca olvidan'], ['3-7', '⭐⭐ Dos caminos'], ['3-8', '⭐⭐ El viaje inesperado'], ['3-9', '⭐ La ruta incompleta'], ['3-10', '⭐ El explorador solitario'], ['3-11', '⭐ La última carta'], ['3-12', '🌑 El final que nadie quería']];
  function verDiario() {
    const cap = (S && S.cap) || 1, f = (S && S.f) || {}, ya = (k) => f[k] || meta.terminada, d = document.createElement('div'); d.className = 'hLog';
    const sec = (t, ok, html) => `<h3 style="margin:18px 0 6px;font:900 17px system-ui;color:#7c2d12">${ok ? t : '🔒 ' + t}</h3>${ok ? html : '<p style="opacity:.6">Sigue jugando para descubrirlo.</p>'}`;
    const pj = (n, t, ok = true) => (ok ? `<p><b>${n}.</b> ${t}</p>` : `<p style="opacity:.55"><b>???</b> Todavía no lo conoces.</p>`);
    d.innerHTML = '<button type="button">✕ Cerrar</button><h2 style="margin:0 0 4px;font:900 22px system-ui">📔 Diario del explorador</h2><p style="opacity:.7">Lo que vas descubriendo se queda escrito aquí.</p>'
      + sec('El Bosque de las Primeras Señales', true, '<p>Un lugar húmedo y antiguo donde casi todos sus habitantes nacen, viven y envejecen sin salir. No es que esté prohibido: simplemente los caminos se vuelven confusos pasando la colina del mirador, y quienes salían a explorarlos fueron dejando de volver. Con los años, «irse» pasó a ser una palabra que se dice en voz baja.</p><p>El sendero del arroyo, donde empieza todo, es luminoso y seguro. El cruce del letrero es el primer lugar donde elegir tiene peso. El Albergue del Roble es el hogar, el sitio al que la historia siempre regresa. Y el río es la frontera: ahí aparecen la brújula y Nox, las dos cosas que rompen la calma.</p>')
      + sec('Más allá del bosque', cap >= 2 || meta.terminada, '<p>Según los rumores, fuera del bosque hay un puerto, unas montañas con pueblos y, mucho más allá, una ciudad donde las luces no se apagan. Nadie del bosque la llama por su nombre, porque casi nadie lo sabe: Nueva York.</p>')
      + sec('Los personajes', true, pj('Peach', 'Mono pequeño, curioso y hablador. Quiere conocer el mundo desde que encontró, de muy chico, una postal rota arrastrada por el río. Dibuja porque es la única forma de visitar lugares que tiene. Trata a todos como si fueran interesantes. A veces se ilusiona tanto que no ve el peligro. Su miedo secreto es que un día se le quiten las ganas.')
        + pj('Oldo', 'Tortuga anciana que administra el albergue. Habla en frases que parecen consejos, porque así evita contar lo que de verdad pasó. Pone cada noche un plato de más. No quiere impedir que los jóvenes viajen: quiere que viajen mejor que él.', cap > 1 || S.nodo !== 'c1m1')
        + pj('Mimo', 'Mapache inventor. Lleva la cuenta de sus tuercas y de las veces que se han reído de él; la segunda lista es más larga. Su primer vehículo se incendió delante de todo el albergue. Lo que necesita no es que le digan que es un genio, sino que alguien se quede a escuchar cómo funciona.', cap > 1 || ya('conoce_mimo') || /c1m([4-9]|10)|c1s|c1x|c1_libre/.test(S.nodo))
        + pj('Finn', 'Zorro joven, rápido y competitivo. Convierte todo en carrera porque así no tiene que conversar. Recuerda muy poco de su padre: la espalda, las tres rayas que tallaba y una brújula. Está enojado con él y a la vez lo busca. Respeta a quien juega limpio y detesta que le hagan favores.', cap > 1 || ya('conoce_finn') || /c1m([5-9]|10)|c1s|c1x|c1_libre/.test(S.nodo))
        + pj('Nox', 'Gato negro, callado. Lleva años viajando solo de albergue en albergue, preguntando por una expedición de la que nadie quiere hablar. No pide ayuda porque cada vez que la pidió le contestaron con silencio. Si confían en él, es el más leal de todos. Sabe silbar, y enseñar a silbar es su forma de querer a alguien.', cap > 1 || /c1m(8|9|10)/.test(S.nodo))
        + pj('Lumo', 'Conejo de sombrero de paja que conoce todos los atajos. Bueno, casi todos.', cap > 2 || ya('lumo_grupo'))
        + pj('Bruna', 'Garza cartógrafa. Cosió la primera insignia de la estrella. Vive en una torre llena de mapas que se mecen con el viento.', cap >= 3 && ya('sabe_bruna') || meta.terminada)
        + pj('Tú', 'Llegaste al bosque sin recordar bien cómo. Para Peach, eso te convierte en lo más interesante que ha pasado en años. Tu forma de ser la construyen tus decisiones.'))
      + sec('La antigua expedición', meta.terminada || (cap >= 3 && /c3m([6-9]|10)|c3_/.test(S.nodo)), '<p>Hace muchos años existió una pequeña organización de exploradores que usaba como símbolo una estrella. Su regla era no abandonar a nadie. Siete de ellos salieron del Albergue del Roble buscando una ciudad lejana donde cualquiera podía empezar de nuevo. Los guiaba Bruna, una garza cartógrafa. Entre ellos iban el padre de Finn, un familiar de Nox y Oldo, que entonces era joven y ya era lento.</p><p>El viaje salió mal poco a poco. Encontraron en el camino un refugio donde varios viajeros perdidos habían formado una comunidad. Unos cazadores de tesoros siguieron a la expedición y lo saquearon. Bruna se culpó, porque ella había compartido la ruta, y el grupo se partió.</p><p>Oldo regresó al bosque. El padre de Finn volvió hacia atrás para ayudar a los que faltaban, y por eso su hijo creyó que lo había abandonado. El familiar de Nox decidió quedarse a vivir en el nuevo refugio, pero la carta que lo explicaba nunca llegó. Bruna juró que nadie volvería a reconstruir la ruta.</p><p>El cuarto del retrato guarda la lista de nombres. La brújula perteneció al padre de Finn. El mapa robado tiene marcada la primera mitad del camino.</p>')
      + sec('Cómo se juega', true, '<p>La historia se lee como un árbol: avanza y, en ciertos puntos, se abre en ramas. Cada rama deja una huella y después las ramas vuelven a encontrarse. Lo que hiciste antes regresa más adelante, aunque nadie te avise.</p><p>Decir que no también es jugar. Ningún personaje cambia de opinión sin que tú hayas hecho algo, y perdonar no devuelve la confianza de golpe. Cuando alguien necesita ayuda, piensa: casi siempre hay una forma lógica de ayudar, y si te equivocas, puedes intentarlo otra vez.</p>')
      + sec(`Finales descubiertos (${meta.finales.length} de ${FINALES.length})`, true, FINALES.map(([id, t]) => (meta.finales.includes(id) ? `<p>✅ ${t}</p>` : '<p style="opacity:.5">❔ ???</p>')).join(''));
    d.querySelector('button').onclick = (e) => { e.stopPropagation(); d.remove(); };
    raiz.append(d); d.scrollTop = 0;
  }
  async function creditos() {
    musica('estrellas'); ambiente(null); ponLugar('creditos'); ponQuien(['peach']);
    const C = ESC.__creditos ? expandir(ESC.__creditos) : [];
    for (const p of C) await tarjeta(`<small>Créditos</small><p>${sust(typeof p === 'string' ? p : p[1])}</p>`, 'cap');
    await tarjeta(`<small>Fin</small><h1>Peach: Más allá del bosque</h1><p>Historia original del PITCH «Más allá del bosque».\nHecho para Highlight.\n\nFinales descubiertos: ${meta.finales.length} de ${TOTAL_FINALES}</p>`, 'final');
    terminarHistoria();
  }
  function terminarHistoria() { meta.desbloqueado = true; meta.terminada = true; guardaMeta(); S.nodo = 'fin'; pon(EST_K, S); cerrar(); }
  function cerrar() {
    clearInterval(escribiendo); escribiendo = null; cola = []; esperando = null;
    raiz.hidden = true; window.MUNDO3D.encender(false); musica(null); ambiente(null);
    window.HISTORIA_ON = false; window.dispatchEvent(new Event('historia-cerrada'));
  }
  async function abrir() {
    montar(); S = lee(EST_K, null); const sc = S ? { l: S._lugar, q: S._quien, m: S._mus, a: S._amb } : {}; raiz.hidden = false; window.HISTORIA_ON = true; pintaSon(); window.MUNDO3D.encender(true);
    for (const t of raiz.querySelectorAll('.hTar,.hLog')) t.remove();
    lugarAct = ''; ponLugar('arroyo'); ponQuien([]); quienDiv.textContent = ''; txtDiv.textContent = ''; opsDiv.innerHTML = ''; sigDiv.style.visibility = 'hidden';
    if (S && S.nodo === 'fin') {
      const r = await tarjeta(`<small>Peach: Más allá del bosque</small><h1>Ya terminaste la historia</h1><p>Finales descubiertos: ${meta.finales.length} de ${TOTAL_FINALES}.\nCada decisión cambia lo que pasa. ¿Quieres probar otro camino?</p>`, '', [['📖 Jugar otra vez desde el principio', 1], ['Volver con Peach', 0, true]]);
      if (!r) return cerrar(); S = nuevo(); window.MUNDO3D.reinicia(); return ir(S.nodo);
    }
    if (S && S.nodo && S.nodo !== 'c1_cap' && ESC[S.nodo]) {
      const r = await tarjeta(`<small>Peach: Más allá del bosque</small><h1>¿Seguimos?</h1><p>Te quedaste en el capítulo ${S.cap || 1}${S.mision ? ': ' + S.mision : ''}.</p>`, '', [['▶ Seguir donde me quedé', 1], ['Empezar desde el principio', 2, true], ['Volver con Peach', 0, true]]);
      if (!r) return cerrar(); if (r === 2) S = nuevo();
      else { if (sc.l) ponLugar(sc.l); if (sc.q) ponQuien(sc.q); musica(sc.m); ambiente(sc.a); }
      return ir(S.nodo);
    }
    S = nuevo(); ir(S.nodo);
  }
  H.abrir = abrir; H.meta = () => meta; H.estado = () => S; H.L = L; H.PJ = PJ;
  H.reiniciar = () => { S = nuevo(); meta = { desbloqueado: false, terminada: false, finales: [] }; guardaMeta(); pon(EST_K, S); };
  // la primera vez es obligatoria: hasta terminarla u omitirla, Peach espera
  const arrancar = () => { if (!meta.desbloqueado) abrir(); };
  if (document.readyState === 'complete') setTimeout(arrancar, 50); else addEventListener('load', () => setTimeout(arrancar, 50));
})();
