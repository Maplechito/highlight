// 🧠 Mi cerebro: los recuerdos que Fast, Mighty, Pragmus y Peach guardan de ti (solo tú los ves).
(() => {
  if (window.CEREBRO) return;
  const hk = () => window.HK || {};
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function api(que, cuerpo = {}) {
    const r = await fetch('/api/cerebro/' + que, { method: 'POST', headers: hk().cab ? hk().cab() : { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'No pude abrir tu cerebro.'); return j;
  }
  const css = document.createElement('style');
  css.textContent = `
  #cbVista{position:fixed;inset:0;z-index:85;display:none;flex-direction:column;background:radial-gradient(ellipse at 50% 30%,#1b1040,#05030f 70%);color:#eef2ff;font:14px/1.45 system-ui,"Segoe UI",Roboto,sans-serif}
  #cbVista.on{display:flex}#cbVista *{box-sizing:border-box}
  .cbCab{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 14px 6px}
  .cbCab h2{flex:1;margin:0;font-size:18px}.cbCab button,.cbAcc button{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;border-radius:11px;min-height:34px;padding:0 12px;font:inherit;cursor:pointer}
  .cbLienzo{position:relative;flex:0 0 38vh;min-height:200px}.cbLienzo canvas{width:100%;height:100%;display:block;touch-action:pan-y}
  .cbCuenta{position:absolute;left:14px;bottom:8px;font-size:12px;opacity:.8}
  .cbNom{display:flex;gap:8px;padding:6px 14px;align-items:center}.cbNom input{flex:1;min-width:0;height:38px;border-radius:11px;border:1px solid rgba(167,139,250,.5);background:rgba(0,0,0,.4);color:#fff;padding:0 12px;font:inherit;font-size:16px}
  .cbAcc{display:flex;gap:8px;padding:4px 14px;flex-wrap:wrap}
  .cbLista{flex:1;min-height:0;overflow-y:auto;padding:6px 14px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px}
  .cbR{display:flex;gap:8px;align-items:flex-start;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:8px 10px}
  .cbR.brilla{border-color:#a78bfa;box-shadow:0 0 14px rgba(167,139,250,.35)}
  .cbR b{color:#c4b5fd;font-size:12px;display:block}.cbR p{margin:0;flex:1;min-width:0;word-wrap:break-word}.cbR button{flex:none;border:none;background:none;color:#fca5a5;font-size:15px;cursor:pointer;min-width:32px;min-height:32px}
  .cbVacio{opacity:.75;text-align:center;padding:16px}`;
  document.head.appendChild(css);
  const el = document.createElement('section'); el.id = 'cbVista'; el.setAttribute('aria-label', 'Mi cerebro');
  el.innerHTML = `<div class="cbCab"><h2>🧠 Mi cerebro</h2><button type="button" data-a="obs" hidden>🌌 Obsidian</button><button type="button" data-a="cerrar" aria-label="Cerrar">✕</button></div>
    <div class="cbLienzo"><canvas></canvas><span class="cbCuenta"></span></div>
    <form class="cbNom"><input maxlength="40" placeholder="¿Cómo te llamas?" aria-label="Tu nombre"><button class="cbBtn" style="border:none;border-radius:11px;background:linear-gradient(135deg,#7c3aed,#06b6d4);color:#fff;min-height:38px;padding:0 14px;font:inherit;font-weight:700">Guardar</button></form>
    <div class="cbAcc"><button type="button" data-a="nuevo">➕ Enseñarle algo</button><button type="button" data-a="todo">🗑 Olvidar todo</button></div>
    <div class="cbLista"></div>`;
  document.body.appendChild(el);
  const q = (s) => el.querySelector(s), cv = q('canvas'), ctx = cv.getContext('2d');
  let datos = { recuerdos: [] }, nodos = [], giro = 0, anim = 0, elegido = -1, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const color = (tema) => { let h = 0; for (const ch of String(tema)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  function armarNodos() {
    const n = datos.recuerdos.length; nodos = datos.recuerdos.map((r, k) => { const y = 1 - (2 * (k + 0.5)) / Math.max(1, n), rad = Math.sqrt(1 - y * y), th = k * 2.39996; return { x: Math.cos(th) * rad, y, z: Math.sin(th) * rad, h: color(r.tema) }; });
  }
  function dibujar() {
    const w = cv.clientWidth, h = cv.clientHeight, d = devicePixelRatio || 1; if (cv.width !== w * d) { cv.width = w * d; cv.height = h * d; }
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * 0.38, cx = w / 2, cy = h / 2, c = Math.cos(giro), s = Math.sin(giro);
    const pts = nodos.map((p, k) => { const x = p.x * c + p.z * s, z = -p.x * s + p.z * c, e = 1 / (1.9 - z * 0.6); return { k, X: cx + x * R * e, Y: cy + p.y * R * e, z, e, h: p.h }; });
    ctx.lineWidth = 1;
    for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < Math.min(pts.length, a + 4); b++) { const A = pts[a], B = pts[b]; ctx.strokeStyle = `hsla(${A.h},80%,70%,${0.08 + (A.z + 1) * 0.06})`; ctx.beginPath(); ctx.moveTo(A.X, A.Y); ctx.lineTo(B.X, B.Y); ctx.stroke(); }
    pts.sort((a, b) => a.z - b.z).forEach((p) => { const r = (p.k === elegido ? 7 : 3.2) * p.e * 1.3; const g = ctx.createRadialGradient(p.X, p.Y, 0, p.X, p.Y, r * 4); g.addColorStop(0, `hsla(${p.h},90%,75%,${0.5 + (p.z + 1) * 0.25})`); g.addColorStop(1, `hsla(${p.h},90%,60%,0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.X, p.Y, r * 4, 0, 7); ctx.fill(); ctx.fillStyle = `hsl(${p.h},95%,85%)`; ctx.beginPath(); ctx.arc(p.X, p.Y, r, 0, 7); ctx.fill(); });
    if (!nodos.length) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '600 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Aquí se irán prendiendo tus recuerdos ✨', cx, cy); }
    if (!quieto) giro += 0.004; anim = requestAnimationFrame(dibujar);
  }
  function pintarLista() {
    const L = q('.cbLista'), R = datos.recuerdos;
    q('.cbCuenta').textContent = `${R.length} / ${datos.max || 200} recuerdos${datos.compactado ? ` · resumido ${datos.compactado}×` : ''}`;
    q('.cbNom input').value = datos.nombre || '';
    L.innerHTML = R.length ? R.slice().reverse().map((r) => `<div class="cbR" data-id="${esc(r.id)}"><p><b>${esc(r.tema)}</b>${esc(r.texto)}</p><button type="button" data-borra="${esc(r.id)}" aria-label="Olvidar este recuerdo">✕</button></div>`).join('')
      : '<div class="cbVacio">Todavía no hay recuerdos. Platica con Fast, Mighty o Peach y cuéntales de ti, o dile "recuerda que…".<br>Se lee solo cuando empiezas una plática, no en cada mensaje.</div>';
    q('[data-a=obs]').hidden = !datos.dueno;
  }
  async function cargar() { try { datos = await api('ver'); } catch (e) { datos = { recuerdos: [] }; q('.cbLista').innerHTML = `<div class="cbVacio">${esc(e.message)}</div>`; } armarNodos(); pintarLista(); }
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'), x = e.target.closest('[data-borra]');
    if (x) { datos = await api('borrar', { id: x.dataset.borra }).catch(() => datos); armarNodos(); pintarLista(); return; }
    if (!b) return; const a = b.dataset.a;
    if (a === 'cerrar') cerrar();
    else if (a === 'obs') window.open('/cerebro', '_blank', 'noopener');
    else if (a === 'todo') { if (confirm('¿Borrar TODOS tus recuerdos y tu nombre? No se puede deshacer.')) { datos = await api('borrar', { id: '*' }).catch(() => datos); armarNodos(); pintarLista(); } }
    else if (a === 'nuevo') { const t = prompt('¿Qué quieres que recuerde de ti?'); if (t && t.trim().length > 2) { datos = await api('recordar', { tema: 'Me contaste', texto: t.trim() }).catch(() => datos); armarNodos(); pintarLista(); } }
  });
  q('.cbNom').addEventListener('submit', async (e) => { e.preventDefault(); const n = q('.cbNom input').value.trim(); if (n.length < 2) return; datos = await api('nombre', { nombre: n }).catch(() => datos); pintarLista(); q('.cbNom input').blur(); });
  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, w = cv.clientWidth, h = cv.clientHeight, R = Math.min(w, h) * 0.38, c = Math.cos(giro), s = Math.sin(giro);
    let mejor = -1, md = 26; nodos.forEach((p, k) => { const x = p.x * c + p.z * s, z = -p.x * s + p.z * c, ee = 1 / (1.9 - z * 0.6), d = Math.hypot(w / 2 + x * R * ee - mx, h / 2 + p.y * R * ee - my); if (d < md) { md = d; mejor = k; } });
    elegido = mejor; if (mejor < 0) return; const id = datos.recuerdos[mejor].id, it = q(`.cbR[data-id="${CSS.escape(id)}"]`);
    el.querySelectorAll('.cbR.brilla').forEach((n) => n.classList.remove('brilla')); if (it) { it.classList.add('brilla'); it.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
  function abrir() { el.classList.add('on'); cargar(); cancelAnimationFrame(anim); dibujar(); }
  function cerrar() { el.classList.remove('on'); cancelAnimationFrame(anim); }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('on')) cerrar(); });
  window.CEREBRO = { abrir, cerrar };
})();
