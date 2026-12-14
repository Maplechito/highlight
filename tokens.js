// 🪙 Tokens de Highlight en la app: barra de saldo, avisos (40/70/90 %), confirmación antes de lo caro y estadísticas de la semana.
// Ojo: son una moneda virtual de Highlight para el límite semanal; no son los tokens reales de la IA.
(() => {
  'use strict';
  if (window.HL_TOKENS) return;
  const fetch0 = window.fetch.bind(window), ZONA = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
  const fmt = (n) => Math.round(n || 0).toLocaleString('es-MX'), leer = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nada */ } };
  let auth = null, E = null, refrescoT = null;
  const esApi = (u) => { try { const x = new URL(u, location.href); return x.origin === location.origin && x.pathname.startsWith('/api/'); } catch { return false; } };
  const cabeceras = (h) => { const o = {}; if (h instanceof Headers) h.forEach((v, k) => { o[k] = v; }); else if (Array.isArray(h)) for (const [k, v] of h) o[k] = v; else Object.assign(o, h || {}); return o; };

  // ---------- estilos (los mismos colores de Highlight) ----------
  const css = document.createElement('style');
  css.textContent = `
  #hlTok{display:flex;align-items:center;gap:10px;padding:6px 14px;margin:0 10px 4px;border:1px solid var(--line,rgba(120,140,220,.35));border-radius:14px;background:rgba(14,22,52,.72);backdrop-filter:blur(8px);color:var(--txt,#eef3ff);font-size:12.5px;cursor:pointer;user-select:none;flex:none}
  #hlTok .tb{flex:1;height:8px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;position:relative}
  #hlTok .tb i{position:absolute;inset:0 auto 0 0;border-radius:9px;background:linear-gradient(90deg,#4dd2ff,#a98bff 55%,#ff9a4d);transition:width .6s cubic-bezier(.2,.8,.2,1)}
  #hlTok.alto .tb i{background:linear-gradient(90deg,#ffd54d,#ff7a45)} #hlTok.critico .tb i{background:linear-gradient(90deg,#ff7a45,#ff4d6d)}
  #hlTok b{font-weight:700;white-space:nowrap} #hlTok small{color:var(--mut,#9fb0d8);white-space:nowrap}
  #hlTok.pulso{animation:hlPulso .6s} @keyframes hlPulso{50%{box-shadow:0 0 0 3px rgba(255,213,77,.35)}}
  .hlVelo{position:fixed;inset:0;z-index:9999;background:rgba(3,6,18,.72);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center}
  .hlHoja{width:min(720px,100%);max-height:92dvh;overflow:auto;background:#0b1330;border:1px solid var(--line,rgba(120,140,220,.35));border-radius:22px 22px 0 0;padding:18px 18px 26px;color:var(--txt,#eef3ff);box-shadow:0 -20px 60px rgba(0,0,0,.5)}
  .hlHoja h2{margin:0 0 4px;font-size:19px} .hlHoja h3{margin:20px 0 8px;font-size:14px;color:var(--mut,#9fb0d8);font-weight:600;text-transform:uppercase;letter-spacing:.06em}
  .hlHoja .nota{color:var(--mut,#9fb0d8);font-size:12px;margin:2px 0 12px}
  .hlCifras{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
  .hlCifras div{background:rgba(255,255,255,.04);border:1px solid rgba(120,140,220,.2);border-radius:14px;padding:10px 12px} .hlCifras span{display:block;color:var(--mut,#9fb0d8);font-size:11.5px} .hlCifras b{font-size:18px}
  .hlCerrar{float:right;background:none;border:0;color:var(--mut,#9fb0d8);font-size:22px;cursor:pointer}
  .hlGraf{width:100%;height:auto;display:block} .hlGraf text{fill:#9fb0d8;font-size:11px}
  .hlFila{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:13px} .hlFila .n{width:120px;flex:none} .hlFila .b{flex:1;height:8px;background:rgba(255,255,255,.06);border-radius:8px;overflow:hidden} .hlFila .b i{display:block;height:100%;border-radius:8px} .hlFila .v{width:86px;text-align:right;flex:none;font-variant-numeric:tabular-nums}
  .hlMov{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid rgba(120,140,220,.12);font-size:12.5px} .hlMov span{color:var(--mut,#9fb0d8);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .hlBtn{border:0;border-radius:12px;padding:10px 16px;font-weight:700;cursor:pointer;font-size:14px} .hlSi{background:linear-gradient(90deg,#ffd54d,#ff9a4d);color:#1a1205} .hlNo{background:rgba(255,255,255,.08);color:var(--txt,#eef3ff)}
  .hlToast{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10000;background:#121c44;border:1px solid #ffd54d;color:#fff;padding:10px 16px;border-radius:14px;font-size:13.5px;box-shadow:0 10px 30px rgba(0,0,0,.4);max-width:92vw}
  .hlTabs{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px} .hlTabs button{background:rgba(255,255,255,.06);border:1px solid rgba(120,140,220,.25);color:var(--txt,#eef3ff);border-radius:20px;padding:6px 12px;cursor:pointer;font-size:12.5px} .hlTabs button.on{background:rgba(255,213,77,.16);border-color:#ffd54d}
  .hlProy{border:1px solid rgba(169,139,255,.35);border-radius:14px;padding:10px 12px;margin:8px 0;font-size:13px}`;
  document.head.append(css);

  // ---------- barra ----------
  const barra = document.createElement('div'); barra.id = 'hlTok'; barra.setAttribute('role', 'button'); barra.title = 'Tus tokens de la semana';
  barra.innerHTML = '<b>🪙 …</b><div class="tb"><i style="width:0"></i></div><small>cargando</small>';
  barra.onclick = () => abrir();
  const montar = () => { if (barra.isConnected) return; const h = document.querySelector('body > header'); if (h) h.after(barra); else document.body.prepend(barra); };
  const cuandoListo = (f) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f());

  function pintar() {
    if (!E) return; montar();
    barra.querySelector('b').textContent = `🪙 ${fmt(E.saldo)}`;
    barra.querySelector('.tb i').style.width = Math.min(100, E.pct) + '%';
    barra.querySelector('small').textContent = `${E.pct}% usado · ${fmt(E.gastado)} de ${fmt(E.total)} · ${E.nombrePlan}`;
    barra.classList.toggle('alto', E.pct >= 70 && E.pct < 90); barra.classList.toggle('critico', E.pct >= 90);
    // avisos al cruzar 40 %, 70 % y 90 % (una vez por semana cada uno)
    const k = 'hl-avisos-' + E.inicio, dados = leer(k, []);
    const nuevo = (E.avisos || []).filter((a) => E.pct >= a && !dados.includes(a)).pop();
    if (nuevo != null) { poner(k, [...dados, ...(E.avisos || []).filter((a) => E.pct >= a)]); toast(`🪙 Ya usaste el ${nuevo}% de tus tokens de la semana. Te quedan ${fmt(E.saldo)}; se renuevan ${cuando(E.renueva)}.`, 7000); }
    if (hoja) dibujarHoja();
  }
  async function refrescar() {
    if (!auth) return;
    try { const r = await fetch0('/api/tokens', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json', 'X-Zona': ZONA }, body: '{}' }); if (!r.ok) return; const antes = E && E.gastado; E = await r.json(); pintar(); if (antes != null && E.gastado !== antes) { barra.classList.remove('pulso'); void barra.offsetWidth; barra.classList.add('pulso'); } } catch { /* sin conexión */ }
  }
  const pronto = (ms = 500) => { clearTimeout(refrescoT); refrescoT = setTimeout(refrescar, ms); };
  const cuando = (ms) => { const d = ms - Date.now(); if (d <= 0) return 'ya'; const h = Math.floor(d / 36e5), m = Math.floor((d % 36e5) / 6e4); return h >= 24 ? `en ${Math.floor(h / 24)} d ${h % 24} h (sábado 9:00)` : `en ${h} h ${m} min (sábado 9:00)`; };

  function toast(t, ms = 4500) { const d = document.createElement('div'); d.className = 'hlToast'; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), ms); }
  function dialogo(html, botones) {
    return new Promise((ok) => {
      const v = document.createElement('div'); v.className = 'hlVelo'; v.innerHTML = `<div class="hlHoja" style="border-radius:22px;margin:auto;max-width:440px">${html}<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"></div></div>`;
      const caja = v.querySelector('div > div:last-child');
      for (const [txt, val, cls] of botones) { const b = document.createElement('button'); b.className = 'hlBtn ' + cls; b.textContent = txt; b.onclick = () => { const extra = v.querySelector('input[type=checkbox]'); v.remove(); ok({ val, check: !!(extra && extra.checked) }); }; caja.append(b); }
      v.onclick = (e) => { if (e.target === v) { v.remove(); ok({ val: false }); } };
      document.body.append(v);
    });
  }

  // ---------- todas las peticiones a /api pasan por aquí: saldo, confirmación y la barra al día ----------
  window.fetch = async function (input, init = {}) {
    const url = typeof input === 'string' ? input : input && input.url;
    if (!esApi(url) || /\/api\/tokens$/.test(new URL(url, location.href).pathname)) return fetch0(input, init);
    const h = cabeceras(init.headers); if (h['X-Clave'] || h['x-clave'] || h['X-Sesion'] || h['x-sesion']) { auth = {}; for (const k of ['X-Clave', 'x-clave', 'X-Sesion', 'x-sesion']) if (h[k]) auth[k] = h[k]; }
    h['X-Zona'] = ZONA;
    let r = await fetch0(input, { ...init, headers: h });
    if (r.status === 409) {
      const j = await r.clone().json().catch(() => ({}));
      if (j.confirmar) {
        const c = j.confirmar, k = 'hl-sinpreguntar-' + c.cat + '-' + (E ? E.inicio : '');
        let ok = leer(k, false) ? { val: true } : null;
        if (!ok) ok = await dialogo(`<h2>${c.nombre}</h2><p>Esto puede gastar <b>${c.variable ? fmt(c.min) + ' a ' + fmt(c.max) : fmt(c.max)} tokens</b>${c.variable ? ', según lo que se tenga que hacer (se cobra solo lo que de verdad se use)' : ''}.</p><p class="nota">Te quedan ${fmt(c.saldo)} tokens esta semana.</p><label class="nota" style="display:flex;gap:8px;align-items:center"><input type="checkbox"> No volver a preguntar para ${c.nombre} esta semana</label>`, [['Cancelar', false, 'hlNo'], ['Sí, continuar', true, 'hlSi']]);
        if (!ok.val) { pronto(10); return new Response(JSON.stringify({ error: 'Cancelaste: no se gastó nada.', cancelado: true }), { status: 499, headers: { 'Content-Type': 'application/json' } }); }
        if (ok.check) poner(k, true);
        h['X-Acepta-Tokens'] = String(c.max); r = await fetch0(input, { ...init, headers: h });
      }
    }
    if (r.status === 402) { const j = await r.clone().json().catch(() => ({})); sinSaldo(j); }
    pronto(800);
    if (r.body && r.ok) {   // cuando termina de llegar la respuesta (aunque sea larga), la barra se actualiza
      const fin = new TransformStream({ flush() { pronto(300); } });
      return new Response(r.body.pipeThrough(fin), { status: r.status, statusText: r.statusText, headers: r.headers });
    }
    return r;
  };
  function sinSaldo(j) { dialogo(`<h2>🪙 Se acabaron tus tokens de la semana</h2><p>${j.error || ''}</p><p class="nota">Se renuevan ${cuando(j.renueva || (E && E.renueva) || 0)}. Peach sigue siendo gratis: puedes cuidarla y jugar con ella.</p>`, [['Entendido', true, 'hlSi']]); }

  // ---------- 📊 estadísticas ----------
  let hoja = null, pestana = 'semana';
  function abrir() { if (!E) return refrescar().then(() => E && abrir()); if (hoja) return; hoja = document.createElement('div'); hoja.className = 'hlVelo'; hoja.onclick = (e) => { if (e.target === hoja) cerrar(); }; document.body.append(hoja); dibujarHoja(); refrescar(); }
  function cerrar() { if (hoja) hoja.remove(); hoja = null; }
  const color = (c) => ((E.categorias || {})[c] || {}).color || '#6b7aa8', nombre = (c) => { const x = (E.categorias || {})[c]; return x ? `${x.icono} ${x.nombre}` : c; };
  function grafica() {
    const W = 640, H = 220, pad = 34, ancho = (W - pad - 10) / 7, max = Math.max(1, ...E.dias.map((d) => d.total)) * 1.12;
    let s = `<svg class="hlGraf" viewBox="0 0 ${W} ${H + 26}" role="img" aria-label="Consumo por día">`;
    for (let i = 0; i <= 3; i++) { const y = 10 + (H - 20) * (1 - i / 3); s += `<line x1="${pad}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="rgba(120,140,220,.15)"/><text x="${pad - 6}" y="${y + 4}" text-anchor="end">${fmt(max * i / 3 / 1000)}k</text>`; }
    const top = E.dias.reduce((a, d, i) => (d.total > E.dias[a].total ? i : a), 0);
    E.dias.forEach((d, i) => {
      let y = H - 10; const x = pad + i * ancho + ancho * 0.18, w = ancho * 0.64;
      for (const [c, n] of Object.entries(d.cats).sort()) { const h = (n / max) * (H - 20); y -= h; s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, h)}" rx="3" fill="${color(c)}"><title>${nombre(c)}: ${fmt(n)}</title></rect>`; }
      s += `<text x="${x + w / 2}" y="${H + 8}" text-anchor="middle" ${i === top && d.total ? 'style="fill:#ffd54d;font-weight:700"' : ''}>${d.etiqueta}</text>`;
      if (d.total) s += `<text x="${x + w / 2}" y="${y - 4}" text-anchor="middle">${fmt(d.total / 1000)}k</text>`;
    });
    return s + '</svg>';
  }
  const filas = (porCat, total) => Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<div class="hlFila"><span class="n">${nombre(c)}</span><span class="b"><i style="width:${(n / Math.max(1, total)) * 100}%;background:${color(c)}"></i></span><span class="v">${fmt(n)}</span></div>`).join('') || '<p class="nota">Todavía no gastas nada esta semana.</p>';
  const fecha = (ms) => new Date(ms).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }), hora = (ms) => new Date(ms).toLocaleString('es-MX', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  function dibujarHoja() {
    if (!hoja || !E) return;
    let cuerpo = '';
    if (pestana === 'semana') cuerpo = `<h3>Consumo por día</h3>${grafica()}<h3>Por herramienta</h3>${filas(E.porCat, E.gastado)}`;
    if (pestana === 'historial') cuerpo = `<h3>Cada gasto de esta semana</h3>${E.movs.map((m) => `<div class="hlMov"><div><b>${nombre(m.cat)}</b><br><span>${m.d || ''}</span></div><div style="text-align:right;white-space:nowrap">−${fmt(m.n)}<br><span>${hora(m.t)}</span></div></div>`).join('') || '<p class="nota">Sin gastos todavía.</p>'}`;
    if (pestana === 'semanas') { const todas = [{ inicio: E.inicio, gastado: E.gastado, total: E.total, porCat: E.porCat, actual: true }, ...E.semanas], mx = Math.max(1, ...todas.map((s) => s.total)); cuerpo = `<h3>Semanas anteriores</h3>${todas.map((s) => `<div class="hlFila"><span class="n">${s.actual ? 'Esta semana' : fecha(s.inicio)}</span><span class="b"><i style="width:${(s.gastado / mx) * 100}%;background:linear-gradient(90deg,#4dd2ff,#a98bff)"></i></span><span class="v">${fmt(s.gastado)}</span></div>`).join('')}<p class="nota">Cada semana empieza el sábado a las 9:00 (${E.zona}).</p>`; }
    if (pestana === 'precios') cuerpo = `<h3>Lo que cuesta cada cosa</h3>${E.tarifas.filter((t) => t.max).map((t) => `<div class="hlMov"><b>${nombre(t.cat)}</b><span>${t.min === t.max ? fmt(t.max) : fmt(t.min) + ' – ' + fmt(t.max)} ${t.unidad}</span></div>`).join('')}<div class="hlMov"><b>🟣 Plum Agent</b><span>variable: te dice cuánto antes de empezar</span></div><h3>Gratis</h3><p class="nota">${E.gratis.join(' · ')}</p><p class="nota">Lo variable se cobra según el trabajo real (una pregunta sencilla cuesta menos que un análisis largo) y nunca más del máximo que se te muestra.</p>`;
    if (pestana === 'plum') cuerpo = `<h3>Proyectos de Plum Agent</h3>${E.proyectos.map((p) => `<div class="hlProy"><b>${p.titulo}</b> · ${({ esperando: '⏳ esperando tu permiso', autorizado: '✅ autorizado', trabajando: '⚙️ trabajando', necesita_permiso: '✋ necesita más tokens', pausado_sin_saldo: '⏸️ pausado sin saldo', interrumpido: '🛟 interrumpido (avance guardado)', terminado: '🏁 terminado', incompleto: '⚠️ incompleto' })[p.estado] || p.estado}<br><span class="nota">Estimado ${fmt(p.estimado)} · usado ${fmt(p.usado)} · autorizado ${fmt(p.autorizado)}</span>${p.fases.map((f) => `<div class="hlMov"><span>${f.hecho ? '✔' : '○'} ${f.fase}</span><span>${fmt(f.usado)} / ${fmt(f.estimado)}</span></div>`).join('')}${['esperando', 'necesita_permiso', 'pausado_sin_saldo', 'interrumpido'].includes(p.estado) ? `<button class="hlBtn hlSi" data-autoriza="${p.id}" data-tope="${p.nuevoEstimado || p.estimado}" style="margin-top:8px">Autorizar hasta ${fmt(p.nuevoEstimado || p.estimado)}</button>` : ''}${p.nota ? `<p class="nota">${p.nota}</p>` : ''}</div>`).join('') || '<p class="nota">No tienes proyectos de Plum.</p>'}`;
    hoja.innerHTML = `<div class="hlHoja"><button class="hlCerrar" aria-label="Cerrar">✕</button><h2>🪙 Tus tokens · ${E.nombrePlan}</h2><p class="nota">${E.explicacion}</p>
      <div class="hlCifras"><div><span>Disponible</span><b>${fmt(E.saldo)}</b></div><div><span>Gastado</span><b>${fmt(E.gastado)} (${E.pct}%)</b></div><div><span>Presupuesto semanal</span><b>${fmt(E.total)}</b></div><div><span>Se renueva</span><b style="font-size:14px">${cuando(E.renueva)}</b></div></div>
      <div class="tb" style="height:10px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:12px"><i style="display:block;height:100%;width:${Math.min(100, E.pct)}%;background:linear-gradient(90deg,#4dd2ff,#a98bff 55%,#ff9a4d)"></i></div>
      <div class="hlTabs">${[['semana', '📊 Semana'], ['historial', '🧾 Historial'], ['semanas', '📅 Semanas'], ['precios', '🏷️ Precios'], ['plum', '🟣 Plum']].map(([k, t]) => `<button data-p="${k}" class="${pestana === k ? 'on' : ''}">${t}</button>`).join('')}</div>${cuerpo}</div>`;
    hoja.querySelector('.hlCerrar').onclick = cerrar;
    hoja.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { pestana = b.dataset.p; dibujarHoja(); }; });
    hoja.querySelectorAll('[data-autoriza]').forEach((b) => { b.onclick = async () => { await fetch0('/api/plum/autorizar', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.dataset.autoriza, tope: +b.dataset.tope }) }); refrescar(); }; });
  }

  // ---------- para otros módulos (videos del reproductor, etc.) ----------
  async function usar(cat, extra = {}) {
    if (!auth) return { ok: true };
    try { const r = await fetch0('/api/tokens/usar', { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json', 'X-Zona': ZONA }, body: JSON.stringify({ cat, ...extra }) }); const j = await r.json(); if (r.status === 402) sinSaldo(j); pronto(200); return j; } catch { return { ok: true }; }
  }
  window.HL_TOKENS = { refrescar, abrir, usar, estado: () => E };
  // la primera vez: toma la llave/sesión que ya usa la app
  const k = leer('hk-clave', ''), s = leer('hk-sesion', ''); if (k) auth = { 'X-Clave': k }; else if (s) auth = { 'X-Sesion': s };
  cuandoListo(() => { refrescar(); setInterval(() => { if (!document.hidden) refrescar(); }, 60000); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pronto(100); });
})();
