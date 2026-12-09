// Llamada de voz: escucha, entiende, contesta y habla, todo en el celular. Usa la misma pantalla del Highlight completo.
import { VOCES, vozInstalada, encender, hablar, entender } from './voz.js';
const $ = id => document.getElementById(id);

export async function llamar({ responder, alColgar }) {
  const caja = $('llamada'), est = $('llEstado'), tu = $('llTu'), ella = $('llElla'), botonVoz = $('llVoz');
  caja.classList.add('on'); caja.dataset.e = 'piensa'; tu.textContent = ''; ella.textContent = ''; est.textContent = 'Conectando…';
  let voz = 'M1'; try { voz = localStorage.getItem('hl-voz') || 'M1'; } catch {} if (!VOCES[voz]) voz = 'M1';
  const nombreVoz = () => { botonVoz.textContent = '🗣️ ' + VOCES[voz]; };
  nombreVoz();
  botonVoz.onclick = () => { const k = Object.keys(VOCES); voz = k[(k.indexOf(voz) + 1) % k.length]; try { localStorage.setItem('hl-voz', voz); } catch {} nombreVoz(); };

  let vivo = true, mic = null, ctx = null, fuente = null, candado = null, interrumpido = false, an = null, buf = null, nivelMic = 0;
  const control = new AbortController();
  // 🔵 la esfera (y el cielo de atrás) laten con la voz: la de Pragmus cuando habla y la suya cuando le escucha
  const nivel = () => {
    if (caja.dataset.e === 'habla' && an) { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; return Math.sqrt(s / buf.length) * 4; }
    return caja.dataset.e === 'escucha' ? nivelMic * 7 : 0;
  };
  const finVol = window.EPICO?.volumen ? window.EPICO.volumen(caja, nivel) : null;
  const colgar = () => {
    if (!vivo) return; vivo = false; control.abort(); finVol?.(); fuente?.stop(); mic?.getTracks().forEach(t => t.stop()); ctx?.close(); candado?.release().catch(() => {}); caja.classList.remove('on'); alColgar?.();
  };
  $('colgar').onclick = colgar;
  $('orbe').onclick = () => { interrumpido = true; fuente?.stop(); };   // tocar la esfera lo calla

  const sonar = (audio, hz) => new Promise(listo => {
    if (!vivo) return listo();
    const b = ctx.createBuffer(1, audio.length, hz); b.getChannelData(0).set(audio);
    fuente = ctx.createBufferSource(); fuente.buffer = b; fuente.connect(an || ctx.destination); fuente.onended = listo; fuente.start();
  });
  const decir = async s => {
    const limpio = s.replace(/[*#`>_|\[\]]/g, '').trim(); if (!limpio || !vivo || interrumpido) return;
    const a = await hablar(limpio, voz); if (!vivo || interrumpido) return;
    caja.dataset.e = 'habla'; est.textContent = 'Hablando…'; await sonar(a.audio, a.sampling_rate);
  };
  // escucha hasta que la persona deja de hablar
  const escuchar = () => new Promise(listo => {
    const origen = ctx.createMediaStreamSource(mic), nodo = ctx.createScriptProcessor(4096, 1, 1), trozos = []; let hablo = false, silencio = 0, ruido = 0.008, dur = 0;
    const fin = () => {
      nodo.disconnect(); origen.disconnect(); nodo.onaudioprocess = null; control.signal.removeEventListener('abort', fin);
      if (!hablo) return listo(null);
      const todo = new Float32Array(trozos.reduce((s, t) => s + t.length, 0)); let p = 0; for (const t of trozos) { todo.set(t, p); p += t.length; }
      const n = Math.round(todo.length * 16000 / ctx.sampleRate), r = new Float32Array(n); for (let i = 0; i < n; i++) r[i] = todo[Math.floor(i * ctx.sampleRate / 16000)];
      listo(r);
    };
    control.signal.addEventListener('abort', fin);
    nodo.onaudioprocess = e => {
      const d = e.inputBuffer.getChannelData(0); let s = 0; for (const v of d) s += v * v; const vol = Math.sqrt(s / d.length), paso = d.length / ctx.sampleRate;
      const hay = vol > Math.max(0.015, ruido * 3); nivelMic = hay ? vol : vol * 0.4;
      if (!hablo && !hay) ruido = ruido * 0.9 + vol * 0.1;
      if (hay) { hablo = true; silencio = 0; } else if (hablo) silencio += paso;
      trozos.push(new Float32Array(d)); if (!hablo && trozos.length > 5) trozos.shift();
      if (hablo) dur += paso;
      if ((hablo && silencio > 1.3) || dur > 28) fin();
    };
    origen.connect(nodo); nodo.connect(ctx.destination);
  });

  try {
    if (!await vozInstalada()) throw new Error('Faltan las voces. Toque 📁 y después "Descargar todo".');
    ctx = new AudioContext(); await ctx.resume();
    an = ctx.createAnalyser(); an.fftSize = 512; buf = new Float32Array(an.fftSize); an.connect(ctx.destination);
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    try { candado = await navigator.wakeLock?.request('screen'); } catch {}
    est.textContent = 'Encendiendo la voz…'; await encender();
    await decir('Hola, soy Pragmus. ¿En qué puedo ayudarle?');
    const charla = [];
    while (vivo) {
      caja.dataset.e = 'escucha'; est.textContent = 'Le escucho…'; interrumpido = false;
      const audio = await escuchar(); if (!vivo) break; if (!audio) continue;
      caja.dataset.e = 'piensa'; est.textContent = 'Entendiendo…';
      const dicho = await entender(audio); if (!vivo) break;
      if (dicho.replace(/[^a-záéíóúñ]/gi, '').length < 2 || /^\[.*\]$|^\(.*\)$|subtítulos/i.test(dicho)) continue;
      tu.textContent = '«' + dicho + '»'; ella.textContent = ''; est.textContent = 'Pensando…';
      charla.push({ role: 'user', content: dicho });
      // habla frase por frase conforme se va escribiendo
      let todo = '', dichas = 0, cola = Promise.resolve();
      for await (const parte of await responder(charla.slice(-6), control.signal)) {
        todo += parte.choices?.[0]?.delta?.content || '';
        let m; while ((m = todo.slice(dichas).match(/^[\s\S]{12,}?[.!?;:](\s|$)/))) { const frase = m[0]; dichas += frase.length; cola = cola.then(() => decir(frase)); }
        ella.textContent = todo;
      }
      const resto = todo.slice(dichas); cola = cola.then(() => decir(resto)); await cola;
      charla.push({ role: 'assistant', content: todo });
    }
  } catch (e) {
    if (vivo) { console.error(e); caja.dataset.e = 'piensa'; est.textContent = e.name === 'NotAllowedError' ? 'Permita el micrófono para poder llamar.' : (e.message || String(e)); }
  }
}
