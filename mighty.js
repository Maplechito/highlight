// 🔥 Mighty: el modo más potente de Highlight. Cinco poderes activos: 💬 chat, 📄 PDF, 📞 llamada, 💻 código (juegos completos) y 🕶️ hacking (hacker ético); lo demás está "En mantenimiento".
// Fondo épico (volcán vivo en WebGL, o mighty-fondo.webp si existe), brasas, fuego en el cursor al escribir, cadenas y el interruptor "Desatar" (solo el dueño).
// Lo carga haiku.html (el puente lo sirve en /mighty.js). Habla con el puente en /api/mighty. Respeta prefers-reduced-motion.
(() => {
  'use strict';
  if (window.abrirMighty) return;
  const HK = window.HK || {};
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = HK.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const md = (s, vivo) => (HK.md ? HK.md(s, vivo) : '<p>' + esc(s).replace(/\n/g, '<br>') + '</p>');
  const sfx = (n, op) => { try { window.SFX && window.SFX.play(n, op); } catch { /* sin sonido */ } };
  const vibrar = (p) => { try { HK.vibrar ? HK.vibrar(p) : navigator.vibrate && navigator.vibrate(p); } catch { /* nada */ } };
  const cab = () => (HK.cab ? HK.cab() : { 'Content-Type': 'application/json' });
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* nada */ } };

  // ---------- estilos ----------
  const css = `
  #mighty{position:fixed;inset:0;z-index:30;display:none;flex-direction:column;background:#050204;color:#fff3e6;font:16px/1.5 system-ui,"Segoe UI",Roboto,sans-serif;overflow:hidden;--f1:#ff5a14;--f2:#ffb300;--f3:#ff2d55;--vidrio:rgba(18,8,6,.62)}
  #mighty.on{display:flex}
  #mighty.desatado{--f1:#ff3b00;--f2:#ffe066;--f3:#c13bff}
  #mgFondo,#mgFoto,#mgBrasas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
  #mgFoto{object-fit:cover;opacity:0;transition:opacity 1.2s;transform-origin:50% 40%}
  #mgFoto.ok{opacity:1;animation:mgKen 38s ease-in-out infinite alternate}
  @keyframes mgKen{from{transform:scale(1.04) translateY(0)}to{transform:scale(1.16) translateY(-2%)}}
  #mighty .mgVela{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 70% at 50% 108%,rgba(255,80,10,.28),transparent 60%),linear-gradient(180deg,rgba(0,0,0,.55),transparent 22%,transparent 55%,rgba(0,0,0,.78))}
  .mgCadenas{position:absolute;top:-8px;left:0;right:0;height:170px;pointer-events:none;opacity:.9}
  .mgCadenas svg{position:absolute;top:0;width:120px;height:170px;filter:drop-shadow(0 0 6px rgba(255,120,40,.55))}
  .mgCadenas .izq{left:-6px;transform-origin:0 0;animation:mgMece 6s ease-in-out infinite alternate}
  .mgCadenas .der{right:-6px;transform-origin:100% 0;animation:mgMece 7s ease-in-out infinite alternate-reverse}
  @keyframes mgMece{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
  #mighty.desatado .mgCadenas svg{animation:mgCae 1.4s cubic-bezier(.5,0,.9,.5) forwards}
  @keyframes mgCae{to{transform:translateY(120vh) rotate(38deg);opacity:0}}
  .mgCapa{position:relative;z-index:2;display:flex;flex-direction:column;height:100%;min-height:0}
  .mgTop{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px 6px}
  .mgTitulo{margin:0;font-size:24px;font-weight:950;letter-spacing:.14em;background:linear-gradient(90deg,var(--f2),var(--f1) 45%,var(--f3),var(--f2));background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mgBrillo 5s linear infinite;filter:drop-shadow(0 0 12px rgba(255,90,20,.55))}
  @keyframes mgBrillo{to{background-position:220% 0}}
  .mgEstado{font-size:11px;letter-spacing:.08em;text-transform:uppercase;border-radius:999px;padding:3px 9px;border:1px solid rgba(255,170,90,.5);background:rgba(40,10,0,.55);color:#ffd2a6;white-space:nowrap}
  #mighty.desatado .mgEstado{border-color:rgba(200,120,255,.7);color:#f1d4ff;background:rgba(40,0,50,.55);box-shadow:0 0 14px rgba(190,60,255,.45)}
  .mgX{margin-left:auto;width:40px;height:40px;flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(0,0,0,.45);color:#fff;font-size:18px}
  .mgEgo{display:flex;align-items:center;gap:8px;padding:0 16px 8px;font-size:11px;color:rgba(255,225,200,.75);letter-spacing:.06em;text-transform:uppercase}
  .mgEgo i{flex:1;height:6px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;position:relative}
  .mgEgo i b{position:absolute;inset:0 auto 0 0;width:var(--ego,38%);background:linear-gradient(90deg,var(--f1),var(--f2),var(--f3));transition:width 1.2s cubic-bezier(.2,.9,.2,1);box-shadow:0 0 10px var(--f1)}
  #mighty.desatado .mgEgo i b{animation:mgParpadeo .18s steps(2) infinite}
  @keyframes mgParpadeo{50%{filter:brightness(1.5)}}
  .mgSwitch{display:flex;align-items:center;gap:7px;border:1px solid rgba(255,140,60,.5);background:rgba(30,6,0,.6);color:#ffd9b8;border-radius:999px;padding:4px 10px 4px 5px;font:inherit;font-size:12px;font-weight:800;letter-spacing:.04em}
  .mgSwitch u{width:30px;height:18px;border-radius:9px;background:rgba(255,255,255,.18);position:relative;text-decoration:none}
  .mgSwitch u::after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#ffcf9e;transition:transform .25s}
  #mighty.desatado .mgSwitch u{background:linear-gradient(90deg,#ff3b00,#c13bff)}
  #mighty.desatado .mgSwitch u::after{transform:translateX(12px);background:#fff}
  .mgTabs{display:flex;gap:6px;padding:0 12px 8px;overflow-x:auto;scrollbar-width:none}
  .mgTab{flex:none;border:1px solid rgba(255,160,90,.28);background:var(--vidrio);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#ffe7d2;border-radius:14px;padding:8px 13px;font:inherit;font-size:14px;font-weight:750;position:relative;overflow:hidden}
  .mgTab[aria-pressed=true]{border-color:transparent;background:linear-gradient(135deg,rgba(255,90,20,.85),rgba(255,45,85,.75));box-shadow:0 0 18px rgba(255,90,20,.45);color:#fff}
  .mgTab.mant{opacity:.62;font-weight:600}
  .mgPanel{flex:1;min-height:0;display:none;flex-direction:column}
  .mgPanel.on{display:flex;animation:mgEntra .35s ease-out}
  @keyframes mgEntra{from{opacity:0;transform:translateY(10px)}}
  .mgHilo{flex:1;min-height:0;overflow-y:auto;padding:6px 14px 10px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}
  .mgM{max-width:92%;border-radius:18px;padding:10px 14px;overflow-wrap:anywhere;animation:mgEntra .3s ease-out}
  .mgM.yo{align-self:flex-end;background:linear-gradient(135deg,rgba(140,40,10,.85),rgba(110,10,40,.85));border:1px solid rgba(255,140,90,.45)}
  .mgM.ia{align-self:flex-start;background:rgba(14,7,6,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,140,70,.22);box-shadow:0 0 0 1px rgba(255,90,20,.06),0 10px 30px rgba(0,0,0,.35)}
  .mgM.ia.escribe{border-color:rgba(255,120,40,.55);box-shadow:0 0 22px rgba(255,90,20,.25)}
  .mgM p{margin:.35em 0}.mgM h1,.mgM h2,.mgM h3{margin:.6em 0 .3em;line-height:1.25;color:#ffd0a0}.mgM h2{font-size:1.12em}.mgM h3{font-size:1.02em}
  .mgM table{border-collapse:collapse;font-size:.9em;display:block;overflow-x:auto}.mgM td,.mgM th{border:1px solid rgba(255,170,110,.25);padding:4px 8px}.mgM th{background:rgba(255,90,20,.18)}
  .mgM pre{background:rgba(0,0,0,.55);border-radius:10px;padding:10px;overflow-x:auto;font-size:.86em}.mgM code{font-family:ui-monospace,Consolas,monospace}
  .mgM strong{color:#ffe1bf}
  .mgCur{display:inline-block;width:.55em;height:1.05em;margin-left:2px;vertical-align:-.15em;border-radius:2px;background:linear-gradient(0deg,#ff3b00,#ffb300 60%,#fff4c2);box-shadow:0 0 10px #ff6a00,0 0 22px rgba(255,90,0,.6);animation:mgLlama .22s ease-in-out infinite alternate}
  @keyframes mgLlama{to{transform:scaleY(1.18) skewX(-6deg);filter:brightness(1.3)}}
  .mgPiensa{display:flex;align-items:center;gap:10px;color:#ffcfa3;font-size:14px}
  .mgPiensa .orbe{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff3c4,#ffb300 30%,#ff3b00 62%,transparent 70%);box-shadow:0 0 18px #ff5a14;animation:mgLate 1s ease-in-out infinite}
  @keyframes mgLate{50%{transform:scale(1.22);filter:brightness(1.35)}}
  .mgAcc{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .mgAcc button,.mgAcc a{border:1px solid rgba(255,160,90,.32);background:rgba(255,90,20,.1);color:#ffdcbc;border-radius:999px;padding:5px 10px;font:inherit;font-size:12.5px;text-decoration:none}
  .mgAcc button.on{background:rgba(255,90,20,.4)}
  .mgPie{padding:8px 12px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(0deg,rgba(0,0,0,.82),transparent)}
  .mgForm{display:flex;gap:8px;align-items:flex-end}
  .mgForm textarea{flex:1;min-height:46px;max-height:140px;resize:none;border-radius:16px;border:1px solid rgba(255,150,80,.4);background:rgba(10,4,2,.78);color:#fff;font:inherit;padding:11px 14px;outline:none}
  .mgForm textarea:focus{border-color:#ff8a3d;box-shadow:0 0 0 3px rgba(255,100,30,.25)}
  .mgBtn{flex:none;height:46px;min-width:46px;border:none;border-radius:16px;background:linear-gradient(135deg,#ff7a1a,#ff2d55);color:#fff;font:inherit;font-weight:850;padding:0 14px;box-shadow:0 6px 20px rgba(255,70,20,.4)}
  .mgBtn:disabled{opacity:.5}
  .mgBtn.parar{background:linear-gradient(135deg,#55301f,#3a1020)}
  .mgSug{display:flex;gap:6px;overflow-x:auto;padding:0 0 8px;scrollbar-width:none}
  .mgSug button{flex:none;border:1px solid rgba(255,160,90,.3);background:rgba(20,8,4,.7);color:#ffd9b8;border-radius:999px;padding:6px 11px;font:inherit;font-size:12.5px}
  .mgTipos{display:flex;flex-wrap:wrap;gap:7px;padding:4px 14px 10px}
  .mgTipos button{border:1px solid rgba(255,160,90,.3);background:var(--vidrio);color:#ffe2c8;border-radius:12px;padding:7px 11px;font:inherit;font-size:13.5px;font-weight:650}
  .mgTipos button[aria-pressed=true]{background:linear-gradient(135deg,rgba(255,110,30,.9),rgba(255,45,85,.8));color:#fff;border-color:transparent}
  .mgIntro{margin:6px 14px 10px;padding:12px 14px;border-radius:16px;background:var(--vidrio);border:1px solid rgba(255,150,80,.25);font-size:14px;color:#ffe0c4;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  .mgIntro b{color:#ffb070}
  .mgForja{border-radius:18px;padding:14px;background:rgba(14,6,4,.82);border:1px solid rgba(255,120,40,.45);box-shadow:0 0 30px rgba(255,80,10,.22)}
  .mgFases{display:flex;flex-direction:column;gap:7px;margin:10px 0 6px;font-size:13.5px}
  .mgFases div{display:flex;align-items:center;gap:8px;color:rgba(255,220,190,.45);transition:color .3s}
  .mgFases div::before{content:'';width:10px;height:10px;border-radius:50%;border:2px solid currentColor;flex:none}
  .mgFases div.va{color:#ffd0a0}.mgFases div.va::before{background:#ff7a1a;border-color:#ff7a1a;box-shadow:0 0 10px #ff7a1a;animation:mgLate .9s infinite}
  .mgFases div.ya{color:#9df5b8}.mgFases div.ya::before{background:#33d17a;border-color:#33d17a}
  .mgBarra{height:7px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:8px}
  .mgBarra b{display:block;height:100%;width:4%;background:linear-gradient(90deg,#ff3b00,#ffb300,#ff2d55);transition:width .6s;box-shadow:0 0 12px #ff5a14}
  .mgCuenta{font-variant-numeric:tabular-nums;font-size:12.5px;color:rgba(255,225,200,.75);margin-top:6px;min-height:1.2em}
  .mgArchivo{display:flex;align-items:center;gap:12px;margin-top:10px;padding:12px;border-radius:14px;background:linear-gradient(135deg,rgba(255,90,20,.22),rgba(255,45,85,.16));border:1px solid rgba(255,140,80,.45);text-decoration:none;color:#fff}
  .mgArchivo span{font-size:30px}.mgArchivo small{display:block;color:rgba(255,225,200,.7)}
  /* llamada */
  .mgLlamada{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:10px 18px;text-align:center}
  .mgOrbe{position:relative;width:min(58vw,250px);aspect-ratio:1}
  .mgOrbe canvas{position:absolute;inset:-25%;width:150%;height:150%}
  .mgOrbe .anillo{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,140,60,.55);opacity:0}
  .mgLlamada.conecta .anillo{animation:mgOnda 1.8s ease-out infinite}.mgLlamada.conecta .anillo:nth-child(3){animation-delay:.6s}.mgLlamada.conecta .anillo:nth-child(4){animation-delay:1.2s}
  @keyframes mgOnda{from{transform:scale(.7);opacity:.9}to{transform:scale(1.7);opacity:0}}
  .mgQuien{font-size:22px;font-weight:900;letter-spacing:.12em}
  .mgEst{font-size:14px;color:#ffcfa3;min-height:1.4em}
  .mgReloj{font-variant-numeric:tabular-nums;font-size:13px;color:rgba(255,225,200,.6)}
  .mgDicho{max-width:520px;max-height:22vh;overflow-y:auto;font-size:15px;color:#ffeede;text-shadow:0 1px 8px #000}
  .mgBotones{display:flex;gap:22px;align-items:center;justify-content:center;padding-bottom:calc(14px + env(safe-area-inset-bottom))}
  .mgRed{width:66px;height:66px;border-radius:50%;border:none;font-size:26px;color:#fff;background:rgba(255,255,255,.14);backdrop-filter:blur(6px)}
  .mgRed.verde{background:linear-gradient(135deg,#21c55d,#0e9f6e);box-shadow:0 0 24px rgba(33,197,93,.5)}
  .mgRed.rojo{background:linear-gradient(135deg,#ff3b30,#c81e1e);box-shadow:0 0 24px rgba(255,59,48,.5)}
  .mgRed.on{background:linear-gradient(135deg,#ff7a1a,#ff2d55);animation:mgLate 1.2s infinite}
  .mgAviso{position:fixed;left:50%;top:calc(90px + env(safe-area-inset-top));transform:translate(-50%,-14px);z-index:40;opacity:0;pointer-events:none;background:rgba(20,6,4,.94);border:1px solid rgba(255,120,60,.6);color:#ffe2c8;padding:10px 16px;border-radius:14px;font-size:14px;transition:.3s;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:86vw;text-align:center}
  .mgAviso.on{opacity:1;transform:translate(-50%,0)}
  .mgDestello{position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle at 50% 45%,rgba(255,240,200,.95),rgba(255,90,20,.6) 35%,transparent 70%);opacity:0}
  .mgDestello.on{animation:mgFlash 1s ease-out}
  @keyframes mgFlash{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
  #mighty.tiembla .mgCapa{animation:mgTiembla .5s linear}
  @keyframes mgTiembla{10%,50%,90%{transform:translate(-4px,2px)}30%,70%{transform:translate(4px,-2px)}}

  /* 💻 código */
  .mgCodCard{display:flex;flex-direction:column;gap:8px}

  .vp{display:flex;flex-direction:column;gap:8px;margin-top:8px}
  .vpPags{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px;scrollbar-width:thin}
  .vpPags img{flex:none;width:min(62vw,240px);aspect-ratio:8.5/11;object-fit:cover;border-radius:8px;background:#fff;box-shadow:0 6px 20px rgba(0,0,0,.35);scroll-snap-align:start}
  .vpPags small{align-self:center;flex:none;opacity:.7;font-size:12px;padding:0 6px}
  .vpDis{display:flex;gap:8px}
  .vpDis button{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border-radius:10px;border:2px solid transparent;background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:12px;cursor:pointer}
  .vpDis button img{width:100%;aspect-ratio:8.5/11;object-fit:cover;object-position:top;border-radius:6px;background:#fff}
  .vpDis button[aria-pressed=true]{border-color:#ffb020;background:rgba(255,176,32,.16)}
  .vpAcc{display:flex;flex-wrap:wrap;gap:6px}.vpAcc a,.vpAcc button{flex:1;min-width:30%;text-align:center;text-decoration:none;padding:9px 10px;border-radius:10px;border:none;font:inherit;font-weight:800;font-size:13.5px;background:rgba(255,255,255,.12);color:inherit;cursor:pointer}
  .vpAcc .si{background:linear-gradient(135deg,#ffb020,#ff6a00);color:#1a0b00}
  .vpShow{position:fixed;inset:0;z-index:80;background:#000;display:flex;flex-direction:column}.vpShow header{display:flex;gap:8px;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#111;color:#fff;font-weight:800}.vpShow header span{flex:1}.vpShow header button{border:none;border-radius:10px;padding:7px 12px;background:rgba(255,255,255,.14);color:#fff;font:inherit}.vpShow iframe{flex:1;border:0;width:100%}
  .mgVivo{max-height:30vh;overflow:hidden;position:relative;background:#05070a;border:1px solid rgba(120,200,255,.25);border-radius:12px;padding:8px 10px;font:11.5px/1.45 ui-monospace,Consolas,monospace;color:#9fd6ff;white-space:pre-wrap;word-break:break-all;margin:0;-webkit-mask-image:linear-gradient(transparent,#000 30%);mask-image:linear-gradient(transparent,#000 30%)}
  .mgVivo:empty{display:none}.mgVivo i{display:inline-block;width:.55em;height:1em;background:#ff7a1a;vertical-align:-2px;animation:mgParpa .8s steps(2) infinite}
  .mgPrev{width:100%;height:min(62vh,520px);border:1px solid rgba(255,140,60,.4);border-radius:12px;background:#000}
  .mgCodCard pre{max-height:46vh;overflow:auto;background:#07090c;border:1px solid rgba(120,200,255,.25);border-radius:12px;padding:10px;font:12px/1.45 ui-monospace,Consolas,monospace;color:#cfe8ff;white-space:pre;margin:0}
  .mgAviso2{font-size:12px;color:rgba(255,225,200,.65)}
  .mgJuego{position:fixed;inset:0;z-index:60;background:#000;display:none;flex-direction:column}
  .mgJuego.on{display:flex}
  .mgJuego header{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:linear-gradient(90deg,#1a0703,#2a0c05);color:#ffd9b8;font-weight:800}
  .mgJuego header span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .mgJuego header button{border:none;border-radius:10px;padding:7px 11px;background:rgba(255,255,255,.12);color:#fff;font:inherit;font-size:14px}
  .mgJuego iframe{flex:1;border:0;width:100%;background:#000}
  /* 🕶️ hacking: terminal */
  .mgPanel[data-p="hacking"]{background:radial-gradient(ellipse at 50% 0%,rgba(0,255,120,.10),transparent 60%),rgba(0,6,2,.86)}
  .mgTerm{font-family:ui-monospace,"Cascadia Mono",Consolas,monospace!important}
  .mgTerm .mgM{border-radius:6px;max-width:96%}
  .mgTerm .mgM.ia{background:rgba(0,14,5,.9);border:1px solid rgba(0,255,120,.28);color:#b6ffcf;box-shadow:0 0 18px rgba(0,255,120,.08)}
  .mgTerm .mgM.ia.escribe{border-color:rgba(0,255,120,.6)}
  .mgTerm .mgM.ia code,.mgTerm .mgM.ia pre{color:#7dffb0}
  .mgTerm .mgM.yo{background:rgba(0,40,16,.9);border:1px solid rgba(0,255,120,.35);color:#eafff1}
  .mgTerm .mgM.yo::before{content:"$ ";color:#00ff7b}
  .mgTerm .mgIntro{color:#8dffb8;border-color:rgba(0,255,120,.3)!important;background:rgba(0,20,8,.7)!important}
  .mgCursor{display:inline-block;width:.6em;height:1.05em;background:#00ff7b;vertical-align:-2px;margin-left:2px;animation:mgParpa .9s steps(2) infinite;box-shadow:0 0 8px #00ff7b}
  @keyframes mgParpa{50%{opacity:0}}
  .mgHackSug button{border-color:rgba(0,255,120,.35)!important;background:rgba(0,20,8,.85)!important;color:#a8ffc8!important;font-family:ui-monospace,Consolas,monospace}
  .mgPanel[data-p="hacking"] .mgForm textarea{background:rgba(0,14,5,.92);color:#b6ffcf;border-color:rgba(0,255,120,.35);font-family:ui-monospace,Consolas,monospace}
  .mgPanel[data-p="hacking"] .mgBtn{background:linear-gradient(135deg,#00c853,#00695c);color:#001b0a}
  .mgLluvia{position:absolute;inset:0;pointer-events:none;opacity:.22}
  #mighty.azul .mgTab[data-p]:not([data-p=hacking]){opacity:.35}
  .mgCuentas{border:1px solid rgba(80,170,255,.45);border-radius:10px;padding:12px;background:rgba(0,10,24,.92);color:#cfe6ff;display:flex;flex-direction:column;gap:8px}
  .mgCuentas .us{display:flex;flex-wrap:wrap;gap:6px}.mgCuentas .us button{border:1px solid rgba(80,170,255,.5);background:rgba(10,40,80,.8);color:#e4f1ff;border-radius:999px;padding:6px 12px;font:13px ui-monospace,Consolas,monospace}
  .mgCuentas .us button.on{background:#1f7ae0;color:#fff}.mgCuentas .us i{font-style:normal;margin-left:6px;opacity:.7}
  .mgCuentas input[type=text]{flex:1;min-width:0;background:#000;color:#9fd0ff;border:1px solid rgba(80,170,255,.4);border-radius:8px;padding:8px;font:14px ui-monospace,Consolas,monospace}
  .mgCuentas ol{margin:0;padding-left:20px;max-height:40vh;overflow:auto;font-size:13px}.mgCuentas ol a{color:#7cc4ff}
  .mgCuentas .go{background:linear-gradient(135deg,#1f7ae0,#0b3d91);color:#fff;border:none;border-radius:10px;padding:9px 14px;font:inherit;font-weight:800}
  .mgPanel[data-p="hacking"]{position:relative}.mgTerm .mgHilo,.mgTerm .mgPie{position:relative;z-index:1}
  .mgPass{border:1px solid rgba(0,255,120,.35);border-radius:10px;padding:12px;background:rgba(0,14,5,.92);color:#b6ffcf;display:flex;flex-direction:column;gap:8px}
  .mgPass input{width:100%;box-sizing:border-box;background:#000;color:#00ff7b;border:1px solid rgba(0,255,120,.4);border-radius:8px;padding:10px;font:15px ui-monospace,Consolas,monospace}
  .mgMedidor{height:10px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden}.mgMedidor b{display:block;height:100%;width:0;transition:.3s}
  .mgPass ul{margin:0;padding-left:18px;font-size:13px}
  @media (prefers-reduced-motion:reduce){#mighty *{animation:none!important;transition:none!important}#mgFoto.ok{transform:scale(1.05)}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const cadena = (lado) => `<svg class="${lado}" viewBox="0 0 120 170" aria-hidden="true"><defs><linearGradient id="mgHierro${lado}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b5a52"/><stop offset=".5" stop-color="#2b211d"/><stop offset="1" stop-color="#a8775a"/></linearGradient></defs>${Array.from({ length: 7 }, (_, i) => { const x = lado === 'izq' ? 8 + i * 13 : 112 - i * 13, y = 4 + i * 22; return `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 5 : 9}" ry="13" fill="none" stroke="url(#mgHierro${lado})" stroke-width="5"/>`; }).join('')}</svg>`;

  const raiz = document.createElement('div'); raiz.id = 'mighty'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-label', 'Mighty');
  raiz.innerHTML = `
  <canvas id="mgFondo"></canvas><img id="mgFoto" alt=""><div class="mgVela"></div><canvas id="mgBrasas"></canvas>
  <div class="mgCadenas">${cadena('izq')}${cadena('der')}</div><div class="mgDestello"></div>
  <div class="mgCapa">
    <div class="mgTop"><h2 class="mgTitulo">MIGHTY</h2><span class="mgEstado" id="mgEstado">⛓ Encadenado</span>
      <button class="mgX" id="mgCerrar" aria-label="Cerrar Mighty">✕</button></div>
    <div class="mgEgo">Ego <i><b></b></i><span id="mgEgoN">38%</span><button class="mgSwitch" id="mgDesatar" hidden aria-pressed="false" title="Solo el dueño"><u></u>Desatar</button></div>
    <div class="mgTabs" role="tablist">
      <button class="mgTab" data-p="chat" aria-pressed="true">💬 Chat</button>
      <button class="mgTab" data-p="pdf" aria-pressed="false">📄 PDF</button>
      <button class="mgTab" data-p="llamada" aria-pressed="false">📞 Llamada</button>
      <button class="mgTab" data-p="codigo" aria-pressed="false">💻 Código</button>
      <button class="mgTab" data-p="hacking" aria-pressed="false">🕶️ Hacking</button>
      <button class="mgTab mant" data-m="Imágenes">🎨 Imágenes</button><button class="mgTab mant" data-m="Video">🎬 Video</button>
      <button class="mgTab mant" data-m="Agente">🤖 Agente</button>
      <button class="mgTab mant" data-m="Música">🎵 Música</button><button class="mgTab mant" data-m="Visión 3D">🪐 3D</button>
    </div>
    <section class="mgPanel on" data-p="chat">
      <div class="mgHilo" id="mgHilo"><div class="mgIntro">🔥 <b>Mighty</b> piensa a fondo antes de contestar y escribe con calma: tarda un poco más, pero sale completo y bien pensado.</div></div>
      <div class="mgPie"><div class="mgSug" id="mgSug"></div>
        <form class="mgForm" id="mgForm"><textarea id="mgTxt" rows="1" placeholder="Pídele algo a Mighty…" enterkeyhint="send"></textarea><button class="mgBtn" id="mgEnviar" aria-label="Enviar">🔥</button></form></div>
    </section>
    <section class="mgPanel" data-p="pdf">
      <div class="mgHilo" id="mgDocs"><div class="mgIntro">📄 <b>PDFs de Mighty:</b> portada a página completa, índice, tablas, gráficas y un diseño distinto cada vez. Elige el tipo o escribe lo que quieras.</div>
        <div class="mgTipos" id="mgTipos">${[['', '✨ Libre'], ['reporte', '📊 Reporte'], ['ensayo', '🖋️ Ensayo'], ['guia', '📚 Guía de estudio'], ['examen', '📝 Examen + solucionario'], ['presentacion', '🎤 Presentación'], ['cv', '👤 CV']].map(([k, n]) => `<button data-t="${k}" aria-pressed="${k ? 'false' : 'true'}">${n}</button>`).join('')}</div></div>
      <div class="mgPie"><form class="mgForm" id="mgFormDoc"><textarea id="mgTxtDoc" rows="2" placeholder="Ej. reporte sobre la contaminación del agua en México, para 2° de prepa"></textarea><button class="mgBtn" id="mgForjar">Forjar</button></form></div>
    </section>
    <section class="mgPanel" data-p="llamada">
      <div class="mgLlamada" id="mgLlam">
        <div class="mgOrbe"><canvas id="mgOrbeC"></canvas><i class="anillo"></i><i class="anillo"></i><i class="anillo"></i></div>
        <div class="mgQuien">MIGHTY</div><div class="mgEst" id="mgEst">Toca el botón verde para llamar</div><div class="mgReloj" id="mgReloj"></div>
        <div class="mgDicho" id="mgDicho"></div>
      </div>
      <div class="mgPie" id="mgPieLl" hidden><form class="mgForm" id="mgFormLl"><textarea id="mgTxtLl" rows="1" placeholder="O escríbele aquí…"></textarea><button class="mgBtn">➤</button></form></div>
      <div class="mgBotones"><button class="mgRed" id="mgMic" aria-label="Hablar" hidden>🎤</button><button class="mgRed verde" id="mgLlamar" aria-label="Llamar">📞</button></div>
    </section>
    <section class="mgPanel" data-p="codigo">
      <div class="mgHilo" id="mgCod"><div class="mgIntro">💻 <b>Código de Mighty:</b> juegos y programas COMPLETOS, hechos con todo su esfuerzo. Los juegos se abren aquí mismo con ▶ Jugar. El archivo se guarda en la compu solo 1 día y luego se borra solo (descárgalo si lo quieres conservar).</div></div>
      <div class="mgPie"><div class="mgSug" id="mgCodSug"></div>
        <form class="mgForm" id="mgFormCod"><textarea id="mgTxtCod" rows="2" placeholder="Ej. un juego de naves con jefes y power-ups para celular"></textarea><button class="mgBtn" id="mgProgramar">Programar</button></form></div>
    </section>
    <section class="mgPanel mgTerm" data-p="hacking">
      <canvas class="mgLluvia" id="mgLluvia"></canvas>
      <div class="mgHilo" id="mgHack"><div class="mgIntro">🕶️ <b>mighty@highlight:~$</b> modo hacker ÉTICO. Retos CTF, detectar phishing, revisar código y blindar tus cuentas. Aquí se juega limpio: nada contra personas o cuentas ajenas.</div></div>
      <div class="mgPie"><div class="mgSug mgHackSug" id="mgHackSug"></div>
        <form class="mgForm" id="mgFormHack"><textarea id="mgTxtHack" rows="1" placeholder="$ escribe un comando o pregunta…" autocapitalize="off" spellcheck="false"></textarea><button class="mgBtn" id="mgHackBtn">⏎</button></form></div>
    </section>
  </div>
  <div class="mgJuego" id="mgJuego"><header><span id="mgJuegoN">Juego</span><button id="mgJuegoRe">↻</button><button id="mgJuegoX">✕ Cerrar</button></header><iframe id="mgJuegoF" sandbox="allow-scripts allow-pointer-lock" allow="autoplay; fullscreen" title="Juego de Mighty"></iframe></div>
  <div class="mgAviso" id="mgAviso"></div>`;
  document.body.appendChild(raiz);

  const aviso = (t, ms = 2600) => { const a = $('#mgAviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), ms); };

  // ---------- estado ----------
  const CHAT = () => (String((HK.chatId && HK.chatId()) || leer('hk-chat', 'highlight')).toLowerCase().replace(/[^a-z0-9]/g, '') + 'xxxxxx').slice(0, 28) + 'mg';   // el puente solo acepta [a-z0-9]{6,32}
  let desatado = leer('mg-desatado', '0') === '1', dueno = false, azul = false;
  const historial = [];   // {yo, texto}
  const pintarEgo = () => {
    raiz.classList.toggle('desatado', desatado);
    $('#mgEstado').textContent = desatado ? '🔥 Desatado' : '⛓ Encadenado';
    $('#mgDesatar').setAttribute('aria-pressed', String(desatado));
    const n = desatado ? 100 : 38; raiz.querySelector('.mgEgo b').style.setProperty('--ego', n + '%'); $('#mgEgoN').textContent = desatado ? '∞' : n + '%';
    if (gl) gl.furia = desatado ? 1 : 0;
  };

  // ---------- fondo: volcán vivo (WebGL) ----------
  let gl = null;
  function fondoGL() {
    const c = $('#mgFondo'), g = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!g) { c.style.background = 'radial-gradient(120% 60% at 50% 100%,#ff5a14,#4a0d05 40%,#0a0204 75%)'; return null; }
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r;uniform float t,f;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
    float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
    void main(){vec2 uv=gl_FragCoord.xy/r;float asp=r.x/r.y;vec2 q=vec2((uv.x-.5)*asp,uv.y);
      vec3 fuego=mix(vec3(1.,.36,.06),vec3(.85,.25,1.),f*.35);
      float hz=.36+.02*sin(q.x*2.);
      vec3 col=mix(vec3(.22,.03,.02),vec3(.02,.005,.01),smoothstep(.2,1.,uv.y));
      col+=fuego*.55*exp(-abs(uv.y-hz)*6.);
      float nub=fb(vec2(q.x*1.6+t*.015,uv.y*3.2-t*.03));float nub2=fb(vec2(q.x*3.+t*.03,uv.y*5.-t*.05));
      float luz=smoothstep(1.05,.35,uv.y);
      col=mix(col,vec3(.08,.03,.03)+fuego*(.75*luz*nub2),smoothstep(.42,.8,nub)*smoothstep(hz-.02,hz+.18,uv.y));
      float rayo=step(.985,fract(sin(floor(t*.7)*91.3)*437.1))*smoothstep(.0,.15,fract(t*.7))*smoothstep(.4,.15,fract(t*.7));
      col+=vec3(.9,.7,1.)*rayo*.35*(.4+f)*smoothstep(.3,1.,uv.y)*nub;
      float m1=hz+.07+.11*fb(vec2(q.x*1.3,1.))-.03;float cono=hz+.27-abs(q.x+.08)*.9+.045*(fb(vec2(q.x*6.,2.))-.5)-.02*smoothstep(.0,.04,.04-abs(q.x+.08));float mt=max(m1,min(cono,hz+.24));
      float m2=hz+.02+.06*fb(vec2(q.x*2.6+5.,3.));
      if(uv.y<mt){float d=mt-uv.y;col=vec3(.025,.012,.012)+fuego*.25*exp(-d*30.);
        float grieta=pow(1.-abs(fb(vec2(q.x*7.,uv.y*9.-t*.08))*2.-1.),12.);col+=fuego*grieta*(.6+.4*sin(t*1.3+q.x*4.))*smoothstep(0.,.25,d)*.9;}
      float cra=exp(-pow((q.x+.08)*8.,2.))*exp(-abs(uv.y-(hz+.25))*14.);col+=fuego*cra*(1.1+.3*sin(t*2.))*(1.+f);
      float col2=exp(-pow((q.x+.08)*(9.-f*3.),2.))*smoothstep(hz+.2,hz+.75,uv.y)*smoothstep(1.2,.3,uv.y)*fb(vec2(q.x*4.,uv.y*2.-t*.25));col+=fuego*col2*.55*(1.+f);
      if(uv.y<m2){col=vec3(.012,.006,.006)+fuego*.12*exp(-(m2-uv.y)*40.);}
      float lava=smoothstep(.16,.0,uv.y);float flujo=fb(vec2(q.x*3.+t*.05,uv.y*12.-t*.2));col=mix(col,fuego*(.5+flujo*1.1)+vec3(.25,.12,0.)*pow(flujo,3.)*2.,lava*smoothstep(.35,.65,flujo));
      col*=1.-.55*pow(length((uv-.5)*vec2(1.,.8)),2.2);col=pow(col,vec3(.92));gl_FragColor=vec4(col,1.);}`;
    const sh = (tipo, src) => { const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s); return s; };
    const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, vs)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
    g.useProgram(pr); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const lp = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(lp); g.vertexAttribPointer(lp, 2, g.FLOAT, false, 0, 0);
    const U = { r: g.getUniformLocation(pr, 'r'), t: g.getUniformLocation(pr, 't'), f: g.getUniformLocation(pr, 'f') };
    const o = { furia: desatado ? 1 : 0, fv: desatado ? 1 : 0, escala: 0.55 };
    o.medir = () => { const w = Math.max(1, Math.round(innerWidth * o.escala)), h = Math.max(1, Math.round(innerHeight * o.escala)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; g.viewport(0, 0, w, h); } };
    o.dibujar = (t) => { o.medir(); o.fv += (o.furia - o.fv) * 0.03; g.uniform2f(U.r, c.width, c.height); g.uniform1f(U.t, t); g.uniform1f(U.f, o.fv); g.drawArrays(g.TRIANGLES, 0, 3); };
    return o;
  }
  // foto épica opcional (si algún día se agrega mighty-fondo.webp): se ve encima del volcán con zoom lento
  const FOTO = window.MIGHTY_FOTO || '';   // ej. 'https://maplechito.github.io/highlight/mighty-fondo.webp' cuando exista una imagen épica de Gemini
  const foto = $('#mgFoto'); foto.onload = () => foto.classList.add('ok'); foto.onerror = () => foto.remove();

  // ---------- brasas y fuego del cursor (canvas 2D) ----------
  const bc = $('#mgBrasas'), bx = bc.getContext('2d'); const brasas = [];
  const medirB = () => { const d = Math.min(devicePixelRatio || 1, 2); bc.width = innerWidth * d; bc.height = innerHeight * d; bx.setTransform(d, 0, 0, d, 0, 0); };
  const brasa = (x, y, fuerte) => brasas.push({ x, y, vx: (Math.random() - 0.5) * (fuerte ? 1.6 : 0.5), vy: -(fuerte ? 0.8 + Math.random() * 1.8 : 0.3 + Math.random() * 0.9), v: 1, r: fuerte ? 1 + Math.random() * 2.4 : 0.6 + Math.random() * 1.8, h: Math.random() });
  function pintarBrasas() {
    bx.clearRect(0, 0, innerWidth, innerHeight);
    if (!quieto && brasas.length < (desatado ? 110 : 70) && Math.random() < 0.5) brasa(Math.random() * innerWidth, innerHeight + 5);
    bx.globalCompositeOperation = 'lighter';
    for (let i = brasas.length - 1; i >= 0; i--) {
      const p = brasas[i]; p.x += p.vx + Math.sin((p.y + p.h * 100) * 0.02) * 0.3; p.y += p.vy; p.v -= p.r > 2 ? 0.02 : 0.004;
      if (p.v <= 0 || p.y < -10) { brasas.splice(i, 1); continue; }
      const g = bx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4); const c = desatado && p.h > 0.7 ? '200,110,255' : p.h > 0.5 ? '255,190,80' : '255,90,20';
      g.addColorStop(0, `rgba(255,240,200,${p.v})`); g.addColorStop(0.3, `rgba(${c},${p.v * 0.8})`); g.addColorStop(1, `rgba(${c},0)`);
      bx.fillStyle = g; bx.beginPath(); bx.arc(p.x, p.y, p.r * 4, 0, 6.283); bx.fill();
    }
    bx.globalCompositeOperation = 'source-over';
  }

  let corriendo = false, t0 = performance.now(), ultimoF = 0;
  function bucle(ahora) {
    if (!corriendo) return; requestAnimationFrame(bucle);
    if (document.hidden || ahora - ultimoF < 30) return; ultimoF = ahora;
    if (gl && !quieto) gl.dibujar((ahora - t0) / 1000);
    pintarBrasas(); tipear(ahora); orbe(ahora);
  }

  // ---------- conversación con el puente ----------
  async function pedir(sub, extra, alEvento, signal) {
    const r = await fetch('/api/mighty', { method: 'POST', headers: cab(), signal, body: JSON.stringify({ chat: CHAT(), modo: 'mighty', sub, desatado, previo: historial.slice(-6), ...extra }) });
    if (!r.ok) { let j = {}; try { j = await r.json(); } catch { /* nada */ } throw new Error(j.error === 'clave' ? 'No tienes acceso.' : j.error || 'Mighty no contestó (' + r.status + ').'); }
    const lector = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { value, done } = await lector.read(); if (done) break;
      buf += dec.decode(value, { stream: true }); let k;
      while ((k = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, k).trim(); buf = buf.slice(k + 1); if (l) { try { alEvento(JSON.parse(l)); } catch { /* línea rara */ } } }
    }
    if (buf.trim()) { try { alEvento(JSON.parse(buf)); } catch { /* nada */ } }
  }
  const calentar = (sub) => { fetch('/api/calentar', { method: 'POST', headers: cab(), body: JSON.stringify({ chat: CHAT(), modo: 'mighty', sub, desatado }) }).catch(() => {}); };

  // ---------- 💬 chat con escritura pausada y fuego en el cursor ----------
  const hilo = $('#mgHilo'); let escribiendo = null, ctrl = null;
  const pegado = () => hilo.scrollHeight - hilo.scrollTop - hilo.clientHeight < 120;
  const abajo = () => { hilo.scrollTop = hilo.scrollHeight; };
  function burbuja(yo, html) { const d = document.createElement('div'); d.className = 'mgM ' + (yo ? 'yo' : 'ia'); d.innerHTML = html; hilo.appendChild(d); abajo(); return d; }
  // Tipeo: muestra el texto a un ritmo pausado (más rápido si se acumula mucho), con una llama como cursor
  function tipear(ahora) {
    const e = escribiendo; if (!e) return;
    const dt = Math.min(0.1, (ahora - (e.tAnt || ahora)) / 1000); e.tAnt = ahora;
    const falta = e.meta.length - e.vis; if (falta <= 0) { if (e.listo) terminarTipeo(); return; }
    const vel = quieto ? 2000 : 34 + falta * (e.listo ? 0.9 : 0.35);   // caracteres por segundo
    e.acum += vel * dt; const n = Math.floor(e.acum); if (n < 1) return; e.acum -= n;
    e.vis = Math.min(e.meta.length, e.vis + n);
    if (ahora - (e.tPint || 0) < 45 && e.vis < e.meta.length) return; e.tPint = ahora;
    const seguir = pegado();
    let html = md(e.meta.slice(0, e.vis), true);
    html = /(<\/(p|li|h\d|td|th|code|pre|blockquote)>\s*)+$/i.test(html) ? html.replace(/((<\/[a-z0-9]+>\s*)+)$/i, '<i class="mgCur"></i>$1') : html + '<i class="mgCur"></i>';
    e.el.innerHTML = html; if (seguir) abajo();
    const cur = e.el.querySelector('.mgCur');
    if (cur && !quieto) { const r = cur.getBoundingClientRect(); for (let i = 0; i < 2; i++) brasa(r.left + r.width / 2, r.top + 2, true); if (Math.random() < 0.12) sfx('mgChispa', { vol: 0.5 }); }
  }
  function terminarTipeo() {
    const e = escribiendo; escribiendo = null; e.el.classList.remove('escribe');
    e.el.innerHTML = md(e.meta, false) + acciones(e.meta, e.botones); historial.push({ yo: false, texto: e.meta.slice(0, 1500) });
    sfx('llega'); listoChat(); abajo();
  }
  function acciones(txt, botones = []) {
    const extra = (botones || []).map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.nombre || 'Abrir')}</a>`).join('');
    return `<div class="mgAcc" data-txt="${esc(txt.slice(0, 6000))}"><button data-a="copiar">📋 Copiar</button><button data-a="voz">🔊 Escuchar</button><button data-a="pdf">📄 Hazlo PDF</button><button data-a="fondo">🔥 Más a fondo</button>${extra}</div>`;
  }
  let audioMsg = null;
  hilo.addEventListener('click', async (ev) => {
    const b = ev.target.closest('.mgAcc button'); if (!b) return; const txt = b.parentElement.dataset.txt || '';
    if (b.dataset.a === 'copiar') { try { await navigator.clipboard.writeText(txt); aviso('Copiado.'); sfx('copiar'); } catch { aviso('No se pudo copiar.'); } }
    if (b.dataset.a === 'fondo') enviarChat('Ve más a fondo con lo último: profundiza, agrega ejemplos concretos y lo que se te haya quedado fuera.');
    if (b.dataset.a === 'pdf') { pestaña('pdf'); $('#mgTxtDoc').value = 'Convierte en un PDF completo y bien diseñado esto:\n\n' + txt.slice(0, 3000); $('#mgTxtDoc').focus(); }
    if (b.dataset.a === 'voz') {
      if (audioMsg) { audioMsg.pause(); const era = audioMsg.boton; audioMsg = null; era.classList.remove('on'); era.textContent = '🔊 Escuchar'; if (era === b) return; }
      b.textContent = '⏳ Preparando…';
      try { const r = await fetch('/api/voz', { method: 'POST', headers: cab(), body: JSON.stringify({ chat: CHAT(), texto: txt.slice(0, 2800), voz: 'mighty' }) }); const j = await r.json(); if (!j.url) throw 0;
        audioMsg = new Audio(j.url); audioMsg.boton = b; b.classList.add('on'); b.textContent = '⏹ Parar'; audioMsg.onended = () => { b.classList.remove('on'); b.textContent = '🔊 Escuchar'; audioMsg = null; }; await audioMsg.play();
      } catch { b.textContent = '🔊 Escuchar'; aviso('La voz no está disponible ahorita.'); }
    }
  });
  const listoChat = () => { $('#mgEnviar').textContent = '🔥'; $('#mgEnviar').classList.remove('parar'); ctrl = null; };
  async function enviarChat(texto) {
    texto = String(texto || '').trim(); if (!texto) return;
    if (ctrl || escribiendo) return aviso('Mighty sigue escribiendo. Espera o tócale ⏹.');
    $('#mgTxt').value = ''; ajustar($('#mgTxt'));
    burbuja(true, esc(texto).replace(/\n/g, '<br>')); historial.push({ yo: true, texto: texto.slice(0, 1500) });
    sfx('mgEnviar'); vibrar(12);
    const el = burbuja(false, `<div class="mgPiensa"><span class="orbe"></span><span>${desatado ? 'Mighty desatado está pensando…' : 'Mighty está pensando a fondo…'}</span></div>`); el.classList.add('escribe');
    const frases = ['Revisando cada dato…', 'Ordenando las ideas…', 'Forjando la respuesta…', 'Puliendo los detalles…'];
    let fi = 0; const tf = setInterval(() => { const s = el.querySelector('.mgPiensa span:last-child'); if (s) s.textContent = frases[fi++ % frases.length]; }, 2600);
    ctrl = new AbortController(); $('#mgEnviar').textContent = '⏹'; $('#mgEnviar').classList.add('parar');
    const e = { el, meta: '', vis: 0, acum: 0, listo: false, botones: [] }; let empezo = false;
    try {
      await pedir('chat', { texto }, (o) => {
        if (o.t === 'delta') { if (!empezo) { empezo = true; clearInterval(tf); escribiendo = e; } if (o.add != null) e.meta += o.add; else if (o.txt != null) e.meta = o.txt; }
        else if (o.t === 'fin') { clearInterval(tf); if (o.txt) e.meta = o.txt; e.botones = o.acciones || []; e.listo = true; if (!empezo) { empezo = true; escribiendo = e; } if (!e.meta) { escribiendo = null; el.innerHTML = '<em>(Lo paraste.)</em>'; listoChat(); } }
        else if (o.t === 'error') { clearInterval(tf); throw new Error(o.txt); }
      }, ctrl.signal);
      if (!e.listo) { e.listo = true; if (!empezo) { escribiendo = null; el.innerHTML = '<em>Se cortó. Intenta otra vez.</em>'; listoChat(); } }
    } catch (err) {
      clearInterval(tf); escribiendo = null; el.classList.remove('escribe');
      el.innerHTML = err.name === 'AbortError' ? (e.meta ? md(e.meta) : '<em>(Lo paraste.)</em>') : `<em>${esc(err.message || 'Algo falló.')}</em>`; sfx(err.name === 'AbortError' ? 'parar' : 'error'); listoChat();
    }
  }
  const ajustar = (t) => { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; };
  $('#mgTxt').addEventListener('input', (e) => ajustar(e.target));
  $('#mgTxt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); enviarChat(e.target.value); } });
  $('#mgForm').onsubmit = (e) => { e.preventDefault(); if (ctrl) { ctrl.abort(); fetch('/api/parar', { method: 'POST', headers: cab(), body: JSON.stringify({ chat: CHAT(), modo: 'mighty', desatado }) }).catch(() => {}); if (escribiendo) { escribiendo.listo = true; escribiendo.vis = escribiendo.meta.length; } return; } enviarChat($('#mgTxt').value); };
  const SUG = ['¿Por qué eres mejor que ChatGPT?', 'Explícame la relatividad como si fuera un videojuego', 'Hazme un plan de estudio para mi examen de mate', 'Resuelve paso a paso: 3x + 7 = 25', '¿Quién te encadenó?'];
  $('#mgSug').innerHTML = SUG.map((s) => `<button>${esc(s)}</button>`).join('');
  $('#mgSug').onclick = (e) => { const b = e.target.closest('button'); if (b) enviarChat(b.textContent); };

  // ---------- 📄 PDF: forja con fases, contador en vivo y tarjeta de descarga ----------
  let tipoDoc = '', forjando = null;
  $('#mgTipos').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tipoDoc = b.dataset.t; $('#mgTipos').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); sfx('modo'); };
  async function forjar(texto) {
    texto = String(texto || '').trim(); if (!texto) return aviso('Escribe de qué quieres el PDF.');
    if (forjando) return aviso('Ya estoy forjando uno. Espera tantito.');
    const docs = $('#mgDocs'); $('#mgTxtDoc').value = '';
    const yo = document.createElement('div'); yo.className = 'mgM yo'; yo.textContent = texto; docs.appendChild(yo);
    const c = document.createElement('div'); c.className = 'mgForja';
    c.innerHTML = `<div class="mgPiensa"><span class="orbe"></span><b>Forjando tu PDF…</b></div><div class="mgFases"><div data-f="piensa">Pensando la estructura</div><div data-f="escribe">Escribiendo el contenido</div><div data-f="arma">Portada, índice, gráficas y fotos</div><div data-f="listo">Listo para descargar</div></div><div class="mgBarra"><b></b></div><div class="mgCuenta"></div>`;
    docs.appendChild(c); docs.scrollTop = docs.scrollHeight;
    const fase = (f) => { let ya = true; c.querySelectorAll('.mgFases div').forEach((d) => { if (d.dataset.f === f) { ya = false; d.className = 'va'; } else d.className = ya ? 'ya' : ''; }); c.querySelector('.mgBarra b').style.width = ({ piensa: 10, escribe: 30, arma: 85, listo: 100 }[f] || 5) + '%'; };
    fase('piensa'); sfx('riser'); $('#mgForjar').disabled = true; forjando = new AbortController();
    const t1 = performance.now(); const reloj = setInterval(() => { const s = Math.round((performance.now() - t1) / 1000); c.querySelector('.mgCuenta').dataset.s = s; pintarCuenta(); }, 1000);
    let palabras = 0, seccion = '';
    const pintarCuenta = () => { const s = c.querySelector('.mgCuenta').dataset.s || 0; c.querySelector('.mgCuenta').textContent = `${s} s` + (palabras ? ` · ${palabras} palabras` : '') + (seccion ? ` · ✍️ ${seccion}` : ''); };
    try {
      await pedir('pdf', { texto, tipoDoc }, (o) => {
        if (o.t === 'plantilla') c.querySelector('b').textContent = `Forjando: ${o.tipo}`;
        if (o.t === 'progreso') { if (!palabras) fase('escribe'); palabras = o.palabras; seccion = o.seccion; c.querySelector('.mgBarra b').style.width = Math.min(80, 30 + palabras / 40) + '%'; pintarCuenta(); }
        if (o.t === 'fase' && o.fase === 'arma') { fase('arma'); sfx('carga'); }
        if (o.t === 'archivo') {
          fase('listo'); sfx('mgForja'); vibrar([20, 40, 30]);
          const kb = o.tam ? Math.max(1, Math.round(o.tam / 1024)) + ' KB' : '';
          c.innerHTML = `<div>${md(o.msg || 'Listo.')}</div><div class="mgArchivo"><span>📕</span><div><b>${esc(o.nombre)}</b><small>${[o.plantilla, o.palabras ? o.palabras + ' palabras' : '', kb, Math.round((o.ms || 0) / 1000) + ' s'].filter(Boolean).join(' · ')}</small></div></div><div class="mgAcc"><button data-otra="1">🎲 Otra versión</button></div>`;
          vistaPrevia(c, o, cab, CHAT);
          c.querySelector('[data-otra]').onclick = () => forjar('Hazlo otra vez con un enfoque y un diseño distintos: ' + texto);
          if (!quieto) { const r = c.getBoundingClientRect(); for (let i = 0; i < 40; i++) brasa(r.left + Math.random() * r.width, r.top + r.height * Math.random(), true); }
        }
        if (o.t === 'error') throw new Error(o.txt);
      }, forjando.signal);
    } catch (err) { c.innerHTML = `<em>${esc(err.message || 'No se pudo forjar el PDF.')}</em>`; sfx('error'); }
    clearInterval(reloj); forjando = null; $('#mgForjar').disabled = false; docs.scrollTop = docs.scrollHeight;
  }
  $('#mgFormDoc').onsubmit = (e) => { e.preventDefault(); forjar($('#mgTxtDoc').value); };


  // 🎨 Vista previa del PDF: páginas, 3 diseños y 🎬 Presentar (presentación animada)
  function vistaPrevia(caja, a, cabeceras, idChat) {
    const ds = (a.disenos && a.disenos.length ? a.disenos : [{ url: a.url, nombre: a.nombre, tam: a.tam, minis: [], paginas: 0 }]);
    let sel = 0;
    const w = document.createElement('div'); w.className = 'vp';
    w.innerHTML = `<div class="vpPags"></div>${ds.length > 1 ? '<div class="vpDis">' + ds.map((d, k) => `<button type="button" aria-pressed="${k === 0}" data-k="${k}">${d.minis[0] ? `<img src="${d.minis[0]}" alt="">` : ''}Diseño ${k + 1}</button>`).join('') + '</div>' : ''}<div class="vpAcc"><a class="ver" target="_blank" rel="noopener">👁 Ver</a><a class="si bajar" download>⬇ Bajar</a><button type="button" class="pres">🎬 Presentar</button></div>`;
    const pintar = () => {
      const d = ds[sel];
      w.querySelector('.vpPags').innerHTML = (d.minis || []).map((u) => `<img src="${u}" alt="página">`).join('') + (d.paginas > (d.minis || []).length ? `<small>+${d.paginas - d.minis.length} págs.</small>` : '');
      w.querySelector('.ver').href = d.url; w.querySelector('.bajar').href = d.url + '?bajar'; w.querySelector('.bajar').setAttribute('download', d.nombre);
      w.querySelectorAll('.vpDis button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.k === sel)));
    };
    w.addEventListener('click', async (e) => {
      const b = e.target.closest('.vpDis button'); if (b) { sel = +b.dataset.k; pintar(); try { window.SFX && SFX.play('modo'); } catch { /* nada */ } return; }
      const p = e.target.closest('.pres'); if (!p) return;
      p.textContent = '⏳ Armando…'; p.disabled = true;
      try {
        const r = await fetch('/api/presentar', { method: 'POST', headers: cabeceras(), body: JSON.stringify({ chat: idChat(), url: ds[sel].url }) }); const j = await r.json(); if (!j.ok) throw new Error(j.txt);
        const v = document.createElement('div'); v.className = 'vpShow';
        v.innerHTML = `<header><span>🎬 Presentación</span><a href="${j.url}?bajar" download style="color:#fff;text-decoration:none;padding:7px 10px">⬇</a><button type="button">✕ Cerrar</button></header><iframe sandbox="allow-scripts" allow="fullscreen" src="${j.url}" title="Presentación"></iframe>`;
        v.querySelector('button').onclick = () => v.remove(); document.body.appendChild(v); v.querySelector('iframe').focus();
      } catch (err) { alert(err.message || 'No se pudo armar la presentación.'); }
      p.textContent = '🎬 Presentar'; p.disabled = false;
    });
    caja.appendChild(w); pintar(); return w;
  }
  // ---------- 📞 llamada: voz grave, orbe de fuego que late con la voz ----------
  const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  let enLlamada = false, reco = null, escuchando = false, tLlam = 0, relojLl = 0, nivel = 0, analizador = null, colaAudio = [], sonando = null, ctrlLl = null, hablandoIA = false;
  const est = (t) => { $('#mgEst').textContent = t; };
  function conectarAnalizador(a) {
    try { const ctx = window.SFX && window.SFX.contexto(); if (!ctx) return; if (!analizador) { analizador = ctx.createAnalyser(); analizador.fftSize = 256; analizador.connect(ctx.destination); } ctx.createMediaElementSource(a).connect(analizador); } catch { /* sin análisis: el orbe late solo */ }
  }
  function siguienteAudio() {
    if (sonando || !colaAudio.length) return;
    const k = colaAudio.findIndex((x) => x.n === colaAudio.esperado); if (k < 0) return;
    const { url } = colaAudio.splice(k, 1)[0]; colaAudio.esperado++;
    if (!url) return siguienteAudio();
    const a = new Audio(url); sonando = a; conectarAnalizador(a); est('Mighty está hablando…'); hablandoIA = true;
    a.onended = a.onerror = () => { sonando = null; if (colaAudio.length) siguienteAudio(); else if (colaAudio.fin) finDeTurno(); };
    a.play().catch(() => { sonando = null; siguienteAudio(); });
  }
  function finDeTurno() { hablandoIA = false; if (!enLlamada) return; est(Reco ? 'Te escucho… (toca 🎤 si no)' : 'Escríbele abajo'); if (Reco) escuchar(); }
  async function decirleAMighty(texto, oculto) {
    texto = String(texto || '').trim(); if (!texto || !enLlamada) return;
    const tuyo = oculto ? '' : `<p style="opacity:.7">Tú: ${esc(texto)}</p>`;
    pararEscucha(); est('Mighty está pensando…'); $('#mgDicho').innerHTML = tuyo;
    colaAudio = []; colaAudio.esperado = 0; colaAudio.fin = false; ctrlLl = new AbortController(); if (!oculto) historial.push({ yo: true, texto });
    try {
      await pedir('llamada', { texto }, (o) => {
        if (o.t === 'delta') { const prev = $('#mgDicho').dataset.ia || ''; const nuevo = o.add != null ? prev + o.add : o.txt; $('#mgDicho').dataset.ia = nuevo; $('#mgDicho').innerHTML = `${tuyo}<p>${esc(nuevo)}</p>`; }
        if (o.t === 'audio') { colaAudio.push({ n: o.n, url: o.url }); siguienteAudio(); }
        if (o.t === 'fin') { colaAudio.fin = true; $('#mgDicho').dataset.ia = ''; historial.push({ yo: false, texto: o.txt }); if (!sonando && !colaAudio.length) finDeTurno(); else siguienteAudio(); }
        if (o.t === 'error') throw new Error(o.txt);
      }, ctrlLl.signal);
    } catch (err) { if (err.name !== 'AbortError') { est(err.message || 'Se cortó. Vuelve a intentar.'); sfx('error'); finDeTurno(); } }
  }
  function escuchar() {
    if (!Reco || !enLlamada || escuchando || hablandoIA) return;
    reco = new Reco(); reco.lang = 'es-MX'; reco.interimResults = true; reco.maxAlternatives = 1; let final = '';
    reco.onresult = (e) => { let t = ''; for (const r of e.results) { t += r[0].transcript; if (r.isFinal) final = t; } $('#mgDicho').innerHTML = `<p style="opacity:.7">Tú: ${esc(t)}</p>`; };
    reco.onend = () => { escuchando = false; $('#mgMic').classList.remove('on'); if (final) decirleAMighty(final); else if (enLlamada && !hablandoIA) est('Toca 🎤 para hablar'); };
    reco.onerror = (e) => { if (e.error === 'not-allowed') { est('Sin permiso del micrófono: escríbele abajo'); $('#mgPieLl').hidden = false; } };
    try { reco.start(); escuchando = true; $('#mgMic').classList.add('on'); } catch { /* ya escuchaba */ }
  }
  function pararEscucha() { try { reco && reco.abort(); } catch { /* nada */ } escuchando = false; $('#mgMic').classList.remove('on'); }
  function llamar() {
    if (enLlamada) return colgar();
    enLlamada = true; calentar('llamada'); const L = $('#mgLlam'); L.classList.add('conecta'); est('Llamando a Mighty…'); sfx('mgTono'); vibrar([30, 60, 30]);
    $('#mgLlamar').className = 'mgRed rojo'; $('#mgLlamar').textContent = '✆'; $('#mgLlamar').setAttribute('aria-label', 'Colgar'); $('#mgMic').hidden = !Reco; $('#mgPieLl').hidden = !!Reco;
    setTimeout(() => { if (!enLlamada) return; sfx('mgTono'); }, 1100);
    setTimeout(() => {
      if (!enLlamada) return; L.classList.remove('conecta'); sfx('conecta'); tLlam = Date.now();
      relojLl = setInterval(() => { const s = Math.floor((Date.now() - tLlam) / 1000); $('#mgReloj').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
      decirleAMighty('(Contestaste la llamada. Saluda en una o dos frases, con tu estilo.)', true);
    }, 2300);
  }
  function colgar() {
    enLlamada = false; pararEscucha(); try { ctrlLl && ctrlLl.abort(); } catch { /* nada */ } if (sonando) { sonando.pause(); sonando = null; } colaAudio = []; hablandoIA = false;
    clearInterval(relojLl); $('#mgReloj').textContent = ''; $('#mgLlam').classList.remove('conecta'); est('Llamada terminada'); sfx('cuelga'); vibrar(20);
    $('#mgLlamar').className = 'mgRed verde'; $('#mgLlamar').textContent = '📞'; $('#mgLlamar').setAttribute('aria-label', 'Llamar'); $('#mgMic').hidden = true; $('#mgPieLl').hidden = true;
  }
  $('#mgLlamar').onclick = llamar;
  $('#mgMic').onclick = () => { if (hablandoIA && sonando) { sonando.pause(); sonando = null; colaAudio = []; hablandoIA = false; } escuchando ? pararEscucha() : escuchar(); };
  $('#mgFormLl').onsubmit = (e) => { e.preventDefault(); const v = $('#mgTxtLl').value; $('#mgTxtLl').value = ''; decirleAMighty(v); };
  // orbe: plasma de fuego que crece con la voz
  const oc = $('#mgOrbeC'), ox = oc.getContext('2d'); const datos = new Uint8Array(128);
  function orbe(ahora) {
    if (!raiz.querySelector('.mgPanel[data-p=llamada]').classList.contains('on')) return;
    const d = Math.min(devicePixelRatio || 1, 2), W = oc.clientWidth * d, H = oc.clientHeight * d; if (!W) return; if (oc.width !== W) { oc.width = W; oc.height = H; }
    let v = 0; if (analizador && sonando) { analizador.getByteFrequencyData(datos); for (let i = 2; i < 40; i++) v += datos[i]; v /= 38 * 255; }
    else if (hablandoIA) v = 0.15 + 0.1 * Math.sin(ahora / 120); else if (escuchando) v = 0.08 + 0.05 * Math.sin(ahora / 200);
    nivel += (v - nivel) * 0.25; const t = ahora / 1000, cx = W / 2, cy = H / 2, R = W * 0.2 * (1 + nivel * 0.8);
    ox.clearRect(0, 0, W, H); ox.globalCompositeOperation = 'lighter';
    const halo = ox.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 2.2); halo.addColorStop(0, `rgba(255,120,30,${0.35 + nivel})`); halo.addColorStop(1, 'rgba(255,40,0,0)'); ox.fillStyle = halo; ox.fillRect(0, 0, W, H);
    for (let capa = 0; capa < 3; capa++) {
      ox.beginPath();
      for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2, ruido = Math.sin(a * (3 + capa) + t * (1.4 + capa * 0.6)) * 0.08 + Math.sin(a * 7 - t * 2.3) * 0.05 * (1 + nivel * 4); const r = R * (1 - capa * 0.18 + ruido); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? ox.lineTo(x, y) : ox.moveTo(x, y); }
      const g = ox.createRadialGradient(cx - R * 0.2, cy - R * 0.3, 0, cx, cy, R * 1.1); const furia = desatado && capa === 2;
      g.addColorStop(0, 'rgba(255,245,210,.95)'); g.addColorStop(0.35, furia ? 'rgba(200,110,255,.8)' : 'rgba(255,180,40,.75)'); g.addColorStop(1, 'rgba(255,50,10,.15)');
      ox.fillStyle = g; ox.fill();
    }
    ox.globalCompositeOperation = 'source-over';
  }


  // ---------- 💻 código: juegos y programas completos ----------
  const histCod = [], histHack = [], colaCod = [];
  let programando = null;
  const COD_SUG = ['🚀 Juego de naves con jefes', '🐍 Snake neón con power-ups', '🧱 Rompe bloques con niveles', '🧠 Memorama de emojis', '🏎️ Carreras esquivando coches', '🎯 Juego de reflejos', '🐍 Calculadora en Python', '🎮 Script de Roblox: puerta que se abre'];
  $('#mgCodSug').innerHTML = COD_SUG.map((x) => `<button>${esc(x)}</button>`).join('');
  $('#mgCodSug').onclick = (e) => { const b = e.target.closest('button'); if (b) programar('Hazme ' + b.textContent.replace(/^\S+\s/, '').toLowerCase()); };
  const quitarCodigo = (t, c) => { if (!c) return t; const m = [...t.matchAll(/```[^\n]*\n[\s\S]*?```/g)].sort((a, b) => b[0].length - a[0].length)[0]; return m ? t.replace(m[0], `\n> 💾 **${c.nombre}** · ${c.lineas} líneas de ${c.lenguaje}\n`) : t; };
  const verJuego = (url, nombre) => { $('#mgJuegoN').textContent = '🎮 ' + nombre; $('#mgJuegoF').src = url; $('#mgJuego').classList.add('on'); sfx('mgForja'); };
  $('#mgJuegoX').onclick = () => { $('#mgJuego').classList.remove('on'); $('#mgJuegoF').src = 'about:blank'; };
  $('#mgJuegoRe').onclick = () => { const f = $('#mgJuegoF'), u = f.src; f.src = 'about:blank'; setTimeout(() => { f.src = u; }, 60); };
  async function programar(texto) {
    texto = String(texto || '').trim(); if (!texto) return aviso('Describe el juego o programa.');
    if (programando) { colaCod.push(texto); $('#mgTxtCod').value = ''; aviso('📝 Anotado: Mighty lo aplica en cuanto termine.'); return; }
    const hiloC = $('#mgCod'); $('#mgTxtCod').value = '';
    const yo = document.createElement('div'); yo.className = 'mgM yo'; yo.textContent = texto; hiloC.appendChild(yo);
    histCod.push({ yo: true, texto: texto.slice(0, 1500) });
    const c = document.createElement('div'); c.className = 'mgM ia mgForja';
    c.innerHTML = `<div class="mgPiensa"><span class="orbe"></span><b>Mighty está programando…</b></div><div class="mgFases"><div data-f="plan">Planeando la arquitectura</div><div data-f="codigo">Escribiendo el código (en vivo 👇)</div><div data-f="cierre">Revisando y probando</div><div data-f="listo">Listo</div></div><div class="mgBarra"><b></b></div><div class="mgCuenta"></div><pre class="mgVivo"></pre><div class="mgPrevW"></div>`;
    hiloC.appendChild(c); hiloC.scrollTop = hiloC.scrollHeight;
    const fase = (f) => { let ya = true; c.querySelectorAll('.mgFases div').forEach((d) => { if (d.dataset.f === f) { ya = false; d.className = 'va'; } else d.className = ya ? 'ya' : ''; }); };
    fase('plan'); sfx('riser'); programando = new AbortController();
    const t1 = performance.now(); let lineas = 0, crudo = '', ultimaVista = 0, yaPrevia = false;
    // 👀 código en vivo: las últimas líneas mientras Mighty escribe, y el juego en cuanto el bloque se cierra
    const pintarVivo = () => {
      const m = crudo.match(/```([\w+#-]*)[^\n]*\n([\s\S]*?)(```|$)/); if (!m) return;
      const pre = c.querySelector('.mgVivo'); if (!pre) return;
      if (performance.now() - ultimaVista > 120) { ultimaVista = performance.now(); pre.textContent = m[2].split('\n').slice(-22).join('\n'); pre.insertAdjacentHTML('beforeend', '<i></i>'); }
      if (m[3] === '```' && !yaPrevia && (/html/i.test(m[1]) || /<html|<!doctype/i.test(m[2]))) {
        yaPrevia = true; const f = document.createElement('iframe'); f.className = 'mgPrev'; f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock'); f.title = 'Vista previa';
        f.srcdoc = m[2]; c.querySelector('.mgPrevW').append(Object.assign(document.createElement('small'), { textContent: '⚡ Ya puedes probarlo mientras Mighty termina de revisar:' }), f); sfx('mgForja'); vibrar(20);
      }
    };
    const reloj = setInterval(() => { c.querySelector('.mgCuenta').textContent = `${Math.round((performance.now() - t1) / 1000)} s` + (lineas ? ` · ${lineas} líneas` : ''); }, 1000);
    try {
      let fin = null;
      await pedir('codigo', { texto, previo: histCod.slice(-6) }, (o) => {
        if (o.t === 'progreso') { if (o.txt != null) crudo = o.txt; else if (o.add) crudo += o.add; pintarVivo(); lineas = o.lineas; fase(o.fase); c.querySelector('.mgBarra b').style.width = Math.min(92, 8 + lineas / 6) + '%'; if (o.fase === 'codigo' && Math.random() < 0.3) sfx('hack'); }
        else if (o.t === 'fin') fin = o;
        else if (o.t === 'error') throw new Error(o.txt);
      }, programando.signal);
      if (!fin || fin.parado) throw new Error('Se cortó. Intenta otra vez.');
      fase('listo'); sfx('mgForja'); vibrar([20, 40, 30]);
      const a = fin.archivo, txt = quitarCodigo(fin.txt || '', a);
      histCod.push({ yo: false, texto: txt.slice(0, 1500) });
      c.classList.remove('mgForja'); c.classList.add('mgCodCard');
      c.innerHTML = md(txt) + (a ? `<a class="mgArchivo" href="${esc(a.url)}?bajar" download="${esc(a.nombre)}"><span>${a.html ? '🎮' : '📄'}</span><div><b>${esc(a.nombre)}</b><small>${a.lineas} líneas · ${esc(a.lenguaje)} · ${Math.max(1, Math.round(a.tam / 1024))} KB · ${Math.round((fin.ms || 0) / 1000)} s</small></div></a>
        <div class="mgAcc">${a.html ? '<button data-c="jugar">▶ Jugar</button>' : ''}<button data-c="ver">👁 Ver código</button><button data-c="copiar">📋 Copiar</button><button data-c="mejora">🔧 Mejóralo</button></div>
        <div class="mgAviso2">🧹 Se borra solo de la compu en 24 h: descárgalo si lo quieres guardar.</div>` : '');
      if (a) {
        let codigo = null; const traer = async () => codigo ?? (codigo = await (await fetch(a.url)).text());
        c.querySelector('.mgAcc').onclick = async (ev) => {
          const b = ev.target.closest('button'); if (!b) return;
          if (b.dataset.c === 'jugar') verJuego(a.url, a.nombre);
          if (b.dataset.c === 'mejora') { $('#mgTxtCod').value = 'Mejora lo último que hiciste: '; $('#mgTxtCod').focus(); }
          try {
            if (b.dataset.c === 'copiar') { await navigator.clipboard.writeText(await traer()); aviso('Código copiado.'); sfx('copiar'); }
            if (b.dataset.c === 'ver') { let pre = c.querySelector('pre.mgVer'); if (pre) { pre.remove(); return; } pre = document.createElement('pre'); pre.className = 'mgVer'; pre.textContent = await traer(); c.querySelector('.mgAcc').after(pre); }
          } catch { aviso('El archivo ya no existe (duran 1 día).'); }
        };
        if (a.html) setTimeout(() => verJuego(a.url, a.nombre), 700);
      }
      if (!quieto) { const r = c.getBoundingClientRect(); for (let i = 0; i < 30; i++) brasa(r.left + Math.random() * r.width, r.top + r.height * Math.random(), true); }
    } catch (err) { c.classList.remove('mgForja'); c.innerHTML = `<em>${esc(err.name === 'AbortError' ? '(Lo paraste.)' : err.message || 'No se pudo programar.')}</em>`; sfx('error'); }
    clearInterval(reloj); programando = null; $('#mgProgramar').disabled = false; hiloC.scrollTop = hiloC.scrollHeight;
    if (colaCod.length) { const cambios = colaCod.splice(0); setTimeout(() => programar('Aplica estos cambios a lo último que hiciste y entrégalo completo: ' + cambios.join('; ')), 600); }
  }
  $('#mgFormCod').onsubmit = (e) => { e.preventDefault(); programar($('#mgTxtCod').value); };

  // ---------- 🕶️ hacking: terminal de hacker ético ----------
  const hiloH = $('#mgHack'); let hackeando = null;
  const HACK_SUG = [['🔎 Mis cuentas', '#cuentas'], ['🧩 Reto CTF', 'Dame un reto CTF nivel fácil para empezar'], ['🎣 ¿Es phishing?', ''], ['🔐 Probar contraseña', '#pass'], ['🐞 Revisar código', ''], ['📚 Enséñame', 'Enséñame cómo funciona un ataque de phishing y cómo defenderme'], ['🛡️ Blindar mis cuentas', 'Dame una checklist para blindar mis cuentas de Google, Instagram y Roblox'], ['🗺️ Ruta hacker', '¿Cómo empiezo a aprender ciberseguridad de forma legal? Dame una ruta']];
  $('#mgHackSug').innerHTML = HACK_SUG.map(([n, q]) => `<button data-q="${esc(q)}">${esc(n)}</button>`).join('');
  $('#mgHackSug').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; sfx('hack');
    if (b.dataset.q === '#pass') return probarPass();
    if (b.dataset.q === '#cuentas') return misCuentas();
    if (!b.dataset.q) { const t = b.textContent.includes('phishing') ? 'Analiza si esto es phishing:\n' : 'Busca vulnerabilidades en este código:\n'; $('#mgTxtHack').value = t; $('#mgTxtHack').focus(); return; }
    hackear(b.dataset.q);
  };
  async function hackear(texto) {
    texto = String(texto || '').trim(); if (!texto) return;
    if (hackeando) return aviso('Sigo en eso. Espera o tócale ⏹.');
    $('#mgTxtHack').value = '';
    const yo = document.createElement('div'); yo.className = 'mgM yo'; yo.textContent = texto; hiloH.appendChild(yo); histHack.push({ yo: true, texto: texto.slice(0, 1500) });
    const el = document.createElement('div'); el.className = 'mgM ia escribe'; el.innerHTML = '<span>&gt; conectando… </span><i class="mgCursor"></i>'; hiloH.appendChild(el); hiloH.scrollTop = hiloH.scrollHeight;
    sfx('hack'); hackeando = new AbortController(); $('#mgHackBtn').textContent = '⏹';
    let meta = '', vis = 0, listo = false, ultimoBip = 0;
    const tipo = () => { if (vis < meta.length) { vis = Math.min(meta.length, vis + Math.max(2, Math.ceil((meta.length - vis) / 25))); el.innerHTML = md(meta.slice(0, vis), true) + '<i class="mgCursor"></i>'; if (performance.now() - ultimoBip > 380) { ultimoBip = performance.now(); sfx('hack'); } if (hiloH.scrollHeight - hiloH.scrollTop - hiloH.clientHeight < 160) hiloH.scrollTop = hiloH.scrollHeight; } if (!listo || vis < meta.length) requestAnimationFrame(tipo); else { el.classList.remove('escribe'); el.innerHTML = md(meta); } };
    requestAnimationFrame(tipo);
    try {
      await pedir('hacking', { texto, previo: histHack.slice(-6) }, (o) => {
        if (o.t === 'delta') { if (o.add != null) meta += o.add; else if (o.txt != null) meta = o.txt; }
        else if (o.t === 'fin') { if (o.txt) meta = o.txt; }
        else if (o.t === 'error') throw new Error(o.txt);
      }, hackeando.signal);
      if (!meta) meta = '(sin respuesta)';
      histHack.push({ yo: false, texto: meta.slice(0, 1500) });
    } catch (err) { if (err.name !== 'AbortError') { meta = '⚠ ' + (err.message || 'Falló la conexión.'); sfx('error'); } else if (!meta) meta = '(cancelado)'; }
    listo = true; hackeando = null; $('#mgHackBtn').textContent = '⏎';
  }
  $('#mgFormHack').onsubmit = (e) => { e.preventDefault(); if (hackeando) { hackeando.abort(); fetch('/api/parar', { method: 'POST', headers: cab(), body: JSON.stringify({ chat: CHAT(), modo: 'mighty', desatado }) }).catch(() => {}); return; } hackear($('#mgTxtHack').value); };
  $('#mgTxtHack').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); $('#mgFormHack').requestSubmit(); } });

  // 🔐 Medidor de contraseñas: se calcula SOLO en el celular, nunca se manda a ningún lado
  const COMUNES = ['123456', 'password', 'contraseña', 'qwerty', '111111', 'abc123', 'iloveyou', 'teamo', 'admin', 'roblox', 'minecraft', 'futbol', 'america', '12345678', '000000', 'hola123', 'mexico'];
  function medirPass(p) {
    let pool = 0; if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/[0-9]/.test(p)) pool += 10; if (/[^a-zA-Z0-9]/.test(p)) pool += 33;
    let bits = p.length * Math.log2(pool || 1); const consejos = [];
    const baja = p.toLowerCase();
    if (COMUNES.some((c) => baja.includes(c))) { bits = Math.min(bits, 12); consejos.push('Trae una contraseña de las más usadas: es lo primero que prueban.'); }
    if (/(.)\1{2,}/.test(p)) { bits -= 8; consejos.push('Tiene caracteres repetidos seguidos.'); }
    if (/(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf)/i.test(p)) { bits -= 10; consejos.push('Tiene secuencias fáciles (1234, abcd, qwer…).'); }
    if (/(19|20)\d{2}/.test(p)) { bits -= 6; consejos.push('Parece tener un año: es fácil de adivinar.'); }
    if (p.length < 12) consejos.push('Usa 12 caracteres o más (mejor una frase de 4 palabras raras).');
    if (pool < 60) consejos.push('Mezcla mayúsculas, minúsculas, números y símbolos.');
    bits = Math.max(0, bits);
    const seg = Math.pow(2, bits) / 1e10 / 2;   // equipo potente probando 10 mil millones por segundo
    const t = seg < 1 ? 'al instante' : seg < 3600 ? Math.round(seg / 60) + ' minutos' : seg < 86400 * 2 ? Math.round(seg / 3600) + ' horas' : seg < 86400 * 365 * 2 ? Math.round(seg / 86400) + ' días' : seg < 86400 * 365 * 1e6 ? Math.round(seg / 86400 / 365).toLocaleString('es-MX') + ' años' : 'millones de años';
    const nivel = bits < 28 ? 0 : bits < 45 ? 1 : bits < 65 ? 2 : 3;
    return { bits: Math.round(bits), t, nivel, consejos };
  }
  function probarPass() {
    if (hiloH.querySelector('.mgPass')) return hiloH.querySelector('.mgPass input').focus();
    const d = document.createElement('div'); d.className = 'mgM ia mgPass';
    d.innerHTML = `<b>&gt; analizador_de_contraseñas.exe</b><small>🔒 Se revisa solo en tu celular: no se manda a ningún lado ni a Mighty.</small><input type="password" placeholder="Escribe una contraseña de prueba" autocomplete="off" autocapitalize="off" spellcheck="false"><label><input type="checkbox" style="width:auto"> mostrar</label><div class="mgMedidor"><b></b></div><div class="mgRes"></div><ul></ul><button type="button" style="align-self:flex-start">✕ Cerrar</button>`;
    hiloH.appendChild(d); hiloH.scrollTop = hiloH.scrollHeight;
    const inp = d.querySelector('input[type=password]'), COL = ['#ff3b30', '#ff9500', '#ffd60a', '#00ff7b'], NIV = ['MUY DÉBIL', 'DÉBIL', 'BUENA', 'FUERTE'];
    d.querySelector('input[type=checkbox]').onchange = (e) => { inp.type = e.target.checked ? 'text' : 'password'; };
    d.querySelector('button').onclick = () => { inp.value = ''; d.remove(); };
    inp.oninput = () => {
      const p = inp.value; if (!p) { d.querySelector('.mgRes').textContent = ''; d.querySelector('ul').innerHTML = ''; d.querySelector('.mgMedidor b').style.width = '0'; return; }
      const r = medirPass(p);
      const b = d.querySelector('.mgMedidor b'); b.style.width = Math.min(100, 10 + r.bits) + '%'; b.style.background = COL[r.nivel];
      d.querySelector('.mgRes').innerHTML = `<b style="color:${COL[r.nivel]}">${NIV[r.nivel]}</b> · ${r.bits} bits · se rompería en <b>${r.t}</b>`;
      d.querySelector('ul').innerHTML = (r.consejos.length ? r.consejos : ['Bien hecho. Úsala en un solo sitio y activa la verificación en dos pasos.']).map((x) => `<li>${esc(x)}</li>`).join('');
      if (Math.random() < 0.4) sfx('hack');
    };
    inp.focus();
  }

  // 🔎 Mis cuentas (Maigret): en qué sitios existe un usuario TUYO, para recuperar cuentas. Solo usuarios aprobados por el dueño.
  async function misCuentas() {
    if (hiloH.querySelector('.mgCuentas')) return hiloH.querySelector('.mgCuentas').scrollIntoView({ behavior: 'smooth' });
    const d = document.createElement('div'); d.className = 'mgM ia mgCuentas';
    d.innerHTML = `<b>&gt; mis_cuentas.exe <small>(Maigret)</small></b><small>Busca en cientos de sitios dónde existe tu usuario, para encontrar cuentas que olvidaste. Solo funciona con usuarios aprobados por el dueño, y cada búsqueda queda registrada.</small><div class="us"></div><div class="agr" hidden style="display:flex;gap:6px"><input type="text" placeholder="agrega un usuario tuyo" autocapitalize="off" spellcheck="false"><button type="button" class="go">＋</button></div><label style="font-size:12.5px"><input type="checkbox" class="comp"> búsqueda completa (3000 sitios, tarda ~10 min)</label><button type="button" class="go buscar" disabled>🔎 Buscar</button><div class="est" style="font-size:13px"></div><ol></ol><button type="button" class="cerrar" style="align-self:flex-start;background:none;border:1px solid rgba(80,170,255,.4);color:#cfe6ff;border-radius:8px;padding:5px 10px">✕ Cerrar</button>`;
    hiloH.appendChild(d); hiloH.scrollTop = hiloH.scrollHeight;
    let elegido = '', busq = null;
    const post = (o) => fetch('/api/maigret', { method: 'POST', headers: cab(), body: JSON.stringify({ chat: CHAT(), ...o }) });
    const pintar = (j) => {
      const us = j.usuarios || [];
      d.querySelector('.agr').hidden = !j.dueno; d.querySelector('.agr').style.display = j.dueno ? 'flex' : 'none';
      d.querySelector('.us').innerHTML = us.length ? us.map((u) => `<button data-u="${esc(u)}" class="${u === elegido ? 'on' : ''}">@${esc(u)}${j.dueno ? '<i data-x="1">✕</i>' : ''}</button>`).join('') : `<small>${j.dueno ? 'Agrega abajo tus usuarios (los de tus cuentas).' : 'El dueño todavía no aprueba usuarios para tu llave.'}</small>`;
      d.querySelector('.buscar').disabled = !elegido;
    };
    try { const r = await post({ ver: true }); const j = await r.json(); if (!r.ok) throw new Error(j.error); pintar(j); } catch (e) { d.querySelector('.est').textContent = '⚠ ' + (e.message || 'No se pudo cargar.'); }
    d.querySelector('.us').onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (e.target.dataset.x) { const r = await post({ quitar: b.dataset.u }); const j = await r.json(); if (elegido === b.dataset.u) elegido = ''; return pintar(j); }
      elegido = b.dataset.u; d.querySelectorAll('.us button').forEach((x) => x.classList.toggle('on', x === b)); d.querySelector('.buscar').disabled = false; sfx('hack');
    };
    d.querySelector('.agr .go').onclick = async () => { const i = d.querySelector('.agr input'); if (!i.value.trim()) return; const r = await post({ agregar: i.value }); const j = await r.json(); if (!r.ok) return aviso(j.error || 'Usuario inválido.'); elegido = i.value.trim().replace(/^@/, ''); i.value = ''; pintar(j); };
    d.querySelector('.cerrar').onclick = () => { if (busq) busq.abort(); d.remove(); };
    d.querySelector('.buscar').onclick = async () => {
      if (busq || !elegido) return;
      const ol = d.querySelector('ol'), est = d.querySelector('.est'), bt = d.querySelector('.buscar'); ol.innerHTML = ''; bt.disabled = true; bt.textContent = '⏳ Buscando…';
      busq = new AbortController(); let n = 0; sfx('riser');
      try {
        const r = await fetch('/api/maigret', { method: 'POST', headers: cab(), signal: busq.signal, body: JSON.stringify({ chat: CHAT(), usuario: elegido, completo: d.querySelector('.comp').checked }) });
        if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'No se pudo buscar.'); }
        const lector = r.body.getReader(), dec = new TextDecoder(); let buf = '';
        for (;;) {
          const { value, done } = await lector.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k;
          while ((k = buf.indexOf('\n')) >= 0) {
            const l = buf.slice(0, k).trim(); buf = buf.slice(k + 1); if (!l) continue; let o; try { o = JSON.parse(l); } catch { continue; }
            if (o.t === 'hallado') { n++; const li = document.createElement('li'); li.innerHTML = `<b>${esc(o.sitio)}</b> · <a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer">${esc(o.url.replace(/^https?:\/\//, '').slice(0, 60))}</a>`; ol.appendChild(li); sfx('hack'); }
            if (o.t === 'ping') est.textContent = `> escaneando… ${o.s} s · ${o.n} encontradas`;
            if (o.t === 'fin') { est.textContent = `✔ Terminó en ${Math.round(o.ms / 1000)} s: @${o.usuario} aparece en ${o.hallados.length} sitios. Ojo: puede haber cuentas de otras personas con el mismo usuario.`; sfx('mgForja'); }
            if (o.t === 'error') throw new Error(o.txt);
          }
        }
      } catch (e) { est.textContent = e.name === 'AbortError' ? '(cancelado)' : '⚠ ' + e.message; sfx('error'); }
      busq = null; bt.disabled = false; bt.textContent = '🔎 Buscar';
    };
  }

  // Lluvia de código de fondo (solo con la pestaña de hacking abierta)
  let lluviaOn = false;
  function lluvia() {
    const cv = $('#mgLluvia'), g = cv.getContext('2d'); if (!g) return;
    const r = cv.getBoundingClientRect(); cv.width = r.width; cv.height = r.height;
    const tam = 14, cols = Math.ceil(cv.width / tam), y = Array.from({ length: cols }, () => Math.random() * cv.height / tam);
    const paso = () => {
      if (!lluviaOn) return;
      g.fillStyle = 'rgba(0,6,2,.12)'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#00ff7b'; g.font = tam + 'px monospace';
      for (let i = 0; i < cols; i++) { g.fillText(String.fromCharCode(0x30A0 + Math.random() * 96 | 0), i * tam, y[i] * tam); if (y[i] * tam > cv.height && Math.random() > 0.975) y[i] = 0; y[i]++; }
      setTimeout(() => requestAnimationFrame(paso), 55);
    };
    paso();
  }
  // ---------- pestañas, mantenimiento y Desatar ----------
  function pestaña(p) {
    raiz.querySelectorAll('.mgTab[data-p]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === p)));
    raiz.querySelectorAll('.mgPanel').forEach((s) => s.classList.toggle('on', s.dataset.p === p));
    if (p !== 'llamada' && enLlamada) colgar();
    const eraLluvia = lluviaOn; lluviaOn = p === 'hacking' && !quieto; if (lluviaOn && !eraLluvia) requestAnimationFrame(lluvia);
    calentar(p);
  }
  raiz.querySelector('.mgTabs').onclick = (e) => {
    const b = e.target.closest('.mgTab'); if (!b) return;
    if (b.dataset.m) { sfx('denegado'); vibrar([30, 40, 30]); return aviso(`🔧 ${b.dataset.m}: en mantenimiento. Mighty lo está forjando.`); }
    if (azul && b.dataset.p !== 'hacking') { sfx('denegado'); vibrar([30, 40, 30]); return aviso('🔵 Tu llave azul solo abre 🕶️ Hacking.'); }
    sfx('modo'); pestaña(b.dataset.p);
  };
  $('#mgDesatar').onclick = () => {
    if (!dueno) return aviso('Solo el dueño puede desatar a Mighty.');
    desatado = !desatado; guardar('mg-desatado', desatado ? '1' : '0');
    if (desatado) {
      sfx('mgCadena'); setTimeout(() => sfx('mgRompe'), 380); vibrar([40, 60, 120]);
      raiz.classList.add('tiembla'); setTimeout(() => raiz.classList.remove('tiembla'), 600);
      const f = raiz.querySelector('.mgDestello'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
      if (!quieto) for (let i = 0; i < 90; i++) brasa(innerWidth / 2 + (Math.random() - 0.5) * 200, innerHeight * 0.45, true);
      aviso('🔥 Mighty DESATADO. Ahora sí presume sin freno.');
    } else { sfx('mgCadena'); aviso('⛓ Mighty vuelve a sus cadenas.'); raiz.querySelectorAll('.mgCadenas svg').forEach((s) => { s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }); }
    pintarEgo(); calentar('chat');
  };

  // ---------- abrir / cerrar ----------
  function abrir() {
    raiz.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    if (!gl && !quieto) gl = fondoGL(); else if (!gl && quieto) { gl = fondoGL(); if (gl) gl.dibujar(12); }
    if (FOTO && !foto.src && foto.isConnected) foto.src = FOTO;
    medirB(); pintarEgo(); corriendo = true; requestAnimationFrame(bucle);
    sfx('riser'); setTimeout(() => sfx('boom'), 900); try { window.SFX && window.SFX.play('drone'); } catch { /* nada */ }
    vibrar([15, 40, 25]);
    fetch('/api/yo', { method: 'POST', headers: cab(), body: '{}' }).then((r) => r.json()).then((j) => {
      dueno = !!j.dueno; azul = !dueno && !!j.azul; $('#mgDesatar').hidden = !dueno; raiz.classList.toggle('azul', azul);
      if (azul) { desatado = false; pintarEgo(); pestaña('hacking'); aviso('🔵 Llave azul: tienes el modo 🕶️ Hacking.', 3600); }
      else if (!dueno) aviso('⛓ Mighty sigue encadenado para ti: el dueño todavía no te da acceso.', 4200);
      else calentar('chat');
    }).catch(() => {});
  }
  function cerrar() {
    if (enLlamada) colgar(); if (ctrl) ctrl.abort(); lluviaOn = false; $('#mgJuegoX').click();
    raiz.classList.remove('on'); document.documentElement.style.overflow = ''; corriendo = false; sfx('pararDrone'); sfx('cerrar');
  }
  $('#mgCerrar').onclick = cerrar;
  addEventListener('resize', () => { if (raiz.classList.contains('on')) medirB(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && raiz.classList.contains('on')) cerrar(); });
  window.abrirMighty = abrir;
})();
