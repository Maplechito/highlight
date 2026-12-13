// 🔊 Sonidos de Highlight v2 — todo se sintetiza aquí con Web Audio: sin archivos, sin internet, gratis.
//   App: suaves y profesionales (mazos de madera, campanas FM, aire).  🔥 Mighty: graves y discretos.  🍑 Peach: juguetones pero pulidos.
//   SFX.play(nombre, { pan, x, vol, nota })   SFX.musica(tema | null)   SFX.ambiente(lugar | null)   SFX.atenuar(si)
//   SFX.on   SFX.toggle()   SFX.contexto()   SFX.lista()
(() => {
  'use strict';
  if (window.SFX) return;
  const _ = null;
  let ctx = null, master = null, envio = null, musBus = null, ambBus = null, ruidoB = null, rosaB = null, on = true;
  try { on = localStorage.getItem('hk-sonido') !== '0'; } catch { /* sin almacenamiento */ }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- la sala: reverb clara con reflexiones tempranas y una cola que se va oscureciendo ----------
  function sala(seg) {
    const sr = ctx.sampleRate, n = Math.floor(sr * seg), b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < n; i++) {
        const x = i / n; lp += (Math.random() * 2 - 1 - lp) * (0.85 - 0.8 * x);
        d[i] = lp * Math.pow(1 - x, 2.4) * Math.min(1, i / (sr * 0.004));
      }
      for (const [ms, a] of [[7, 0.55], [12 + c * 2, 0.4], [19, 0.3], [27 - c * 3, 0.24], [38 + c, 0.18], [51, 0.12]]) { const i = Math.floor(sr * ms / 1000); if (i < n) d[i] += a * (c && ms % 2 ? -1 : 1); }
    }
    return b;
  }
  function rosa(seg) {   // ruido rosa: más natural que el blanco (olas, viento, público)
    const n = Math.floor(ctx.sampleRate * seg), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926; }
    return b;
  }
  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); return true; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch { ctx = new AC(); }
    // cadena final: quita retumbos que la bocina del celular no puede sonar, comprime suave y limita (nunca satura)
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 42; hp.Q.value = 0.6;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.22;
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
    master = ctx.createGain(); master.gain.value = 0.85; master.connect(hp); hp.connect(comp); comp.connect(lim); lim.connect(ctx.destination);
    const verb = ctx.createConvolver(); verb.buffer = sala(1.8);
    const pre = ctx.createDelay(0.1); pre.delayTime.value = 0.014;
    const vlp = ctx.createBiquadFilter(); vlp.type = 'lowpass'; vlp.frequency.value = 6800;
    const vg = ctx.createGain(); vg.gain.value = 0.34; pre.connect(verb); verb.connect(vlp); vlp.connect(vg); vg.connect(master); envio = pre;
    musBus = ctx.createGain(); musBus.gain.value = 0.5; musBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0.55; ambBus.connect(master);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    ruidoB = nb; rosaB = rosa(4);
    return true;
  }
  // el primer toque de la pantalla desbloquea el audio (los navegadores lo exigen)
  const desbloquear = () => { if (on) iniciar(); };
  addEventListener('pointerdown', desbloquear, { capture: true, passive: true });
  addEventListener('keydown', desbloquear, { capture: true, passive: true });
  // en segundo plano no gasta batería
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); });

  // ---------- piezas ----------
  function salida(seco = 1, mojado = 0.3, pan = 0, dest = master) {
    const g = ctx.createGain(); let n = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); n = p; }
    const a = ctx.createGain(); a.gain.value = seco; n.connect(a); a.connect(dest);
    if (mojado > 0) { const b = ctx.createGain(); b.gain.value = mojado; n.connect(b); b.connect(envio); }
    return g;
  }
  function env(p, t, at, pico, caida, sost = 0) {
    const v = Math.max(0.0002, pico), a = Math.max(0.001, at);
    p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(v, t + a);
    if (sost) p.setValueAtTime(v, t + a + sost);
    p.exponentialRampToValueAtTime(0.0001, t + a + sost + Math.max(0.01, caida));
  }
  function ruido(t, dur, rosado) { const s = ctx.createBufferSource(); s.buffer = rosado ? rosaB : ruidoB; s.loop = true; s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.08); return s; }
  function osc(tipo, f, t, dur, vol, dest, { f2, at = 0.004, det = 0, sost = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + sost + dur);
    env(g.gain, t, at, vol, dur, sost); o.connect(g); g.connect(dest); o.start(t); o.stop(t + at + sost + dur + 0.05); return o;
  }
  // mazo de madera / vidrio: fundamental redonda + parciales que se apagan rápido (se oye bien hasta en la bocina del celular)
  function mazo(f, t, dur, vol, dest) { osc('sine', f, t, dur, vol, dest); osc('sine', f * 2, t, dur * 0.35, vol * 0.16, dest, { at: 0.002 }); osc('sine', f * 3.98, t, dur * 0.12, vol * 0.2, dest, { at: 0.001 }); }
  // campana FM: brillante al tocar y redonda al final
  function campana(f, t, dur, vol, dest, razon = 3.5, indice = 2) {
    const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    c.frequency.value = f; m.frequency.value = f * razon;
    mg.gain.setValueAtTime(f * indice, t); mg.gain.exponentialRampToValueAtTime(Math.max(0.01, f * 0.04), t + dur * 0.7);
    m.connect(mg); mg.connect(c.frequency); env(g.gain, t, 0.002, vol, dur); c.connect(g); g.connect(dest);
    c.start(t); m.start(t); c.stop(t + dur + 0.05); m.stop(t + dur + 0.05);
  }
  // cuerda pulsada / kalimba: el filtro se va cerrando
  function pulsa(f, t, dur, vol, dest, brillo = 7) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2; o2.detune.value = 4; g2.gain.value = 0.25;
    lp.type = 'lowpass'; lp.Q.value = 0.9; lp.frequency.setValueAtTime(Math.min(16000, f * brillo), t); lp.frequency.exponentialRampToValueAtTime(f * 1.1, t + dur);
    env(g.gain, t, 0.003, vol, dur); o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(dest);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  // aire: ruido filtrado que barre (whoosh, olas, viento, aplausos)
  function aire(t, dur, vol, dest, f1, f2, { q = 1, tipo = 'bandpass', at, rosado } = {}) {
    const s = ruido(t, dur, rosado), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = tipo; f.Q.value = q;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const a = at ?? dur * 0.3; env(g.gain, t, a, vol, Math.max(0.01, dur - a)); s.connect(f); f.connect(g); g.connect(dest);
  }
  // golpe: bombo suave de tono que cae (pelota, pasos, tambores)
  function golpe(f, t, dur, vol, dest, fin = 0.45) { osc('sine', f, t, dur, vol, dest, { f2: f * fin, at: 0.0015 }); osc('sine', f * 2.1, t, dur * 0.3, vol * 0.25, dest, { f2: f * fin * 2, at: 0.001 }); }
  const clic = (t, vol, dest, f = 3200) => aire(t, 0.018, vol, dest, f, f * 0.9, { q: 3, at: 0.001 });
  const palmada = (t, vol, dest) => aire(t, 0.035, vol, dest, 1500 + Math.random() * 900, 1100, { q: 1.6, at: 0.001 });
  const burbuja = (t, dest, vol = 0.035) => osc('sine', 260 + Math.random() * 260, t, 0.07, vol, dest, { f2: 900 + Math.random() * 500, at: 0.003 });
  function vibra(o, t, dur, vel, prof) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vel; lg.gain.value = prof; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }

  let drone = null;
  const SONIDOS = {
    // —— app ——
    enviar(t, S) { const o = S(0.85, 0.14); aire(t, 0.16, 0.03, o, 900, 3600, { q: 0.8, at: 0.05 }); mazo(587.33, t + 0.01, 0.16, 0.07, o); mazo(880, t + 0.075, 0.24, 0.06, o); },   // aire que sube + dos notas de madera
    llega(t, S) { const o = S(0.75, 0.42); campana(783.99, t, 0.9, 0.055, o, 3.5, 1.6); mazo(1174.66, t + 0.1, 0.5, 0.032, o); osc('sine', 392, t, 0.45, 0.02, o); },   // campanita discreta
    archivo(t, S) {   // acorde mayor tranquilo, un brillo y unas chispitas: "tu archivo está listo"
      const o = S(0.72, 0.5); [523.25, 659.25, 783.99].forEach((f, i) => mazo(f, t + i * 0.11, 1.1, 0.055, o));
      osc('sine', 130.81, t, 1.4, 0.04, o, { at: 0.03 }); osc('sine', 261.63, t, 1.2, 0.024, o, { at: 0.03 }); campana(1046.5, t + 0.36, 1.5, 0.04, o, 3.5, 1.4);
      for (let i = 0; i < 4; i++) campana(2093 * (1 + i * 0.25), t + 0.46 + i * 0.07, 0.3, 0.007, o, 2, 1);
    },
    error(t, S) { const o = S(0.85, 0.22); mazo(207.65, t, 0.36, 0.1, o); mazo(164.81, t + 0.13, 0.5, 0.075, o); },   // dos golpes de madera graves, sin alarma
    modo(t, S) { const o = S(0.85, 0.2); clic(t, 0.045, o, 3400); mazo(1046.5, t + 0.006, 0.09, 0.028, o); },   // clic fino
    parar(t, S) { const o = S(0.85, 0.2); mazo(659.25, t, 0.1, 0.06, o); mazo(440, t + 0.065, 0.2, 0.055, o); },   // dos notas que bajan: "me detengo"
    listo(t, S) { const o = S(0.65, 0.5); [392, 523.25, 659.25, 1046.5].forEach((f, i) => pulsa(f, t + i * 0.075, 0.9 - i * 0.12, 0.05, o)); campana(1568, t + 0.32, 1, 0.022, o); },
    conecta(t, S) { const o = S(0.7, 0.45); campana(523.25, t, 0.5, 0.05, o, 2, 1.2); campana(783.99, t + 0.16, 0.8, 0.05, o, 2, 1.2); osc('sine', 261.63, t, 0.7, 0.02, o, { at: 0.12 }); },
    cuelga(t, S) { const o = S(0.7, 0.35); campana(783.99, t, 0.3, 0.045, o, 2, 1); campana(523.25, t + 0.14, 0.55, 0.045, o, 2, 1); },
    copiar(t, S) { const o = S(0.85, 0.2); clic(t, 0.03, o, 4200); mazo(1318.5, t + 0.03, 0.14, 0.03, o); mazo(1760, t + 0.08, 0.2, 0.024, o); },
    abrir(t, S) { aire(t, 0.22, 0.028, S(0.8, 0.15), 500, 2600, { q: 0.7 }); },
    cerrar(t, S) { aire(t, 0.2, 0.024, S(0.8, 0.15), 2400, 500, { q: 0.7 }); },
    // —— 🔥 Mighty: serios, graves y discretos (con armónicos para que se oigan en el celular) ——
    mgEnviar(t, S) { const o = S(0.85, 0.25); mazo(196, t, 0.4, 0.12, o); mazo(293.66, t + 0.05, 0.5, 0.07, o); },
    riser(t, S) {   // un respiro largo y grave que se abre
      const d = 2.2, o = S(0.8, 0.7), lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(140, t); lp.frequency.exponentialRampToValueAtTime(900, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.6); lp.connect(g); g.connect(o);
      [65.41, 98, 130.81, 196].forEach((f, i) => { const x = ctx.createOscillator(), xg = ctx.createGain(); x.type = i < 3 ? 'sine' : 'triangle'; x.frequency.value = f; xg.gain.value = i < 3 ? 1 : 0.25; x.connect(xg); xg.connect(lp); x.start(t); x.stop(t + d + 0.7); });
      aire(t, d, 0.018, o, 200, 1400, { q: 0.6, at: d * 0.85, rosado: true });
    },
    boom(t, S) { const o = S(1, 0.5); golpe(72, t, 1.1, 0.42, o, 0.5); osc('sine', 144, t, 0.5, 0.08, o, { f2: 80 }); aire(t, 0.5, 0.13, o, 300, 90, { tipo: 'lowpass', q: 0.7, at: 0.005, rosado: true }); },   // puerta pesada a lo lejos
    denegado(t, S) { const o = S(0.9, 0.6); mazo(220, t, 0.7, 0.15, o); mazo(164.81, t + 0.35, 1.1, 0.15, o); osc('sine', 82.41, t + 0.35, 1.1, 0.12, o); },
    carga(t, S) { const o = S(0.7, 0.6); [196, 246.94, 293.66].forEach((f, i) => mazo(f, t + i * 0.28, 0.9, 0.085, o)); },
    mgCadena(t, S) {   // cadenas de hierro que chocan (Desatar)
      const o = S(0.75, 0.35);
      for (let i = 0; i < 7; i++) { const tt = t + i * 0.065 + Math.random() * 0.03, f = 900 + Math.random() * 1500; osc('square', f, tt, 0.09, 0.012, o, { f2: f * 0.97, at: 0.001 }); campana(f * 0.71, tt, 0.35, 0.03, o, 2.76, 3); clic(tt, 0.03, o, 4200); }
    },
    mgRompe(t, S) {   // se rompen las cadenas: golpe grave + metal que se abre
      const o = S(1, 0.6); golpe(58, t, 1.3, 0.45, o, 0.45); aire(t, 0.9, 0.12, o, 4200, 300, { tipo: 'lowpass', q: 0.7, at: 0.003, rosado: true });
      for (let i = 0; i < 5; i++) campana(1400 + Math.random() * 1600, t + 0.05 + i * 0.09, 0.6, 0.025, o, 2.76, 3);
    },
    mgChispa(t, S) { const o = S(0.6, 0.15); for (let i = 0; i < 3; i++) clic(t + Math.random() * 0.12, 0.006 + Math.random() * 0.01, o, 1200 + Math.random() * 2400); },   // fuego mientras escribe
    mgTono(t, S) { const o = S(0.8, 0.25); for (let i = 0; i < 2; i++) { osc('sine', 98, t + i * 0.5, 0.34, 0.13, o, { at: 0.02, sost: 0.2 }); osc('sine', 147, t + i * 0.5, 0.34, 0.07, o, { at: 0.02, sost: 0.2 }); } },   // tono de llamada grave
    mgForja(t, S) { const o = S(0.9, 0.5); mazo(130.81, t, 0.5, 0.16, o); campana(523.25, t + 0.01, 1.4, 0.05, o, 3.5, 2); aire(t, 0.4, 0.05, o, 3000, 700, { at: 0.002 }); },   // martillazo de forja (PDF listo)
    hack(t, S) { const o = S(0.5, 0.2); for (let i = 0; i < 5; i++) clic(t + i * 0.3 + Math.random() * 0.1, 0.028, o, 2200 + Math.random() * 1600); },
    drone(t, S) {   // fondo muy grave y suave mientras estás en Mighty
      if (drone) return; const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 3); lp.connect(g); g.connect(S(0.8, 0.9));
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 40; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      const os = [55, 82.4, 110, 164.8].map((f) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(lp); o.start(); return o; });
      drone = { g, nodos: [...os, lfo] };
    },
    pararDrone() { if (!drone) return; const d = drone, t = ctx.currentTime; drone = null; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(Math.max(0.0001, d.g.gain.value), t); d.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); setTimeout(() => d.nodos.forEach((n) => { try { n.stop(); } catch { /* ya */ } }), 900); },
    // —— 🍑 Peach: juguetones pero pulidos ——
    boing(t, S) { const o = S(0.8, 0.2), x = osc('sine', 190, t, 0.42, 0.1, o, { f2: 560 }); vibra(x, t, 0.42, 16, 26); osc('triangle', 95, t, 0.18, 0.045, o, { f2: 260 }); },
    salto(t, S) { const o = S(0.8, 0.2); osc('sine', 380, t, 0.13, 0.075, o, { f2: 920 }); aire(t, 0.12, 0.014, o, 800, 2400); },
    pop(t, S) { const o = S(0.8, 0.2); osc('sine', 520, t, 0.07, 0.09, o, { f2: 1350, at: 0.002 }); clic(t, 0.028, o, 2600); },
    rebote(t, S) { const o = S(0.9, 0.12); golpe(190, t, 0.12, 0.085, o, 0.55); aire(t, 0.04, 0.018, o, 1800, 900, { q: 0.8, at: 0.002 }); },
    patada(t, S) { const o = S(0.95, 0.15); golpe(130, t, 0.14, 0.19, o, 0.4); aire(t, 0.07, 0.065, o, 2200, 500, { tipo: 'lowpass', q: 0.6, at: 0.002 }); },
    paso(t, S) { const o = S(0.9, 0.05); golpe(120, t, 0.06, 0.035, o, 0.6); aire(t, 0.04, 0.01, o, 1400, 700, { at: 0.002 }); },
    golpecito(t, S) { const o = S(0.95, 0.1); golpe(110, t, 0.15, 0.16, o, 0.5); aire(t, 0.05, 0.05, o, 1500, 600, { tipo: 'lowpass', at: 0.002 }); },
    silbato(t, S, op) { const o = S(0.75, 0.3), d = op.largo ? 0.9 : 0.42, x = osc('sine', 2380, t, d * 0.4, 0.045, o, { at: 0.01, sost: d * 0.6 }); vibra(x, t, d, 27, 110); aire(t, d, 0.011, o, 3000, 3200, { q: 1.5, at: 0.01 }); },
    gol(t, S) { const o = S(0.8, 0.45); aire(t, 2.8, 0.085, o, 700, 1300, { q: 0.5, at: 0.5, rosado: true }); [261.63, 329.63, 392].forEach((f) => osc('triangle', f, t + 0.1, 0.9, 0.028, o, { at: 0.04, sost: 0.4 })); for (let i = 0; i < 18; i++) palmada(t + 0.2 + Math.random() * 2, 0.03, o); SONIDOS.silbato(t + 0.05, S, { largo: true }); },
    ooh(t, S) { aire(t, 1.6, 0.04, S(0.7, 0.5), 560, 380, { q: 2, at: 0.5, rosado: true }); },   // el público: "oooh"
    aplauso(t, S) { const o = S(0.85, 0.35); for (let i = 0; i < 14; i++) palmada(t + i * 0.09 + Math.random() * 0.05, 0.045 + Math.random() * 0.03, o); },
    chapuzon(t, S) { const o = S(0.85, 0.35); aire(t, 0.55, 0.1, o, 3200, 260, { tipo: 'lowpass', q: 0.8, at: 0.008, rosado: true }); for (let i = 0; i < 6; i++) burbuja(t + 0.12 + Math.random() * 0.45, o); },
    burbujas(t, S) { const o = S(0.8, 0.35); for (let i = 0; i < 8; i++) burbuja(t + Math.random() * 0.8, o, 0.028); },
    ola(t, S) { const o = S(0.75, 0.25); aire(t, 3.2, 0.055, o, 380, 1500, { tipo: 'lowpass', q: 0.4, at: 1.4, rosado: true }); aire(t + 1.2, 2.4, 0.022, o, 3500, 1800, { tipo: 'highpass', q: 0.5, at: 0.6, rosado: true }); },
    viento(t, S) { aire(t, 2.6, 0.028, S(0.7, 0.3), 400, 900, { q: 0.9, at: 1.1, rosado: true }); },
    pajaro(t, S) { const o = S(0.7, 0.4), n = 2 + Math.floor(Math.random() * 3), b = 2400 + Math.random() * 1400; for (let i = 0; i < n; i++) osc('sine', b, t + i * (0.09 + Math.random() * 0.05), 0.06, 0.022, o, { f2: b * (1.25 + Math.random() * 0.3), at: 0.004 }); },
    gaviota(t, S) { const o = S(0.6, 0.45); for (let i = 0; i < 2; i++) { const x = osc('sine', 1650, t + i * 0.34, 0.26, 0.02, o, { f2: 1050, at: 0.02 }); vibra(x, t + i * 0.34, 0.26, 32, 40); } },
    grillos(t, S) { const o = S(0.5, 0.4); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) osc('sine', 4300, t + i * 0.45 + k * 0.035, 0.02, 0.007, o, { at: 0.003 }); },
    campanita(t, S, op) { campana(hz(84 + (op.nota || 0)), t, 0.8, 0.038, S(0.7, 0.4), 3.5, 1.5); },
    ding(t, S) { campana(1760, t, 0.6, 0.038, S(0.7, 0.4), 2, 1.1); },
    acierto(t, S) { const o = S(0.7, 0.4); campana(1318.5, t, 0.4, 0.042, o, 2, 1); campana(1568, t + 0.1, 0.7, 0.042, o, 2, 1); },
    xilofono(t, S, op) { const P = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], i = op.nota ?? Math.floor(Math.random() * 10); mazo(hz(72 + P[((i % 10) + 10) % 10] + (op.semi || 0)), t, 0.5, 0.065, S(0.8, 0.3)); },
    rasgueo(t, S, op) {   // guitarra: seis cuerdas, una tras otra
      const o = S(0.75, 0.4), lp = ctx.createBiquadFilter(), A = [[40, 47, 52, 56, 59, 64], [45, 52, 57, 60, 64, 69], [43, 47, 50, 55, 59, 67], [38, 45, 50, 54, 57, 62]][((op.nota ?? Math.floor(Math.random() * 4)) % 4 + 4) % 4];
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.8); lp.connect(o);
      A.forEach((n, i) => { osc('triangle', hz(n + 12), t + i * 0.016, 0.9, 0.022, lp, { at: 0.002 }); osc('sawtooth', hz(n + 12), t + i * 0.016, 0.25, 0.006, lp, { at: 0.002 }); });
      aire(t, 0.05, 0.02, o, 4000, 2500, { q: 0.9, at: 0.002 });
    },
    rugido(t, S) {   // dinosaurio de juguete: grave, rasposo y con temblor
      const o = S(0.85, 0.35), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 2; lp.connect(o);
      [92, 97].forEach((f) => { const x = osc('sawtooth', f, t, 1.05, 0.05, lp, { at: 0.08, sost: 0.55 }); x.frequency.setValueAtTime(f, t); x.frequency.linearRampToValueAtTime(f * 0.62, t + 1.05); vibra(x, t, 1.05, 24, 10); });
      aire(t, 0.95, 0.05, o, 520, 230, { q: 1.1, at: 0.08 });
    },
    maraca(t, S) { const o = S(0.8, 0.25); aire(t, 0.06, 0.045, o, 7500, 5200, { q: 1.3, at: 0.003 }); aire(t + 0.075, 0.05, 0.03, o, 6800, 5000, { q: 1.3, at: 0.003 }); },
    tambor(t, S) { const o = S(0.9, 0.25); golpe(150, t, 0.22, 0.15, o, 0.55); aire(t, 0.09, 0.035, o, 1800, 900, { q: 0.7, at: 0.002 }); },
    cajita(t, S) { const o = S(0.6, 0.5); [12, 16, 19, 24, 19, 16, 14, 12].forEach((n, i) => campana(hz(72 + n), t + i * 0.22, 0.9, 0.022, o, 5.1, 0.6)); },
    fanfarria(t, S) { const o = S(0.7, 0.45); [[60, 0], [64, 0.12], [67, 0.24], [72, 0.4]].forEach(([n, d], i) => { osc('triangle', hz(n), t + d, i === 3 ? 0.9 : 0.12, 0.036, o, { at: 0.01, sost: i === 3 ? 0.3 : 0.02 }); mazo(hz(n + 12), t + d, 0.4, 0.018, o); }); },
    beso(t, S) { const o = S(0.85, 0.2); aire(t, 0.03, 0.045, o, 4000, 2500, { q: 1, at: 0.001 }); osc('sine', 900, t + 0.01, 0.05, 0.035, o, { f2: 1700, at: 0.002 }); },
    risa(t, S) { const o = S(0.8, 0.25); for (let i = 0; i < 5; i++) { const x = osc('triangle', 760 - i * 40, t + i * 0.12, 0.08, 0.032 * (1 - i * 0.12), o, { f2: 900 - i * 50, at: 0.006 }); vibra(x, t + i * 0.12, 0.08, 30, 25); } },
    ronquido(t, S) { const o = S(0.8, 0.2); aire(t, 1.3, 0.045, o, 180, 420, { tipo: 'lowpass', q: 1.5, at: 0.7, rosado: true }); aire(t + 1.4, 0.9, 0.026, o, 1200, 2400, { q: 0.8, at: 0.3, rosado: true }); },
    comer(t, S) { const o = S(0.9, 0.1); for (let i = 0; i < 3; i++) aire(t + i * 0.16, 0.08, 0.055, o, 1100, 500, { tipo: 'lowpass', q: 1, at: 0.004 }); },
    beber(t, S) { const o = S(0.9, 0.15); for (let i = 0; i < 3; i++) osc('sine', 330, t + i * 0.22, 0.1, 0.055, o, { f2: 180, at: 0.01 }); },
    magia(t, S) { const o = S(0.5, 0.7); for (let i = 0; i < 9; i++) campana(1800 + Math.random() * 3200, t + i * 0.055 + Math.random() * 0.03, 0.35, 0.012, o, 2, 0.8); },
    luz(t, S) { const o = S(0.9, 0.1); clic(t, 0.055, o, 2600); clic(t + 0.035, 0.035, o, 1800); },
    tele(t, S) { const o = S(0.8, 0.2); aire(t, 0.18, 0.035, o, 5000, 4000, { tipo: 'highpass', q: 0.5, at: 0.002 }); osc('sine', 880, t + 0.16, 0.25, 0.03, o, { f2: 660 }); },
    robot(t, S) { const o = S(0.75, 0.25), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(o); for (let i = 0; i < 4; i++) osc('square', hz(72 + [0, 7, 4, 12][i] + Math.floor(Math.random() * 3)), t + i * 0.11, 0.08, 0.022, lp, { at: 0.004 }); },
    cohete(t, S) { const o = S(0.85, 0.35); aire(t, 1.4, 0.075, o, 300, 3800, { q: 0.6, at: 0.3, rosado: true }); golpe(70, t, 0.9, 0.11, o, 0.7); },
    inflar(t, S) { const o = S(0.8, 0.2), x = osc('sine', 220, t, 0.7, 0.036, o, { f2: 520, at: 0.05 }); vibra(x, t, 0.7, 9, 14); },
    reventar(t, S) { const o = S(0.95, 0.3); aire(t, 0.08, 0.15, o, 5000, 800, { tipo: 'lowpass', q: 0.5, at: 0.001 }); golpe(160, t, 0.08, 0.09, o, 0.5); },
    tren(t, S) { const o = S(0.8, 0.35); [523.25, 622.25].forEach((f) => { const x = osc('triangle', f, t, 0.55, 0.026, o, { at: 0.03, sost: 0.25 }); vibra(x, t, 0.85, 6, 6); }); for (let i = 0; i < 6; i++) aire(t + 0.9 + i * 0.16, 0.09, 0.03, o, 1200, 700, { q: 0.8, at: 0.004 }); },
    sorpresa(t, S) { SONIDOS.boing(t, S); SONIDOS.pop(t + 0.32, S); SONIDOS.campanita(t + 0.4, S, { nota: 7 }); },
    arena(t, S) { aire(t, 0.28, 0.028, S(0.8, 0.1), 2600, 1800, { q: 0.9, at: 0.05 }); },
    agua(t, S) { const o = S(0.75, 0.3); aire(t, 0.9, 0.028, o, 3000, 2400, { q: 0.8, at: 0.15 }); for (let i = 0; i < 8; i++) osc('sine', 1200 + Math.random() * 1500, t + Math.random() * 0.8, 0.04, 0.013, o, { f2: 2600, at: 0.002 }); },
    despertador(t, S) { const o = S(0.7, 0.3); for (let i = 0; i < 6; i++) campana(i % 2 ? 1318.5 : 1046.5, t + i * 0.13, 0.15, 0.028, o, 2.5, 1); },
    escribir(t, S) { const o = S(0.8, 0.1); for (let i = 0; i < 4; i++) aire(t + i * 0.1 + Math.random() * 0.04, 0.06, 0.018, o, 4800, 3800, { tipo: 'highpass', q: 0.5, at: 0.004 }); },
    pintar(t, S) { aire(t, 0.26, 0.032, S(0.8, 0.15), 1200, 2200, { q: 0.8, at: 0.08 }); },
    tocar_puerta(t, S) { const o = S(0.9, 0.3); golpe(210, t, 0.08, 0.09, o, 0.7); golpe(210, t + 0.16, 0.08, 0.09, o, 0.7); },
    columpio(t, S) { const o = S(0.6, 0.2), x = osc('sine', 920, t, 0.22, 0.011, o, { f2: 760, at: 0.05 }); vibra(x, t, 0.27, 40, 30); },
    tecla(t, S) { clic(t, 0.028, S(0.85, 0.05), 2800 + Math.random() * 1200); },
    whoosh(t, S) { aire(t, 0.3, 0.045, S(0.8, 0.2), 400, 3000, { q: 0.7, at: 0.12 }); },
    tic(t, S) { clic(t, 0.02, S(0.8, 0.1), 1900); },
  };

  // ---------- 🎵 música de fondo: un secuenciador chiquito que programa las notas por adelantado (no se atrasa) ----------
  const VOCES = {
    pulsa: (f, t, d, v, o) => pulsa(f, t, d, v, o, 6),
    mazo: (f, t, d, v, o) => mazo(f, t, d, v, o),
    caja: (f, t, d, v, o) => campana(f, t, d, v, o, 5.1, 0.6),   // cajita de música
    acero: (f, t, d, v, o) => { campana(f, t, d, v, o, 2, 0.9); osc('sine', f * 2, t, d * 0.3, v * 0.2, o); },   // tambor de acero de playa
    metal: (f, t, d, v, o) => { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 4; lp.connect(o); osc('sawtooth', f, t, d, v * 0.5, lp, { at: 0.02 }); },   // trompetita suave de estadio
  };
  const TEMAS = {
    baile: { bpm: 100, voz: 'pulsa', raiz: 60, vm: 0.05, largo: 1.6, mel: [12, _, 16, 19, _, 16, 21, 19, 17, _, 14, 17, _, 19, 16, 14], bajo: [-12, _, -5, _, -12, _, -5, _, -12, _, -5, _, -12, _, -5, _], bombo: 'x...x...x...x...', hat: '..x...x...x...x.', palmas: '....x.......x...' },
    jardin: { bpm: 90, voz: 'pulsa', raiz: 60, vm: 0.032, largo: 2.2, mel: [12, _, 16, _, 19, _, 16, _, 21, _, 19, _, 16, _, 14, _, 12, _, 14, _, 16, _, 19, _, 16, _, 14, _, 12, _, _, _], bajo: [-12, _, _, _, _, _, _, _, -5, _, _, _, _, _, _, _, -10, _, _, _, _, _, _, _, -5, _, _, _, _, _, _, _], hat: '..x...x...x...x.' },
    playa: { bpm: 108, voz: 'acero', raiz: 65, vm: 0.036, largo: 1.8, mel: [7, _, _, 12, _, _, 14, _, 12, _, 9, _, 7, _, _, _, 5, _, _, 9, _, _, 12, _, 9, _, 7, _, 4, _, _, _], bajo: [-12, _, _, -12, _, _, -5, _, -12, _, _, -12, _, _, -5, _, -7, _, _, -7, _, _, 0, _, -7, _, _, -7, _, _, -5, _], shaker: 'xxxxxxxxxxxxxxxx', bombo: 'x.....x.x.......' },
    futbol: { bpm: 118, voz: 'metal', raiz: 60, vm: 0.028, largo: 1.2, mel: [0, _, 0, _, 7, _, 7, _, 9, _, 9, _, 7, _, _, _, 5, _, 5, _, 4, _, 4, _, 2, _, 2, _, 0, _, _, _], bajo: [-12, _, _, _, -12, _, _, _, -5, _, _, _, -5, _, _, _], tom: 'x..x..x.x..x..x.', palmas: '....x.......x...', bombo: 'x.......x.......' },
    juguetes: { bpm: 104, pasos: 12, voz: 'caja', raiz: 72, vm: 0.028, largo: 2.6, mel: [12, _, _, _, 7, _, _, _, 4, _, _, _, 5, _, _, _, 9, _, _, _, 12, _, _, _, 14, _, _, _, 12, _, _, _, 11, _, _, _, 12, _, _, _, _, _, _, _, 7, _, _, _], bajo: [-12, _, _, _, _, _, _, _, _, _, _, _, -7, _, _, _, _, _, _, _, _, _, _, _, -5, _, _, _, _, _, _, _, _, _, _, _, -12, _, _, _, _, _, _, _, _, _, _, _] },
    cuarto: { bpm: 68, voz: 'mazo', raiz: 67, vm: 0.032, largo: 2.8, mel: [7, _, _, _, 4, _, _, _, 5, _, _, _, 2, _, _, _, 4, _, _, _, 0, _, _, _, 2, _, _, _, -5, _, _, _], bajo: [-12, _, _, _, _, _, _, _, -17, _, _, _, _, _, _, _, -15, _, _, _, _, _, _, _, -17, _, _, _, _, _, _, _] },
    // 📖 historia de Peach: un tema para cada parte (sendero, albergue, río, Nox, estrellas, viaje, mar, ciudad…)
    h_sendero: { bpm: 84, voz: 'pulsa', raiz: 62, vm: 0.026, largo: 2.4, mel: [0, _, 7, _, 12, _, 16, _, 14, _, 12, _, 7, _, 9, _, 5, _, 9, _, 12, _, 14, _, 12, _, 9, _, 7, _, _, _], bajo: [-12, _, _, _, _, _, _, _, -7, _, _, _, _, _, _, _, -10, _, _, _, _, _, _, _, -5, _, _, _, _, _, _, _] },
    h_albergue: { bpm: 72, pasos: 12, voz: 'mazo', raiz: 60, vm: 0.03, largo: 3, mel: [7, _, 4, _, 5, _, 7, _, _, _, 9, _, 7, _, 5, _, 4, _, 2, _, _, _, 0, _, 4, _, 5, _, 7, _, 9, _, 7, _, _, _, 5, _, 4, _, 2, _, 4, _, _, _, _, _], bajo: [-12, _, _, _, -5, _, _, _, -5, _, _, _, -7, _, _, _, -3, _, _, _, -3, _, _, _] },
    h_rio: { bpm: 60, voz: 'caja', raiz: 76, vm: 0.018, largo: 3, mel: [0, _, _, 7, _, _, _, _, 12, _, _, _, 10, _, _, _, 7, _, _, 3, _, _, _, _, 5, _, _, _, _, _, _, _], bajo: [-24, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, -27, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _] },
    h_nox: { bpm: 56, voz: 'mazo', raiz: 45, vm: 0.04, largo: 4, mel: [0, _, _, _, 3, _, _, _, 2, _, _, _, -2, _, _, _, 0, _, _, _, 7, _, _, _, 5, _, _, _, 3, _, _, _], bajo: [-12, _, _, _, _, _, _, _, -14, _, _, _, _, _, _, _, -9, _, _, _, _, _, _, _, -7, _, _, _, _, _, _, _] },
    h_estrellas: { bpm: 66, pasos: 12, voz: 'caja', raiz: 79, vm: 0.012, largo: 3.4, mel: [0, _, _, 4, _, _, 7, _, _, 12, _, _, 11, _, _, 7, _, _, 9, _, _, _, _, _, 5, _, _, 9, _, _, 12, _, _, 14, _, _, 12, _, _, 7, _, _, 4, _, _, _, _, _] },
    h_tension: { bpm: 78, voz: 'pulsa', raiz: 50, vm: 0.026, largo: 1.6, mel: [0, _, 0, _, 3, _, _, _, 1, _, 1, _, 3, _, _, _, 0, _, 0, _, 6, _, _, _, 5, _, 3, _, 1, _, _, _], bajo: [-12, _, -12, _, _, _, _, _, -11, _, -11, _, _, _, _, _], tom: 'x.......x.......' },
    h_triste: { bpm: 58, voz: 'mazo', raiz: 57, vm: 0.03, largo: 3.6, mel: [12, _, _, _, 10, _, _, _, 8, _, _, _, 7, _, _, _, 8, _, _, _, 7, _, _, _, 5, _, _, _, 3, _, _, _], bajo: [-12, _, _, _, _, _, _, _, -16, _, _, _, _, _, _, _, -19, _, _, _, _, _, _, _, -17, _, _, _, _, _, _, _] },
    h_aventura: { bpm: 112, voz: 'pulsa', raiz: 62, vm: 0.03, largo: 1.4, mel: [0, _, 4, 7, _, 7, 9, _, 7, _, 4, _, 5, _, 7, _, 9, _, 12, _, 11, _, 9, _, 7, _, _, 4, 5, _, 7, _], bajo: [-12, _, _, _, -5, _, _, _, -10, _, _, _, -5, _, _, _], hat: '..x...x...x...x.', bombo: 'x.......x.......' },
    h_mar: { bpm: 92, voz: 'acero', raiz: 64, vm: 0.03, largo: 2, mel: [0, _, _, 4, _, _, 7, _, 9, _, 7, _, 4, _, _, _, 2, _, _, 5, _, _, 9, _, 7, _, 5, _, 2, _, _, _], bajo: [-12, _, _, -12, _, _, -5, _, -10, _, _, -10, _, _, -3, _], shaker: 'x.x.x.x.x.x.x.x.' },
    h_ciudad: { bpm: 98, voz: 'pulsa', raiz: 65, vm: 0.03, largo: 1.8, mel: [12, _, 11, _, 12, _, 16, _, 19, _, _, _, 17, _, 16, _, 14, _, 12, _, 14, _, 16, _, 12, _, _, _, _, _, _, _], bajo: [-12, _, _, _, -7, _, _, _, -8, _, _, _, -5, _, _, _], hat: '..x...x...x...x.', palmas: '....x.......x...' },
  };
  let tema = null, quiereTema = null, paso = 0, proxima = 0, relojM = 0, atenuado = false;
  function programar() {
    if (!tema || !ctx || ctx.state !== 'running') return;
    const T = TEMAS[tema], P = T.pasos || 16, dur = 60 / T.bpm / 4;
    if (proxima < ctx.currentTime - 0.2) proxima = ctx.currentTime + 0.05;   // volvió de segundo plano: no dispara todo junto
    while (proxima < ctx.currentTime + 0.15) {
      const t = proxima, j = paso % P, o = salida(0.85, 0.22, 0, musBus), hit = (s) => s && s[j] === 'x';
      const m = T.mel[paso % T.mel.length]; if (m != null) VOCES[T.voz](hz(T.raiz + m), t, dur * T.largo, T.vm, o);
      const b = T.bajo && T.bajo[paso % T.bajo.length]; if (b != null) { osc('sine', hz(T.raiz + b), t, dur * 3, 0.07, o, { at: 0.012 }); osc('triangle', hz(T.raiz + b + 12), t, dur * 1.5, 0.012, o, { at: 0.01 }); }
      if (hit(T.bombo)) golpe(92, t, 0.22, 0.09, o, 0.45);
      if (hit(T.hat)) aire(t, 0.03, 0.012, o, 8000, 7000, { tipo: 'highpass', q: 0.7, at: 0.001 });
      if (hit(T.shaker)) aire(t, 0.05, j % 4 === 2 ? 0.012 : 0.006, o, 6500, 6000, { q: 1.2, at: 0.008 });
      if (hit(T.palmas)) palmada(t, 0.03, o);
      if (hit(T.tom)) golpe(j % 8 < 4 ? 165 : 130, t, 0.18, 0.07, o, 0.6);
      paso++; proxima += dur;
    }
  }
  function musica(nombre) {
    quiereTema = nombre && TEMAS[nombre] ? nombre : null;
    if (!on || !quiereTema) { tema = null; clearInterval(relojM); relojM = 0; return; }
    if (!iniciar() || tema === quiereTema) return;
    tema = quiereTema; paso = 0; proxima = ctx.currentTime + 0.08;
    if (!relojM) relojM = setInterval(programar, 30);
  }
  // ---------- 🌊 ambiente de cada lugar: olas, pájaros, público… (muy bajito y al azar, nunca igual) ----------
  const AMB = {
    playa: { cada: [3.8, 7], ev: ['ola', 'ola', 'ola', 'gaviota'], base: [900, 0.3, 0.01] },
    jardin: { cada: [2.2, 6.5], ev: ['pajaro', 'pajaro', 'pajaro', 'viento'] },
    futbol: { cada: [5, 11], ev: ['ooh', 'aplauso', 'ooh'], base: [650, 0.8, 0.018] },
    cuarto: { cada: [7, 13], ev: ['pajaro'] },
    noche: { cada: [2.5, 5], ev: ['grillos'] },
    h_rio: { cada: [3, 6], ev: ['agua'], base: [700, 0.6, 0.016] },
    h_lluvia: { cada: [6, 12], ev: ['viento'], base: [2400, 0.4, 0.03] },
    h_fuego: { cada: [0.4, 1.6], ev: ['tic', 'tic', 'grillos'], base: [300, 0.6, 0.012] },
  };
  let amb = null, quiereAmb = null, ambNodos = [], ambReloj = 0;
  function ambiente(nombre) {
    quiereAmb = AMB[nombre] ? nombre : null;
    if (amb && amb === quiereAmb) return;
    if (ctx) for (const n of ambNodos) { try { n.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3); setTimeout(() => { try { n.s.stop(); } catch { /* ya */ } }, 1500); } catch { /* nada */ } }
    ambNodos = []; clearTimeout(ambReloj); ambReloj = 0; amb = null;
    if (!on || !quiereAmb || !iniciar()) return;
    amb = quiereAmb; const A = AMB[amb];
    if (A.base) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = rosaB; s.loop = true; f.type = 'bandpass'; f.frequency.value = A.base[0]; f.Q.value = A.base[1];
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.setTargetAtTime(A.base[2], ctx.currentTime, 0.8); s.connect(f); f.connect(g); g.connect(ambBus); s.start(); ambNodos.push({ s, g });
    }
    const siguiente = () => {
      if (!amb) return;
      if (ctx.state === 'running' && !document.hidden) { const e = A.ev[Math.floor(Math.random() * A.ev.length)]; sonar(e, { pan: Math.random() * 1.2 - 0.6, vol: 0.55 + Math.random() * 0.45 }, ambBus); }
      ambReloj = setTimeout(siguiente, (A.cada[0] + Math.random() * (A.cada[1] - A.cada[0])) * 1000);
    };
    ambReloj = setTimeout(siguiente, 700);
  }
  function atenuar(si) {
    atenuado = !!si; if (!ctx) return; const t = ctx.currentTime;
    musBus.gain.setTargetAtTime(si ? 0.16 : 0.5, t, 0.12); ambBus.gain.setTargetAtTime(si ? 0.25 : 0.55, t, 0.2);
  }

  const ultimo = {};
  function sonar(nombre, op = {}, dest = master) {
    const f = SONIDOS[nombre]; if (!f) return;
    const ahora = ctx.currentTime; if (nombre !== 'xilofono' && ahora - (ultimo[nombre] ?? -1) < 0.035) return; ultimo[nombre] = ahora;   // sin ametralladora de sonidos
    const pan = op.pan ?? (op.x != null ? (op.x * 2 - 1) * 0.55 : 0), vol = op.vol ?? 1;
    const S = (seco, mojado) => { const g = salida(seco, mojado, pan, dest); g.gain.value = vol; return g; };
    try { f(ahora + 0.006, S, op); } catch { /* sin sonido */ }
  }
  window.SFX = {
    play(nombre, op) { if (!on && nombre !== 'pararDrone') return; if (!iniciar()) return; sonar(nombre, op || {}); },
    musica, ambiente, atenuar,
    contexto: () => (iniciar() ? ctx : null),
    lista: () => Object.keys(SONIDOS),
    get on() { return on; },
    toggle() {
      on = !on; try { localStorage.setItem('hk-sonido', on ? '1' : '0'); } catch { /* sin almacenamiento */ }
      const qt = quiereTema, qa = quiereAmb;
      if (!on) { if (ctx) SONIDOS.pararDrone(); musica(null); ambiente(null); quiereTema = qt; quiereAmb = qa; }
      else { iniciar(); sonar('llega'); if (qt) musica(qt); if (qa) ambiente(qa); }
      return on;
    },
  };
})();
