// 🎵 Música de Highlight: UN solo reproductor para toda la app.
// · Suena con <audio> (sigue con la pantalla apagada y sale en la barra de notificaciones con sus botones).
// · Vive en la pestaña 🎵 Música de Mighty; fuera de ella se vuelve un mini reproductor que puedes arrastrar.
// · Buscar · ❤️ Mi música (tu lista, de inicio a fin o aleatoria) · ✨ Para ti (lo que te puede gustar) · 📜 Fila · 🎬 Video.
(() => {
  if (window.MUSICA) return;
  const YT = 'https://www.youtube-nocookie.com';
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* lleno */ } };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hk = () => window.HK || {};
  const cab = () => (hk().cab ? hk().cab() : { 'Content-Type': 'application/json' });
  const vib = (p) => { try { hk().vibrar && hk().vibrar(p); } catch { /* nada */ } };
  const mm = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const portada = (id, q = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
  const limpia = (c) => ({ id: c.id, t: String(c.t || '').slice(0, 160), c: String(c.c || '').slice(0, 80), d: +c.d || 0 });
  async function api(ruta, cuerpo) {
    const r = await fetch('/api/musica/' + ruta, { method: 'POST', headers: cab(), body: JSON.stringify(cuerpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) throw new Error(j.error || (r.status === 401 ? 'Entra a Highlight primero.' : 'No pude conectar con la música.'));
    return j;
  }

  // ---------- estilos ----------
  const css = document.createElement('style');
  css.textContent = `
  #muRep{position:fixed;z-index:80;display:none;flex-direction:column;gap:8px;color:#eef2ff;font:14px/1.4 system-ui,"Segoe UI",Roboto,sans-serif;background:rgba(9,7,20,.97);border:1px solid rgba(34,211,238,.35);border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 28px rgba(34,211,238,.14);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);overflow:hidden;touch-action:manipulation}
  #muRep.on{display:flex}#muRep *{box-sizing:border-box}
  #muRep button{font:inherit;color:inherit;cursor:pointer}
  #muRep.grande{left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));width:min(460px,96vw);height:min(720px,86vh);padding:12px}
  #muRep.panel{padding:12px;border-radius:16px;box-shadow:none}
  .muCab{display:flex;align-items:center;gap:6px}.muCab b{flex:1;font-size:15px}
  .muCab button,.muAcc button,.muTabs button{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);border-radius:10px;min-height:32px;padding:0 10px}
  #muRep.panel .muCab{display:none}
  .muTop{display:flex;gap:12px;align-items:center}
  .muArte{position:relative;flex:none;width:118px;aspect-ratio:1;border-radius:14px;overflow:hidden;background:#111 center/cover no-repeat;box-shadow:0 6px 20px rgba(0,0,0,.5)}
  .muArte.sinArte::after{content:'🎵';position:absolute;inset:0;display:grid;place-items:center;font-size:42px;opacity:.6}
  #muRep.video .muTop{flex-direction:column;align-items:stretch}#muRep.video .muArte{width:100%;aspect-ratio:16/9}
  .muArte iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  .muInfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
  .muTit{font-weight:800;font-size:15.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .muSub{opacity:.7;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .muFav{align-self:flex-start;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);border-radius:999px;padding:3px 12px;font-size:13px}
  .muFav.si{border-color:#f472b6;background:rgba(244,114,182,.16)}
  .muBarra{display:flex;align-items:center;gap:8px;font-size:11.5px;opacity:.9;font-variant-numeric:tabular-nums}
  .muBarra input{flex:1;accent-color:#22d3ee;height:22px;margin:0}
  .muCtl{display:flex;gap:6px;justify-content:center;align-items:center}
  .muCtl button{border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);border-radius:12px;height:42px;flex:1;max-width:70px;font-size:17px}
  .muCtl button.pp{max-width:84px;height:48px;border:none;background:linear-gradient(135deg,#06b6d4,#7c3aed);font-size:20px;box-shadow:0 0 18px rgba(34,211,238,.35)}
  .muCtl button.on{border-color:#22d3ee;color:#67e8f9;box-shadow:0 0 10px rgba(34,211,238,.35)}
  .muCtl button small{font-size:10px;vertical-align:super}
  .muTabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;flex:none}.muTabs::-webkit-scrollbar{display:none}
  .muTabs button{flex:none;white-space:nowrap;font-size:13px}.muTabs button[aria-pressed=true]{border-color:#22d3ee;background:rgba(34,211,238,.16)}
  .muBus{display:flex;gap:6px;flex:none}.muBus[hidden]{display:none}.muBus input{flex:1;min-width:0;height:40px;border-radius:12px;border:1px solid rgba(34,211,238,.4);background:rgba(0,0,0,.45);color:#fff;padding:0 12px;font:inherit;font-size:16px;outline:none}
  .muBus button{border:none;border-radius:12px;width:46px;background:linear-gradient(135deg,#0891b2,#7c3aed);font-size:16px}
  .muAcc{display:flex;gap:6px;flex-wrap:wrap;flex:none}.muAcc:empty{display:none}.muAcc small{opacity:.7;align-self:center}
  .muLista{flex:1;min-height:60px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;overscroll-behavior:contain}
  .muVacio{opacity:.7;padding:10px;text-align:center;font-size:13px}
  .muItem{display:flex;align-items:center;gap:8px;padding:5px;border-radius:11px;background:rgba(255,255,255,.05)}
  .muItem.sonando{background:rgba(34,211,238,.16);outline:1px solid rgba(34,211,238,.45)}
  .muItem .toca{flex:1;min-width:0;display:flex;align-items:center;gap:8px;border:none;background:none;text-align:left;padding:0}
  .muItem img{width:64px;height:36px;object-fit:cover;border-radius:7px;flex:none;background:#222}
  .muItem .tx{flex:1;min-width:0;font-size:12.5px;line-height:1.25}.muItem .tx b{font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.muItem .tx small{opacity:.6;font-size:11px}
  .muItem .mini{flex:none;border:1px solid rgba(255,255,255,.2);background:none;border-radius:9px;width:32px;height:30px;font-size:13px}
  /* mini reproductor: se arrastra a donde quieras */
  #muRep.mini{width:300px;max-width:calc(100vw - 12px);padding:7px;gap:0;border-radius:16px;cursor:grab;touch-action:none}
  #muRep.mini.arrastra{cursor:grabbing;opacity:.92}
  #muRep.mini>*:not(.muMini){display:none}.muMini{display:none;align-items:center;gap:8px}#muRep.mini .muMini{display:flex}
  .muMini .art{width:42px;height:42px;border-radius:10px;flex:none;background:#111 center/cover no-repeat;position:relative;overflow:hidden}
  .muMini .art i{position:absolute;inset:auto 0 0 0;height:3px;background:#22d3ee;transform-origin:left;transform:scaleX(0)}
  .muMini .tx{flex:1;min-width:0;font-size:12px;line-height:1.2}.muMini .tx b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.muMini .tx small{opacity:.65}
  .muMini button{border:none;background:rgba(255,255,255,.08);border-radius:9px;width:30px;height:34px;font-size:14px;flex:none}
  .muMini button.pp{background:linear-gradient(135deg,#06b6d4,#7c3aed)}
  .muEq{display:inline-flex;gap:2px;align-items:flex-end;height:10px;margin-right:4px}.muEq u{width:3px;height:3px;background:#22d3ee;border-radius:1px}
  #muRep.suena .muEq u{animation:muEq .5s ease-in-out infinite alternate}.muEq u:nth-child(2){animation-delay:.15s!important}.muEq u:nth-child(3){animation-delay:.3s!important}
  @keyframes muEq{to{height:10px}}
  @media (prefers-reduced-motion:reduce){#muRep.suena .muEq u{animation:none;height:8px}}`;
  document.head.appendChild(css);

  // ---------- el reproductor (uno solo) ----------
  const el = document.createElement('section'); el.id = 'muRep'; el.setAttribute('aria-label', 'Reproductor de música');
  el.innerHTML = `
    <div class="muCab"><b>🎵 Música</b><button type="button" data-a="mini" aria-label="Minimizar">▁</button><button type="button" data-a="cerrar" aria-label="Cerrar">✕</button></div>
    <div class="muTop"><div class="muArte sinArte"></div><div class="muInfo"><div class="muTit">Nada sonando</div><div class="muSub">Busca cualquier canción</div><button type="button" class="muFav" data-a="fav">♡ Guardar</button></div></div>
    <div class="muBarra"><span class="t0">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="Posición"><span class="t1">0:00</span></div>
    <div class="muCtl"><button type="button" data-a="alea" aria-label="Aleatorio">🔀</button><button type="button" data-a="ant" aria-label="Anterior">⏮</button><button type="button" class="pp" data-a="pp" aria-label="Reproducir">▶</button><button type="button" data-a="sig" aria-label="Siguiente">⏭</button><button type="button" data-a="rep" aria-label="Repetir">🔁</button></div>
    <div class="muTabs"><button type="button" data-v="buscar">🔎 Buscar</button><button type="button" data-v="mia">❤️ Mía</button><button type="button" data-v="parati">✨ Para ti</button><button type="button" data-v="fila">📜 Fila</button><button type="button" data-a="video" aria-pressed="false">🎬 Video</button></div>
    <form class="muBus"><input type="search" enterkeyhint="search" placeholder="Busca cualquier canción…" aria-label="Buscar canción" maxlength="100"><button aria-label="Buscar">🔎</button></form>
    <div class="muAcc"></div>
    <div class="muLista"></div>
    <div class="muMini"><span class="art"><i></i></span><span class="tx"><b></b><small><span class="muEq"><u></u><u></u><u></u></span><span class="est"></span></small></span><button type="button" data-a="ant" aria-label="Anterior">⏮</button><button type="button" class="pp" data-a="pp" aria-label="Reproducir">▶</button><button type="button" data-a="sig" aria-label="Siguiente">⏭</button><button type="button" data-a="cerrar" aria-label="Cerrar">✕</button></div>`;
  const q = (s) => el.querySelector(s), qa = (s) => el.querySelectorAll(s);
  const au = new Audio(); au.preload = 'auto'; au.setAttribute('playsinline', '');

  // ---------- estado ----------
  let cola = (leer('mu-cola', []) || []).filter((c) => c && /^[\w-]{11}$/.test(c.id)).slice(0, 300), i = Math.min(leer('mu-i', -1), cola.length - 1);
  let mia = (leer('mu-mia', []) || []).filter((c) => c && /^[\w-]{11}$/.test(c.id)).slice(0, 500);
  let paraTi = [], paraTiDe = '', resultados = [], vista = 'buscar', repetir = leer('mu-rep', 'no'), alea = !!leer('mu-alea', false);
  let video = false, tVideo = 0, frame = null, cargando = 0, fallos = 0, modo = 'oculto', panelEl = null, mPos = leer('mu-pos', null);
  const actual = () => cola[i] || null;
  const guardarCola = () => { guardar('mu-cola', cola.slice(-300)); guardar('mu-i', i); };
  const enMia = (id) => mia.some((c) => c.id === id);
  const suena = () => (video ? estadoVideo === 1 : !au.paused && !au.ended);
  let estadoVideo = -1;

  // ---------- dónde está: oculto · grande · panel (pestaña Música) · mini ----------
  function colocar() {
    el.classList.toggle('on', modo !== 'oculto'); ['grande', 'panel', 'mini'].forEach((m) => el.classList.toggle(m, modo === m));
    el.style.cssText = '';
    if (modo === 'panel' && panelEl) {
      const r = panelEl.getBoundingClientRect();
      Object.assign(el.style, { left: r.left + 6 + 'px', top: r.top + 6 + 'px', width: Math.max(0, r.width - 12) + 'px', height: Math.max(0, r.height - 12) + 'px' });
    } else if (modo === 'mini') {
      const w = Math.min(300, innerWidth - 12), h = 56, x = mPos ? mPos.x : innerWidth - w - 10, y = mPos ? mPos.y : innerHeight - h - 96;
      el.style.left = Math.min(Math.max(6, x), innerWidth - w - 6) + 'px'; el.style.top = Math.min(Math.max(6, y), innerHeight - h - 6) + 'px';
    }
  }
  function ponerModo(m) { modo = m; colocar(); if (m === 'grande' || m === 'panel') pintarLista(); }
  addEventListener('resize', () => { if (modo !== 'oculto') colocar(); });

  // ---------- pintar ----------
  function pintar() {
    const c = actual(), s = suena();
    el.classList.toggle('suena', s);
    q('.muTit').textContent = c ? c.t : 'Nada sonando';
    q('.muSub').textContent = c ? (cargando ? '⏳ Cargando…' : `${c.c ? c.c + ' · ' : ''}${i + 1} de ${cola.length}`) : 'Busca cualquier canción';
    const arte = q('.muArte'); arte.classList.toggle('sinArte', !c); if (!video) arte.style.backgroundImage = c ? `url("${portada(c.id)}")` : '';
    const fav = q('.muFav'); fav.hidden = !c; if (c) { const si = enMia(c.id); fav.classList.toggle('si', si); fav.textContent = si ? '❤️ En tu música' : '♡ Guardar'; }
    qa('[data-a=pp]').forEach((b) => { b.textContent = cargando ? '⏳' : s ? '⏸' : '▶'; b.setAttribute('aria-label', s ? 'Pausar' : 'Reproducir'); });
    const ra = q('.muCtl [data-a=rep]'); ra.classList.toggle('on', repetir !== 'no'); ra.innerHTML = repetir === 'una' ? '🔂' : '🔁'; ra.setAttribute('aria-label', { no: 'Repetir: no', todo: 'Repetir: toda la lista', una: 'Repetir: esta canción' }[repetir]);
    q('.muCtl [data-a=alea]').classList.toggle('on', alea);
    q('[data-a=video]').setAttribute('aria-pressed', String(video));
    q('.muMini .art').style.backgroundImage = c ? `url("${portada(c.id, 'mqdefault')}")` : '';
    q('.muMini b').textContent = c ? c.t : 'Música'; q('.muMini .est').textContent = cargando ? 'Cargando…' : s ? 'Sonando' : c ? 'En pausa' : '';
    qa('.muItem').forEach((b) => b.classList.toggle('sonando', !!c && b.dataset.id === c.id));
    medios();
  }
  function tiempo() {
    const d = video ? (actual() && actual().d) || 0 : au.duration || (actual() && actual().d) || 0, t = video ? tVideo : au.currentTime || 0;
    q('.t0').textContent = mm(t); q('.t1').textContent = mm(d);
    if (!arrastrandoPos) q('.muBarra input').value = d ? Math.round((t / d) * 1000) : 0;
    q('.muMini .art i').style.transform = `scaleX(${d ? Math.min(1, t / d) : 0})`;
    try { if (!video && d && isFinite(d) && 'setPositionState' in navigator.mediaSession) navigator.mediaSession.setPositionState({ duration: d, position: Math.min(t, d), playbackRate: 1 }); } catch { /* nada */ }
  }
  // 🔔 barra de notificaciones del celular (Media Session)
  function medios() {
    if (!('mediaSession' in navigator)) return; const c = actual();
    try {
      navigator.mediaSession.metadata = c ? new MediaMetadata({ title: c.t, artist: c.c || 'Highlight · Música', album: 'Highlight', artwork: [{ src: portada(c.id, 'mqdefault'), sizes: '320x180', type: 'image/jpeg' }, { src: portada(c.id), sizes: '480x360', type: 'image/jpeg' }] }) : null;
      navigator.mediaSession.playbackState = suena() ? 'playing' : c ? 'paused' : 'none';
    } catch { /* nada */ }
  }
  try {
    const ms = navigator.mediaSession;
    ms.setActionHandler('play', () => reproducir()); ms.setActionHandler('pause', () => pausar());
    ms.setActionHandler('nexttrack', () => siguiente(false)); ms.setActionHandler('previoustrack', () => anterior());
    ms.setActionHandler('seekto', (e) => { if (!video && e.seekTime != null) au.currentTime = e.seekTime; });
    ms.setActionHandler('seekbackward', () => { if (!video) au.currentTime = Math.max(0, au.currentTime - 10); });
    ms.setActionHandler('seekforward', () => { if (!video) au.currentTime = Math.min(au.duration || 0, au.currentTime + 10); });
  } catch { /* navegador sin barra de medios */ }

  // ---------- reproducir ----------
  async function poner(k, { tocar = true } = {}) {
    if (!cola[k]) return; i = k; guardarCola(); const c = cola[i], yo = ++cargando;
    estadoVideo = -1; tVideo = 0;
    if (video) { cargando = 0; au.pause(); cargarVideo(c, 0); pintar(); return; }
    pintar();
    try {
      const { src } = await api('pista', { id: c.id });
      if (yo !== cargando) return;
      au.src = src; cargando = 0; fallos = 0;
      if (tocar) await au.play().catch(() => {});
    } catch (err) {
      if (yo !== cargando) return; cargando = 0; aviso(`🎵 ${err.message}`);
      if (++fallos < 3 && tocar) return siguiente(true);
    }
    pintar(); precargar(); if (!paraTi.length || paraTiDe !== c.id) cargarParaTi(c.id, false);
  }
  function precargar() { const n = cola[i + 1]; if (n) api('pista', { id: n.id, precarga: true }).catch(() => {}); }   // precargar no gasta tokens; se cobra al sonar   // la siguiente ya queda lista en la PC
  function reproducir() { if (!actual()) { abrir(); return; } if (video) return cmd('playVideo'); if (!au.src) return poner(i); au.play().catch(() => {}); }
  function pausar() { if (video) return cmd('pauseVideo'); au.pause(); }
  async function siguiente(auto) {
    if (auto && repetir === 'una' && actual()) { if (video) { cmd('seekTo', [0, true]); cmd('playVideo'); } else { au.currentTime = 0; au.play().catch(() => {}); } return; }
    if (i + 1 < cola.length) return poner(i + 1);
    if (repetir === 'todo' && cola.length) return poner(0);
    // se acabó la fila: sigue con lo que te puede gustar (como en YouTube)
    const c = actual(); if (!c) return;
    if (paraTiDe !== c.id) await cargarParaTi(c.id, false);
    const nueva = paraTi.find((x) => !cola.some((y) => y.id === x.id));
    if (nueva) { cola.push(nueva); return poner(cola.length - 1); }
    pausar(); pintar();
  }
  function anterior() { if (!video && au.currentTime > 4) { au.currentTime = 0; return; } if (i > 0) poner(i - 1); else if (!video) au.currentTime = 0; }
  au.addEventListener('play', pintar); au.addEventListener('pause', pintar);
  au.addEventListener('ended', () => siguiente(true));
  au.addEventListener('timeupdate', tiempo); au.addEventListener('loadedmetadata', tiempo);
  au.addEventListener('error', () => { if (!au.src || cargando || video) return; aviso('🎵 Se cortó; la vuelvo a cargar…'); const t = au.currentTime; if (++fallos > 2) return siguiente(true); api('pista', { id: actual().id }).then(({ src }) => { au.src = src; au.currentTime = t; au.play().catch(() => {}); }).catch(() => siguiente(true)); });

  // ---------- 🎬 modo video (reproductor oficial de YouTube) ----------
  const cmd = (f, a = []) => { try { frame && frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: f, args: a }), YT); } catch { /* nada */ } };
  function cargarVideo(c, desde) {
    if (window.HL_TOKENS) window.HL_TOKENS.usar('videos', { id: c.id }).then((r) => { if (r && r.ok === false && video) ponerVideo(false); });   // 🪙 3,000 por video
    const arte = q('.muArte'); arte.innerHTML = ''; arte.style.backgroundImage = '';
    frame = document.createElement('iframe'); frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; frame.referrerPolicy = 'strict-origin-when-cross-origin'; frame.title = c.t;
    frame.src = `${YT}/embed/${c.id}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&start=${Math.floor(desde || 0)}&origin=${encodeURIComponent(location.origin)}`;
    frame.onload = () => { try { frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'mu', channel: 'widget' }), YT); } catch { /* nada */ } cmd('addEventListener', ['onStateChange']); cmd('addEventListener', ['onError']); };
    arte.appendChild(frame);
  }
  addEventListener('message', (e) => {
    if (!frame || e.source !== frame.contentWindow) return; let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (d.event === 'infoDelivery' && d.info) { if (typeof d.info.currentTime === 'number') { tVideo = d.info.currentTime; tiempo(); } if (d.info.playerState != null && d.info.playerState !== estadoVideo) { estadoVideo = d.info.playerState; if (estadoVideo === 0) siguiente(true); pintar(); } }
    if (d.event === 'onStateChange' && d.info !== estadoVideo) { estadoVideo = d.info; if (d.info === 0) siguiente(true); pintar(); }
    if (d.event === 'onError') { aviso('🎬 Ese video no se deja ver aquí; sigo con el audio.'); ponerVideo(false); }
  });
  function ponerVideo(si) {
    const c = actual(); video = !!si && !!c;
    if (video) { const t = au.currentTime || 0; au.pause(); el.classList.add('video'); cargarVideo(c, t); }
    else { el.classList.remove('video'); const t = tVideo; q('.muArte').innerHTML = ''; frame = null; estadoVideo = -1; if (c) { if (au.src) { au.currentTime = t; au.play().catch(() => {}); } else poner(i); } }
    pintar();
  }

  // ---------- listas ----------
  async function cargarParaTi(id, pintarYa = true) {
    if (!id) return; paraTiDe = id;
    if (pintarYa && vista === 'parati') q('.muLista').innerHTML = '<div class="muVacio">✨ Buscando lo que te puede gustar…</div>';
    try { const j = await api('mix', { id }); if (paraTiDe === id) paraTi = (j.canciones || []).map(limpia); } catch { if (paraTiDe === id) paraTi = []; }
    if (vista === 'parati') pintarLista();
  }
  function itemHtml(c, k, extra = '') {
    return `<div class="muItem" data-id="${esc(c.id)}" data-k="${k}"><button type="button" class="toca"><img src="${portada(c.id, 'mqdefault')}" alt="" loading="lazy"><span class="tx"><b>${esc(c.t)}</b><small>${esc(c.c)}${c.d ? ' · ' + mm(c.d) : ''}</small></span></button>`
      + `<button type="button" class="mini" data-i="fav" aria-label="${enMia(c.id) ? 'Quitar de mi música' : 'Guardar en mi música'}">${enMia(c.id) ? '❤️' : '♡'}</button>${extra}</div>`;
  }
  function pintarLista() {
    qa('.muTabs [data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === vista)));
    q('.muBus').hidden = vista !== 'buscar';
    const L = q('.muLista'), A = q('.muAcc'); A.innerHTML = '';
    if (vista === 'buscar') L.innerHTML = resultados.length ? resultados.map((c, k) => itemHtml(c, k, '<button type="button" class="mini" data-i="fila" aria-label="Agregar a la fila">⤵</button>')).join('') : '<div class="muVacio">Busca cualquier canción, artista o video.<br>Toca una para ponerla · ♡ la guarda en tu música · ⤵ la forma en la fila.</div>';
    else if (vista === 'mia') {
      A.innerHTML = mia.length ? `<button type="button" data-l="todo">▶ Reproducir todo</button><button type="button" data-l="alea">🔀 Aleatorio</button><small>${mia.length} canciones</small>` : '';
      L.innerHTML = mia.length ? mia.map((c, k) => itemHtml(c, k, `<button type="button" class="mini" data-i="arriba" aria-label="Subir">↑</button><button type="button" class="mini" data-i="quitar" aria-label="Quitar">🗑</button>`)).join('') : '<div class="muVacio">Aún no guardas canciones.<br>Toca ♡ en cualquier canción y aquí armas tu lista para oírla de inicio a fin.</div>';
    } else if (vista === 'parati') {
      const base = actual() || mia[mia.length - 1];
      A.innerHTML = paraTi.length ? `<button type="button" data-l="ptodo">▶ Poner todo</button><button type="button" data-l="otra">🔄 Otras</button>` : '';
      if (!base) L.innerHTML = '<div class="muVacio">Pon o guarda una canción y aquí te salen otras que te pueden gustar.</div>';
      else if (paraTiDe !== base.id) { cargarParaTi(base.id); L.innerHTML = '<div class="muVacio">✨ Buscando lo que te puede gustar…</div>'; }
      else L.innerHTML = paraTi.length ? paraTi.map((c, k) => itemHtml(c, k, '<button type="button" class="mini" data-i="fila" aria-label="Agregar a la fila">⤵</button>')).join('') : '<div class="muVacio">No encontré recomendaciones ahorita.</div>';
    } else {
      A.innerHTML = cola.length ? `<small>${cola.length} en la fila</small><button type="button" data-l="vaciar">🧹 Vaciar fila</button>` : '';
      L.innerHTML = cola.length ? cola.map((c, k) => itemHtml(c, k, k === i ? '' : '<button type="button" class="mini" data-i="quitarf" aria-label="Quitar de la fila">✕</button>')).join('') : '<div class="muVacio">La fila está vacía.</div>';
    }
    pintar();
  }
  async function buscar(t) {
    vista = 'buscar'; q('.muLista').innerHTML = '<div class="muVacio">🔎 Buscando…</div>'; pintarLista();
    try { const j = await api('buscar', { q: t }); resultados = (j.canciones || []).map(limpia); pintarLista(); if (!resultados.length) q('.muLista').innerHTML = '<div class="muVacio">No encontré nada con eso.</div>'; }
    catch (err) { q('.muLista').innerHTML = `<div class="muVacio" style="color:#fca5a5">${esc(err.message)}</div>`; }
  }
  const mezclar = (a) => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  function tocarLista(lista, k, revolver) { cola = revolver ? mezclar(lista) : lista.slice(); poner(revolver ? 0 : k); if (vista === 'fila') pintarLista(); }
  function alternarFav(c) {
    if (!c) return; if (enMia(c.id)) { mia = mia.filter((x) => x.id !== c.id); aviso('💔 Quitada de tu música'); } else { mia.push(limpia(c)); aviso('❤️ Guardada en tu música'); vib(12); }
    guardar('mu-mia', mia); if (modo === 'grande' || modo === 'panel') pintarLista(); else pintar();
  }

  // ---------- toques ----------
  q('.muBus').addEventListener('submit', (e) => { e.preventDefault(); const t = q('.muBus input').value.trim(); if (t.length > 1) { buscar(t); q('.muBus input').blur(); } });
  q('.muTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; vista = b.dataset.v; pintarLista(); if (vista === 'buscar' && !resultados.length) q('.muBus input').focus(); });
  q('.muAcc').addEventListener('click', (e) => {
    const l = (e.target.closest('[data-l]') || {}).dataset; if (!l || !l.l) return;
    if (l.l === 'todo') tocarLista(mia, 0, false); else if (l.l === 'alea') tocarLista(mia, 0, true);
    else if (l.l === 'ptodo') { const c = actual(); cola = c ? [c, ...paraTi.filter((x) => x.id !== c.id)] : paraTi.slice(); if (c) { i = 0; guardarCola(); pintar(); } else poner(0); }
    else if (l.l === 'otra') { const c = paraTi[Math.floor(Math.random() * paraTi.length)]; if (c) cargarParaTi(c.id); }
    else if (l.l === 'vaciar') { const c = actual(); cola = c ? [c] : []; i = c ? 0 : -1; guardarCola(); pintarLista(); }
  });
  q('.muLista').addEventListener('click', (e) => {
    const it = e.target.closest('.muItem'); if (!it) return; const k = +it.dataset.k, boton = e.target.closest('[data-i]');
    const fuente = vista === 'buscar' ? resultados : vista === 'mia' ? mia : vista === 'parati' ? paraTi : cola, c = fuente[k]; if (!c) return;
    if (boton) {
      const a = boton.dataset.i;
      if (a === 'fav') return alternarFav(c);
      if (a === 'fila') { cola.push(limpia(c)); guardarCola(); aviso(`⤵ En la fila: ${c.t.slice(0, 40)}`); if (!actual() || i < 0) poner(cola.length - 1); else pintar(); return; }
      if (a === 'quitar') { mia.splice(k, 1); guardar('mu-mia', mia); return pintarLista(); }
      if (a === 'arriba') { if (k > 0) { [mia[k - 1], mia[k]] = [mia[k], mia[k - 1]]; guardar('mu-mia', mia); pintarLista(); } return; }
      if (a === 'quitarf') { cola.splice(k, 1); if (k < i) i--; guardarCola(); return pintarLista(); }
      return;
    }
    if (vista === 'mia') return tocarLista(mia, k, false);
    if (vista === 'fila') return poner(k);
    cola.splice(i + 1, 0, limpia(c)); poner(i + 1);   // buscar / para ti: suena ya y lo demás de la fila sigue después
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; e.stopPropagation();
    if (a === 'pp') { if (cargando) return; suena() ? pausar() : reproducir(); }
    else if (a === 'sig') siguiente(false); else if (a === 'ant') anterior();
    else if (a === 'fav') alternarFav(actual());
    else if (a === 'rep') { repetir = { no: 'todo', todo: 'una', una: 'no' }[repetir]; guardar('mu-rep', repetir); aviso({ no: '🔁 Sin repetir', todo: '🔁 Repite toda la fila', una: '🔂 Repite esta canción' }[repetir]); pintar(); }
    else if (a === 'alea') { alea = !alea; guardar('mu-alea', alea); if (alea && i >= 0) { cola = [...cola.slice(0, i + 1), ...mezclar(cola.slice(i + 1))]; guardarCola(); } aviso(alea ? '🔀 Aleatorio: revolví lo que sigue' : '➡️ En orden'); pintar(); }
    else if (a === 'video') ponerVideo(!video);
    else if (a === 'mini') ponerModo(actual() ? 'mini' : 'oculto');
    else if (a === 'cerrar') {
      if (modo !== 'mini' && suena()) { ponerModo('mini'); aviso('🎵 Sigue sonando aquí abajito. Arrástralo a donde quieras.'); return; }
      pausar(); if (video) ponerVideo(false); ponerModo('oculto');
    }
  });
  // seek
  let arrastrandoPos = false; const barra = q('.muBarra input');
  barra.addEventListener('input', () => { arrastrandoPos = true; const d = au.duration || (actual() && actual().d) || 0; q('.t0').textContent = mm((barra.value / 1000) * d); });
  barra.addEventListener('change', () => { const d = video ? (actual() && actual().d) || 0 : au.duration || 0; const t = (barra.value / 1000) * d; if (video) cmd('seekTo', [t, true]); else if (d) au.currentTime = t; arrastrandoPos = false; });

  // ---------- arrastrar el mini ----------
  let arr = null;
  el.addEventListener('pointerdown', (e) => { if (modo !== 'mini' || e.target.closest('button')) return; const r = el.getBoundingClientRect(); arr = { dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, movio: false }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!arr) return; if (!arr.movio && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 6) return; arr.movio = true; el.classList.add('arrastra');
    mPos = { x: e.clientX - arr.dx, y: e.clientY - arr.dy }; colocar();
  });
  const soltar = () => { if (!arr) return; const movio = arr.movio; arr = null; el.classList.remove('arrastra'); if (movio) guardar('mu-pos', mPos); else abrir(); };
  el.addEventListener('pointerup', soltar); el.addEventListener('pointercancel', soltar);

  // ---------- avisos (usa el de Mighty si está; si no, uno propio) ----------
  let avT = 0;
  function aviso(t) {
    if (typeof window.mgAviso === 'function' && document.querySelector('#mighty.on')) return window.mgAviso(t);
    let a = document.getElementById('muAviso'); if (!a) { a = document.createElement('div'); a.id = 'muAviso'; a.setAttribute('role', 'status'); a.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:90;background:rgba(9,7,20,.95);color:#eef;border:1px solid rgba(34,211,238,.4);border-radius:12px;padding:8px 14px;font:600 13px system-ui,sans-serif;max-width:90vw;transition:opacity .3s;pointer-events:none'; document.body.appendChild(a); }
    a.textContent = t; a.style.opacity = '1'; clearTimeout(avT); avT = setTimeout(() => { a.style.opacity = '0'; }, 2600);
  }

  // ---------- lo que usa el resto de la app ----------
  function abrir() {
    if (window.mgIrMusica && window.mgIrMusica()) return;   // si Mighty está abierto, se abre en su pestaña 🎵 Música
    ponerModo('grande'); if (!actual() && !resultados.length) setTimeout(() => q('.muBus input').focus(), 120);
  }
  function enPanel(p) {   // p = la sección de la pestaña Música (o null al salir de ella)
    if (p) { panelEl = p; ponerModo('panel'); requestAnimationFrame(colocar); return; }
    if (modo === 'panel' || modo === 'grande') ponerModo(actual() && (suena() || cargando) ? 'mini' : 'oculto');
  }
  document.body.appendChild(el);
  window.MUSICA = { abrir, enPanel, sonando: suena, poner: (c) => { cola.splice(i + 1, 0, limpia(c)); poner(i + 1); } };
  pintar();
})();
