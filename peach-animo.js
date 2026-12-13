// 💛 Ánimo de Peach: si le dices cosas feas llora y se hace bolita (o se esconde en su cama) y no te escucha unos 20 segundos;
// se le pasa solo, si le pides perdón o si le haces otra pregunta. También pone cara tierna, feliz o triste según cómo está.
(() => {
  'use strict';
  const P = window.PEACH, X = P?.ESPECIALES; if (!X) return;
  const al = (l) => l[Math.floor(Math.random() * l.length)];
  const llano = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const INSULTO = /\b(tont[oa]s?|fe[oa]s?|estupid[oa]s?|idiotas?|mens[oa]s?|babos[oa]s?|inutil(es)?|te odio|callate|apestas|bob[oa]s?|torpes?|tarad[oa]s?|imbecil(es)?|pendej[oa]s?|burr[oa]s?|no sirves|eres mal[oa]|horrible|asqueros[oa]|cochin[oa]|ridicul[oa]|largate|nadie te quiere|ya no te quiero|no te quiero|eres un asco|perdedor|chafa|men[sz]o)\b/;
  const NIEGA = /\b(no eres|no estas|no te ves|nada de)\b/;
  const PERDON = /perdon|lo siento|disculpa|no quise|perdoname|te quiero|no era cierto|era broma|eres (lindo|bonito|el mejor)/;
  const CARINO = /te quiero|te amo|eres (lindo|bonito|tierno|el mejor|mi mejor amigo)|buen (chico|mono|nino)|que lindo|que bonito|te extrane|precioso|hermoso|abrazo|besito/;
  const esPregunta = (frase, t) => /\?/.test(frase) || /^(que|como|cuando|donde|quien|cual|por que|cuanto|sabes|me dices|dime|oye)\b/.test(t);
  const esInsulto = (t) => INSULTO.test(t) && !NIEGA.test(t);
  const esPerdon = (t) => PERDON.test(t);

  const LLORA = ['¡Buaaa! ¿Por qué me dices eso? Snif.', 'Snif… eso me dolió mucho.', 'No me gusta que me digan así… ¡buaaa!'];
  const ESCONDE = ['¡Me voy a mi cuarto! Snif.', 'Ya no te quiero ver… ¡me escondo! Buaaa.'];
  const PERDONA = ['Bueno… te perdono. Pero no me digas así, ¿sí?', 'Snif… está bien. Ya se me pasó. Abrazo.'];
  const SEPASA = ['Snif… ya se me pasó. Pero no me vuelvas a decir así.', 'Bueno… ya estoy mejor.'];
  const VOLVISTE = ['¡Volviste! Te extrañé.', '¡Hola otra vez!', '¡Ya regresaste! ¿Qué hacemos ahora?'];
  // 🕐 la hora en voz grabada (redondeada): el globo enseña la hora exacta
  const fraseHora = (h, forma) => { const h12 = h % 12 || 12, parte = h < 12 ? 'de la mañana' : h < 19 ? 'de la tarde' : 'de la noche', una = h12 === 1;
    return forma === 0 ? `${una ? 'Es la una' : 'Son las ' + h12} ${parte}, humano.` : forma === 1 ? `${una ? 'Es la una y media' : 'Son las ' + h12 + ' y media'} ${parte}, humano.` : `${una ? 'Ya casi es la una' : 'Ya casi son las ' + h12} ${parte}, humano.`; };
  window.PEACH_HORA = () => { const d = new Date(); let h = d.getHours(); const m = d.getMinutes(), forma = m < 15 ? 0 : m < 45 ? 1 : 2; if (forma === 2) h = (h + 1) % 24; return fraseHora(h, forma); };
  const HORAS = []; for (let h = 0; h < 24; h++) for (let f = 0; f < 3; f++) HORAS.push(fraseHora(h, f));
  const FRASES = [...LLORA, ...ESCONDE, ...PERDONA, ...SEPASA, ...VOLVISTE, ...HORAS, '¡Mucho gusto, humano! Ya no se me olvida 🐵💛', '¡Humano! Ya regresaste 🐵💛'];

  let enfado = 0, modo = '', ternura = 0, cache = null, cacheT = 0;
  const ahora = () => performance.now();

  // sollozo sintetizado (hipo de llanto)
  function sollozo() {
    try {
      const ac = window.SFX?.contexto?.(); if (!ac) return; const t0 = ac.currentTime;
      for (let i = 0; i < 3; i++) {
        const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * 0.22; o.type = 'triangle';
        o.frequency.setValueAtTime(620 - i * 40, t); o.frequency.exponentialRampToValueAtTime(380 - i * 30, t + 0.16);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2);
      }
    } catch { /* sin sonido */ }
  }
  async function esperaEnfado(A) {
    while (enfado && enfado > ahora() && A.vivo()) { await A.espera(2.6); if (enfado && A.vivo()) sollozo(); }
    if (enfado && enfado <= ahora()) { enfado = 0; modo = 'tiempo'; }
  }
  async function despues(A) {
    if (!A.vivo()) return;
    A.estado('enCama', false);
    if (modo === 'perdon') { ternura = ahora() + 8000; A.di(al(PERDONA)); await A.pose('abrazar', 2); }
    else if (modo === 'tiempo') { A.di(al(SEPASA)); await A.pose('estirate', 1.5); }
  }
  // se hace bolita ahí mismo y llora
  X.bolita = async (A) => {
    A.di(al(LLORA)); sollozo();
    A.poseYa((t) => ({ cara: 'llorando', sy: 0.62, sx: 1.16, x: Math.sin(t * 18) * 0.6 }), 22);
    await esperaEnfado(A); await despues(A);
  };
  // se va a esconder debajo de la cobija de su cama
  X.esconderse = async (A) => {
    await A.irA('cama'); if (!A.vivo()) return;
    A.estado('enCama', true); A.poseYa(() => ({ r: -90, y: 10, cara: 'llorando' }), 22); sollozo();
    await esperaEnfado(A); await despues(A);
  };
  const corre = (x) => window.LUGAR?.correr?.([`animo_${x}`, '😢', 'Llorar', 'zzznuncazzz', `x:${x}`, [0, 0, 0]]);

  function ofendido() {
    enfado = ahora() + 20000; modo = ''; ternura = 0;
    try { window.callarPeach?.(); } catch { /* nada */ }
    const L = window.LUGAR;
    if (Math.random() < 0.45 && L) {
      if (L.id === 'recamara') return corre('esconderse');
      try { window.di?.(al(ESCONDE)); } catch { /* nada */ } sollozo();
      try { window.pedir?.([{ lugar: 'recamara', veces: 1, mudo: true }]); } catch { /* nada */ }
      const ve = setInterval(() => { if (!enfado) return clearInterval(ve); if (L.id === 'recamara' && !L.ocupado()) { clearInterval(ve); corre('esconderse'); } }, 400);
      setTimeout(() => clearInterval(ve), 9000);
      return;
    }
    corre('bolita');
  }
  function aviso(t) { const a = document.getElementById('aviso'); if (a) a.textContent = t; }

  // lo llama oir() de monito.html antes que nada; true = ya se atendió aquí
  function oir(frase) {
    const t = llano(frase); if (!t) return false;
    if (enfado) {
      if (esPerdon(t)) { enfado = 0; modo = 'perdon'; return true; }
      if (esPregunta(frase, t)) { enfado = 0; modo = 'pregunta'; try { window.LUGAR?.abortar?.(); } catch { /* nada */ } return false; }
      aviso('🙈 Peach está triste y no te escucha… pídele perdón'); sollozo(); return true;
    }
    if (esInsulto(t)) { ofendido(); return true; }
    if (CARINO.test(t)) ternura = ahora() + 12000;
    return false;
  }
  // la cara que pone cuando no está hablando
  function cara() {
    const n = ahora();
    if (enfado) return 'llorando';
    if (ternura > n) return 'tierno';
    if (n - cacheT > 1000) { cacheT = n; try { cache = window.PEACH_VIDA?.v; } catch { cache = null; } }
    const v = cache;
    if (v) { if (v.salud < 30 || v.hambre < 20) return 'triste'; if (v.energia < 18) return 'aburrido'; if (v.limpieza < 20) return 'preocupado'; }
    const c = (n / 1000) % 27;   // a ratos te mira con ternura o feliz
    if (c < 2.4) return 'tierno';
    if (c > 14 && c < 16) return 'feliz';
    return '';
  }
  // al volver de un juego o de la tiendita, te saluda
  function regreso() {
    if (enfado || Math.random() < 0.35) return;
    setTimeout(() => { try { if (window.otraPantalla?.()) return; window.hacer?.('saluda'); ternura = ahora() + 4000; window.di?.(al(VOLVISTE)); } catch { /* nada */ } }, 450);
  }
  window.PEACH_ANIMO = { oir, cara, regreso, esInsulto, esPerdon, carino: () => { ternura = ahora() + 12000; }, get enfadado() { return !!enfado; }, FRASES, sollozo };
})();
