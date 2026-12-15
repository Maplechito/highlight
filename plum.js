// 🕶️ Sección Agente: Plum, el agente secreto de Highlight. Le platicas la misión, te dice cuánto costará, la autorizas
// y trabaja solo (aunque cierres la página). Ves en vivo lo que hace y lo puedes parar cuando quieras.
(() => {
  'use strict';
  if (window.PLUM_UI) return;
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nada */ } };
  const clave = leer('hk-clave', ''), sesion = leer('hk-sesion', '');
  const cab = () => ({ 'Content-Type': 'application/json', ...(clave ? { 'X-Clave': clave } : { 'X-Sesion': leer('hk-sesion', '') }) });
  const api = async (ruta, cuerpo = {}) => { const r = await fetch('/api/plum/' + ruta, { method: 'POST', headers: cab(), body: JSON.stringify(cuerpo) }); const j = await r.json().catch(() => ({})); if (!r.ok && !j.error) j.error = 'Algo falló (' + r.status + ').'; return j; };
  const fmt = (n) => Math.round(n || 0).toLocaleString('es-MX'), esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const reloj = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min ${s % 60} s`; };
  const ESTADO = { esperando: '⏳ Esperando tu autorización', autorizado: '✅ Autorizada', trabajando: '🛰️ En misión', necesita_permiso: '✋ Necesita más tokens', pausado_sin_saldo: '⏸️ Pausada: sin tokens', interrumpido: '🛟 Interrumpida (avance guardado)', terminado: '🏁 Misión cumplida', incompleto: '⚠️ Incompleta' };

  const css = document.createElement('style');
  css.textContent = `
  #plumV{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:radial-gradient(120% 80% at 50% 0%,#2a1145 0%,#120822 45%,#07040f 100%);color:#efe6ff;font-family:inherit}
  #plumV.on{display:flex}
  .plEsc{position:relative;margin:8px 14px 0;border-radius:16px;overflow:hidden;border:1px solid rgba(190,140,255,.28);box-shadow:0 8px 30px rgba(90,30,160,.35);flex:none;max-width:520px;align-self:center;width:calc(100% - 28px)}
  .plEsc canvas{display:block;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges;cursor:pointer}
  .plGlobo{position:absolute;display:none;background:#fff;color:#2a1145;font-weight:800;font-size:12px;padding:3px 8px;border-radius:8px;white-space:nowrap;transform:translateY(-100%);box-shadow:0 2px 0 #2a1145}
  .plGlobo::after{content:"";position:absolute;left:8px;bottom:-5px;border:5px solid transparent;border-top-color:#fff;border-bottom:0}
  .plReac{position:absolute;right:6px;bottom:6px;display:flex;gap:4px} .plReac button{background:rgba(10,4,20,.55);border:1px solid rgba(190,140,255,.3);border-radius:9px;font-size:14px;padding:2px 5px;cursor:pointer;line-height:1.2}
  .plReac button:active{transform:scale(.9)} #plumV::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px);mix-blend-mode:overlay}
  .plTop{display:flex;align-items:center;gap:12px;padding:12px 14px 8px;border-bottom:1px solid rgba(190,140,255,.18)}
  .plNom b{display:block;font-size:17px;letter-spacing:.04em} .plNom span{font-size:12px;color:#b9a3e6}
  .plX{margin-left:auto;background:none;border:1px solid rgba(190,140,255,.3);color:#efe6ff;border-radius:12px;padding:6px 11px;font-size:15px;cursor:pointer}
  .plTabs{display:flex;gap:6px;padding:8px 14px} .plTabs button{flex:1;background:rgba(255,255,255,.04);border:1px solid rgba(190,140,255,.22);color:#d8c8ff;border-radius:12px;padding:8px 4px;font:inherit;font-size:13px;cursor:pointer}
  .plTabs button.on{background:linear-gradient(180deg,rgba(150,80,255,.35),rgba(90,30,160,.35));border-color:#b47cff;color:#fff}
  .plCuerpo{flex:1;overflow:auto;padding:8px 14px 14px}
  .plMsg{max-width:86%;margin:8px 0;padding:10px 13px;border-radius:16px;line-height:1.45;font-size:14.5px;white-space:pre-wrap;word-wrap:break-word}
  .plMsg.yo{margin-left:auto;background:#2b2150;border-bottom-right-radius:6px} .plMsg.pl{background:rgba(120,60,200,.22);border:1px solid rgba(180,124,255,.28);border-bottom-left-radius:6px}
  .plMsg.pl::before{content:"🕶️ PLUM";display:block;font-size:10.5px;letter-spacing:.14em;color:#c9a6ff;margin-bottom:3px}
  .plForm{display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid rgba(190,140,255,.18)}
  .plForm textarea{flex:1;resize:none;min-height:44px;max-height:130px;background:rgba(255,255,255,.05);border:1px solid rgba(190,140,255,.3);border-radius:14px;color:#fff;font:inherit;font-size:15px;padding:10px 12px}
  .plBtn{border:0;border-radius:13px;padding:10px 15px;font:inherit;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#b47cff,#7a3fd1);color:#fff}
  .plBtn.rojo{background:linear-gradient(135deg,#ff4d6d,#b3123b)} .plBtn.gris{background:rgba(255,255,255,.08);color:#e6dcff} .plBtn:disabled{opacity:.5}
  .plCarta{margin:12px 0;border:1px solid #b47cff;border-radius:18px;padding:14px;background:linear-gradient(180deg,rgba(150,80,255,.16),rgba(30,10,60,.4));position:relative}
  .plCarta::before{content:"CLASIFICADO";position:absolute;top:10px;right:12px;font-size:10px;letter-spacing:.2em;color:#ff6b8a;border:1px solid #ff6b8a;padding:2px 6px;border-radius:6px;transform:rotate(4deg)}
  .plCarta h3{margin:0 0 6px;font-size:16px;padding-right:90px} .plCarta ol{margin:6px 0 10px 18px;padding:0;font-size:13px;color:#d8c8ff} .plCarta .n{font-size:12.5px;color:#b9a3e6}
  .plBarra{height:9px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;margin:8px 0} .plBarra i{display:block;height:100%;background:linear-gradient(90deg,#b47cff,#ff6bd5);transition:width .6s}
  .plLog{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12.5px} .plLog div{padding:7px 0;border-bottom:1px dashed rgba(190,140,255,.15);white-space:pre-wrap;word-wrap:break-word}
  .plLog .h{color:#9b88c7;font-size:11px;margin-right:6px} .plLog .plum{color:#e2ccff} .plLog .herramienta{color:#7fd3ff} .plLog .resultado{color:#b8f5c9} .plLog .error{color:#ff9fb1} .plLog .sistema{color:#ffd54d} .plLog .entrega{color:#fff;background:rgba(150,80,255,.15);border-radius:10px;padding:10px}
  .plArch a{display:inline-block;margin:4px 6px 0 0;padding:6px 10px;border-radius:10px;background:rgba(127,211,255,.12);border:1px solid rgba(127,211,255,.35);color:#bfe9ff;text-decoration:none;font-size:12.5px}
  .plVacio{text-align:center;color:#b9a3e6;padding:30px 10px} .plVacio img{width:110px;image-rendering:pixelated;opacity:.9}
  .plExp{border:1px solid rgba(190,140,255,.22);border-radius:14px;padding:10px 12px;margin:8px 0;cursor:pointer} .plExp b{display:block}
  .plEscribe{display:inline-flex;gap:4px} .plEscribe i{width:6px;height:6px;border-radius:50%;background:#c9a6ff;animation:plPunto 1s infinite} .plEscribe i:nth-child(2){animation-delay:.15s} .plEscribe i:nth-child(3){animation-delay:.3s} @keyframes plPunto{50%{opacity:.2;transform:translateY(-3px)}}`;
  document.head.append(css);

  const v = document.createElement('div'); v.id = 'plumV';
  v.innerHTML = `<div class="plTop"><div class="plNom"><b>AGENTE PLUM</b><span id="plSub">Listo para recibir una misión</span></div><button class="plX" aria-label="Cerrar">✕</button></div>
    <div class="plEsc"><canvas id="plCv" width="384" height="192" aria-label="Plum en su oficina"></canvas><div class="plGlobo" id="plGlobo"></div><div class="plReac"><button data-e="saludar" title="Saludar">👋</button><button data-e="bailar" title="Bailar">💃</button><button data-e="celebrar" title="Festejar">🎉</button><button data-e="triste" title="Triste">😢</button><button data-e="enojado" title="Enojado">😠</button><button data-e="pensar" title="Pensar">🤔</button></div></div>
    <div class="plTabs"><button data-t="brief" class="on">💬 Briefing</button><button data-t="mision">🛰️ Misión</button><button data-t="exp">🗂️ Expediente</button></div>
    <div class="plCuerpo" id="plCuerpo"></div><form class="plForm" id="plForm"><textarea id="plTxt" rows="1" placeholder="Cuéntale a Plum tu misión…"></textarea><button class="plBtn" id="plEnv">Enviar</button></form>`;
  const $ = (s) => v.querySelector(s), cuerpo = () => $('#plCuerpo');
  let tab = 'brief', chat = leer('plum-chat', []), mision = leer('plum-mision', ''), vista = null, sondeo = null, ocupado = false;

  function abrir(t) { if (!document.body.contains(v)) document.body.append(v); v.classList.add('on'); correr(); emocion('saludar', 2600); cambiar(t || (mision ? 'mision' : 'brief')); }
  function cerrar() { v.classList.remove('on'); clearInterval(sondeo); sondeo = null; clearInterval(anim); }
  const vigilar = () => { if (mision && !sondeo) sondeo = setInterval(() => traer(), 2500); };
  function cambiar(t) { tab = t; v.querySelectorAll('.plTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t)); $('#plForm').style.display = t === 'brief' ? 'flex' : 'none'; pintar(); if (mision) traer(t === 'mision'); vigilar(); if (t === 'exp') expediente(); }

  // ---------- 💬 briefing ----------
  function pintar() {
    const c = cuerpo();
    if (tab === 'brief') {
      c.innerHTML = chat.length ? '' : `<div class="plVacio"><p><b>Agente Plum reportándose.</b><br>Dime tu misión: una tarea, una investigación, un documento, una presentación o código.<br>Yo planeo, lo hago con Mighty y Pragmus, reviso los errores y te aviso cuando esté listo.</p><p style="font-size:12px">Cada mensaje o proceso de Plum cuesta 1,000 tokens de comisión, más lo normal de cada herramienta. Antes de empezar te digo cuánto costará.</p></div>`;
      for (const m of chat) { const d = document.createElement('div'); d.className = 'plMsg ' + (m.yo ? 'yo' : 'pl'); d.textContent = m.txt; c.append(d); if (m.propuesta) c.append(carta(m.propuesta)); }
      if (ocupado) { const d = document.createElement('div'); d.className = 'plMsg pl'; d.innerHTML = '<span class="plEscribe"><i></i><i></i><i></i></span>'; c.append(d); }
      c.scrollTop = c.scrollHeight;
    }
    if (tab === 'mision') pintarMision();
  }
  function carta(p) {
    const d = document.createElement('div'); d.className = 'plCarta';
    if (p.error) { d.innerHTML = `<h3>⚠️ ${esc(p.error)}</h3>`; return d; }
    d.innerHTML = `<h3>📁 ${esc(p.titulo)}</h3><div class="n">${esc(p.objetivo || '')}</div>${p.entregables.length ? `<div class="n" style="margin-top:6px">Entregables: ${p.entregables.map(esc).join(' · ')}</div>` : ''}
      <ol>${p.plan.map((x) => `<li>${esc(x.que)} <span class="n">(${esc(x.accion)})</span></li>`).join('')}</ol>
      <div><b>Costo estimado: ${fmt(p.estimado)} tokens</b> <span class="n">· tiempo aprox. ${p.minutos} min · te quedan ${fmt(p.saldo)}</span></div>
      ${p.alcanza ? '' : '<div class="n" style="color:#ffb3c1">No te alcanza todo: Plum avanzará con lo que tengas y guardará el progreso.</div>'}
      <div class="n" style="margin:6px 0 10px">Se cobra lo que de verdad use. Si necesita más, se detiene y te pide permiso.</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="plBtn" data-ok>✅ Autorizar misión</button><button class="plBtn gris" data-no>Ajustar</button></div>`;
    d.querySelector('[data-ok]').onclick = async (e) => {
      e.target.disabled = true; e.target.textContent = 'Autorizando…'; avisosPush();
      const r = await api('autorizar', { id: p.id, tope: p.alcanza ? p.estimado : Math.min(p.estimado, p.saldo) });
      if (r.error) { e.target.disabled = false; e.target.textContent = '✅ Autorizar misión'; return alert(r.error); }
      mision = p.id; poner('plum-mision', mision); vista = null; cambiar('mision');
    };
    d.querySelector('[data-no]').onclick = () => { $('#plTxt').focus(); $('#plTxt').placeholder = 'Dile a Plum qué cambiar…'; };
    return d;
  }
  $('#plForm').onsubmit = async (e) => {
    e.preventDefault(); const t = $('#plTxt').value.trim(); if (!t || ocupado) return;
    $('#plTxt').value = ''; chat.push({ yo: true, txt: t });
    const o = ORDEN.find(([re]) => re.test(t)); if (o) { emocion(o[1], o[1] === 'bailar' ? 6000 : 3500); chat.push({ txt: o[2] }); poner('plum-chat', chat); return pintar(); }   // gratis, no gasta tokens
    ocupado = true; emocion('pensar', 60000); pintar();
    const historial = chat.slice(-11, -1).map((m) => (m.yo ? 'Usuario: ' : 'Plum: ') + m.txt.slice(0, 500));
    const r = await api('chat', { texto: t, historial }).catch(() => ({ error: 'Sin conexión con Highlight.' }));
    ocupado = false; emo = null; hablaHasta = Date.now() + Math.min(6000, 800 + String(r.txt || '').length * 35); if (r.error) emocion('triste', 3000); else if (r.propuesta) emocion('celebrar', 2000); chat.push({ txt: r.error ? '⚠️ ' + r.error : r.txt || '…', propuesta: r.propuesta || null }); chat = chat.slice(-40); poner('plum-chat', chat); pintar();
  };
  $('#plTxt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && innerWidth > 700) { e.preventDefault(); $('#plForm').requestSubmit(); } });

  // ---------- 🛰️ misión en vivo ----------
  async function traer(todo) {
    if (!mision) return;
    const r = await api('ver', { id: mision, desde: todo || !vista ? 0 : vista.total }).catch(() => null);
    if (!r || r.error) { if (r && r.error) { mision = ''; poner('plum-mision', ''); pintarMision(); } return; }
    if (todo || !vista) vista = r; else { const log = vista.log.concat(r.log); vista = { ...r, log }; }
    reaccionar(r); $('#plSub').textContent = ESTADO[r.estado] || r.estado;
    if (!r.trabajando && ['terminado', 'incompleto'].includes(r.estado)) { clearInterval(sondeo); sondeo = null; }
    if (tab === 'mision') pintarMision();
  }
  function pintarMision() {
    const c = cuerpo();
    if (!mision || !vista) { c.innerHTML = mision ? '<div class="plVacio">Conectando con Plum…</div>' : `<div class="plVacio"><img src="/plum.png" alt=""><p>Plum no tiene una misión activa. Dásela en el briefing.</p></div>`; return; }
    const r = vista, pct = r.autorizado ? Math.min(100, (r.usado / r.autorizado) * 100) : 0, abajo = c.scrollHeight - c.scrollTop - c.clientHeight < 60;
    const archivos = (r.archivos || []).filter((a) => a.url);
    c.innerHTML = `<div class="plCarta" style="margin-top:4px"><h3>📁 ${esc(r.titulo)}</h3><div class="n">${ESTADO[r.estado] || r.estado} · ${reloj(r.segundos)} trabajando</div>
      <div class="plBarra"><i style="width:${pct}%"></i></div><div class="n">Gastado ${fmt(r.usado)} de ${fmt(r.autorizado)} autorizados (estimado ${fmt(r.estimado)})</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        ${r.trabajando ? '<button class="plBtn rojo" data-parar>⛔ Parar a Plum</button>' : ''}
        ${r.estado === 'necesita_permiso' ? `<button class="plBtn" data-mas>✋ Autorizar hasta ${fmt(r.nuevoEstimado)}</button><button class="plBtn rojo" data-parar>⛔ Terminar aquí</button>` : ''}
        ${['interrumpido', 'pausado_sin_saldo', 'autorizado'].includes(r.estado) && !r.trabajando ? '<button class="plBtn" data-seguir>▶️ Continuar</button><button class="plBtn rojo" data-parar>⛔ Cancelar</button>' : ''}
        ${['terminado', 'incompleto'].includes(r.estado) ? '<button class="plBtn gris" data-nueva>🆕 Nueva misión</button>' : ''}</div>
      ${archivos.length ? `<div class="plArch" style="margin-top:10px">${archivos.map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener">📄 ${esc(a.nombre)}</a>`).join('')}</div>` : ''}</div>
      <div class="plLog">${r.log.map((l) => `<div class="${l.tipo}"><span class="h">${new Date(l.t).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</span>${{ plum: '🕶️ ', herramienta: '🔧 ', resultado: '✅ ', error: '⚠️ ', sistema: '📡 ', entrega: '🏁 ' }[l.tipo] || ''}${esc(l.txt)}${l.costo ? ` <span class="h">(−${fmt(l.costo)})</span>` : ''}${(l.archivos || []).filter((a) => a.url).map((a) => `<span class="plArch"> <a href="${esc(a.url)}" target="_blank" rel="noopener">📄 ${esc(a.nombre)}</a></span>`).join('')}</div>`).join('')}
      ${r.trabajando ? '<div class="plum"><span class="plEscribe"><i></i><i></i><i></i></span> Plum está trabajando… puedes cerrar la página, te aviso cuando termine.</div>' : ''}</div>`;
    if (abajo) c.scrollTop = c.scrollHeight;
    const q = (s) => c.querySelector(s);
    if (q('[data-parar]')) c.querySelectorAll('[data-parar]').forEach((b) => { b.onclick = async () => { if (!confirm('¿Parar a Plum? Lo que lleve hecho se queda guardado, pero la misión quedará incompleta.')) return; b.disabled = true; await api('parar', { id: mision }); setTimeout(() => traer(true), 1200); }; });
    if (q('[data-mas]')) q('[data-mas]').onclick = async (e) => { e.target.disabled = true; const x = await api('autorizar', { id: mision, tope: r.nuevoEstimado }); if (x.error) alert(x.error); traer(true); if (!sondeo) sondeo = setInterval(() => traer(), 2500); };
    if (q('[data-seguir]')) q('[data-seguir]').onclick = async (e) => { e.target.disabled = true; const x = await api('continuar', { id: mision }); if (x.error) alert(x.error); traer(true); if (!sondeo) sondeo = setInterval(() => traer(), 2500); };
    if (q('[data-nueva]')) q('[data-nueva]').onclick = () => { mision = ''; vista = null; poner('plum-mision', ''); chat = []; poner('plum-chat', chat); cambiar('brief'); };
  }

  // ---------- 🗂️ expediente ----------
  async function expediente() {
    const c = cuerpo(); c.innerHTML = '<div class="plVacio">Abriendo el expediente…</div>';
    const r = await api('lista').catch(() => ({}));
    const ps = (r.proyectos || []).filter((p) => p.estado);
    c.innerHTML = `<div class="n" style="color:#b9a3e6;font-size:12.5px;margin:4px 0 8px">Herramientas que Plum puede usar contigo: ${(r.herramientas || []).join(', ') || '—'}. Te quedan ${fmt(r.saldo)} tokens.</div>` +
      (ps.map((p) => `<div class="plExp" data-id="${esc(p.id)}"><b>📁 ${esc(p.titulo)}</b><span style="font-size:12.5px;color:#b9a3e6">${ESTADO[p.estado] || p.estado} · usó ${fmt(p.usado)} de ${fmt(p.estimado)} estimados · ${new Date(p.creado).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</span>
        <div style="font-size:12px;margin-top:6px">${p.fases.map((f) => `${f.hecho ? '✔' : '○'} ${esc(f.fase)}: ${fmt(f.usado)}`).join(' · ')}</div></div>`).join('') || '<div class="plVacio">Todavía no hay misiones en el expediente.</div>');
    c.querySelectorAll('[data-id]').forEach((d) => { d.onclick = () => { mision = d.dataset.id; poner('plum-mision', mision); vista = null; cambiar('mision'); }; });
  }

  // ---------- 🔔 para que te avise aunque cierres la página ----------
  async function avisosPush() {
    try {
      if (!('PushManager' in window) || !('Notification' in window)) return;
      if (Notification.permission === 'default') await Notification.requestPermission();
      if (Notification.permission !== 'granted') return;
      const reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription();
      if (!s) { const { pub } = await (await fetch('/api/push/clave', { method: 'POST', headers: cab(), body: '{}' })).json(); const b = atob(pub.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - pub.length % 4) % 4)); s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(b, (c) => c.charCodeAt(0)) }); }
      await fetch('/api/push/suscribir', { method: 'POST', headers: cab(), body: JSON.stringify({ sub: s.toJSON() }) });
    } catch { /* sin notificaciones */ }
  }

  // ---------- 🎬 la oficina de Plum (pixel art en vivo): parado, bailando, triste, enojado… y en su escritorio trabajando ----------
  const SPR = ['.....oooooooo.....', '...ooobbbbbbooo...', '..oobbbbbbbbbboo..', '..obbbbbbbbbbbbo..', 'ooobbfffbbfffbbooo', 'ofobffffffffffbofo', 'ofoggggggggggggofo', 'ofoffgggffgggffofo', 'ofoccffffffffccofo', 'oooccffooooffccooo',
    '..ooffffffffffoo..', '...oooooooooooo...', '...oobbbbbbbboo...', '..oobbbbbbbbbboo..', '..obbobbbbbbobbo..', '..oboobbbbbboobo..', '..ooobbbbbbbbooo..', '....obbbbbbbbo....', '....oobooooboo....', '.....ooo..ooo.....'];
  const COL = { o: '#1d0a2a', b: '#4c1d68', f: '#b786bf', c: '#d4508a', g: '#0e0e12', w: '#ffffff', r: '#d9728a', a: '#9a8ccc' };
  const PANT = { investigar: ['⚖️', 'PRAGMUS', '#16305c', '🔎'], redactar: ['🔥', 'MIGHTY', '#5c1606', '✍️'], documento: ['🔥', 'MIGHTY', '#4a1a08', '📄'], codigo: ['💻', 'MIGHTY CÓDIGO', '#06230f', ''], rapido: ['⚡', 'FAST', '#3a2e00', ''],
    revisar: ['🔍', 'REVISANDO', '#2b1444', '📄'], arana: ['🕷️', 'ARAÑA', '#260808', ''], pensando: ['🕶️', 'PLANEANDO', '#170c2c', ''] };
  const cv = $('#plCv'), cx = cv.getContext('2d'), C = 3;
  let emo = null, emoHasta = 0, base = 'idle', herr = 'pensando', fmtDoc = '', hablaHasta = 0, cuadro = 0, anim = null, ultEstado = '', ultLog = 0;
  const emocion = (e, ms = 3500) => { emo = e; emoHasta = Date.now() + ms; };
  const caja = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };
  function pose(modo, f) {   // arma la cuadrícula del sprite con la pose del momento
    const g = SPR.map((r) => r.split('')), extra = [], t = f;
    const quitar = (lado) => { for (let r = 14; r <= 16; r++) { if (lado < 0) { g[r][2] = g[r][3] = '.'; g[r][4] = 'o'; g[r][5] = 'b'; } else { g[r][15] = g[r][14] = '.'; g[r][13] = 'o'; g[r][12] = 'b'; } } };
    const brazo = (lado, pts) => { quitar(lado); if (lado < 0) pts = pts.map(([c, r]) => [16 - c, r]);
      const fill = []; for (const [c, r] of pts) fill.push([c, r], [c + 1, r]); const k = new Set(fill.map(String));
      for (const [c, r] of fill) for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) { const q = [c + dc, r + dr]; if (k.has(String(q))) continue; const b0 = (g[q[1]] || [])[q[0]]; if (b0 === undefined || b0 === '.') extra.push([q[0], q[1], 'o']); }
      for (const [c, r] of fill) extra.push([c, r, 'b']); };
    const ARR = [[14, 13], [15, 12], [16, 11], [16, 10], [16, 9]], OLA = [[14, 13], [15, 12], [16, 11], [17, 10], [18, 9]], LADO = [[14, 14], [15, 14], [16, 14], [17, 13]];
    const boca = (tipo) => { if (tipo === 'abierta') { g[9][8] = g[9][9] = 'c'; g[10][8] = g[10][9] = 'o'; } if (tipo === 'triste') { g[9][7] = g[9][10] = 'f'; g[10][7] = g[10][10] = 'o'; } if (tipo === 'feliz') { g[8][6] = g[8][11] = 'o'; } };
    if (modo === 'saludar') brazo(1, Math.floor(t / 3) % 2 ? ARR : OLA);
    if (modo === 'bailar') { const p = Math.floor(t / 3) % 2; brazo(1, p ? ARR : LADO); brazo(-1, p ? LADO : ARR); boca('feliz'); }
    if (modo === 'celebrar') { brazo(1, ARR); brazo(-1, ARR); boca('abierta'); }
    if (modo === 'triste') boca('triste');
    if (modo === 'enojado') { g[4][4] = 'o'; g[5][5] = g[5][6] = 'o'; g[4][13] = 'o'; g[5][11] = g[5][12] = 'o'; g[9][7] = g[9][10] = 'o'; }
    if (modo === 'pensar') { brazo(1, [[14, 13], [14, 12], [13, 11], [12, 10]]); }
    if (modo === 'trabajar') { const p = Math.floor(t / 2) % 2; brazo(1, [[14, 13 - p], [15, 13 - p], [16, 13]]); brazo(-1, [[14, 13 - (1 - p)], [15, 13 - (1 - p)], [16, 13]]);
      g[7].splice(4, 10, ...'ffgggffggg'); }   // voltea a ver su pantalla
    if (Date.now() < hablaHasta && Math.floor(t / 2) % 2) boca('abierta');
    if (t % 40 < 3) g[6][modo === 'trabajar' ? 12 : 5] = 'w';   // brillo de los lentes
    return { g, extra };
  }
  function plum(modo, f, ox, oy, hx = 0, hy = 0) {
    const { g, extra } = pose(modo, f), tinte = modo === 'enojado' ? { f: COL.r } : modo === 'triste' ? { f: COL.a } : {};
    for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++) { const ch = g[r][c]; if (ch === '.') continue; const dx = r < 12 ? hx : 0, dy = r < 12 ? hy : 0; caja(ox + (c + dx) * C, oy + (r + dy) * C, C, C, tinte[ch] || COL[ch]); }
    for (const [c, r, ch] of extra) caja(ox + c * C, oy + r * C, C, C, COL[ch]);
  }
  function fondo(f) {
    const gr = cx.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, '#24103d'); gr.addColorStop(1, '#120720'); cx.fillStyle = gr; cx.fillRect(0, 0, 192, 96);
    caja(8, 8, 34, 26, '#0b0618'); caja(9, 9, 32, 24, '#0e1640'); caja(24, 9, 1, 24, '#0b0618'); caja(9, 20, 32, 1, '#0b0618');   // ventana de noche
    caja(32, 12, 5, 5, '#f4e9b0'); for (const [x, y] of [[13, 12], [19, 26], [28, 29], [14, 30], [37, 25]]) if ((f + x) % 30 > 4) caja(x, y, 1, 1, '#fff');
    caja(150, 10, 24, 16, '#e9dcc0'); caja(152, 12, 20, 2, '#c0392b'); caja(152, 16, 14, 1, '#8a7a66'); caja(152, 19, 17, 1, '#8a7a66'); caja(152, 22, 10, 1, '#8a7a66');   // expediente en la pared
    caja(0, 88, 192, 8, '#0d0518'); for (let x = 0; x < 192; x += 24) caja(x, 88, 1, 8, '#1a0c2c');
  }
  function pantalla(x, y, w, h, encendida, f) {
    caja(x - 2, y - 2, w + 4, h + 4, '#05030a'); caja(x + w / 2 - 3, y + h + 2, 6, 5, '#120a1e'); caja(x + w / 2 - 9, y + h + 6, 18, 2, '#120a1e');
    if (!encendida) { caja(x, y, w, h, '#0c0a14'); cx.globalAlpha = .5; emoji('🕶️', x + w / 2, y + h / 2, 12); cx.globalAlpha = 1; return; }
    const [ico, nom, fondoP, sub] = PANT[herr] || PANT.pensando; caja(x, y, w, h, fondoP);
    if (herr === 'codigo') for (let i = 0; i < 6; i++) { const yy = y + 3 + ((i * 5 + f) % (h - 6)); caja(x + 3 + (i % 3) * 3, yy, 8 + ((i * 7 + f) % 20), 1, ['#3dff8b', '#7fd3ff', '#ffd54d'][i % 3]); }
    else for (let i = 0; i < 4; i++) caja(x + 4, y + h - 14 + i * 2 - 8, Math.min(w - 8, ((f * 2 + i * 13) % (w + 10))), 1, 'rgba(255,255,255,.18)');
    emoji(ico, x + w / 2 - (sub ? 7 : 0), y + h / 2 - 5, 15); if (sub) emoji(sub, x + w / 2 + 10, y + h / 2 - 2, 11);
    cx.fillStyle = '#fff'; cx.font = 'bold 6px system-ui,sans-serif'; cx.textAlign = 'center'; cx.fillText(herr === 'documento' && fmtDoc ? nom + ' · ' + fmtDoc.toUpperCase() : nom, x + w / 2, y + h - 3);
    caja(x + 3, y + h - 10, w - 6, 2, 'rgba(255,255,255,.12)'); caja(x + 3, y + h - 10, (f * 1.5) % (w - 6), 2, '#ffffffaa');
  }
  const emoji = (e, x, y, t) => { cx.font = `${t}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(e, x, y); cx.textBaseline = 'alphabetic'; };
  let globoTxt = '';
  function globo(x, y, txt) { globoTxt = txt; const el = $('#plGlobo'); if (el.textContent !== txt) el.textContent = txt; el.style.left = (x / 192 * 100) + '%'; el.style.top = ((y + 10) / 96 * 100) + '%'; el.style.display = 'block'; }
  function dibujar() {
    const f = cuadro++, ahora = Date.now(), modo = ahora < emoHasta ? emo : base;
    cx.setTransform(2, 0, 0, 2, 0, 0); globoTxt = ''; fondo(f); dibujarResto(f, modo); if (!globoTxt) $('#plGlobo').style.display = 'none';
  }
  function dibujarResto(f, modo) {
    if (modo === 'trabajar') {   // sentado en su silla, viendo su pantalla
      const ox = 26, oy = 32 + (f % 8 < 4 ? 0 : 1);
      caja(ox + 6, 48, 42, 30, '#2a1340'); caja(ox + 8, 50, 38, 26, '#3a1b58');   // respaldo de la silla
      plum('trabajar', f, ox, oy);
      caja(14, 74, 174, 4, '#5a3a24'); caja(14, 78, 174, 18, '#3e2616'); caja(18, 82, 30, 10, '#33200f'); caja(150, 82, 30, 10, '#33200f');   // escritorio
      caja(40, 71, 32, 3, '#2b2b3a'); for (let i = 0; i < 7; i++) caja(42 + i * 4, 72, 2, 1, (f + i) % 5 ? '#55556a' : '#b47cff');   // teclado
      const tq = Math.floor(f / 2) % 2; caja(44, 68 + tq, 6, 4, COL.o); caja(45, 69 + tq, 4, 2, COL.b); caja(62, 69 - tq, 6, 4, COL.o); caja(63, 70 - tq, 4, 2, COL.b);   // manitas tecleando
      pantalla(104, 32, 64, 36, true, f); emoji('☕', 178, 69, 8);
      return;
    }
    // parado frente a su escritorio
    caja(120, 70, 68, 4, '#5a3a24'); caja(120, 74, 68, 14, '#3e2616'); pantalla(134, 38, 44, 26, false, f);
    let ox = 54, oy = 28, hx = 0, hy = 0; const s = Math.sin(f / 4);
    if (modo === 'idle') oy += f % 16 < 8 ? 0 : 1;
    if (modo === 'bailar') { const p = Math.floor(f / 3) % 4; ox += [-3, 0, 3, 0][p]; hx = [1, 0, -1, 0][p]; oy -= p % 2 ? 2 : 0; for (let i = 0; i < 3; i++) { cx.fillStyle = ['#ff9ec0', '#7fd3ff', '#ffd54d'][i]; cx.font = 'bold 9px serif'; cx.fillText('♪', 40 + i * 30, 24 - ((f * 1.5 + i * 12) % 18)); } }
    if (modo === 'celebrar') { oy -= Math.abs(Math.sin(f / 3)) * 8; for (let i = 0; i < 8; i++) caja(50 + ((i * 37 + f * 3) % 80), 8 + ((i * 23 + f * 2) % 40), 2, 2, ['#ffd54d', '#ff6bd5', '#7fd3ff', '#3dff8b'][i % 4]); }
    if (modo === 'triste') { hy = 1; caja(ox + 6, 4, 42, 10, '#5d5872'); caja(ox + 12, 0, 26, 8, '#6d6884'); for (let i = 0; i < 5; i++) caja(ox + 10 + i * 8, 16 + ((f * 2 + i * 7) % 12), 1, 3, '#7fb0ff'); caja(ox + 16, oy + 26 + ((f * 1.5) % 14), 2, 3, '#7fd3ff'); }
    if (modo === 'enojado') { ox += f % 2 ? 1 : -1; for (let i = 0; i < 3; i++) { const yy = oy - 2 - ((f * 1.2 + i * 6) % 16); cx.globalAlpha = .7; caja(ox + (i % 2 ? -4 : 50), yy, 6, 4, '#e9e4f5'); cx.globalAlpha = 1; } }
    if (modo === 'pensar') { caja(ox + 50, oy - 4, 3, 3, '#e9dcff'); caja(ox + 55, oy - 10, 4, 4, '#e9dcff'); globo(ox + 58, oy - 24, ['🤔', '¿…?', '💡'][Math.floor(f / 12) % 3] === '💡' ? '¡Ya sé!' : '. . .'); }
    if (modo === 'saludar') globo(ox + 52, oy - 6, '¡Hola, agente!');
    if (modo === 'hablar') globo(ox + 52, oy - 6, '. . .');
    cx.globalAlpha = .35; caja(ox + 6, 86, 42 + s, 3, '#000'); cx.globalAlpha = 1;
    plum(modo === 'hablar' ? 'idle' : modo, f, ox, oy, hx, hy);
  }
  const correr = () => { clearInterval(anim); anim = setInterval(() => { if (!v.classList.contains('on') || document.hidden) return; dibujar(); }, 85); dibujar(); };
  function reaccionar(r) {   // Plum reacciona solo a lo que pasa en su misión
    base = r.trabajando ? 'trabajar' : ['necesita_permiso', 'pausado_sin_saldo'].includes(r.estado) ? 'pensar' : 'idle';
    herr = r.accion || 'pensando'; fmtDoc = r.formato || '';
    if (ultEstado && r.estado !== ultEstado) { if (r.estado === 'terminado') emocion('bailar', 7000); else if (r.estado === 'incompleto') emocion((r.log || []).some((l) => /Detuviste|cancelada/.test(l.txt)) ? 'enojado' : 'triste', 6000); }
    if (ultLog) for (const l of (r.log || []).filter((x) => x.t > ultLog)) { if (l.tipo === 'error') emocion('enojado', 2500); if (l.tipo === 'resultado') emocion('celebrar', 1800); }
    if (r.log && r.log.length) ultLog = Math.max(ultLog, r.log[r.log.length - 1].t); ultEstado = r.estado;
  }
  cv.onclick = () => emocion(['saludar', 'bailar', 'celebrar'][Math.floor(Math.random() * 3)], 2500);
  v.querySelectorAll('.plReac button').forEach((b) => { b.onclick = () => emocion(b.dataset.e, b.dataset.e === 'bailar' ? 6000 : 3500); });
  const ORDEN = [[/^(baila|bailar|bailale|ponte a bailar)/i, 'bailar', '💃 Un agente también tiene sus pasos prohibidos.'], [/^(saluda|salúdame|saludame|hola plum$)/i, 'saludar', '👋 Agente Plum reportándose.'], [/^(llora|ponte triste|estás triste|estas triste)/i, 'triste', '😢 Hasta los agentes secretos tienen días grises.'], [/^(enójate|enojate|ponte enojado)/i, 'enojado', '😠 ¿Quién tocó mis lentes?'], [/^(festeja|celebra)/i, 'celebrar', '🎉 ¡Objetivo asegurado!']];

  $('.plX').onclick = cerrar;
  v.querySelectorAll('.plTabs button').forEach((b) => { b.onclick = () => cambiar(b.dataset.t); });
  const q = new URLSearchParams(location.search).get('agente');   // la notificación abre directo la misión
  if (q) { if (q.length > 3) { mision = q; poner('plum-mision', q); } const ir = () => abrir(q.length > 3 ? 'mision' : undefined); document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ir) : ir(); }
  window.PLUM_UI = { abrir, cerrar, emocion, demo(m, h, fm) { base = m; herr = h || 'pensando'; fmtDoc = fm || ''; emo = null; emoHasta = 0; } };
})();
