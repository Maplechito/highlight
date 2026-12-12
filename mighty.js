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
  // mueve SOLO el hilo que contiene al elemento (scrollIntoView también movía la ventana de Mighty y la dejaba trabada)
  const verEn = (el) => { if (!el) return; const h = el.closest('.mgHilo'); if (!h) return; h.scrollBy({ top: el.getBoundingClientRect().top - h.getBoundingClientRect().top - 8, behavior: 'smooth' }); };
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

  /* ---------- 🕷️ Araña: escenario grande (la hoja que lee), procesador y ventanita con el documento que se arma ---------- */
  .mgPanel[data-p="arana"]{position:relative;background:radial-gradient(ellipse at 50% -10%,rgba(124,58,237,.24),transparent 60%),radial-gradient(ellipse at 100% 100%,rgba(57,255,136,.07),transparent 55%),rgba(5,3,12,.93)}
  .mgPanel[data-p="arana"] .mgHilo,.mgPanel[data-p="arana"] .mgPie{position:relative;z-index:1}
  #mgAra [hidden]{display:none!important}
  .mgTela{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.4}
  .arTop{display:flex;align-items:center;gap:8px;flex:none}
  .arTop canvas{width:44px;height:36px;flex:none}
  .arTop h3{flex:1;margin:0;font-size:19px;letter-spacing:.16em;font-weight:900;color:#ede9fe;text-shadow:0 0 16px rgba(167,139,250,.8)}
  .arTop h3 b{color:#6dff7a;text-shadow:0 0 12px #6dff7a}
  .arModoBtn{display:flex;align-items:center;gap:6px;border:1px solid rgba(109,255,122,.45);background:rgba(10,30,18,.6);color:#d9ffe8;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
  .arModoBtn .arFl{transition:transform .25s}.arModoBtn[aria-expanded=true] .arFl{transform:rotate(180deg)}
  .arModo{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;flex:none;overflow:hidden;max-height:70px;transition:max-height .3s ease,opacity .25s,margin .3s}
  .arModo.cerrado{max-height:0;opacity:0;margin-top:-10px;pointer-events:none}
  .arModo button{display:flex;flex-direction:column;align-items:center;padding:7px 4px;border-radius:12px;border:1px solid rgba(167,139,250,.3);background:rgba(10,6,24,.75);color:#d8d2f5;font:inherit;cursor:pointer}
  .arModo button b{font-size:13px}.arModo button small{font-size:10.5px;opacity:.7}
  .arModo button[aria-pressed=true]{background:linear-gradient(135deg,#6d28d9,#059669);color:#fff;border-color:transparent;box-shadow:0 0 16px rgba(109,255,122,.35)}
  .arTaller{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 44%;grid-template-rows:minmax(340px,54vh) 38px 156px 46px;gap:8px;flex:none}
  .arTaller.trabajando{grid-template-rows:minmax(340px,54vh) 156px 46px}
  .arTaller.sinFmt{grid-template-rows:minmax(340px,54vh) 38px 156px}.arTaller.sinFmt.trabajando{grid-template-rows:minmax(340px,54vh) 156px}
  .arFmt{grid-column:1/3;display:flex;align-items:center;gap:6px;height:46px;padding:0 6px 0 10px;border-radius:12px;background:rgba(10,6,24,.88);border:1px solid rgba(167,139,250,.3);transition:border-color .3s,opacity .3s}
  .arFmt>span{font:800 11px system-ui,sans-serif;color:#c4b5fd;white-space:nowrap}
  @media (max-width:440px){.arFmt>span{display:none}.arFmt button{font-size:12px}}
  .arFmt button{flex:1;min-width:0;height:34px;border-radius:10px;border:1px solid rgba(167,139,250,.35);background:rgba(20,12,40,.8);color:#e9e5ff;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .2s,box-shadow .2s,opacity .3s}
  .arFmt button[aria-pressed=true]{background:linear-gradient(135deg,#6d28d9,#059669);border-color:transparent;color:#fff;box-shadow:0 0 14px rgba(109,255,122,.35)}
  .arFmt.pide{border-color:#6dff7a;animation:arPide 1s ease-in-out infinite}
  @keyframes arPide{50%{box-shadow:0 0 0 3px rgba(109,255,122,.35),0 0 26px rgba(109,255,122,.45)}}
  .arTaller.sinFmt .arFmt{display:none}
  .arTaller.trabajando .arFmt{pointer-events:none}.arTaller.trabajando .arFmt button:not([aria-pressed=true]){opacity:.3}
  .arTaller.trabajando .arFmt.pide{pointer-events:auto}.arFmt.pide button{opacity:1!important}
  .arTaller.trabajando .arLink{display:none}
  .arEsc{grid-column:1/3;position:relative;border-radius:14px;overflow:hidden;background:#000;border:1px solid rgba(109,255,122,.22)}
  .arCamino{position:absolute;inset:0;overflow:hidden;background:#000}
  .arRiel{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;align-items:center;gap:30px;padding:18px 0 340px;will-change:transform}
  .arPg{position:relative;flex:none;width:calc(100% - 22px);border-radius:4px;background:#050505;box-shadow:0 0 0 1px rgba(255,255,255,.08);opacity:.5;transition:opacity .5s,box-shadow .5s;overflow:hidden;animation:arPop .4s ease-out}
  .arPg.img{aspect-ratio:.773}
  .arPg.on{opacity:1;box-shadow:0 0 0 1px rgba(109,255,122,.55),0 0 26px rgba(109,255,122,.18)}
  .arPg.leida{opacity:.5}
  .arPg.img::before{content:'';position:absolute;inset:0;background:var(--img) center/cover no-repeat;filter:invert(.93) hue-rotate(180deg) contrast(1.15) brightness(.9)}
  .arPg.txt{padding:16px 16px 28px;color:#a3a3a3;font-size:11.5px;line-height:1.75;text-align:justify;hyphens:auto}
  .arPg.txt h6{margin:0 0 10px;font-size:14px;line-height:1.3;color:#e5e5e5;text-align:center}
  .arMini{height:120px;margin:-16px -16px 12px;background:center/cover no-repeat;filter:invert(.93) hue-rotate(180deg)}
  .arW{border-radius:2px;transition:background .25s,color .25s,box-shadow .25s}
  .arPg.txt .arW.on{background:#6dff7a;color:#031a08;box-shadow:0 0 8px #6dff7a}
  .arPg.txt .arW.mor{outline:1px solid #b48cff;color:#e9dcff}
  .arPg.txt.leida .arW.on{background:transparent;color:#6dff7a;box-shadow:none;outline:1px solid rgba(109,255,122,.7)}
  .arW.caja{position:absolute;z-index:1}.arW.caja.on{background:#6dff7a;box-shadow:0 0 8px #6dff7a}.arW.caja.mor{box-shadow:0 0 0 1px #b48cff}
  .arPg.leida .arW.caja.on{background:transparent;box-shadow:0 0 0 1px #6dff7a}
  .arPg em{position:absolute;right:8px;top:6px;z-index:2;font-style:normal;font:800 9px ui-monospace,Consolas,monospace;color:#9dffc4;opacity:.8}
  .arProcT{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:6;max-width:88%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:800 11px ui-monospace,Consolas,monospace;color:#d9ffe0;background:#070707;border:1px solid rgba(109,255,122,.55);padding:3px 12px;border-radius:999px;box-shadow:0 0 14px rgba(109,255,122,.2)}
  .arTaller:not(.trabajando) .arProcT{display:none}
  .arStop{position:absolute;right:8px;top:8px;z-index:6;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.6);color:#fff;border-radius:9px;padding:3px 10px;font:inherit;font-size:11.5px;cursor:pointer}
  .arBarra{position:absolute;left:0;bottom:0;height:3px;width:0;z-index:6;background:linear-gradient(90deg,#6d28d9,#6dff7a);box-shadow:0 0 10px #6dff7a;transition:width .5s}
  .arEntrada{position:absolute;inset:0;background:linear-gradient(#fdfcff,#f1effa);color:#221c3a;transition:box-shadow .2s}
  .arEntrada.sobre{box-shadow:inset 0 0 0 3px #6dff7a}
  .arInvita{position:absolute;inset:0 0 44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:18px;text-align:center;pointer-events:none;color:#4c4470;transition:opacity .2s}
  .arInvita i{font-style:normal;font-size:44px;filter:drop-shadow(0 4px 8px rgba(91,33,182,.3))}.arInvita b{font-size:18px;line-height:1.25;color:#2e1065}.arInvita small{font-size:12.5px;line-height:1.4;opacity:.8;max-width:280px}
  .arEntrada.lleno .arInvita{opacity:0}
  .arEntrada textarea{position:absolute;left:0;right:0;top:0;bottom:44px;width:100%;height:auto;max-height:none;min-height:0;box-sizing:border-box;border:none;background:transparent;resize:none;outline:none;padding:14px;font:14px/1.5 system-ui,sans-serif;color:#221c3a}
  .arHerr{position:absolute;left:0;right:0;bottom:0;height:44px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:6px;border-top:1px solid #e6e2f3;background:rgba(255,255,255,.75)}
  .arIco{position:relative;overflow:hidden;flex:none;display:inline-flex;align-items:center;justify-content:center;width:34px;height:30px;border-radius:9px;background:#ede9fe;font-size:15px;cursor:pointer}
  .arIco input{position:absolute;inset:0;opacity:0;cursor:pointer}
  .arChips{display:flex;gap:5px;overflow-x:auto;flex:1;min-width:0;scrollbar-width:none}
  .arChip{flex:none;display:flex;align-items:center;gap:4px;max-width:170px;padding:3px 4px 3px 7px;border-radius:999px;background:#f5f3ff;border:1px solid #ddd6fe;color:#2e1065;font-size:11px;animation:arPop .35s cubic-bezier(.2,1.6,.4,1)}
  .arChip img{width:18px;height:18px;border-radius:5px;object-fit:cover}.arChip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .arChip button{flex:none;border:none;background:#ddd6fe;color:#4c1d95;border-radius:50%;width:17px;height:17px;font-size:9px;cursor:pointer}
  @keyframes arPop{from{transform:scale(.4);opacity:0}}
  .arLink{grid-column:1/3;display:flex;align-items:center;gap:6px;height:38px;padding:0 4px 0 10px;border-radius:12px;background:rgba(10,6,24,.88);border:1px solid rgba(109,255,122,.3)}
  .arLink input{flex:1;min-width:0;border:none;background:transparent;color:#e8fff1;font:inherit;font-size:13px;outline:none}
  .arLink button{border:none;background:linear-gradient(135deg,#6d28d9,#059669);color:#fff;border-radius:9px;width:30px;height:30px;font-weight:900;cursor:pointer}
  .arProc{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,rgba(6,20,12,.92),rgba(4,8,14,.92));border:1px solid rgba(109,255,122,.25);box-shadow:inset 0 0 24px rgba(109,255,122,.08)}
  .arProc small{position:absolute;left:10px;top:7px;font:800 9.5px ui-monospace,Consolas,monospace;letter-spacing:.12em;color:#9dffc4;opacity:.75}
  .arHoja{position:relative;border-radius:10px;background:linear-gradient(#fdfcff,#f1effa);color:#221c3a;box-shadow:0 8px 24px rgba(0,0,0,.5),0 0 0 1px rgba(167,139,250,.3);overflow:hidden;cursor:zoom-in;transition:box-shadow .2s}
  .arHoja.come{box-shadow:0 0 0 2px #6dff7a,0 0 22px rgba(109,255,122,.45)}
  .arTaller.sinFmt .arHoja.grande{bottom:164px}
  .arHoja.grande{position:absolute;left:0;right:0;top:0;bottom:218px;z-index:8;cursor:zoom-out;animation:arPop .25s ease-out}
  .arDocT{position:absolute;left:0;right:0;top:0;height:20px;display:flex;align-items:center;justify-content:space-between;padding:0 8px;font:800 9.5px system-ui,sans-serif;color:#5b21b6;background:rgba(237,233,254,.92);border-bottom:1px solid #e6e2f3;z-index:1}
  .arDocT small{font-weight:600;opacity:.7}
  .arDocT small.vivo{opacity:1;color:#059669}.arDocT small.vivo::before{content:'';display:inline-block;width:6px;height:6px;margin-right:4px;border-radius:50%;background:#10b981;box-shadow:0 0 6px #10b981;animation:arCursor 1s steps(1) infinite}
  .arDoc .tn{animation:arTinta 1.1s cubic-bezier(.2,.8,.2,1) both}
  @keyframes arTinta{0%{opacity:0;filter:blur(5px);color:var(--ac2);text-shadow:0 0 12px rgba(109,255,122,.95)}55%{opacity:1;filter:blur(0);color:var(--ac2);text-shadow:0 0 6px rgba(109,255,122,.5)}100%{opacity:1}}
  .arMedidor{position:relative;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;padding:10px 12px 22px;border-radius:12px;background:rgba(0,0,0,.38);margin-bottom:8px}
  .arMedidor b{font-size:28px;color:#fff;line-height:1}.arMedidor span{font-weight:800;color:#e9dcff}
  .arMedidor i{position:absolute;left:12px;right:12px;bottom:9px;height:6px;border-radius:3px;background:linear-gradient(90deg,#22c55e,#eab308,#ef4444)}
  .arMedidor i::after{content:'';position:absolute;top:-4px;left:var(--p);width:3px;height:14px;background:#fff;border-radius:2px;box-shadow:0 0 8px #fff;transform:translateX(-50%);transition:left 1.2s cubic-bezier(.2,.8,.2,1)}
  .arRastros{margin:0 0 8px;font-size:12.5px;color:#fde68a}
  .arRep{margin-top:6px;font-size:13px}.arRep summary{cursor:pointer;font-weight:800;color:#c4b5fd}.arRep>div{max-height:300px;overflow:auto}
  .arCorregir{margin-top:10px;width:100%;border:none;border-radius:12px;padding:11px;font:inherit;font-weight:900;font-size:14px;color:#fff;background:linear-gradient(135deg,#6d28d9,#059669);cursor:pointer;box-shadow:0 0 18px rgba(109,255,122,.3)}
  .arPres{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 8px;padding:11px 12px;border-radius:12px;background:linear-gradient(135deg,rgba(109,40,217,.55),rgba(5,150,105,.45));border:1px solid rgba(109,255,122,.45);color:#fff;font:inherit;text-align:left;cursor:pointer;box-shadow:0 0 18px rgba(109,255,122,.2)}
  .arPres b{display:block}.arPres small{opacity:.8}.arPres a{margin-left:auto;color:#fff;text-decoration:none;font-size:18px;padding:4px 8px}
  .arWord.top{margin:0 0 8px;background:rgba(43,87,154,.45);box-shadow:0 0 18px rgba(96,165,250,.3)}
  .arDoc{position:absolute;inset:20px 0 0 0;overflow-y:auto;padding:8px 9px 20px;font:8.5px/1.45 system-ui,"Segoe UI",sans-serif;color:#221c3a;scrollbar-width:none;--ac:#5b21b6;--ac2:#059669}
  .arHoja.grande .arDoc{font-size:12.5px;padding:14px 16px 34px}
  .arDoc.serif{font-family:Georgia,"Times New Roman",serif}
  .arDoc h1,.arDoc h2,.arDoc h3,.arDoc h4{color:var(--ac);line-height:1.2;margin:.7em 0 .3em}
  .arDoc h1{font-size:1.45em;border-bottom:2px solid var(--ac2);padding-bottom:2px}.arDoc h2{font-size:1.22em}.arDoc h3,.arDoc h4{font-size:1.06em}
  .arDoc p,.arDoc li{margin:.25em 0}.arDoc ul,.arDoc ol{padding-left:1.4em;margin:.3em 0}
  .arDoc blockquote{margin:.4em 0;padding:.3em .7em;border-left:3px solid var(--ac);background:rgba(91,33,182,.07);border-radius:0 6px 6px 0}
  .arDoc pre,.arDoc code{white-space:pre-wrap;font-size:.92em;background:#f1effa;border-radius:5px}
  .arDoc .arEspera{color:#8b83ad;text-align:center;margin-top:28%;font-size:10px}
  .arDoc .cur{display:inline-block;width:.55em;height:1.05em;background:var(--ac2);vertical-align:-2px;animation:arCursor 1s steps(1) infinite}
  @keyframes arCursor{50%{opacity:0}}
  .arDoc.teje::after{content:'🕸️ Tejiendo tu diseño…';position:sticky;bottom:-20px;display:block;margin:10px -9px -20px;padding:5px;text-align:center;font:800 10px system-ui;color:#fff;background:linear-gradient(90deg,#6d28d9,#059669,#6d28d9);background-size:200% 100%;animation:arBrillo 1.2s linear infinite}
  @keyframes arBrillo{to{background-position:-200% 0}}
  .arCv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7}
  .arVuela{position:absolute;z-index:9;pointer-events:none;font-size:12px;font-weight:800;color:#031a08;background:#6dff7a;padding:3px 9px;border-radius:8px;box-shadow:0 0 18px rgba(109,255,122,.8);white-space:nowrap}
  .arRes{display:flex;flex-direction:column;gap:8px;flex:none}.arRes:empty{display:none}
  .arResC{padding:10px 12px;border-radius:16px;background:rgba(7,4,16,.88);border:1px solid rgba(109,255,122,.3);animation:mgEntra .4s ease-out}
  .arWord{display:flex;align-items:center;gap:10px;margin-top:8px;padding:9px 12px;border-radius:12px;background:rgba(43,87,154,.25);border:1px solid rgba(96,165,250,.4);color:#dbeafe;text-decoration:none;font-size:13px}
  .arWord b{display:block}.arWord small{opacity:.75}
  .arNueva{align-self:center;border:1px solid rgba(109,255,122,.45);background:rgba(10,30,18,.6);color:#d9ffe8;border-radius:999px;padding:8px 16px;font:inherit;font-weight:800;font-size:13px;cursor:pointer}
  .mgPanel[data-p="arana"] .mgForm textarea{background:rgba(10,6,24,.9);border-color:rgba(109,255,122,.35);color:#f1edff}
  .mgPanel[data-p="arana"] .mgBtn{background:linear-gradient(135deg,#6d28d9,#059669);color:#fff;box-shadow:0 0 22px rgba(109,255,122,.35)}
  .mgEscoba{flex:none;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.35);color:#fff;border-radius:12px;height:30px;min-width:34px;padding:0 8px;font:inherit;font-size:14px;font-weight:800;cursor:pointer;transition:.2s}
  .mgEscoba.seguro{background:#e11d48;border-color:#fb7185;font-size:12px;box-shadow:0 0 16px rgba(225,29,72,.6);animation:mgTiembla .25s 2}
  @keyframes mgTiembla{25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
  .mgBarre{position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden}
  .mgBarre i{position:absolute;top:42%;left:-120px;font-style:normal;font-size:84px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6));animation:mgBarrer 1.1s cubic-bezier(.5,0,.5,1) forwards}
  .mgBarre b{position:absolute;width:6px;height:6px;border-radius:50%;background:rgba(220,200,170,.8);animation:mgPolvo .9s ease-out forwards}
  @keyframes mgBarrer{0%{transform:translateX(0) rotate(-25deg)}20%{transform:translateX(25vw) rotate(20deg)}40%{transform:translateX(45vw) rotate(-20deg)}60%{transform:translateX(65vw) rotate(20deg)}80%{transform:translateX(85vw) rotate(-20deg)}100%{transform:translateX(calc(100vw + 140px)) rotate(10deg)}}
  @keyframes mgPolvo{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
  .mgHilo.barrido>*:not(.mgIntro){animation:mgSeVa .6s ease-in forwards}
  @keyframes mgSeVa{to{transform:translateX(110%) rotate(4deg);opacity:0}}
  .mgMusica{position:relative;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.35);color:#fff;border-radius:12px;height:30px;padding:0 10px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
  #mgAvisos.on{border-color:#22c55e;box-shadow:0 0 12px rgba(34,197,94,.45)}
  /* 🎵 reproductor (YouTube oficial): panel grande o mini reproductor flotante */
  .mgRep{position:fixed;z-index:70;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(430px,94vw);max-height:80vh;display:none;flex-direction:column;gap:8px;padding:10px;border-radius:18px;background:rgba(8,6,18,.96);border:1px solid rgba(34,211,238,.4);box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 30px rgba(34,211,238,.18);color:#eef;font:14px/1.4 system-ui,'Segoe UI',sans-serif;backdrop-filter:blur(10px)}
  .mgRep.on{display:flex}.mgRep.enPanel{transform:none;max-height:none;border-radius:16px;box-shadow:none}.mgRep.enPanel .rpLista{max-height:none;flex:1}.mgRep.enPanel [data-a=min],.mgRep.enPanel [data-a=cerrar]{display:none}
  .rpCab{display:flex;align-items:center;gap:6px}.rpCab b{flex:1;font-size:15px}.rpCab button,.rpCtl button{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;border-radius:10px;height:32px;min-width:36px;font:inherit;cursor:pointer}
  .rpVid{position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000 center/cover no-repeat}.rpVid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  .rpVid:not(.con)::after{content:'🎵 Busca una canción abajo';position:absolute;inset:0;display:grid;place-items:center;color:#8be9fd;font-weight:800}
  .rpAhora{display:flex;flex-direction:column;min-width:0}.rpTit{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rpAhora small{opacity:.7}
  .rpCtl{display:flex;gap:6px;justify-content:center}.rpCtl button{flex:1;height:38px;font-size:16px}
  .rpBus{display:flex;gap:6px}.rpBus input{flex:1;min-width:0;height:38px;border-radius:11px;border:1px solid rgba(34,211,238,.4);background:rgba(0,0,0,.45);color:#fff;padding:0 12px;font:inherit;outline:none}.rpBus button{border:none;border-radius:11px;width:44px;background:linear-gradient(135deg,#0891b2,#7c3aed);color:#fff;font-size:16px;cursor:pointer}
  .rpLista{overflow-y:auto;min-height:0;display:flex;flex-direction:column;gap:5px;max-height:34vh}.rpLista:empty{display:none}
  .rpItem{display:flex;align-items:center;gap:8px;padding:5px;border-radius:10px;background:rgba(255,255,255,.05);cursor:pointer;text-align:left;border:none;color:inherit;font:inherit;width:100%}
  .rpItem img{width:64px;height:36px;object-fit:cover;border-radius:6px;flex:none}.rpItem span{flex:1;min-width:0;font-size:12.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.rpItem small{opacity:.6;font-size:11px}
  .rpItem i{font-style:normal;flex:none;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:2px 8px}.rpItem.sonando{background:rgba(34,211,238,.18);outline:1px solid rgba(34,211,238,.5)}
  .rpHack{display:flex;align-items:center;gap:8px;font-size:12.5px;opacity:.85}
  .mgRep.mini{left:auto;right:10px;transform:none;width:224px;padding:6px;gap:5px;bottom:calc(86px + env(safe-area-inset-bottom))}
  .mgRep.mini .rpBus,.mgRep.mini .rpLista,.mgRep.mini .rpHack,.mgRep.mini .rpCab b{display:none}.mgRep.mini .rpCab{order:3}.mgRep.mini .rpCtl button{height:30px;font-size:14px}.mgRep.mini .rpAhora{font-size:12px}
  .mgMusica .eq{display:inline-flex;gap:2px;align-items:flex-end;height:12px}.mgMusica .eq u{width:3px;height:3px;background:#22d3ee;text-decoration:none;border-radius:1px}
  .mgMusica[aria-pressed=true]{border-color:#22d3ee;box-shadow:0 0 14px rgba(34,211,238,.45)}
  .mgMusica[aria-pressed=true] .eq u{animation:mgEq .5s ease-in-out infinite alternate}.mgMusica .eq u:nth-child(2){animation-delay:.15s!important}.mgMusica .eq u:nth-child(3){animation-delay:.3s!important}
  @keyframes mgEq{to{height:12px}}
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
    <div class="mgTop"><h2 class="mgTitulo">MIGHTY</h2><span class="mgEstado" id="mgEstado">⛓ Encadenado</span><button class="mgEscoba" id="mgEscoba" title="Escoba: borra todo el chat y lo que generó">🧹</button><button class="mgEscoba" id="mgAvisos" title="Avisos: te aviso cuando Mighty termine">🔕</button><button class="mgMusica" id="mgMusica" aria-pressed="false" title="Música"><span class="eq"><u></u><u></u><u></u></span>🎵</button>
      <button class="mgX" id="mgCerrar" aria-label="Cerrar Mighty">✕</button></div>
    <div class="mgEgo">Ego <i><b></b></i><span id="mgEgoN">38%</span><button class="mgSwitch" id="mgDesatar" hidden aria-pressed="false" title="Solo el dueño"><u></u>Desatar</button></div>
    <div class="mgTabs" role="tablist">
      <button class="mgTab" data-p="chat" aria-pressed="true">💬 Chat</button>
      <button class="mgTab" data-p="pdf" aria-pressed="false">📄 PDF</button>
      <button class="mgTab" data-p="llamada" aria-pressed="false">📞 Llamada</button>
      <button class="mgTab" data-p="codigo" aria-pressed="false">💻 Código</button>
      <button class="mgTab" data-p="hacking" aria-pressed="false">🕶️ Hacking</button>
      <button class="mgTab" data-p="musica" aria-pressed="false">🎵 Música</button>
      <button class="mgTab" data-p="arana" aria-pressed="false">🕷️ Araña</button>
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
    <section class="mgPanel" data-p="musica"></section>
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

    <section class="mgPanel" data-p="arana">
      <canvas class="mgTela" id="mgTela"></canvas>
      <div class="mgHilo" id="mgAra">
        <div class="arTop"><canvas id="arLogo" width="176" height="144"></canvas><h3>ARA<b>Ñ</b>A</h3><button type="button" class="arModoBtn" id="arModoBtn" aria-expanded="false" aria-controls="arModo"><span class="arModoL">📝 Resumir</span><span class="arFl">▾</span></button></div>
        <div class="arModo cerrado" id="arModo"><button type="button" data-a="resumir" aria-pressed="true"><b>📝 Resumir</b><small>Con tu estilo</small></button><button type="button" data-a="resolver" aria-pressed="false"><b>✅ Resolver</b><small>Hojas y tareas</small></button><button type="button" data-a="analizar" aria-pressed="false"><b>🤖 Analizar IA</b><small>¿Lo hizo una IA?</small></button></div>
        <div class="arTaller" id="arTaller">
          <div class="arEsc" id="arEsc">
            <div class="arCamino" id="arCamino" hidden><div class="arRiel" id="arRiel"></div></div>
            <div class="arEntrada" id="arEntrada">
              <div class="arInvita"><i>📄</i><b>Pon aquí lo que quieres procesar</b><small>Pega tu texto aquí, o sube con 📎 tu PDF, Word, libro, foto de hoja o video</small></div>
              <textarea id="arPega" aria-label="Texto que quieres procesar"></textarea>
              <div class="arHerr"><label class="arIco" title="Subir archivos">📎<input type="file" id="arFile" multiple accept=".pdf,.docx,.pptx,.epub,.txt,.md,image/*,video/*,audio/*,.mkv,.opus"></label><label class="arIco" title="Tomar foto de una hoja">📷<input type="file" id="arCam" accept="image/*" capture="environment"></label><div class="arChips" id="arChips"></div></div>
            </div>
            <span class="arProcT" id="arProcT">🕷️ Esperando qué leer</span>
            <button type="button" class="arStop" id="arStop" hidden>⏹ Parar</button>
            <div class="arBarra" id="arBarra"></div>
          </div>
          <div class="arLink"><span>🔗</span><input id="arUrl" type="url" inputmode="url" placeholder="Pega un link (YouTube, página…)"><button type="button" id="arUrlBtn" aria-label="Agregar enlace">＋</button></div>
          <div class="arProc" id="arProc"><small>PROCESADOR</small></div>
          <div class="arHoja" id="arHoja" title="Toca para agrandar"><div class="arDocT">📄 Tu documento <small id="arDocN">toca para ver</small></div><div class="arDoc" id="arDoc"><p class="arEspera">📄 Aquí se va a ir armando tu documento</p></div></div>
          <div class="arFmt" id="arFmt"><span>Formato:</span><button type="button" data-f="word" aria-pressed="false">📘 Word</button><button type="button" data-f="pdf" aria-pressed="false">📕 PDF</button><button type="button" data-f="presentacion" aria-pressed="false">🎬 Presentación</button></div>
          <canvas class="arCv" id="arCv"></canvas>
        </div>
        <div class="arRes" id="arRes"></div>
      </div>
      <div class="mgPie"><form class="mgForm" id="mgFormAra"><textarea id="arTxt" rows="1" placeholder="Instrucción opcional: ej. resumen de 2 páginas"></textarea><button class="mgBtn" id="arSoltar">🕷️ Soltar</button></form></div>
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
    w.innerHTML = `<div class="vpPags"></div>${ds.length > 1 ? '<div class="vpDis">' + ds.map((d, k) => `<button type="button" aria-pressed="${k === 0}" data-k="${k}">${d.minis[0] ? `<img src="${d.minis[0]}" alt="">` : ''}${d.etiqueta ? esc(d.etiqueta) : 'Diseño ' + (k + 1)}</button>`).join('') + '</div>' : ''}<div class="vpAcc"><a class="ver" target="_blank" rel="noopener">👁 Ver</a><a class="si bajar" download>⬇ Bajar</a><button type="button" class="pres">🎬 Presentar</button></div>`;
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

  // ======================= 🎵 música épica de hacking (hecha aquí mismo con Web Audio, original) =======================
  const Musica = (() => {
    let ctx = null, master, duck, envio, eco, timer = null, paso = 0, siguiente = 0, sonando = false, ruido = null;
    const BPM = 128, SEM = 60 / BPM / 4;
    const ACORDES = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]], BAJO = [38, 34, 31, 33];   // Dm · B♭ · Gm · A
    const MELO = [[69, 0, 74, 0, 77, 76, 74, 0], [77, 0, 74, 0, 70, 0, 72, 74], [74, 0, 67, 0, 70, 72, 74, 0], [73, 0, 76, 0, 81, 0, 79, 76]];
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    function montar() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      master = ctx.createGain(); master.gain.value = 0; master.connect(comp); comp.connect(ctx.destination);
      duck = ctx.createGain(); duck.connect(master);
      eco = ctx.createDelay(1); eco.delayTime.value = SEM * 3; const fb = ctx.createGain(); fb.gain.value = 0.38; const lp = ctx.createBiquadFilter(); lp.frequency.value = 2600;
      envio = ctx.createGain(); envio.gain.value = 0.5; envio.connect(eco); eco.connect(lp); lp.connect(fb); fb.connect(eco); lp.connect(duck);
      const n = ctx.sampleRate; ruido = ctx.createBuffer(1, n, n); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    const env = (g, t, a, v, r) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + r); };
    function osc(tipo, f, t, dur, vol, destino, corte, det = 0) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = f; o.detune.value = det;
      let ult = o; if (corte) { const fl = ctx.createBiquadFilter(); fl.frequency.value = corte; fl.Q.value = 2; o.connect(fl); ult = fl; } else o.connect(g);
      if (ult !== o) ult.connect(g); g.connect(destino); env(g, t, 0.008, vol, dur); o.start(t); o.stop(t + dur + 0.05); return o;
    }
    function golpe(t, tipoF, f, vol, dur, destino = duck) {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; fl.type = tipoF; fl.frequency.value = f;
      s.connect(fl); fl.connect(g); g.connect(destino); env(g, t, 0.002, vol, dur); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    }
    function bombo(t) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      o.connect(g); g.connect(master); env(g, t, 0.003, 0.95, 0.36); o.start(t); o.stop(t + 0.45);
      duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(0.32, t); duck.gain.linearRampToValueAtTime(1, t + 0.24);   // "bombeo" épico
    }
    function pad(t, acorde, dur, vol) {
      for (const m of acorde) for (const det of [-9, 9]) {
        const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(m + 12); o.detune.value = det; fl.frequency.value = 1100;
        o.connect(fl); fl.connect(g); g.connect(duck); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.35); g.gain.setValueAtTime(vol, t + dur - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur); o.start(t); o.stop(t + dur + 0.05);
      }
    }
    function subida(t, dur) {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 3;
      fl.frequency.setValueAtTime(400, t); fl.frequency.exponentialRampToValueAtTime(7000, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + dur);
      s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
    }
    function tocar(p, t) {
      const compas = Math.floor(p / 16), k = p % 16, b = compas < 32 ? compas : 8 + ((compas - 32) % 24), i = b % 4, A = ACORDES[i];
      const intro = b < 8, sube = b >= 8 && b < 16, cae = b >= 16 && b < 24, pausa = b >= 24;
      if (k === 0) pad(t, A, SEM * 16, intro || pausa ? 0.05 : 0.035);
      if (!pausa || b === 31) { if (!intro && k % 4 === 0) bombo(t); }
      if (!intro && !pausa && (k === 4 || k === 12)) { golpe(t, 'bandpass', 1700, 0.5, 0.16); golpe(t + 0.012, 'bandpass', 1300, 0.35, 0.14); }
      if (k % 2 === 0) golpe(t, 'highpass', 7500, intro ? 0.06 : 0.11, cae && k % 4 === 2 ? 0.2 : 0.04);
      if (!intro && !pausa && [2, 3, 6, 7, 10, 11, 14, 15].includes(k)) { osc('sawtooth', hz(BAJO[i]), t, SEM * 0.9, 0.22, duck, 420 + (cae ? 500 : 200) * Math.random()); osc('square', hz(BAJO[i] - 12), t, SEM * 0.9, 0.12, duck, 300); }
      const T = [A[0] + 12, A[1] + 12, A[2] + 12, A[0] + 24, A[1] + 24], pat = [0, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 2, 3, 2, 4, 2];
      const corte = intro ? 500 + b * 330 : cae ? 4200 : 2600;
      const a = osc('square', hz(T[pat[k]] + (cae ? 12 : 0)), t, SEM * 0.8, 0.045, duck, corte); if (k % 3 === 0) { const g2 = ctx.createGain(); g2.gain.value = 0.6; a.connect(g2); g2.connect(envio); }
      if ((cae || pausa) && k % 2 === 0) { const m = MELO[i][k / 2]; if (m) { const o1 = osc('sawtooth', hz(m), t, SEM * 2.6, cae ? 0.07 : 0.045, duck, 3400, -6), o2 = osc('square', hz(m), t, SEM * 2.6, 0.035, envio, 2200, 7); void o1; void o2; } }
      if ((b === 15 || b === 31) && k === 0) subida(t, SEM * 16);
      if (b === 16 && k === 0) { golpe(t, 'lowpass', 180, 0.9, 1.1, master); const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.2); o.connect(g); g.connect(master); env(g, t, 0.01, 0.8, 1.2); o.start(t); o.stop(t + 1.3); }
    }
    function reloj() { while (siguiente < ctx.currentTime + 0.14) { tocar(paso, siguiente); siguiente += SEM; paso++; } }
    return {
      get on() { return sonando; },
      prender() {
        if (sonando) return; if (!ctx) montar(); ctx.resume(); sonando = true; paso = 0; siguiente = ctx.currentTime + 0.08;
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);
        timer = setInterval(reloj, 25); reloj();
      },
      apagar() {
        if (!sonando) return; sonando = false; clearInterval(timer); const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.0001, t + 0.5);
        setTimeout(() => { if (!sonando) ctx.suspend(); }, 700);
      },
    };
  })();
  let musicaSi = leer('mg-musica', '1') === '1', panelMusical = false;
  function musicaSegun(p) {
    panelMusical = p === 'hacking' || p === 'arana'; raiz.classList.toggle('musicable', panelMusical);
    $('#mgMusica').setAttribute('aria-pressed', String((musicaSi && panelMusical) || (window.mgRep && window.mgRep.sonando())));
    if (panelMusical && musicaSi && !(window.mgRep && window.mgRep.sonando())) { sfx('pararDrone'); Musica.prender(); } else Musica.apagar();
  }
  // ======================= 🎵 reproductor: cualquier canción (reproductor oficial de YouTube), con mini reproductor =======================
  const Rep = (() => {
    const YT = 'https://www.youtube-nocookie.com', el = document.createElement('div'); el.className = 'mgRep'; el.id = 'mgRep';
    el.innerHTML = `<div class="rpCab"><b>🎵 Música</b><button type="button" data-a="min" title="Minimizar">▁</button><button type="button" data-a="cerrar" title="Cerrar">✕</button></div>
      <div class="rpVid"></div><div class="rpAhora"><span class="rpTit">Nada sonando</span><small class="rpSub">Busca cualquier canción</small></div>
      <div class="rpCtl"><button type="button" data-a="ant" title="Anterior">⏮</button><button type="button" data-a="pp" title="Reproducir o pausar">▶</button><button type="button" data-a="sig" title="Siguiente">⏭</button></div>
      <form class="rpBus"><input type="search" placeholder="Busca cualquier canción…" aria-label="Buscar canción"><button aria-label="Buscar">🔎</button></form>
      <div class="rpLista"></div><label class="rpHack"><input type="checkbox"> 🎧 Música épica de Mighty en Hacking y Araña</label>`;
    document.body.appendChild(el);
    const q = (x) => el.querySelector(x), vid = q('.rpVid'); let frame = null, cola = [], i = -1, estado = -1, resultados = [];
    const dur = (d) => (d ? `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}` : '');
    const cmd = (f, a = []) => { try { frame && frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: f, args: a }), YT); } catch { /* nada */ } };
    function pintar() {
      const c = cola[i]; q('.rpTit').textContent = c ? c.t : 'Nada sonando'; q('.rpSub').textContent = c ? `${i + 1} de ${cola.length}${cola.length > i + 1 ? ' · sigue: ' + cola[i + 1].t.slice(0, 40) : ''}` : 'Busca cualquier canción';
      q('[data-a=pp]').textContent = estado === 1 ? '⏸' : '▶';
      $('#mgMusica').setAttribute('aria-pressed', String(estado === 1 || (musicaSi && panelMusical)));
      el.querySelectorAll('.rpItem').forEach((b) => b.classList.toggle('sonando', !!c && b.dataset.id === c.id));
      try {
        if (c && 'mediaSession' in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({ title: c.t, artist: c.c || 'Mighty · Música', artwork: [{ src: `https://i.ytimg.com/vi/${c.id}/hqdefault.jpg`, sizes: '480x360', type: 'image/jpeg' }] });
          navigator.mediaSession.playbackState = estado === 1 ? 'playing' : 'paused';
        }
      } catch { /* nada */ }
    }
    function poner(k) {
      if (!cola[k]) return; i = k; const c = cola[i]; estado = -1; Musica.apagar();
      vid.classList.add('con'); vid.innerHTML = '';
      frame = document.createElement('iframe'); frame.allow = 'autoplay; encrypted-media; picture-in-picture'; frame.title = c.t; frame.referrerPolicy = 'strict-origin-when-cross-origin';   // YouTube pide saber desde dónde se abre (error 153 sin esto)
      frame.src = `${YT}/embed/${c.id}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}`;
      frame.onload = () => { try { frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'mg', channel: 'widget' }), YT); } catch { /* nada */ } cmd('addEventListener', ['onStateChange']); cmd('addEventListener', ['onError']); };
      vid.appendChild(frame); pintar();
    }
    const sig = () => { if (i + 1 < cola.length) poner(i + 1); else { estado = 0; pintar(); } };
    addEventListener('message', (e) => {
      if (!frame || e.source !== frame.contentWindow) return; let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      const st = d.event === 'onStateChange' ? d.info : d.event === 'infoDelivery' && d.info && d.info.playerState != null ? d.info.playerState : null;
      if (st != null && st !== estado) { estado = st; if (st === 0) sig(); pintar(); }
      if (d.event === 'onError') { aviso('🎵 Esa no se deja poner aquí; paso a la siguiente.', 2600); sig(); }
    });
    try {
      navigator.mediaSession.setActionHandler('play', () => cmd('playVideo')); navigator.mediaSession.setActionHandler('pause', () => cmd('pauseVideo'));
      navigator.mediaSession.setActionHandler('nexttrack', sig); navigator.mediaSession.setActionHandler('previoustrack', () => poner(Math.max(0, i - 1)));
    } catch { /* nada */ }
    async function buscar(t) {
      const L = q('.rpLista'); L.innerHTML = '<small style="opacity:.7;padding:6px">🔎 Buscando…</small>';
      try {
        const r = await fetch('/api/musica/buscar', { method: 'POST', headers: cab(), body: JSON.stringify({ q: t }) }); const j = await r.json(); if (!j.ok) throw new Error(j.error);
        resultados = j.canciones;
        L.innerHTML = resultados.length ? resultados.map((c, k) => `<button type="button" class="rpItem" data-k="${k}" data-id="${esc(c.id)}"><img src="https://i.ytimg.com/vi/${esc(c.id)}/mqdefault.jpg" alt="" loading="lazy"><span>${esc(c.t)}<br><small>${dur(c.d)}</small></span><i data-mas="1" title="Agregar a la fila">＋</i></button>`).join('') : '<small style="opacity:.7;padding:6px">No encontré nada.</small>';
        pintar();
      } catch (err) { L.innerHTML = `<small style="color:#fca5a5;padding:6px">${esc(err.message || 'No pude buscar.')}</small>`; }
    }
    q('.rpBus').onsubmit = (e) => { e.preventDefault(); const t = q('.rpBus input').value.trim(); if (t.length > 1) { buscar(t); q('.rpBus input').blur(); } };
    q('.rpLista').onclick = (e) => {
      const b = e.target.closest('.rpItem'); if (!b) return; const c = resultados[+b.dataset.k]; if (!c) return;
      if (e.target.closest('[data-mas]')) { cola.push(c); if (i < 0) poner(0); else { aviso(`➕ En la fila: ${c.t.slice(0, 40)}`, 1800); pintar(); } return; }
      cola.splice(i + 1, 0, c); poner(i + 1);
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) { if (el.classList.contains('mini') && e.target.closest('.rpAhora')) el.classList.remove('mini'); return; }
      const a = b.dataset.a;
      if (a === 'pp') { if (!cola[i]) return q('.rpBus input').focus(); cmd(estado === 1 ? 'pauseVideo' : 'playVideo'); }
      else if (a === 'sig') sig(); else if (a === 'ant') poner(Math.max(0, i - 1));
      else if (a === 'min') el.classList.toggle('mini');
      else if (a === 'cerrar') { if (estado === 1 || estado === 3) { el.classList.add('mini'); aviso('🎵 Sigue sonando en el mini reproductor. Para apagarla, pausa y ciérralo.', 3200); } else { el.classList.remove('on', 'mini'); vid.innerHTML = ''; vid.classList.remove('con'); frame = null; estado = -1; pintar(); } }
    });
    const hack = q('.rpHack input'); hack.checked = musicaSi;
    hack.onchange = () => { musicaSi = hack.checked; guardar('mg-musica', musicaSi ? '1' : '0'); musicaSegun(panelMusical ? raiz.querySelector('.mgTab[aria-pressed=true]').dataset.p : ''); };
    function enPestana(si) {   // 🎵 el reproductor vive en la pestaña Música; fuera de ella queda el mini si está sonando
      if (si) { const r = raiz.querySelector('.mgPanel[data-p="musica"]').getBoundingClientRect(); Object.assign(el.style, { top: r.top + 6 + 'px', left: r.left + 8 + 'px', width: r.width - 16 + 'px', height: r.height - 12 + 'px', bottom: 'auto' }); el.classList.add('on', 'enPanel'); el.classList.remove('mini'); if (!cola.length) setTimeout(() => q('.rpBus input').focus(), 150); return; }
      if (!el.classList.contains('enPanel')) return; el.removeAttribute('style'); el.classList.remove('enPanel');
      if (estado === 1 || estado === 3) el.classList.add('mini'); else el.classList.remove('on');
    }
    addEventListener('resize', () => { if (el.classList.contains('enPanel')) enPestana(true); });
    return { enPestana, abrir: () => { el.classList.add('on'); el.classList.remove('mini'); if (!cola.length) setTimeout(() => q('.rpBus input').focus(), 120); }, sonando: () => estado === 1 || estado === 3 };
  })();
  window.mgRep = Rep; $('#mgMusica').onclick = () => { sfx('modo'); pestaña('musica'); requestAnimationFrame(() => Rep.enPestana(true)); };
  // ======================= 🔔 avisos: te avisa al celular cuando Mighty termina (aunque cierres la app) =======================
  const pintarAvisos = () => { const p = 'Notification' in window ? Notification.permission : 'denied', b = $('#mgAvisos'); b.textContent = p === 'granted' ? '🔔' : '🔕'; b.classList.toggle('on', p === 'granted'); b.title = p === 'granted' ? 'Avisos activados' : 'Activar avisos'; };
  $('#mgAvisos').onclick = async () => {
    if (!('Notification' in window)) return aviso('📲 Este navegador no deja mandar avisos aquí. Crea el acceso directo y ábrelo desde ahí.', 4600);
    if (Notification.permission === 'denied') return aviso('🔕 Los avisos están bloqueados. Toca el candado 🔒 junto a la dirección → Notificaciones → Permitir.', 5600);
    if (Notification.permission === 'default') { const r = await Notification.requestPermission(); pintarAvisos(); if (r !== 'granted') return aviso('🔕 Sin avisos por ahora.'); }
    try { if (HK.suscribir) await HK.suscribir(); } catch { /* nada */ }
    pintarAvisos(); sfx('modo'); vibrar([10, 30, 10]); aviso('🔔 Listo: te aviso cuando Mighty termine algo que tarde, aunque cierres la app.', 3800);
    try { if (HK.notificar) HK.notificar('🔔 Avisos de Mighty activados', 'Así te van a llegar.'); } catch { /* nada */ }
  };
  pintarAvisos();

  // ======================= 🕷️ ARAÑA =======================
  const VERDE = '#39ff88', dormir = (ms) => new Promise((r) => setTimeout(r, ms));
  // La araña: "crawler" de neón como la del video: patas larguísimas de alambre verde con articulaciones moradas,
  // cuerpo rectangular con un nodo de donde salen los láseres; paso alternado (tetrápodo) y rodillas por cinemática inversa.
  function Arana(E = 1) {
    const L = 21 * E, s = { x: 0, y: 0, a: Math.PI / 2, v: 0, tx: 0, ty: 0, t: 0, rapida: 160, mirar: null, patas: [] };
    const ANG = [0.55, 1.1, 1.8, 2.45];
    for (let i = 0; i < 8; i++) { const lado = i < 4 ? 1 : -1; s.patas.push({ i, ang: ANG[i % 4] * lado, lado, grupo: (i % 2) ^ (i < 4 ? 0 : 1), fx: 0, fy: 0, sx: 0, sy: 0, px: 0, py: 0, k: 1, alto: 0 }); }
    const reposo = (p) => { const a = s.a + p.ang, r = L * (p.i % 4 === 0 ? 1.85 : p.i % 4 === 3 ? 1.7 : 1.55); return [s.x + Math.cos(a) * r, s.y + Math.sin(a) * r]; };
    s.colocar = (x, y) => { s.x = s.tx = x; s.y = s.ty = y; for (const p of s.patas) { const r = reposo(p); p.fx = p.sx = p.px = r[0]; p.fy = p.sy = p.py = r[1]; p.k = 1; } };
    s.mover = (dt) => {
      s.t += dt; const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
      s.v += (Math.min(s.rapida * E, d * 5) - s.v) * Math.min(1, dt * 7);
      if (d > 0.6) {
        const ang = Math.atan2(dy, dx), da = ((ang - s.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; s.a += da * Math.min(1, dt * 8);
        const f = Math.abs(da) < 1.1 ? 1 : 0.25; s.x += Math.cos(s.a) * s.v * dt * f; s.y += Math.sin(s.a) * s.v * dt * f;
      } else if (s.mirar != null) { const da = ((s.mirar - s.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; s.a += da * Math.min(1, dt * 6); }
      const moviendo = [0, 0]; for (const p of s.patas) if (p.k < 1) moviendo[p.grupo]++;
      for (const p of s.patas) {
        if (p.k < 1) { p.k = Math.min(1, p.k + dt / 0.12); const e = p.k * p.k * (3 - 2 * p.k); p.fx = p.sx + (p.px - p.sx) * e; p.fy = p.sy + (p.py - p.sy) * e; p.alto = Math.sin(p.k * Math.PI) * 6 * E; if (p.k >= 1 && s.alPisar) s.alPisar(p.fx, p.fy); continue; }
        p.alto = 0; const r = reposo(p);
        const lejos = Math.hypot(r[0] - p.fx, r[1] - p.fy);
        if (lejos > L * 2.4) { p.fx = p.sx = r[0]; p.fy = p.sy = r[1]; }
        const ang = Math.atan2(p.fy - s.y, p.fx - s.x) - s.a, desv = Math.abs(((ang - p.ang + Math.PI * 5) % (Math.PI * 2)) - Math.PI);
        const vec = s.patas[p.i % 4 === 3 ? p.i - 1 : p.i + 1], junta = Math.hypot(vec.fx - p.fx, vec.fy - p.fy) < L * 0.55;   // pegada a su vecina o girada de más
        if ((lejos > L * 0.5 || desv > 0.42 || (junta && vec.k >= 1)) && (!moviendo[p.grupo ^ 1] || lejos > L * 1.1 || desv > 0.8)) {
          const ad = Math.min(L * 0.8, s.v * 0.14); p.sx = p.fx; p.sy = p.fy; p.px = r[0] + Math.cos(s.a) * ad; p.py = r[1] + Math.sin(s.a) * ad; p.k = 0; moviendo[p.grupo]++;
        }
      }
    };
    const NEON = '#6dff7a', MORADO = '#b48cff';
    s.nodo = () => [s.x - Math.cos(s.a) * 7 * E, s.y - Math.sin(s.a) * 7 * E];   // de aquí salen los láseres
    s.ojo = () => s.nodo();
    s.dibujar = (g) => {
      const ca = Math.cos(s.a), sa = Math.sin(s.a);
      g.lineCap = 'round'; g.lineJoin = 'round';
      const juntas = [];
      g.strokeStyle = NEON; g.shadowColor = NEON; g.shadowBlur = 6 * E; g.lineWidth = 2.1 * E;
      g.beginPath();
      for (const p of s.patas) {
        const off = [5, 2, -1, -4][p.i % 4] * E, hx = s.x + ca * off, hy = s.y + sa * off;
        const del = p.i % 4 === 0, l1 = L * (del ? 1.05 : 0.95), l2 = L * (del ? 1.2 : 1.08);
        let fx = p.fx, fy = p.fy - p.alto; { const ddx = fx - hx, ddy = fy - hy, dd = Math.hypot(ddx, ddy), mx0 = (l1 + l2) * 1.1; if (dd > mx0) { fx = hx + ddx / dd * mx0; fy = hy + ddy / dd * mx0; } }
        const dx = fx - hx, dy = fy - hy, d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5));
        const ab = Math.atan2(dy, dx), A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
        const kx = hx + Math.cos(ab - A * p.lado) * l1, ky = hy + Math.sin(ab - A * p.lado) * l1;
        const mx = kx + (fx - kx) * 0.55 + (fy - ky) * 0.06 * p.lado, my = ky + (fy - ky) * 0.55 - (fx - kx) * 0.06 * p.lado;
        g.moveTo(hx, hy); g.lineTo(kx, ky); g.lineTo(mx, my); g.lineTo(fx, fy);
        juntas.push([kx, ky, 1.7], [mx, my, 1.4], [fx, fy, 1.1]);
      }
      g.stroke(); g.shadowBlur = 0;
      g.fillStyle = MORADO; for (const [x, y, r] of juntas) { g.beginPath(); g.arc(x, y, r * E, 0, 7); g.fill(); }
      // cuerpo: rectángulo alargado de contorno verde con un nodo brillante atrás
      g.save(); g.translate(s.x, s.y); g.rotate(s.a);
      g.fillStyle = '#041208'; g.strokeStyle = NEON; g.lineWidth = 1.8 * E; g.shadowColor = NEON; g.shadowBlur = 8 * E;
      g.beginPath(); g.rect(-10 * E, -3.2 * E, 18 * E, 6.4 * E); g.fill(); g.stroke();
      g.shadowBlur = 12 * E; g.fillStyle = '#eaffef'; g.beginPath(); g.arc(-7 * E, 0, 2.3 * E, 0, 7); g.fill();
      g.strokeStyle = NEON; g.lineWidth = 1.2 * E; g.beginPath(); g.arc(-7 * E, 0, (3.4 + Math.sin(s.t * 6) * 0.6) * E, 0, 7); g.stroke();
      g.shadowBlur = 0; g.restore();
    };
    s.cola = () => [s.x - Math.cos(s.a) * 10 * E, s.y - Math.sin(s.a) * 10 * E];
    return s;
  }
  // logo animado de la cabecera
  (() => {
    const cv = $('#arLogo'), g = cv.getContext('2d'), s = Arana(0.95); s.colocar(88, 72); let t0 = performance.now();
    const ciclo = (ahora) => {
      if (raiz.classList.contains('on') && $('.mgPanel[data-p=arana]').classList.contains('on')) {
        const dt = Math.min(0.05, (ahora - t0) / 1000); g.clearRect(0, 0, 176, 144);
        g.strokeStyle = 'rgba(167,139,250,.35)'; g.lineWidth = 1.2;
        for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.beginPath(); g.moveTo(88, 72); g.lineTo(88 + Math.cos(a) * 100, 72 + Math.sin(a) * 100); g.stroke(); }
        for (let r = 14; r < 100; r += 14) { g.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.283, x = 88 + Math.cos(a) * r, y = 72 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
        if (!quieto) { s.tx = 88 + Math.cos(s.t * 0.7) * 26; s.ty = 72 + Math.sin(s.t * 1.1) * 16; s.rapida = 40; }
        s.mover(dt); s.dibujar(g);
      }
      t0 = ahora; requestAnimationFrame(ciclo);
    };
    requestAnimationFrame(ciclo);
  })();
  // telaraña del fondo del panel
  function pintarTela() {
    const cv = $('#mgTela'), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    const dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const esquina = (cx, cy, R, a0, a1) => {
      g.strokeStyle = 'rgba(167,139,250,.22)'; g.lineWidth = 0.8; const N = 9, rad = [];
      for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; rad.push(a); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
      for (let r = 18; r < R; r += 15 + r * 0.06) { g.beginPath(); rad.forEach((a, i) => { const rr = r * (1 + 0.04 * Math.sin(i * 2.3)), x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; i ? g.quadraticCurveTo(cx + Math.cos(a - (a1 - a0) / N / 2) * rr * 0.93, cy + Math.sin(a - (a1 - a0) / N / 2) * rr * 0.93, x, y) : g.moveTo(x, y); }); g.stroke(); }
    };
    esquina(0, 0, Math.min(w, h) * 0.55, 0, Math.PI / 2); esquina(w, h, Math.min(w, h) * 0.45, Math.PI, Math.PI * 1.5);
  }

  // ---- lo que le das a la araña: archivos, fotos, links o texto pegado en la hoja ----
  const comida = [];   // { archivo: File } | { enlace: url }
  let accionAra = 'resumir', fmtAra = null, esperaFmt = null;
  const MEDIA = /^(mp4|mov|webm|mkv|mp3|m4a|wav|ogg|opus)$/;
  const ICO = { mp4: '🎬', mov: '🎬', webm: '🎬', mkv: '🎬', mp3: '🎧', m4a: '🎧', wav: '🎧', ogg: '🎧', opus: '🎧', pdf: '📕', docx: '📘', pptx: '📊', epub: '📚', txt: '📝', md: '📝', jpg: '📷', jpeg: '📷', png: '📷', webp: '📷', video: '🎬', web: '🌐' };
  const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  function pintarComida() {
    $('#arChips').innerHTML = comida.map((c, i) => c.archivo
      ? `<span class="arChip">${/^image\//.test(c.archivo.type) ? `<img src="${c.vista}" alt="">` : ICO[c.archivo.name.split('.').pop().toLowerCase()] || '📄'}<span>${esc(c.archivo.name)}</span><button type="button" data-q="${i}" aria-label="Quitar">✕</button></span>`
      : `<span class="arChip">${/youtu|vimeo|tiktok|twitch|dailymotion|ted\.com/i.test(c.enlace) ? '🎬' : '🌐'}<span>${esc(c.enlace.replace(/^https?:\/\/(www\.)?/, ''))}</span><button type="button" data-q="${i}" aria-label="Quitar">✕</button></span>`).join('');
    $('#arEntrada').classList.toggle('lleno', !!(comida.length || $('#arPega').value.trim()));
  }
  function agregarArchivos(lista) {
    for (const f of lista) {
      if (comida.length >= 8) { aviso('🕷️ Máximo 8 cosas por viaje.'); break; }
      if (f.size > 80e6) { aviso(`${f.name} pasa de 80 MB.`); continue; }
      if (!/\.(pdf|docx|pptx|epub|txt|md|jpe?g|png|webp|mp4|mov|webm|mkv|mp3|m4a|wav|ogg|opus)$/i.test(f.name) && !/^image\//.test(f.type)) { aviso(`${f.name}: la araña no lee ese tipo.`); continue; }
      comida.push({ archivo: f, vista: /^image\//.test(f.type) ? URL.createObjectURL(f) : '' });
    }
    pintarComida(); sfx('modo'); vibrar(12);
  }
  $('#arFile').onchange = (e) => { agregarArchivos([...e.target.files]); e.target.value = ''; };
  $('#arCam').onchange = (e) => { agregarArchivos([...e.target.files]); e.target.value = ''; };
  $('#arPega').oninput = pintarComida;
  const hojaG = $('#arEntrada');
  hojaG.addEventListener('dragover', (e) => { e.preventDefault(); hojaG.classList.add('sobre'); });
  hojaG.addEventListener('dragleave', () => hojaG.classList.remove('sobre'));
  hojaG.addEventListener('drop', (e) => { e.preventDefault(); hojaG.classList.remove('sobre'); if (!araCtrl) agregarArchivos([...e.dataTransfer.files]); });
  const agregarEnlace = () => {
    const u = $('#arUrl').value.trim(); if (!u) return;
    if (!/^https?:\/\/\S+\.\S+/i.test(u)) return aviso('Pega un enlace completo (https://…).');
    if (comida.length >= 8) return aviso('🕷️ Máximo 8 cosas por viaje.');
    comida.push({ enlace: u }); $('#arUrl').value = ''; pintarComida(); sfx('modo');
  };
  $('#arUrlBtn').onclick = agregarEnlace; $('#arUrl').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); agregarEnlace(); } };
  $('#arChips').onclick = (e) => { const b = e.target.closest('[data-q]'); if (!b) return; const c = comida.splice(+b.dataset.q, 1)[0]; if (c && c.vista) URL.revokeObjectURL(c.vista); pintarComida(); };
  // un solo botón: al tocarlo se despliegan los 3 modos
  const modoBtn = $('#arModoBtn'), modos = $('#arModo');
  const abrirModos = (si) => { modos.classList.toggle('cerrado', !si); modoBtn.setAttribute('aria-expanded', String(si)); };
  modoBtn.onclick = () => { abrirModos(modos.classList.contains('cerrado')); sfx('modo'); };
  modos.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; accionAra = b.dataset.a; if (!araCtrl) $('#arTaller').classList.toggle('sinFmt', accionAra === 'analizar');
    modos.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    modoBtn.querySelector('.arModoL').textContent = b.querySelector('b').textContent; abrirModos(false); sfx('modo');
  };

  function subirArchivo(f, alAvanzar) {
    return new Promise((ok, no) => {
      const x = new XMLHttpRequest(); x.open('POST', '/api/arana/subir?nombre=' + encodeURIComponent(f.name));
      const h = cab(); for (const k of Object.keys(h)) if (k.toLowerCase() !== 'content-type') x.setRequestHeader(k, h[k]);
      x.setRequestHeader('Content-Type', 'application/octet-stream');
      x.upload.onprogress = (e) => { if (e.lengthComputable) alAvanzar(e.loaded / e.total); };
      x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch { /* nada */ } if (x.status === 200 && j.ok) ok(j); else no(new Error(j.error || `No se pudo subir ${f.name}.`)); };
      x.onerror = () => no(new Error(`Se cortó la subida de ${f.name}.`)); x.send(f);
    });
  }

  // ---- el taller: la araña camina en zigzag por el camino de páginas, dispara láseres verdes a las palabras,
  //      cada palabra cae al procesador (ruedas), sigue recto y sube a la hoja grande, que se va armando ----
  const T = (() => {
    const tall = $('#arTaller'), cv = $('#arCv'), g = cv.getContext('2d'), camino = $('#arEsc'), riel = $('#arRiel'), hoja = $('#arHoja'), proc = $('#arProc'), panel = $('.mgPanel[data-p=arana]');
    const sp = Arana(1.05), st = { modo: 'quieta', laser: null, scan: null, paq: [], chispas: [], giro: 0, act: 0, meta: null, llegar: null, rielY: 0, rielObj: 0, rastro: [], guardadas: 0, procesadas: 0, alGuardar: null };
    let Pp = { x: 0, y: 0, w: 1, h: 1 }, W = 0, H = 0, t0 = performance.now(), ruta = [[0, 0]], largos = [0], total = 1, ruedas = [], C = { x: 0, y: 0, w: 1, h: 1 }, tc = 0, puesta = false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const rel = (el) => { const a = el.getBoundingClientRect(), b = tall.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
    function medir() {
      W = tall.clientWidth; H = tall.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
      C = rel(camino); const P = rel(proc), Hj = rel(hoja), cy = P.y + P.h * 0.62; Pp = P; const x0 = P.x + 16, xR = P.x + P.w - 22;
      const n = Math.max(4, Math.round((xR - x0 - 20) / 26)); ruedas = [];
      for (let i = 0; i < n; i++) ruedas.push({ x: x0 + 20 + i * (xR - x0 - 20) / (n - 1), y: cy + (i % 2 ? -4 : 4), r: i % 3 === 1 ? 12 : 9, luz: 0, dir: i % 2 ? -1 : 1 });
      ruta = [[x0, C.y + C.h - 6], [x0, cy], ...ruedas.map((r) => [r.x, r.y]), [P.x + P.w - 4, cy], [Hj.x + 14, cy]];
      largos = [0]; for (let i = 1; i < ruta.length; i++) largos.push(largos[i - 1] + Math.hypot(ruta[i][0] - ruta[i - 1][0], ruta[i][1] - ruta[i - 1][1])); total = largos[largos.length - 1] || 1;
      if (!puesta && W > 20) { puesta = true; sp.colocar(C.x + C.w - 46, C.y + 60); }
    }
    const punto = (d) => { let i = 1; while (i < largos.length - 1 && largos[i] < d) i++; const a = ruta[i - 1], b = ruta[i] || a, f = Math.min(1, Math.max(0, (d - largos[i - 1]) / ((largos[i] - largos[i - 1]) || 1))); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    const ir = (fn, ms = 1200) => new Promise((res) => { st.meta = fn; st.llegar = { res, hasta: performance.now() + ms }; });
    function cuadro(ahora) {
      requestAnimationFrame(cuadro);
      const dt = Math.min(0.05, (ahora - t0) / 1000); t0 = ahora;
      if (st.llegar && ahora > st.llegar.hasta) { const r = st.llegar.res; st.llegar = null; r(); }
      if (!raiz.classList.contains('on') || !panel.classList.contains('on')) return;
      if (Math.abs(W - tall.clientWidth) > 1 || Math.abs(H - tall.clientHeight) > 1) medir();
      if (W < 20) return;
      // el riel de páginas se desliza suave; la araña y su rastro se mueven con él
      if (st.modo === 'leer') { const minY = Math.min(0, C.h - riel.scrollHeight); st.rielObj = Math.max(minY, Math.min(0, st.rielY + (C.y + C.h * 0.46 - sp.y))); }
      const antes = st.rielY; st.rielY += (st.rielObj - st.rielY) * Math.min(1, dt * 4); const dY = st.rielY - antes;
      if (Math.abs(dY) > 0.01) { riel.style.transform = `translateY(${st.rielY}px)`; if (st.modo === 'leer') { sp.y += dY; sp.ty += dY; for (const p of sp.patas) { p.fy += dY; p.sy += dY; p.py += dY; } } }
      if (st.modo === 'quieta') { sp.rapida = 40; sp.tx = C.x + C.w - 46 + Math.sin(sp.t * 0.8) * 10; sp.ty = C.y + 60 + Math.sin(sp.t * 1.3) * 8; sp.mirar = Math.PI / 2; }
      else if (st.meta) { const [x, y] = st.meta(); sp.tx = x; sp.ty = y; }
      if (st.llegar && Math.hypot(sp.tx - sp.x, sp.ty - sp.y) < 3) { const r = st.llegar.res; st.llegar = null; r(); }
      sp.mover(dt);
      const u = st.rastro[st.rastro.length - 1], cola = sp.cola();
      if (st.modo !== 'quieta' && (!u || Math.hypot(u[0] - cola[0], u[1] + st.rielY - cola[1]) > 5)) { st.rastro.push([cola[0], cola[1] - st.rielY]); if (st.rastro.length > 320) st.rastro.shift(); }
      st.giro += dt * (0.5 + st.act * 4); st.act = Math.max(0, st.act - dt * 0.7);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      // procesador: la línea pasa por las ruedas, sigue recto y sube a la hoja grande
      g.lineWidth = 1.6; g.strokeStyle = 'rgba(57,255,136,.3)'; g.setLineDash([6, 5]); g.lineDashOffset = -ahora / 30 * (0.25 + st.act);
      g.beginPath(); ruta.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.setLineDash([]);
      for (const p of st.paq) { p.d += dt * (p.fn ? 170 : 230); [p.x, p.y] = punto(p.d); }
      {   // 🔧 procesador: rejilla, barrido, chip de Mighty, LEDs, contador y onda
        const X = Pp.x, Y = Pp.y, A = Pp.w, B = Pp.h, cyR = ruedas[0] ? ruedas[0].y : Y + B * 0.6;
        g.save(); g.beginPath(); g.rect(X, Y, A, B); g.clip();
        g.strokeStyle = 'rgba(57,255,136,.055)'; g.lineWidth = 1; g.beginPath();
        for (let x = X + 8; x < X + A; x += 12) { g.moveTo(x, Y); g.lineTo(x, Y + B); } for (let y = Y + 8; y < Y + B; y += 12) { g.moveTo(X, y); g.lineTo(X + A, y); } g.stroke();
        const by = Y + ((ahora / 16) % (B + 20)) - 10, gr = g.createLinearGradient(0, by - 16, 0, by); gr.addColorStop(0, 'rgba(57,255,136,0)'); gr.addColorStop(1, `rgba(57,255,136,${0.05 + 0.15 * st.act})`); g.fillStyle = gr; g.fillRect(X, by - 16, A, 16);
        const cx = X + A * 0.5, cyc = Y + B * 0.3, cw = 52, ch = 24; g.lineWidth = 1.2; g.strokeStyle = `rgba(109,255,122,${0.5 + 0.5 * st.act})`; g.shadowColor = VERDE; g.shadowBlur = 3 + 12 * st.act;
        g.beginPath(); for (let i = 0; i < 7; i++) { const x = cx - cw / 2 + 5 + i * (cw - 10) / 6; g.moveTo(x, cyc - ch / 2); g.lineTo(x, cyc - ch / 2 - 4); g.moveTo(x, cyc + ch / 2); g.lineTo(x, cyc + ch / 2 + 4); }
        g.moveTo(cx, cyc + ch / 2 + 4); g.lineTo(cx, cyR - 14); g.moveTo(cx - cw / 2, cyc); g.lineTo(X + 14, cyc); g.lineTo(X + 14, cyR - 12); g.moveTo(cx + cw / 2, cyc); g.lineTo(X + A - 14, cyc); g.lineTo(X + A - 14, cyR - 12); g.stroke();
        g.fillStyle = '#04140a'; g.fillRect(cx - cw / 2, cyc - ch / 2, cw, ch); g.strokeRect(cx - cw / 2, cyc - ch / 2, cw, ch); g.shadowBlur = 0;
        g.fillStyle = `rgba(217,255,232,${0.65 + 0.35 * st.act})`; g.font = '900 8.5px ui-monospace,Consolas,monospace'; g.textAlign = 'center'; g.fillText('MIGHTY', cx, cyc + 3);
        const pulso = (ahora / 700) % 1; g.fillStyle = `rgba(109,255,122,${(1 - pulso) * (0.25 + 0.6 * st.act)})`; g.beginPath(); g.arc(cx, cyc + ch / 2 + 4 + (cyR - 18 - cyc - ch / 2) * pulso, 2.2, 0, 7); g.fill();
        for (let i = 0; i < 12; i++) { const on = (Math.floor(ahora / 80) + i * 7) % 12 < 2 + st.act * 7; g.fillStyle = on ? VERDE : 'rgba(57,255,136,.14)'; g.fillRect(X + 10 + i * 7, Y + B - 11, 4, 4); }
        g.textAlign = 'right'; g.fillStyle = 'rgba(157,255,196,.85)'; g.font = '800 9px ui-monospace,Consolas,monospace'; g.fillText(String(st.procesadas).padStart(4, '0') + ' PAL', X + A - 8, Y + 14);
        g.strokeStyle = 'rgba(180,140,255,.75)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 36; i++) { const x = X + A - 84 + i * 2, y = Y + B - 9 + Math.sin(i * 0.8 + ahora / 110) * (0.8 + st.act * 4.5) * Math.sin(i / 36 * Math.PI); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        g.restore();
      }
      for (const r of ruedas) {
        for (const p of st.paq) if (Math.abs(p.x - r.x) < r.r && Math.abs(p.y - r.y) < r.r + 4) r.luz = 1;
        r.luz = Math.max(0, r.luz - dt * 2.2);
        g.save(); g.translate(r.x, r.y); g.rotate(st.giro * r.dir * (r.r > 10 ? 0.7 : 1.25));
        g.strokeStyle = `rgba(57,255,136,${0.42 + 0.58 * r.luz})`; g.shadowColor = VERDE; g.shadowBlur = 4 + 10 * r.luz; g.lineWidth = 1.6;
        g.beginPath(); g.arc(0, 0, r.r, 0, 7); g.stroke();
        g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; g.moveTo(Math.cos(a) * r.r, Math.sin(a) * r.r); g.lineTo(Math.cos(a) * (r.r + 3), Math.sin(a) * (r.r + 3)); } g.stroke();
        g.beginPath(); g.moveTo(-r.r * 0.55, 0); g.lineTo(r.r * 0.55, 0); g.moveTo(0, -r.r * 0.55); g.lineTo(0, r.r * 0.55); g.stroke();
        g.fillStyle = `rgba(57,255,136,${0.12 + 0.55 * r.luz})`; g.beginPath(); g.arc(0, 0, r.r * 0.32, 0, 7); g.fill();
        g.restore();
      }
      for (let i = st.paq.length - 1; i >= 0; i--) {
        const p = st.paq[i];
        if (p.d >= total) { st.paq.splice(i, 1); hoja.classList.add('come'); clearTimeout(tc); tc = setTimeout(() => hoja.classList.remove('come'), 200); if (p.n) st.procesadas += p.n; if (p.fn) p.fn(); else { if (p.w) st.guardadas++; if (st.alGuardar) st.alGuardar(); } continue; }
        g.shadowColor = VERDE; g.shadowBlur = 12; g.fillStyle = VERDE; g.beginPath(); g.arc(p.x, p.y, 3, 0, 7); g.fill(); g.shadowBlur = 0;
        if (p.w) { g.font = '800 9px system-ui,sans-serif'; g.fillStyle = 'rgba(217,255,232,.95)'; g.textAlign = 'center'; g.fillText(p.w.slice(0, 18), p.x, p.y - 7); }
      }
      // rastro de seda que deja sobre el camino de páginas
      g.save(); g.beginPath(); g.rect(C.x, C.y, C.w, C.h); g.clip();
      if (st.rastro.length > 1) { g.strokeStyle = 'rgba(225,255,236,.42)'; g.lineWidth = 0.9; g.shadowColor = VERDE; g.shadowBlur = 4; g.beginPath(); st.rastro.forEach(([x, y], i) => (i ? g.lineTo(x, y + st.rielY) : g.moveTo(x, y + st.rielY))); g.stroke(); g.shadowBlur = 0; }
      if (st.modo === 'quieta') { const [cx, cy] = sp.cola(); g.strokeStyle = 'rgba(225,255,236,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, C.y); g.lineTo(cx, cy); g.stroke(); }
      g.restore();
      // láseres verdes desde los ojos
      if (st.laser || st.scan) {
        let tx, ty, x1, x2;
        if (st.scan) {
          const r = rel(st.scan.el); st.scan.f += (st.scan.obj - st.scan.f) * Math.min(1, dt * 6); ty = r.y + r.h * st.scan.f; x1 = r.x + 3; x2 = r.x + r.w - 3; tx = x1 + (x2 - x1) * (0.5 + 0.45 * Math.sin(ahora / 160));
          g.strokeStyle = VERDE; g.shadowColor = VERDE; g.shadowBlur = 10; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x1, ty); g.lineTo(x2, ty); g.stroke(); g.shadowBlur = 0;
        } else { const r = st.laser.el ? rel(st.laser.el) : st.laser.r; tx = r.x + r.w / 2; ty = r.y + r.h / 2; x1 = r.x; x2 = r.x + r.w; }
        const [nx, ny] = sp.nodo(), fl = 0.75 + 0.25 * Math.random();
        g.lineWidth = 1.3; g.shadowBlur = 8;
        for (const e of st.extras || []) { const q = rel(e); g.strokeStyle = 'rgba(180,140,255,.8)'; g.shadowColor = '#b48cff'; g.beginPath(); g.moveTo(nx, ny); g.lineTo(q.x + q.w / 2, q.y + q.h / 2); g.stroke(); }
        g.strokeStyle = `rgba(109,255,122,${fl})`; g.shadowColor = VERDE; g.lineWidth = 1.6; g.beginPath(); g.moveTo(nx, ny); g.lineTo(tx, ty); g.stroke(); g.shadowBlur = 0;
        g.strokeStyle = VERDE; g.lineWidth = 1.2; g.strokeRect(x1 - 1.5, ty - 4, x2 - x1 + 3, 8);
        g.fillStyle = '#eafff1'; g.shadowColor = VERDE; g.shadowBlur = 12; g.beginPath(); g.arc(tx, ty, 1.6 + Math.random() * 1.2, 0, 7); g.fill(); g.shadowBlur = 0;
        if (!quieto && Math.random() < 0.3) st.chispas.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 70, v: 0.45 });
      }
      for (let i = st.chispas.length - 1; i >= 0; i--) { const c = st.chispas[i]; c.v -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 120 * dt; if (c.v <= 0) { st.chispas.splice(i, 1); continue; } g.fillStyle = `rgba(57,255,136,${c.v * 2})`; g.beginPath(); g.arc(c.x, c.y, 1.3, 0, 7); g.fill(); }
      sp.dibujar(g);
    }
    requestAnimationFrame(cuadro);
    let ultPisada = 0;
    sp.alPisar = (x, y) => {
      const c = st.carta; if (st.modo !== 'leer' || !c || performance.now() - ultPisada < 420 || Math.random() > 0.45) return;
      let mejor = null, dm = 15;
      for (const w of c.querySelectorAll('.arW.k:not(.on)')) { if (w.offsetTop + w.offsetHeight > c.clientHeight - 8) continue; const q = rel(w), d = Math.hypot(Math.max(q.x - x, 0, x - q.x - q.w), Math.max(q.y - y, 0, y - q.y - q.h)); if (d < dm) { dm = d; mejor = w; } }
      if (!mejor) return; ultPisada = performance.now();
      mejor.classList.add('on'); vuela(mejor, mejor.dataset.w || mejor.textContent); vibrar(3);
      for (let i = 0; i < 6; i++) st.chispas.push({ x, y, vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 60, v: 0.4 });
    };
    function vuela(el, texto) {   // la palabra resalta en alto y cae al procesador
      const q = rel(el), d = ruta[0], v = document.createElement('div'); v.className = 'arVuela'; v.textContent = texto;
      const x = q.x + q.w / 2, y = q.y; v.style.left = x + 'px'; v.style.top = y + 'px'; tall.appendChild(v);
      const an = v.animate([
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
        { transform: 'translate(-50%,-160%) scale(1.3)', opacity: 1, offset: 0.2 },
        { transform: 'translate(-50%,-160%) scale(1.15)', opacity: 1, offset: 0.42 },
        { transform: `translate(calc(-50% + ${d[0] - x}px),calc(-50% + ${d[1] - y}px)) scale(.5)`, opacity: 0.85 },
      ], { duration: quieto ? 300 : 1150, easing: 'cubic-bezier(.45,0,.75,.45)' });
      an.onfinish = () => { v.remove(); st.paq.push({ w: texto, d: 0, x: d[0], y: d[1] }); st.act = 1; };
    }
    async function leerPagina(card, job) {
      riel.querySelectorAll('.arPg.on').forEach((x) => x.classList.remove('on'));
      card.classList.add('on'); st.carta = card; const enfocar = () => {};   // la cámara ya sigue a la araña sola
      st.modo = 'leer'; sp.mirar = null; job.info(card.dataset.info);
      const prisa = job.rapido ? 99 : job.cola.length; sp.rapida = job.rapido ? 380 : prisa > 8 ? 260 : prisa > 4 ? 190 : 140;
      const ex = 0.2 + Math.random() * 0.6;
      await ir(() => { const r = rel(card); return [r.x + r.w * ex, r.y + 10]; }, 1500);
      let ws = [...card.querySelectorAll('.arW.k')].filter((w) => w.offsetTop + w.offsetHeight < card.clientHeight - 8);
      const cuantas = job.rapido ? 1 : prisa > 15 ? 3 : prisa > 8 ? 5 : prisa > 4 ? 8 : prisa > 2 ? 12 : 16;
      if (ws.length > cuantas) { const sal = [], paso = ws.length / cuantas; for (let i = 0; i < cuantas; i++) sal.push(ws[Math.min(ws.length - 1, Math.floor(i * paso + Math.random() * paso))]); ws = [...new Set(sal)]; }
      if (!ws.length) {   // foto o página sin texto: la escanea renglón por renglón en zigzag
        const filas = prisa > 2 ? 3 : 5; st.scan = { el: card, f: 0.05, obj: 0.05 };
        for (let i = 0; i < filas && job.vivo; i++) {
          const f = (i + 0.5) / filas, izq = i % 2 === 0, ox = Math.random() * 0.15; st.scan.obj = f;
          await ir(() => { const r = rel(card); return [r.x + r.w * (izq ? 0.82 - ox : 0.18 + ox), Math.min(r.y + r.h - 4, r.y + r.h * f + 16)]; }, 900);
          if (i % 2 === 0) vuela(card, card.dataset.tipo === 'video' ? '🎧 escuchando' : `renglón ${i + 1}`);
          await dormir(prisa > 2 ? 120 : 280);
        }
        st.scan = null;
      }
      for (const w of ws) {
        if (!job.vivo) break;
        enfocar(card.offsetTop + w.offsetTop);
        const lado = Math.random() < 0.5 ? -1 : 1, ox = lado * (6 + Math.random() * 14), oy = 17 + Math.random() * 10, rc = rel(card), q0 = rel(w);
        if (Math.random() < 0.5) {   // a veces da un rodeo en zigzag, a veces va directo
          const my = ((sp.y - rc.y) + (q0.y - rc.y + oy)) / 2, mx = lado > 0 ? 0.14 : 0.86;
          await ir(() => { const r = rel(card); return [r.x + r.w * mx, r.y + my]; }, 700);
        }
        await ir(() => { const r = rel(card), q = rel(w); return [Math.max(r.x + 6, Math.min(r.x + r.w - 6, q.x + q.w / 2 + ox)), q.y + q.h / 2 + oy]; }, 900);
        const q = rel(w); sp.mirar = Math.atan2(q.y + q.h / 2 - sp.y, q.x + q.w / 2 - sp.x);
        const vecinas = [...card.querySelectorAll('.arW.k')].filter((x) => x !== w && x.offsetTop + x.offsetHeight < card.clientHeight - 8);
        st.extras = vecinas.sort(() => Math.random() - 0.5).slice(0, 1 + (Math.random() < 0.5)); st.extras.forEach((x) => x.classList.add('mor'));
        st.laser = { el: w }; if (Math.random() < 0.25) sfx('hack');
        await dormir(prisa > 4 ? 110 : 200);
        w.classList.add('on'); vuela(w, w.dataset.w || w.textContent); vibrar(4);
        await dormir(prisa > 4 ? 130 : 300);
        st.laser = null; sp.mirar = null; (st.extras || []).forEach((x) => x.classList.remove('mor')); st.extras = [];
      }
      card.classList.remove('on'); card.classList.add('leida'); st.carta = null;
    }
    async function tejer(job) {   // ya no hay páginas: baja al final del camino y le dispara al procesador
      st.modo = 'tejer'; riel.querySelectorAll('.arPg.on').forEach((x) => x.classList.remove('on')); sp.rapida = 120;
      await ir(() => [ruta[0][0] + 26 + Math.sin(performance.now() / 700) * 18, C.y + C.h - 42], 1600);
      const r0 = ruedas[0]; if (!r0 || !job.vivo) return dormir(300);
      st.laser = { r: { x: r0.x - r0.r, y: r0.y - r0.r, w: r0.r * 2, h: r0.r * 2 } }; sp.mirar = Math.atan2(r0.y - sp.y, r0.x - sp.x);
      await dormir(520); st.laser = null; sp.mirar = null; st.act = 1; await dormir(500 + Math.random() * 700);
    }
    async function leer(job) {
      while (job.vivo) {
        const card = job.cola.shift();
        if (card) { job.leyendo = true; await leerPagina(card, job); job.leyendo = false; }
        else if (job.fase === 'escribe') await tejer(job);
        else await dormir(150);
      }
    }
    function reiniciar() {
      st.rastro = []; st.paq = []; st.chispas = []; st.extras = []; st.laser = st.scan = null; st.meta = null; st.modo = 'quieta'; st.rielObj = 0; st.guardadas = 0; st.procesadas = 0; st.alGuardar = null;
      riel.innerHTML = '';
    }
    return { st, leer, reiniciar, paquete: (w, fn, n) => { const d = ruta[0]; st.paq.push({ w, d: 0, x: d[0], y: d[1], fn, n }); st.act = 1; } };
  })();

  // cada evento "pagina" se vuelve una hoja del camino: la miniatura real (con sus palabras en su lugar) o el texto
  const palabrasDe = (t) => String(t).split(/\s+/).slice(0, 170).map((w) => { const lim = w.replace(/[^\p{L}\p{N}]/gu, ''); return /^\p{L}{5,}$/u.test(lim) ? `<span class="arW k" data-w="${esc(lim)}">${esc(w)}</span>` : esc(w); }).join(' ');
  function cartaDe(o, gq) {
    const p = document.createElement('div'); p.className = 'arPg'; p.dataset.tipo = gq.tipo;
    const img = gq.minis[o.n] || (!gq.cartas && Object.values(gq.minis)[0]) || '', pal = Array.isArray(o.pal) ? o.pal : [];
    const etq = gq.tipo === 'video' ? `▶ min ${Math.max(0, (o.n || 1) - 1)}` : o.total ? `pág. ${o.n}` : `parte ${o.n}`;
    if (img && pal.length) { p.classList.add('img'); p.style.setProperty('--img', `url("${img}")`); p.innerHTML = pal.map(([w, x, y, ww, hh]) => `<span class="arW k caja" data-w="${esc(w)}" style="left:${x * 100}%;top:${y * 100}%;width:${ww * 100}%;height:${hh * 100}%"></span>`).join(''); }
    else if (img && !o.txt) { p.classList.add('img'); p.style.setProperty('--img', `url("${img}")`); }
    else { p.classList.add('txt'); p.innerHTML = (img ? `<div class="arMini" style="background-image:url('${img}')"></div>` : '') + `<h6>${esc(String(o.hilo || gq.nombre).slice(0, 70))}</h6>` + palabrasDe(o.txt || o.hilo || ''); }
    p.insertAdjacentHTML('beforeend', `<em>${etq}</em>`);
    p.dataset.info = `${ICO[gq.tipo] || '📄'} ${gq.nombre.slice(0, 22)} · ${etq}${o.total && gq.tipo !== 'video' ? ' de ' + o.total : ''}`;
    return p;
  }

  let araCtrl = null;
  function tintaNueva(root, n) {   // envuelve las últimas n letras para que aparezcan como tinta
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), ns = []; while (tw.nextNode()) ns.push(tw.currentNode);
    for (let i = ns.length - 1; i >= 0 && n > 0; i--) {
      const t = ns[i], L = t.nodeValue.length; if (!t.nodeValue.trim()) continue;
      const corte = Math.max(0, L - n); n -= L - corte;
      const fr = document.createDocumentFragment();
      for (const pz of t.nodeValue.slice(corte).split(/(\s+)/)) { if (!pz) continue; if (/^\s+$/.test(pz)) fr.appendChild(document.createTextNode(pz)); else { const sp = document.createElement('span'); sp.className = 'tn'; sp.textContent = pz; fr.appendChild(sp); } }
      if (corte > 0) { t.nodeValue = t.nodeValue.slice(0, corte); t.after(fr); } else t.replaceWith(fr);
    }
    root.querySelectorAll('.tn').forEach((x, k) => { x.style.animationDelay = k * 70 + 'ms'; });
  }
  function verPresentacion(url) {
    const v = document.createElement('div'); v.className = 'vpShow';
    v.innerHTML = `<header><span>🎬 Presentación</span><a href="${url}?bajar" download style="color:#fff;text-decoration:none;padding:7px 10px">⬇</a><button type="button">✕ Cerrar</button></header><iframe sandbox="allow-scripts" allow="fullscreen" src="${url}" title="Presentación"></iframe>`;
    v.querySelector('button').onclick = () => v.remove(); document.body.appendChild(v); v.querySelector('iframe').focus();
  }
  const pintarFmt = () => $('#arFmt').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === fmtAra)));
  $('#arFmt').onclick = (e) => {
    const b = e.target.closest('button'); if (!b || araCtrl) return;
    fmtAra = b.dataset.f; pintarFmt(); sfx('modo'); vibrar(10);
    if (esperaFmt) esperaFmt(true);
  };
  function fmtReiniciar() { fmtAra = null; pintarFmt(); $('#arFmt').classList.remove('pide'); if (esperaFmt) esperaFmt(false); $('#arTaller').classList.toggle('sinFmt', accionAra === 'analizar'); }
  async function soltarArana(texto, previo) {
    const pega = $('#arPega'), pegado = pega.value.trim();
    if (!previo && !comida.length && pegado.length < 15) { sfx('denegado'); vibrar([30, 40, 30]); pega.focus(); return aviso('📄 Pon en la hoja lo que quieres procesar: archivo, foto, link o tu texto.'); }
    if (araCtrl) return aviso('🕷️ La araña sigue trabajando; espera a que termine.');
    const accion = previo ? previo.accion : accionAra;
    if (accion !== 'analizar' && !fmtAra) {   // primero se elige el formato
      if (esperaFmt) return;
      const f = $('#arFmt'); $('#arTaller').classList.remove('sinFmt'); f.classList.add('pide'); verEn(f); sfx('modo'); vibrar([10, 30, 10]);
      aviso('📄 Primero elige el formato: Word, PDF o Presentación.', 3200);
      const ok = await new Promise((r) => { esperaFmt = r; }); esperaFmt = null; f.classList.remove('pide');
      if (!ok || araCtrl) return;
    }
    const formato = accion === 'analizar' ? '' : fmtAra;
    const items = previo ? [] : comida.splice(0);
    if (!previo && pegado.length >= 15) items.push({ archivo: new File([pegado], 'texto-pegado.txt', { type: 'text/plain' }) });
    if (!previo) pega.value = ''; pintarComida(); abrirModos(false);
    const doc = $('#arDoc'), ent = $('#arEntrada'), res = $('#arRes'), procT = $('#arProcT'), barraEl = $('#arBarra'), stop = $('#arStop'), docN = $('#arDocN');
    T.reiniciar(); ent.hidden = true; $('#arCamino').hidden = false; $('#arTaller').classList.add('trabajando'); $('#arTaller').classList.toggle('sinFmt', !formato); $('#arHoja').classList.remove('grande'); doc.className = 'arDoc'; doc.removeAttribute('style');
    doc.innerHTML = `<p class="arEspera">🕸️ ${accion === 'analizar' ? 'Aquí va a salir el análisis…' : 'Aquí se va a ir armando tu documento…'}</p>`; res.innerHTML = ''; stop.hidden = false; docN.className = ''; docN.textContent = 'esperando…';
    const fase = (t) => { procT.textContent = t; }, barra = (p) => { barraEl.style.width = Math.round(p * 100) + '%'; };
    let info = '';
    const job = { vivo: true, cola: [], fase: 'lee', info: (t) => { info = t; if (job.fase === 'lee') fase(`🕷️ ${info} · ${T.st.guardadas} palabras guardadas`); } };
    T.st.alGuardar = () => { if (job.fase === 'lee' && info) fase(`🕷️ ${info} · ${T.st.guardadas} palabras guardadas`); };
    araCtrl = new AbortController(); const t1 = performance.now(); sfx('riser'); vibrar([10, 30, 10]);
    stop.onclick = () => { if (araCtrl) { araCtrl.abort(); fetch('/api/parar', { method: 'POST', headers: cab(), body: JSON.stringify({ chat: CHAT(), modo: 'mighty' }) }).catch(() => {}); } };
    setTimeout(() => verEn($('#arTaller')), 60);
    const grupos = {}; let crudo = '', lanzado = 0, mostrado = '', enVuelo = 0, terminado = false, apuro = false; const nF = items.length || 1;
    const limpiar = (t) => t.replace(/```(figura|portada)[\s\S]*?(```|$)/g, '').replace(/^@.*$/gm, '').replace(/^```.*$/gm, '').replace(/^([^|\n]{1,50}?)\s+\|\s+(.+)$/gm, (_, a, b) => `**${a}** — ${b.replace(/\s+\|\s+/g, ' — ')}`);
    const cuantasPal = (t) => (t.match(/\S+/g) || []).length;
    const pintarDoc = (final, nuevas = 0) => {
      doc.innerHTML = md(limpiar(final ? crudo : mostrado)) + (final ? '' : '<span class="cur"></span>');
      if (nuevas > 0 && !final) tintaNueva(doc, nuevas);
      docN.className = final ? '' : 'vivo'; docN.textContent = final ? `✓ ${cuantasPal(crudo)} palabras · toca para ver` : `EN VIVO · ${cuantasPal(mostrado)}`;
      if (!final) doc.scrollTo({ top: doc.scrollHeight, behavior: 'smooth' });
    };
    // ✍️ la tinta: el texto de Mighty viaja en paquetes por el procesador y cae, palabra por palabra, en tu documento
    const tinta = setInterval(() => {
      if (lanzado > crudo.length) lanzado = crudo.length;
      const pend = crudo.slice(lanzado).match(/\S+\s*/g) || [], disp = terminado ? pend.length : pend.length - 1;
      if (disp <= 0 || enVuelo > 14) return;
      const k = Math.min(disp, apuro ? Math.max(4, Math.ceil(pend.length / 14)) : Math.max(2, Math.min(8, Math.ceil(pend.length / 30))));
      const trozo = (crudo.slice(lanzado).match(/^\s*/) || [''])[0] + pend.slice(0, k).join(''); lanzado += trozo.length; enVuelo++;
      const etq = (pend.find((w) => /\p{L}{3,}/u.test(w)) || pend[0]).replace(/[#*_>`|()[\]]/g, '').trim().slice(0, 16);
      T.paquete(etq, () => { mostrado += trozo; enVuelo--; pintarDoc(false, limpiar(trozo).replace(/[*#>`_|]/g, '').replace(/\s+/g, '').length); }, k);
    }, 260);
    const NOMBRE = { pdf: 'PDF', docx: 'Word', pptx: 'PowerPoint', epub: 'libro', hojas: 'hoja', video: 'video', web: 'página' };
    const evento = (o) => {
      const f = o.fase;
      if (f === 'fuente') grupos[o.k] = { nombre: String(o.nombre).replace(/^https?:\/\/(www\.)?/, ''), tipo: MEDIA.test(o.tipo) ? 'video' : o.tipo, minis: {}, cartas: 0, conPal: 0 };
      else if (f === 'mini') { const gq = grupos[o.k]; if (gq) gq.minis[o.n] = o.url; }
      else if (f === 'pagina') {
        const gq = grupos[o.k]; if (!gq) return;
        if (o.total) barra(0.14 + 0.3 * ((o.k - 1 + o.n / o.total) / nF));
        const conPal = Array.isArray(o.pal) && o.pal.length;
        if (gq.cartas >= 40) return;   // la araña camina por todas las hojas
        const c = cartaDe(o, gq); gq.cartas++; if (conPal) gq.conPal++;
        $('#arRiel').appendChild(c); job.cola.push(c);
        if (job.cola.length === 1 && !info) job.info(c.dataset.info);
      }
      else if (f === 'falla') { aviso(`✕ ${String(o.nombre).replace(/^https?:\/\/(www\.)?/, '').slice(0, 30)}: ${o.txt}`, 4500); sfx('denegado'); }
      else if (f === 'estilo') {
        const e = o.estilo || {}, cs = e.colores || [];
        if (cs[0]) doc.style.setProperty('--ac', cs[0]); if (cs[1]) doc.style.setProperty('--ac2', cs[1]);
        doc.classList.toggle('serif', e.fuente === 'serif'); barra(0.46); sfx('mgForja'); vibrar(20);
        if (accion !== 'analizar') aviso(`🎨 Copié el estilo de tu ${NOMBRE[o.original] || 'archivo'}: colores, letra ${e.fuente === 'serif' ? 'con patitas' : 'limpia'} y diseño ${e.estilo || 'simple'}`, 3200);
      }
      else if (f === 'escribe') {
        if (job.fase !== 'escribe') job.fase = 'escribe';
        if (o.txt != null) crudo = o.txt; else if (o.add) crudo += o.add;
        barra(0.48 + 0.42 * Math.min(0.97, (o.lineas || 0) / 110));
        fase(`${accion === 'analizar' ? '🤖 Mighty revisa si lo hizo una IA' : accion === 'humanizar' ? '✍️ Mighty lo reescribe como humano' : '✍️ Mighty arma tu documento'} · ${o.lineas || 0} líneas · ${T.st.procesadas} palabras procesadas`);
      }
      else if (f === 'teje') { job.fase = 'teje'; job.rapido = true; fase(`🕸️ Tejiendo tu ${formato === 'word' ? 'Word' : formato === 'presentacion' ? 'presentación' : 'PDF'} con tu estilo…`); barra(0.93); doc.classList.add('teje'); }
    };
    const nueva = () => { araReposo(); pega.focus(); };
    T.leer(job);
    let archivos = previo ? previo.archivos : [], enlaces = previo ? previo.enlaces : [];
    try {
      if (!previo) {
        enlaces = items.filter((x) => x.enlace).map((x) => x.enlace); const subibles = items.filter((x) => x.archivo);
        for (let i = 0; i < subibles.length; i++) {
          const f = subibles[i].archivo;
          const j = await subirArchivo(f, (p) => { barra(((i + p) / subibles.length) * 0.12); fase(`🕸️ Subiendo ${f.name} · ${Math.round(p * 100)}% de ${kb(f.size)}`); });
          archivos.push({ id: j.id, nombre: f.name });
          if (araCtrl.signal.aborted) throw new DOMException('parado', 'AbortError');
        }
      }
      fase('🕷️ Soltando a la araña…'); barra(0.14);
      let fin = null;
      await pedir('arana', { texto, archivos, enlaces, accion, formato }, (o) => {
        if (o.t === 'archivo' || o.t === 'analisis' || o.t === 'error' || o.t === 'fin') { fin = o; return; }
        if (o.t === 'arana') try { evento(o); } catch { /* un evento raro no tumba al taller */ }
      }, araCtrl.signal);
      if (!fin) throw new Error('Se cortó. Intenta otra vez.');
      if (fin.t === 'error') throw new Error(fin.txt);
      if (fin.t === 'fin') throw new DOMException('parado', 'AbortError');
      if (fin.bruto || fin.md) { const b2 = fin.bruto || fin.md; if (b2.startsWith(crudo.slice(0, 200))) crudo = b2; }
      terminado = true; apuro = true; job.rapido = true; const tF = Date.now();   // la araña termina su camino y la tinta termina de caer
      while ((job.cola.length || job.leyendo || lanzado < crudo.trimEnd().length || enVuelo > 0) && Date.now() - tF < 180000 && !araCtrl.signal.aborted) { if (job.cola.length) fase(`🕷️ Terminando de recorrer · faltan ${job.cola.length} hojas`); await dormir(120); }
      job.vivo = false; T.st.modo = 'quieta'; T.st.laser = T.st.scan = null; clearInterval(tinta);
      barra(1); sfx('mgForja'); vibrar([20, 40, 30]);
      doc.classList.remove('teje'); pintarDoc(true); doc.scrollTo({ top: 0, behavior: 'smooth' });
      const seg = Math.round((performance.now() - t1) / 1000), malas = (fin.fuentes || []).filter((x) => x.error);
      const noLei = malas.length ? `\n\n> No pude leer: ${malas.map((x) => `${x.nombre} (${x.error})`).join('; ')}` : '';
      if (fin.t === 'analisis') {   // 🤖 medidor + reporte + botón para corregirlo
        const m = (fin.md || '').match(/Veredicto:?\**:?\s*([^\n(]*?)\s*\((\d{1,3})\s*%/i), pct = m ? Math.min(100, +m[2]) : null, ver = m ? m[1].replace(/[*_]/g, '').trim() : 'Análisis listo';
        const rs = Object.entries(fin.rastros || {}).map(([k, v]) => `${v} ${k}`).join(' · ');
        fase(`✅ Análisis listo en ${seg} s`);
        res.innerHTML = `<div class="arResC"><div class="arMedidor" style="--p:0%"><b>${pct == null ? '🤖' : pct + '%'}</b><span>${esc(ver)}</span><i></i></div>${rs ? `<p class="arRastros">🔎 Marcas de agua técnicas: ${esc(rs)}</p>` : ''}<details class="arRep"><summary>Ver el reporte completo</summary><div>${md(fin.md || '')}</div></details>${md(noLei)}<button type="button" class="arCorregir">✍️ Corregir: que suene humano</button></div><button type="button" class="arNueva">🕸️ Procesar otra cosa</button>`;
        if (pct != null) requestAnimationFrame(() => requestAnimationFrame(() => res.querySelector('.arMedidor').style.setProperty('--p', pct + '%')));
        res.querySelector('.arCorregir').onclick = () => { fmtReiniciar(); soltarArana(texto, { accion: 'humanizar', archivos, enlaces }); };
        res.querySelector('.arNueva').onclick = nueva;
        notificarLocal('🕷️ La araña terminó el análisis', ver);
        setTimeout(() => verEn(res), 1200);
        return;
      }
      const cuanto = fin.accion === 'humanizar' ? 'Texto corregido (suena humano)' : fin.tipo === 'solución' ? 'Hojas resueltas' : 'Resumen tejido';
      fase(`✅ Listo en ${seg} s · ${fin.palabras || 0} palabras · ${T.st.guardadas} ideas guardadas`);
      res.innerHTML = `<div class="arResC"><div>${md(`**🕷️ ${cuanto}** en ${seg} s · ${fin.palabras || 0} palabras.` + (fin.msg ? '\n\n' + fin.msg : '') + noLei)}</div><div class="arFinW"></div></div><button type="button" class="arNueva">🕸️ Procesar otra cosa</button>`;
      const fw = res.querySelector('.arFinW'); vistaPrevia(fw, fin, cab, CHAT);
      const tarjetaWord = (top) => `<a class="arWord${top ? ' top' : ''}" href="${esc(fin.word.url)}?bajar" download="${esc(fin.word.nombre)}"><span style="font-size:24px">📘</span><div><b>${top ? 'Tu Word está listo · ' : ''}${esc(fin.word.nombre)}</b><small>Word con los mismos estilos de tu original · ${kb(fin.word.tam || 0)}</small></div></a>`;
      if (fin.formato === 'presentacion' && fin.pres) {
        fw.insertAdjacentHTML('afterbegin', `<button type="button" class="arPres"><span style="font-size:24px">🎬</span><div><b>Ver tu presentación</b><small>${esc(fin.pres.nombre)}</small></div><a href="${esc(fin.pres.url)}?bajar" download title="Descargar">⬇</a></button>`);
        const bp = fw.querySelector('.arPres'); bp.onclick = (e) => { if (e.target.closest('a')) return; verPresentacion(fin.pres.url); };
      }
      if (fin.word) fw.insertAdjacentHTML(fin.formato === 'word' ? 'afterbegin' : 'beforeend', tarjetaWord(fin.formato === 'word'));
      res.querySelector('.arNueva').onclick = nueva;
      notificarLocal('🕷️ La araña terminó', fin.nombre);
      setTimeout(() => verEn(res), 2200);
    } catch (err) {
      job.vivo = false; T.st.modo = 'quieta'; T.st.laser = T.st.scan = null; doc.classList.remove('teje'); clearInterval(tinta);
      if (crudo) pintarDoc(true);
      const parado = err && err.name === 'AbortError';
      fase(parado ? '⏹ La araña se detuvo' : '🕸️ ' + (err.message || 'Algo falló.'));
      res.innerHTML = `<div class="arResC">${parado ? '⏹ La araña se detuvo.' : '🕸️ ' + esc(err.message || 'Algo falló.')}</div><button type="button" class="arNueva">🕸️ Intentar otra cosa</button>`;
      res.querySelector('.arNueva').onclick = nueva;
      if (!parado) { sfx('denegado'); vibrar([40, 30, 40]); }
    } finally { clearInterval(tinta); araCtrl = null; stop.hidden = true; items.forEach((x) => x.vista && URL.revokeObjectURL(x.vista)); fmtAra = null; pintarFmt(); }
  }
  function araReposo() {   // vuelve a la hoja de entrada y a la ventanita vacía
    T.reiniciar(); $('#arEntrada').hidden = false; $('#arCamino').hidden = true; $('#arTaller').classList.remove('trabajando'); $('#arHoja').classList.remove('grande');
    const d = $('#arDoc'); d.className = 'arDoc'; d.removeAttribute('style'); d.innerHTML = '<p class="arEspera">📄 Aquí se va a ir armando tu documento</p>';
    $('#arRes').innerHTML = ''; $('#arProcT').textContent = '🕷️ Esperando qué leer'; $('#arBarra').style.width = '0'; $('#arStop').hidden = true;
    $('#arDocN').className = ''; $('#arDocN').textContent = 'toca para ver'; fmtReiniciar();
  }
  $('#arHoja').onclick = () => $('#arHoja').classList.toggle('grande');   // la ventanita se agranda para leer el documento
  const notificarLocal = (t, b) => { try { if (document.hidden && HK.notificar) HK.notificar(t, b); } catch { /* nada */ } };
  $('#mgFormAra').onsubmit = (e) => { e.preventDefault(); const t = $('#arTxt').value.trim(); $('#arTxt').value = ''; soltarArana(t); };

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
    if (hiloH.querySelector('.mgCuentas')) return verEn(hiloH.querySelector('.mgCuentas'));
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
    musicaSegun(p); if (p === 'arana') requestAnimationFrame(pintarTela);
    const bt = raiz.querySelector(`.mgTab[data-p="${p}"]`); if (bt) { const bar = bt.parentElement, a = bt.getBoundingClientRect(), r = bar.getBoundingClientRect(); bar.scrollBy({ left: a.left + a.width / 2 - (r.left + r.width / 2), behavior: 'smooth' }); }
    calentar(p);
  }
  raiz.querySelector('.mgTabs').onclick = (e) => {
    const b = e.target.closest('.mgTab'); if (!b) return;
    if (b.dataset.m) { sfx('denegado'); vibrar([30, 40, 30]); return aviso(`🔧 ${b.dataset.m}: en mantenimiento. Mighty lo está forjando.`); }
    sfx('modo'); pestaña(b.dataset.p); requestAnimationFrame(() => Rep.enPestana(b.dataset.p === 'musica'));
  };
  $('#mgDesatar').onclick = () => {
    if (!dueno && !azul) return aviso('Necesitas la 🔵 llave Mighty para desatarlo.');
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
  // red de seguridad: la ventana de Mighty y sus paneles nunca deben quedar desplazados (si algo los mueve, regresan)
  raiz.addEventListener('scroll', (e) => { const t = e.target; if ((t === raiz || (t.classList && t.classList.contains('mgPanel'))) && (t.scrollTop || t.scrollLeft)) { t.scrollTop = 0; t.scrollLeft = 0; } }, true);
  // ---------- 🧹 escoba: borra todo el chat de Mighty y lo que generó (también con la llave Mighty) ----------
  {
    const b = $('#mgEscoba'); let armada = 0;
    b.onclick = async () => {
      if (!armada) { armada = setTimeout(() => { armada = 0; b.classList.remove('seguro'); b.textContent = '🧹'; }, 3200); b.classList.add('seguro'); b.textContent = '🧹 ¿Borrar todo?'; sfx('modo'); vibrar(15); return; }
      clearTimeout(armada); armada = 0; b.classList.remove('seguro'); b.textContent = '🧹';
      if (araCtrl) araCtrl.abort();
      let j = {}; try { const r = await fetch('/api/mighty/limpiar', { method: 'POST', headers: cab(), body: JSON.stringify({ chat: CHAT() }) }); j = await r.json(); if (!r.ok) throw new Error(j.error || 'No se pudo limpiar.'); }
      catch (e) { sfx('denegado'); return aviso('🧹 ' + (e.message || 'No se pudo limpiar.')); }
      // barrido: la escoba cruza la pantalla, levanta polvo y se lleva los mensajes
      const capa = document.createElement('div'); capa.className = 'mgBarre'; capa.innerHTML = '<i>🧹</i>';
      if (!quieto) for (let k = 0; k < 26; k++) { const p = document.createElement('b'); p.style.left = (k / 26 * 100) + 'vw'; p.style.top = (44 + Math.random() * 14) + '%'; p.style.animationDelay = (k / 26 * 1.0) + 's'; p.style.setProperty('--dx', (Math.random() * 120 - 20) + 'px'); p.style.setProperty('--dy', (-Math.random() * 90) + 'px'); capa.appendChild(p); }
      document.body.appendChild(capa); sfx('hack'); vibrar([10, 30, 10, 30, 10]);
      raiz.querySelectorAll('.mgHilo:not(#mgAra)').forEach((h) => h.classList.add('barrido'));
      setTimeout(() => {
        raiz.querySelectorAll('.mgHilo:not(#mgAra)').forEach((h) => { h.classList.remove('barrido'); [...h.children].forEach((x) => { if (!x.classList.contains('mgIntro')) x.remove(); }); });
        historial.length = 0; histCod.length = 0; histHack.length = 0; colaCod.length = 0;
        T.reiniciar(); comida.splice(0); $('#arPega').value = ''; pintarComida(); araReposo();
      }, 650);
      setTimeout(() => capa.remove(), 1300);
      aviso(`🧹 Listo: borré la plática${j.archivos ? ' y ' + j.archivos + (j.archivos === 1 ? ' archivo generado' : ' archivos generados') : ''}.`, 3000);
    };
  }
  function abrir() {
    raiz.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    if (!gl && !quieto) gl = fondoGL(); else if (!gl && quieto) { gl = fondoGL(); if (gl) gl.dibujar(12); }
    if (FOTO && !foto.src && foto.isConnected) foto.src = FOTO;
    medirB(); pintarEgo(); corriendo = true; requestAnimationFrame(bucle);
    sfx('riser'); setTimeout(() => sfx('boom'), 900); try { window.SFX && window.SFX.play('drone'); } catch { /* nada */ }
    vibrar([15, 40, 25]);
    fetch('/api/yo', { method: 'POST', headers: cab(), body: '{}' }).then((r) => r.json()).then((j) => {
      dueno = !!j.dueno; azul = !dueno && !!j.azul; $('#mgDesatar').hidden = !(dueno || azul); raiz.classList.toggle('azul', azul);
      if (azul) aviso('🔵 Llave Mighty: tienes Mighty completo, y puedes desatarlo.', 3600);
      else if (!dueno) aviso('⛓ Mighty sigue encadenado: necesitas la 🔵 llave Mighty.', 4200);
      else calentar('chat');
    }).catch(() => {});
  }
  function cerrar() {
    if (enLlamada) colgar(); if (ctrl) ctrl.abort(); lluviaOn = false; $('#mgJuegoX').click();
    raiz.classList.remove('on'); document.documentElement.style.overflow = ''; corriendo = false; sfx('pararDrone'); sfx('cerrar'); Musica.apagar(); if (araCtrl) araCtrl.abort();
  }
  $('#mgCerrar').onclick = cerrar;
  addEventListener('resize', () => { if (raiz.classList.contains('on')) medirB(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && raiz.classList.contains('on')) cerrar(); });
  window.abrirMighty = abrir;
})();
