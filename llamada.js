// Llamada de voz: escucha, entiende, contesta y habla, todo en el celular
import { VOCES, vozInstalada, encender, hablar, entender } from './voz.js';

export async function llamar({ responder, alColgar }) {
  const caja = document.createElement('div'); caja.id = 'llamada';
  caja.innerHTML = '<div class="bola">📞</div><h2>Pragmus</h2><p id="llEst">Preparando…</p><p id="llTxt"></p><select id="llVoz"></select><button id="llColgar">Colgar</button>';
  document.body.append(caja);
  const est = caja.querySelector('#llEst'), txt = caja.querySelector('#llTxt'), bola = caja.querySelector('.bola'), sel = caja.querySelector('#llVoz');
  for (const [k, n] of Object.entries(VOCES)) sel.add(new Option(n, k));
  try { sel.value = localStorage.getItem('hl-voz') || 'M1'; } catch {}
  sel.onchange = () => { try { localStorage.setItem('hl-voz', sel.value); } catch {} };

  let vivo = true, mic = null, ctx = null, fuente = null, candado = null;
  const control = new AbortController();
  const colgar = () => {
    if (!vivo) return; vivo = false; control.abort(); fuente?.stop(); mic?.getTracks().forEach(t => t.stop()); ctx?.close(); candado?.release().catch(() => {}); caja.remove(); alColgar?.();
  };
  caja.querySelector('#llColgar').onclick = colgar;

  const sonar = (audio, hz) => new Promise(listo => {
    if (!vivo) return listo();
    const b = ctx.createBuffer(1, audio.length, hz); b.getChannelData(0).set(audio);
    fuente = ctx.createBufferSource(); fuente.buffer = b; fuente.connect(ctx.destination); fuente.onended = listo; fuente.start();
  });
  const decir = async s => {
    const limpio = s.replace(/[*#`>_|\[\]]/g, '').trim(); if (!limpio || !vivo) return;
    const a = await hablar(limpio, sel.value); if (!vivo) return;
    bola.className = 'bola habla'; est.textContent = 'Hablando…'; await sonar(a.audio, a.sampling_rate);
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
      const voz = vol > Math.max(0.015, ruido * 3);
      if (!hablo && !voz) ruido = ruido * 0.9 + vol * 0.1;
      if (voz) { hablo = true; silencio = 0; } else if (hablo) silencio += paso;
      trozos.push(new Float32Array(d)); if (!hablo && trozos.length > 5) trozos.shift();
      bola.style.transform = `scale(${1 + Math.min(vol * 4, 0.35)})`;
      if (hablo) dur += paso;
      if ((hablo && silencio > 1.3) || dur > 28) fin();
    };
    origen.connect(nodo); nodo.connect(ctx.destination);
  });

  try {
    if (!await vozInstalada()) throw new Error('Faltan las voces. Toque "Archivos" y después "Descargar todo".');
    ctx = new AudioContext(); await ctx.resume();
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    try { candado = await navigator.wakeLock?.request('screen'); } catch {}
    est.textContent = 'Encendiendo la voz…'; await encender();
    await decir('Hola, soy Pragmus. ¿En qué puedo ayudarle?');
    const charla = [];
    while (vivo) {
      bola.className = 'bola escucha'; est.textContent = 'Le escucho…';
      const audio = await escuchar(); bola.style.transform = ''; if (!vivo) break; if (!audio) continue;
      bola.className = 'bola'; est.textContent = 'Entendiendo…';
      const dicho = await entender(audio); if (!vivo) break;
      if (dicho.replace(/[^a-záéíóúñ]/gi, '').length < 2 || /^\[.*\]$|^\(.*\)$|subtítulos/i.test(dicho)) continue;
      txt.textContent = '«' + dicho + '»'; est.textContent = 'Pensando…';
      charla.push({ role: 'user', content: dicho });
      // habla frase por frase conforme se va escribiendo
      let todo = '', dichas = 0, cola = Promise.resolve();
      for await (const parte of await responder(charla.slice(-6), control.signal)) {
        todo += parte.choices?.[0]?.delta?.content || '';
        let m; while ((m = todo.slice(dichas).match(/^[\s\S]{12,}?[.!?;:](\s|$)/))) { const frase = m[0]; dichas += frase.length; cola = cola.then(() => decir(frase)); }
        txt.textContent = todo;
      }
      const resto = todo.slice(dichas); cola = cola.then(() => decir(resto)); await cola;
      charla.push({ role: 'assistant', content: todo });
    }
  } catch (e) {
    if (vivo) { console.error(e); est.textContent = e.name === 'NotAllowedError' ? 'Permita el micrófono para poder llamar.' : (e.message || String(e)); bola.className = 'bola'; }
  }
}
