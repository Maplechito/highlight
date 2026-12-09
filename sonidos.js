// 🔊 Sonidos de Highlight (suaves y profesionales, sin sonido de videojuego): todos se generan aquí con Web Audio (sin archivos, sin internet, gratis).
// Uso: SFX.play('enviar' | 'llega' | 'archivo' | 'error' | 'modo' | 'parar' | 'listo' | 'conecta' | 'cuelga' | 'riser' | 'boom' | 'denegado' | 'carga' | 'hack' | 'drone' | 'pararDrone')
(() => {
  'use strict';
  if (window.SFX) return;
  let ctx = null, master = null, verb = null, on = true;
  try { on = localStorage.getItem('hk-sonido') !== '0'; } catch { /* sin almacenamiento */ }

  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0.7; master.connect(comp);
    // reverb de "sala enorme" hecha con ruido que se apaga
    verb = ctx.createConvolver(); const sr = ctx.sampleRate, len = sr * 2.4, ir = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.45; verb.connect(vg); vg.connect(comp);
    return true;
  }
  // el primer toque de la pantalla desbloquea el audio (los navegadores lo exigen)
  const desbloquear = () => { if (on) iniciar(); };
  addEventListener('pointerdown', desbloquear, { capture: true, passive: true });
  addEventListener('keydown', desbloquear, { capture: true, passive: true });

  const salida = (seco = 1, mojado = 0.4) => { const g = ctx.createGain(); const a = ctx.createGain(), b = ctx.createGain(); a.gain.value = seco; b.gain.value = mojado; g.connect(a); g.connect(b); a.connect(master); b.connect(verb); return g; };
  const ruido = (seg) => { const b = ctx.createBuffer(1, ctx.sampleRate * seg, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; return s; };
  const env = (g, t, ataque, pico, caida) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pico, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + caida); };
  function tono(tipo, f, t, dur, vol, dest, f2) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, Math.min(0.02, dur / 4), vol, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o; }
  const distorsion = (k) => { const ws = ctx.createWaveShaper(), n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } ws.curve = c; return ws; };

  let drone = null;
  const SONIDOS = {
    // —— app ——
    enviar() { const t = ctx.currentTime, o = salida(0.8, 0.18); tono('sine', 587.3, t, 0.12, 0.085, o); tono('sine', 880, t + 0.065, 0.2, 0.07, o); },   // dos notas suaves, como una app moderna
    llega() { const t = ctx.currentTime, o = salida(0.75, 0.5); tono('sine', 783.99, t, 0.55, 0.09, o); tono('sine', 1174.7, t + 0.1, 0.8, 0.055, o); tono('triangle', 392, t, 0.4, 0.03, o); },   // campanita discreta
    archivo() { const t = ctx.currentTime, o = salida(0.7, 0.6); [523.25, 659.25, 783.99].forEach((f, i) => tono('sine', f, t + i * 0.13, 1.3, 0.075, o)); tono('sine', 130.8, t, 1.5, 0.05, o); tono('sine', 1046.5, t + 0.4, 1.4, 0.035, o); },   // acorde mayor tranquilo: "listo"
    error() { const t = ctx.currentTime, o = salida(0.8, 0.25); tono('sine', 207.7, t, 0.32, 0.11, o, 164.8); tono('sine', 155.6, t + 0.12, 0.4, 0.07, o); },   // golpe grave y suave, sin alarma
    modo() { const t = ctx.currentTime, o = salida(0.8, 0.3); tono('triangle', 1046.5, t, 0.07, 0.045, o); tono('sine', 783.99, t + 0.035, 0.12, 0.04, o); },   // clic fino
    parar() { const t = ctx.currentTime, o = salida(0.8, 0.22); tono('sine', 659.25, t, 0.09, 0.07, o); tono('sine', 440, t + 0.06, 0.18, 0.06, o); },   // dos notas que bajan: "me detengo"
    listo() { const t = ctx.currentTime, o = salida(0.6, 0.55); [392, 523.25, 659.25, 1046.5].forEach((f, i) => tono('sine', f, t + i * 0.07, 0.9 - i * 0.12, 0.05, o)); },   // arpegio suave (modo sin internet listo)
    conecta() { const t = ctx.currentTime, o = salida(0.7, 0.45); tono('sine', 523.25, t, 0.28, 0.09, o); tono('sine', 783.99, t + 0.17, 0.55, 0.09, o); },
    cuelga() { const t = ctx.currentTime, o = salida(0.7, 0.35); tono('sine', 783.99, t, 0.22, 0.08, o); tono('sine', 523.25, t + 0.15, 0.45, 0.08, o); },
    // —— 🔥 Mighty: sonidos serios, graves y discretos (nada de videojuego) ——
    mgEnviar() { const t = ctx.currentTime, o = salida(0.8, 0.25); tono('sine', 196, t, 0.35, 0.14, o); tono('sine', 293.7, t + 0.05, 0.45, 0.08, o); },   // dos notas suaves y bajas
    riser() {   // un respiro largo y grave que se abre, sin barrido agudo
      const t = ctx.currentTime, d = 2.2, lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(120, t); lp.frequency.exponentialRampToValueAtTime(520, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.6); lp.connect(g); g.connect(salida(0.8, 0.7));
      [65.4, 98, 130.8].forEach((f) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + d + 0.7); });
    },
    boom() {   // un golpe sordo y corto, como una puerta pesada a lo lejos
      const t = ctx.currentTime, o = salida(1, 0.5); tono('sine', 70, t, 1.1, 0.5, o, 38);
      const s = ruido(0.5), lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 160; env(g, t, 0.01, 0.18, 0.4); s.connect(lp); lp.connect(g); g.connect(o); s.start(t); s.stop(t + 0.5);
    },
    denegado() {   // dos notas graves que bajan, sin alarma ni distorsión
      const t = ctx.currentTime, o = salida(0.9, 0.6); tono('sine', 220, t, 0.7, 0.2, o, 207); tono('sine', 164.8, t + 0.35, 1.1, 0.2, o, 155); tono('sine', 82.4, t + 0.35, 1.1, 0.2, o);
    },
    carga() {   // tres notas calmadas que suben despacio
      const t = ctx.currentTime, o = salida(0.7, 0.6); [196, 246.9, 293.7].forEach((f, i) => tono('sine', f, t + i * 0.28, 0.9, 0.1, o));
    },
    hack() {   // clics secos y bajitos, espaciados
      const t = ctx.currentTime, o = salida(0.5, 0.2); for (let i = 0; i < 5; i++) tono('sine', 520 + Math.random() * 160, t + i * 0.3 + Math.random() * 0.1, 0.05, 0.035, o);
    },
    drone() {   // fondo muy grave y suave mientras estás en Mighty
      if (drone) return; const t = ctx.currentTime, g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 3); lp.connect(g); g.connect(salida(0.8, 0.9));
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 40; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      const osc = [55, 82.4, 110].map((f) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(lp); o.start(); return o; });
      drone = { g, nodos: [...osc, lfo] };
    },
    pararDrone() { if (!drone) return; const d = drone, t = ctx.currentTime; drone = null; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(Math.max(0.0001, d.g.gain.value), t); d.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); setTimeout(() => d.nodos.forEach((n) => { try { n.stop(); } catch {} }), 900); },
  };

  window.SFX = {
    play(nombre) { if (!on && nombre !== 'pararDrone') return; if (!iniciar() || !SONIDOS[nombre]) return; try { SONIDOS[nombre](); } catch { /* sin sonido */ } },
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('hk-sonido', on ? '1' : '0'); } catch {} if (!on && ctx) SONIDOS.pararDrone(); if (on) { iniciar(); SONIDOS.llega(); } return on; },
  };
})();
