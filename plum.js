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
  #plumV.on{display:flex} #plumV::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px);mix-blend-mode:overlay}
  .plTop{display:flex;align-items:center;gap:12px;padding:12px 14px 8px;border-bottom:1px solid rgba(190,140,255,.18)}
  .plAva{width:58px;height:58px;image-rendering:pixelated;filter:drop-shadow(0 6px 14px rgba(150,80,255,.45));animation:plFlota 3.2s ease-in-out infinite}
  #plumV.trabaja .plAva{animation:plFlota 1.1s ease-in-out infinite} @keyframes plFlota{50%{transform:translateY(-4px)}}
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
  v.innerHTML = `<div class="plTop"><img class="plAva" src="/plum.png" alt="Plum"><div class="plNom"><b>AGENTE PLUM</b><span id="plSub">Listo para recibir una misión</span></div><button class="plX" aria-label="Cerrar">✕</button></div>
    <div class="plTabs"><button data-t="brief" class="on">💬 Briefing</button><button data-t="mision">🛰️ Misión</button><button data-t="exp">🗂️ Expediente</button></div>
    <div class="plCuerpo" id="plCuerpo"></div><form class="plForm" id="plForm"><textarea id="plTxt" rows="1" placeholder="Cuéntale a Plum tu misión…"></textarea><button class="plBtn" id="plEnv">Enviar</button></form>`;
  const $ = (s) => v.querySelector(s), cuerpo = () => $('#plCuerpo');
  let tab = 'brief', chat = leer('plum-chat', []), mision = leer('plum-mision', ''), vista = null, sondeo = null, ocupado = false;

  function abrir(t) { if (!document.body.contains(v)) document.body.append(v); v.classList.add('on'); cambiar(t || (mision ? 'mision' : 'brief')); }
  function cerrar() { v.classList.remove('on'); clearInterval(sondeo); sondeo = null; }
  function cambiar(t) { tab = t; v.querySelectorAll('.plTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t)); $('#plForm').style.display = t === 'brief' ? 'flex' : 'none'; clearInterval(sondeo); sondeo = null; pintar(); if (t === 'mision' && mision) { traer(true); sondeo = setInterval(() => traer(), 2500); } if (t === 'exp') expediente(); }

  // ---------- 💬 briefing ----------
  function pintar() {
    const c = cuerpo();
    if (tab === 'brief') {
      c.innerHTML = chat.length ? '' : `<div class="plVacio"><img src="/plum.png" alt=""><p><b>Agente Plum reportándose.</b><br>Dime tu misión: una tarea, una investigación, un documento, una presentación o código.<br>Yo planeo, lo hago con Mighty y Pragmus, reviso los errores y te aviso cuando esté listo.</p><p style="font-size:12px">Cada mensaje o proceso de Plum cuesta 1,000 tokens de comisión, más lo normal de cada herramienta. Antes de empezar te digo cuánto costará.</p></div>`;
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
    $('#plTxt').value = ''; chat.push({ yo: true, txt: t }); ocupado = true; pintar();
    const historial = chat.slice(-11, -1).map((m) => (m.yo ? 'Usuario: ' : 'Plum: ') + m.txt.slice(0, 500));
    const r = await api('chat', { texto: t, historial }).catch(() => ({ error: 'Sin conexión con Highlight.' }));
    ocupado = false; chat.push({ txt: r.error ? '⚠️ ' + r.error : r.txt || '…', propuesta: r.propuesta || null }); chat = chat.slice(-40); poner('plum-chat', chat); pintar();
  };
  $('#plTxt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && innerWidth > 700) { e.preventDefault(); $('#plForm').requestSubmit(); } });

  // ---------- 🛰️ misión en vivo ----------
  async function traer(todo) {
    if (!mision) return;
    const r = await api('ver', { id: mision, desde: todo || !vista ? 0 : vista.total }).catch(() => null);
    if (!r || r.error) { if (r && r.error) { mision = ''; poner('plum-mision', ''); pintarMision(); } return; }
    if (todo || !vista) vista = r; else { const log = vista.log.concat(r.log); vista = { ...r, log }; }
    v.classList.toggle('trabaja', !!r.trabajando); $('#plSub').textContent = ESTADO[r.estado] || r.estado;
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

  $('.plX').onclick = cerrar;
  v.querySelectorAll('.plTabs button').forEach((b) => { b.onclick = () => cambiar(b.dataset.t); });
  // botón en la barra de modos
  const montar = () => {
    if (!clave && !sesion) return;
    const peach = document.getElementById('btnPeach'); if (!peach || document.getElementById('btnPlum')) return;
    const b = document.createElement('button'); b.className = 'modo'; b.id = 'btnPlum'; b.type = 'button'; b.textContent = '🕶️ Agente'; b.onclick = () => abrir();
    peach.after(b);
  };
  (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', montar) : montar());
  const q = new URLSearchParams(location.search).get('agente');   // la notificación abre directo la misión
  if (q) { if (q.length > 3) { mision = q; poner('plum-mision', q); } const ir = () => abrir(q.length > 3 ? 'mision' : undefined); document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ir) : ir(); }
  window.PLUM_UI = { abrir, cerrar };
})();
