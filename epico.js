// ✨ EPICO: el paquete de animaciones de Highlight.
// Intro con marcatextos, chispas, ondas al tocar, cambio de modo con ola de color, estrellas fugaces, paralaje,
// Markdown bonito (listas numeradas, tablas, código con botón de copiar, enlaces) y las animaciones de espera.
// Lo usan el Highlight de la PC (el puente lo mete dentro de la página) y el modo sin internet (GitHub Pages).
// No manda nada a ningún lado: todo se dibuja aquí mismo.
(() => {
  'use strict';
  if (window.EPICO) return;
  const quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const al = (a, b) => a + Math.random() * (b - a);
  const PALETA = ['255,213,77', '94,226,212', '255,126,196', '140,150,255', '255,255,255'];
  // colores que se pueden animar (la aurora cambia suave de color al cambiar de modo) y el ángulo de los bordes que giran
  const reg = (name, syntax, initialValue, inherits = true) => { try { CSS.registerProperty({ name, syntax, inherits, initialValue }); } catch { /* ya estaba o el navegador no sabe */ } };
  reg('--a1', '<color>', 'rgba(112,92,255,.78)'); reg('--a2', '<color>', 'rgba(255,126,196,.5)'); reg('--a3', '<color>', 'rgba(72,192,255,.55)'); reg('--ep-giro', '<angle>', '0deg', false);

  // ---------- estilos ----------
  const CSS_EPICO = `
  body{transition:--a1 1.1s ease,--a2 1.35s ease,--a3 1.6s ease}
  /* ---- intro: viaje a la luz → tres luces (Fast, Pragmus, Mighty) chocan → destello → el nombre gira en 3D y un marcatextos de luz lo subraya ---- */
  #ep-intro{position:fixed;inset:0;z-index:99;display:grid;place-items:center;overflow:hidden;cursor:pointer;background:radial-gradient(120% 90% at 50% 50%,#0b1236 0%,#040719 55%,#010208 100%);perspective:900px}
  #ep-intro canvas{position:absolute;inset:0;width:100%;height:100%;transition:opacity .6s,transform .6s}
  .ep-flash{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(circle at 50% 50%,#fff 0,rgba(255,244,214,.85) 10%,rgba(255,213,77,.25) 30%,transparent 60%);opacity:0;animation:ep-flash .8s ease-out .9s forwards}
  @keyframes ep-flash{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
  .ep-onda{position:absolute;left:50%;top:50%;z-index:2;width:22vmin;height:22vmin;margin:-11vmin 0 0 -11vmin;border-radius:50%;border:2px solid rgba(255,232,160,.95);box-shadow:0 0 34px rgba(255,213,77,.75),inset 0 0 26px rgba(255,213,77,.5);opacity:0;animation:ep-onda 1.1s cubic-bezier(.15,.7,.3,1) .93s forwards}
  .ep-onda.ep-b{border-color:rgba(94,226,212,.85);box-shadow:0 0 30px rgba(94,226,212,.6);animation-delay:1.06s}
  .ep-onda.ep-c{border-color:rgba(255,120,40,.8);box-shadow:0 0 30px rgba(255,106,26,.55);animation-delay:1.19s}
  @keyframes ep-onda{0%{opacity:1;transform:scale(.15)}100%{opacity:0;transform:scale(6)}}
  .ep-caja{position:relative;z-index:4;transform-style:preserve-3d}
  .ep-logo{position:relative;font:900 clamp(46px,13vw,90px)/1.08 ui-sans-serif,"Segoe UI Variable Display","Segoe UI",Roboto,system-ui,sans-serif;letter-spacing:-.035em;color:#fff;white-space:nowrap;padding:0 .14em;transform-style:preserve-3d}
  .ep-logo .ep-l{display:inline-block;opacity:0;transform:rotateX(-100deg) translateY(.35em) scale(.9);transform-origin:50% 80%;filter:blur(10px);text-shadow:0 0 10px rgba(255,255,255,.25),0 4px 18px rgba(0,0,0,.7);animation:ep-letra2 .75s cubic-bezier(.2,.9,.25,1.25) forwards,ep-destello .55s ease-in-out forwards;animation-delay:calc(var(--i) * 50ms + 980ms),calc(var(--i) * 45ms + 2050ms)}
  @keyframes ep-letra2{55%{filter:blur(0)}to{opacity:1;transform:none;filter:none}}
  @keyframes ep-destello{0%,100%{text-shadow:0 0 10px rgba(255,255,255,.25),0 4px 18px rgba(0,0,0,.7)}45%{color:#fffbe6;text-shadow:0 0 14px #fff,0 0 34px rgba(255,213,77,.95),0 0 60px rgba(255,170,60,.6)}}
  .ep-logo .ep-marca{position:absolute;z-index:-1;left:.04em;right:.04em;bottom:.12em;height:.42em;border-radius:.1em .24em .14em .12em;background:linear-gradient(90deg,#ffe36e,#ffd54d 45%,#ffb12e 80%,#ff8a3d);box-shadow:0 0 40px rgba(255,213,77,.7),0 0 90px rgba(255,150,60,.35);transform-origin:left center;transform:scaleX(0) skewX(-10deg) rotate(-1.4deg);animation:ep-marca .6s cubic-bezier(.75,0,.25,1) 1.5s forwards}
  .ep-logo .ep-punta{position:absolute;bottom:.1em;left:0;width:.5em;height:.5em;margin-left:-.25em;border-radius:50%;background:radial-gradient(circle,#fff 0,#fff3b0 35%,rgba(255,213,77,0) 70%);box-shadow:0 0 34px 12px rgba(255,213,77,.75);opacity:0;animation:ep-punta .6s cubic-bezier(.75,0,.25,1) 1.5s forwards}
  @keyframes ep-punta{0%{left:2%;opacity:1}88%{opacity:1}100%{left:98%;opacity:0}}
  .ep-intro-sub{position:absolute;z-index:4;left:0;right:0;bottom:calc(15vh + env(safe-area-inset-bottom));text-align:center;font:800 12.5px/1.4 ui-sans-serif,system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase}
  .ep-intro-sub span{display:inline-block;margin:0 .45em;opacity:0;transform:translateY(10px);filter:blur(6px);animation:ep-sub .55s ease forwards;animation-delay:calc(var(--i) * 160ms + 1850ms)}
  @keyframes ep-sub{to{opacity:1;transform:none;filter:none}}
  #ep-intro.ep-fuera{animation:ep-intro-sale .65s cubic-bezier(.6,0,.4,1) forwards;pointer-events:none}
  #ep-intro.ep-fuera .ep-caja{transition:transform .65s cubic-bezier(.6,0,.4,1),opacity .5s,filter .5s;transform:scale(2.1) translateZ(80px);opacity:0;filter:blur(8px)}
  #ep-intro.ep-fuera canvas{opacity:0;transform:scale(1.4)}
  @keyframes ep-letra{to{opacity:1;transform:none;filter:none}}
  @keyframes ep-marca{to{transform:scaleX(1) skewX(-10deg) rotate(-1.4deg)}}
  @keyframes ep-aparece{to{opacity:1}}
  @keyframes ep-intro-sale{to{opacity:0;visibility:hidden}}
  @keyframes ep-gira{to{transform:rotate(360deg)}}
  @keyframes ep-respira{0%,100%{transform:scale(.9);opacity:.7}50%{transform:scale(1.08);opacity:1}}
  /* la app entra en escena */
  body.ep-entra header{animation:ep-baja .75s cubic-bezier(.2,.9,.2,1) both}
  body.ep-entra footer,body.ep-entra #pie{animation:ep-sube .75s cubic-bezier(.2,.9,.2,1) .06s both}
  body.ep-entra main,body.ep-entra #bajar{animation:ep-zoom .8s cubic-bezier(.2,.9,.2,1) .1s both}
  @keyframes ep-baja{from{opacity:0;transform:translateY(-26px)}}
  @keyframes ep-sube{from{opacity:0;transform:translateY(32px)}}
  @keyframes ep-zoom{from{opacity:0;transform:scale(.965)}}
  /* ---- chispas ---- */
  #ep-chispas{position:fixed;inset:0;width:100%;height:100%;z-index:100;pointer-events:none}
  /* ---- onda al tocar botones ---- */
  :where(.modo,.b,.fmt,.bt,.acc,.b2,.ep-sug,header button,.ll-bot button,.opc button,.adm-bar button,.acc3 button,.ep-mini,.mg-f){position:relative;overflow:hidden}
  .ep-onda{position:absolute;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.42) 0,rgba(255,255,255,.16) 38%,transparent 68%);transform:scale(0);animation:ep-onda .62s cubic-bezier(.2,.8,.2,1) forwards}
  @keyframes ep-onda{to{transform:scale(1);opacity:0}}
  /* ---- ola de color al cambiar de modo ---- */
  .ep-ola{position:fixed;inset:0;z-index:2;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(circle at var(--x) var(--y),rgba(var(--c),.38),rgba(var(--c),.12) 40%,transparent 72%);clip-path:circle(0px at var(--x) var(--y));animation:ep-ola .95s cubic-bezier(.25,.7,.2,1) forwards}
  .ep-ola::after{content:'';position:absolute;left:var(--x);top:var(--y);width:0;height:0;border-radius:50%;border:2px solid rgba(var(--c),.9);transform:translate(-50%,-50%);box-shadow:0 0 26px rgba(var(--c),.6),inset 0 0 26px rgba(var(--c),.35);animation:ep-anillo .85s cubic-bezier(.2,.7,.2,1) forwards}
  @keyframes ep-ola{55%{opacity:1}to{clip-path:circle(170vmax at var(--x) var(--y));opacity:0}}
  @keyframes ep-anillo{to{width:240vmax;height:240vmax;opacity:0;border-width:1px}}
  /* ---- indicador que se desliza entre los modos ---- */
  .modos{position:relative}
  .modos .modo{z-index:1}
  .ep-ind{position:absolute;z-index:0;left:0;top:0;width:0;height:0;border-radius:999px;pointer-events:none;background-color:rgba(var(--glow),.2);background-image:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,0) 62%);border:1px solid rgba(var(--glow),.85);box-shadow:0 0 22px rgba(var(--glow),.34),inset 0 1px 0 rgba(255,255,255,.16);transition:left .5s cubic-bezier(.3,1.35,.45,1),width .5s cubic-bezier(.3,1.35,.45,1),top .3s,height .3s,background-color .45s,border-color .45s,box-shadow .45s}
  .modos.ep-con-ind .modo[aria-pressed="true"]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;color:#fff}
  /* ---- cielo: estrellas fugaces y profundidad (se mueve un poquito con el celular o el mouse) ---- */
  .ep-fugaz{position:absolute;width:150px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(200,220,255,.6) 70%,#fff);filter:drop-shadow(0 0 6px rgba(190,210,255,.9));transform-origin:right center;opacity:0;animation:ep-fugaz 1.3s cubic-bezier(.3,0,.7,1) forwards}
  @keyframes ep-fugaz{0%{opacity:0;transform:rotate(var(--ang)) translateX(-60px) scaleX(.3)}12%{opacity:1}70%{opacity:1}100%{opacity:0;transform:rotate(var(--ang)) translateX(340px) scaleX(1)}}
  .ep-fugaz::after{content:'';position:absolute;right:-3px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:#fff;box-shadow:0 0 8px 3px rgba(210,225,255,.9)}
  .ep-fugaz.ep-grande{width:250px;height:3px;animation-duration:1.7s}
  .ep-fugaz.ep-grande::after{width:7px;height:7px;margin-top:-3.5px;box-shadow:0 0 14px 5px rgba(220,232,255,.95)}
  #aurora{translate:calc(var(--px,0) * 26px) calc(var(--py,0) * 18px)}
  /* ---- 🌌 cielo vivo: aurora en WebGL (en Pragmus, el fondo del mar), luna, montañas con pinos, niebla, luciérnagas y peces ---- */
  #ep-fondo{position:fixed;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block}
  html.ep-gl #cielo{background:none}
  html.ep-gl #aurora{display:none}
  html.ep-gl #capa{background:none!important}
  html.ep-gl body.m-tareas #capa{background:repeating-linear-gradient(180deg,transparent 0 31px,rgba(150,175,255,.06) 31px 32px)!important}
  html.ep-gl #llamada{background:radial-gradient(circle at 50% 38%,rgba(15,53,80,.42) 0%,rgba(7,21,40,.64) 55%,rgba(2,6,15,.88) 100%)}
  html.ep-gl body:has(#llamada.on) :is(header,main,footer,#espera,#bajar){visibility:hidden}
  #cielo{--ep-borde:150,255,210;--ep-niebla:190,200,255}
  body.m-pragmus #cielo{--ep-borde:120,230,255;--ep-niebla:110,210,225}
  body.m-tareas #cielo{--ep-borde:255,190,110;--ep-niebla:255,185,150}
  #cielo .ep-estrellas{position:absolute;inset:0;transition:opacity 1.2s ease}
  #cielo :is(.luna,.nube,.ave){transition:opacity 1.2s ease}
  body.m-pragmus #cielo :is(.ep-estrellas,.luna,.nube,.ave){opacity:0}
  body.m-tareas #cielo .ep-estrellas{opacity:.4}
  #cielo .luna{top:max(9%,158px)}
  html.ep-gl .bienvenida{background:linear-gradient(180deg,rgba(16,22,54,.56),rgba(8,12,32,.46))}
  #cielo .luna{translate:calc(var(--px,0) * -16px) calc(var(--py,0) * -10px);background:radial-gradient(circle at 66% 60%,rgba(158,124,88,.28) 0 8%,transparent 9.5%),radial-gradient(circle at 33% 68%,rgba(158,124,88,.22) 0 6%,transparent 7.5%),radial-gradient(circle at 57% 27%,rgba(158,124,88,.2) 0 4.5%,transparent 6%),radial-gradient(circle at 29% 36%,rgba(150,118,86,.17) 0 10%,transparent 12%),radial-gradient(circle at 77% 41%,rgba(150,118,86,.15) 0 5%,transparent 6.5%),radial-gradient(circle at 38% 36%,#fffaf0,#f3ddb0 52%,#d2a96e);box-shadow:inset -8px -7px 16px rgba(110,72,36,.38),0 0 24px 5px rgba(255,238,200,.3),0 0 70px 22px rgba(245,226,184,.12)}
  #cielo .luna::before{content:'';position:absolute;inset:-72px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,240,210,.2) 0,rgba(255,236,200,.07) 34%,transparent 64%);animation:ep-respira 6.5s ease-in-out infinite}
  #cielo .luna::after{content:'';position:absolute;inset:-36px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,transparent 57%,rgba(255,230,190,.08) 63%,rgba(170,185,255,.07) 69%,transparent 76%)}
  #cielo .monte{--ep-m1:#221c45;--ep-m1t:#2e2760;--ep-m2:#161231;--ep-m2t:#1e1842;--ep-m3:#0a0817;--ep-m3t:#110d24;left:-18px;right:-18px;height:30vh;translate:none}
  body.m-pragmus #cielo .monte{--ep-m1:#0a2c3d;--ep-m1t:#0e3d50;--ep-m2:#072130;--ep-m2t:#0a2c3c;--ep-m3:#03111b;--ep-m3t:#071c28}
  body.m-tareas #cielo .monte{--ep-m1:#3b1f3c;--ep-m1t:#4d2645;--ep-m2:#24132a;--ep-m2t:#2e1832;--ep-m3:#0f0912;--ep-m3t:#160d19}
  #cielo .monte svg{position:absolute;left:0;bottom:0;width:100%;height:100%;overflow:visible}
  #cielo .monte :is(path,stop){transition:fill 1.2s ease,stroke 1.2s ease,stop-color 1.2s ease,opacity 1.2s ease}
  #cielo .ep-m1{translate:calc(var(--px,0) * -4px) calc(var(--py,0) * -2px)}
  #cielo .ep-m2{translate:calc(var(--px,0) * -8px) calc(var(--py,0) * -3px)}
  #cielo .ep-m3{translate:calc(var(--px,0) * -13px) 0}
  #cielo .ep-borde{fill:none;stroke:rgb(var(--ep-borde));stroke-width:1.3;stroke-linejoin:round;stroke-linecap:round}
  #cielo .ep-borde.ep-halo{stroke-width:7}
  body.m-pragmus #cielo .ep-pino{opacity:0}
  #cielo .ep-niebla{position:absolute;left:-40%;width:180%;bottom:22%;height:38%;pointer-events:none;background:radial-gradient(ellipse 22% 50% at 20% 60%,rgba(var(--ep-niebla),.13),transparent 70%),radial-gradient(ellipse 18% 46% at 48% 55%,rgba(var(--ep-niebla),.1),transparent 70%),radial-gradient(ellipse 24% 52% at 78% 62%,rgba(var(--ep-niebla),.12),transparent 70%);animation:ep-niebla 46s ease-in-out infinite alternate}
  @keyframes ep-niebla{to{transform:translateX(16%)}}
  #cielo .ep-luz{position:absolute;width:3px;height:3px;border-radius:50%;background:rgb(var(--glow));box-shadow:0 0 6px 1px rgba(var(--glow),.95),0 0 18px 5px rgba(var(--glow),.3);opacity:0;scale:var(--s,1);animation:ep-luz 11s ease-in-out infinite;pointer-events:none}
  @keyframes ep-luz{0%{opacity:0;transform:translate(0,0)}15%{opacity:.95}40%{opacity:.3}58%{opacity:.85}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
  #cielo .ep-pez{position:absolute;left:0;fill:rgba(3,22,36,.55);opacity:0;transition:opacity 1.4s ease;animation:ep-nada linear infinite;pointer-events:none}
  #cielo .ep-pez.ep-izq{animation-name:ep-nada-izq}
  #cielo .ep-tiburon{width:118px;height:47px;fill:rgba(2,16,28,.34)}
  body.m-pragmus #cielo .ep-pez{opacity:1}
  body:not(.m-pragmus) #cielo .ep-pez{animation-play-state:paused}
  @keyframes ep-nada{0%{transform:translate(-22vw,0)}25%{transform:translate(18vw,-9px)}50%{transform:translate(55vw,7px)}75%{transform:translate(86vw,-5px)}100%{transform:translate(122vw,0)}}
  @keyframes ep-nada-izq{0%{transform:translate(122vw,0) scaleX(-1)}25%{transform:translate(86vw,8px) scaleX(-1)}50%{transform:translate(50vw,-6px) scaleX(-1)}75%{transform:translate(18vw,5px) scaleX(-1)}100%{transform:translate(-22vw,0) scaleX(-1)}}
  #capa .bur{background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.62) 0 10%,rgba(190,240,255,.14) 27%,rgba(190,240,255,.04) 70%)}
  /* ---- mensajes ---- */
  .msg{position:relative}
  #hilo .msg{animation:ep-msg-ia .55s cubic-bezier(.2,.9,.25,1.12) both;animation-delay:var(--d,0s);transform-origin:12% 100%}
  #hilo .msg.yo{animation-name:ep-msg-yo;transform-origin:100% 100%}
  #hilo .msg.ep-ya{animation:none}
  @keyframes ep-msg-ia{from{opacity:0;transform:translate(-14px,14px) scale(.94);filter:blur(4px)}}
  @keyframes ep-msg-yo{from{opacity:0;transform:translate(22px,28px) scale(.86)}}
  /* mientras escribe: borde de luz que gira y un cursor que late */
  .msg.ep-vivo::before{content:'';position:absolute;inset:-1px;border-radius:inherit;padding:1.6px;pointer-events:none;background:conic-gradient(from var(--ep-giro),rgba(var(--glow),0) 0deg,rgba(var(--glow),.95) 70deg,#fff 84deg,rgba(var(--glow),.25) 120deg,rgba(var(--glow),0) 180deg,rgba(var(--glow),0) 360deg);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:ep-giro 1.5s linear infinite}
  @keyframes ep-giro{to{--ep-giro:360deg}}
  .msg.ep-vivo .ep-cola::after{content:'';display:inline-block;width:.5em;height:1.05em;margin-left:3px;vertical-align:-.17em;border-radius:3px;background:rgb(var(--glow));box-shadow:0 0 12px rgba(var(--glow),.9);animation:ep-cursor 1s ease-in-out infinite}
  @keyframes ep-cursor{50%{opacity:.2;transform:scaleY(.7)}}
  /* al terminar: un barrido de marcatextos */
  .msg.ep-listo::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(100deg,transparent 35%,rgba(var(--glow),.3) 46%,rgba(255,255,255,.38) 50%,rgba(var(--glow),.3) 54%,transparent 65%) no-repeat;background-size:260% 100%;background-position:130% 0;animation:ep-barrido 1.15s cubic-bezier(.45,0,.2,1) forwards;mix-blend-mode:screen}
  @keyframes ep-barrido{to{background-position:-40% 0;opacity:0}}
  .ep-mini{background:none;border:0;color:var(--mut);font:inherit;font-size:12.5px;padding:2px 7px;margin-left:4px;border-radius:8px;cursor:pointer;transition:color .2s,background .2s}
  .ep-mini:active{transform:scale(.92)} .ep-mini.ok{color:#7ee2a8}
  .ep-mini.reintentar{color:#ffd0d6;border:1px solid rgba(255,138,160,.45);background:rgba(255,100,120,.1);margin:8px 0 0;padding:6px 12px;font-size:13.5px}
  /* Markdown */
  .msg h3,.msg h4,.msg h5,.msg h6{margin:.75em 0 .3em;line-height:1.25;color:#fff;letter-spacing:-.01em}
  .msg h3{font-size:1.15em}.msg h4{font-size:1.06em}.msg h5,.msg h6{font-size:1em;color:rgb(var(--glow))}
  .msg :is(h3,h4,h5,h6):first-child{margin-top:.15em}
  .msg ol,.msg ul{margin:.35em 0;padding-left:1.4em}.msg li{margin:.2em 0}.msg li::marker{color:rgb(var(--glow));font-weight:800}
  .msg blockquote{margin:.5em 0;padding:.45em .85em;border-left:3px solid rgb(var(--glow));background:rgba(var(--glow),.08);border-radius:0 10px 10px 0;color:#dfe7ff}
  .msg blockquote p{margin:.15em 0}
  .msg hr{border:0;height:1px;background:linear-gradient(90deg,transparent,rgba(var(--glow),.65),transparent);margin:.85em 0}
  .msg a{color:rgb(var(--glow));text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px;overflow-wrap:anywhere}
  .msg.yo a{color:#fff}
  .msg b{color:#fff;font-weight:750}
  .msg s{opacity:.7}
  .msg .tabla{overflow-x:auto;margin:.55em 0;border-radius:12px;border:1px solid rgba(170,190,255,.2);background:rgba(4,8,22,.35)}
  .msg table{border-collapse:collapse;width:100%;font-size:.92em}
  .msg th,.msg td{padding:.45em .7em;text-align:left;border-bottom:1px solid rgba(170,190,255,.12);vertical-align:top}
  .msg th{background:rgba(var(--glow),.13);color:#fff;font-weight:750;white-space:nowrap}
  .msg tr:last-child td{border-bottom:0}.msg tbody tr:nth-child(even){background:rgba(255,255,255,.028)}
  .msg .ac{text-align:center}.msg .ad{text-align:right}
  .msg .codigo{margin:.55em 0;border-radius:12px;overflow:hidden;border:1px solid rgba(170,190,255,.2);background:#060b1c}
  .msg .codigo-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 6px 4px 11px;font-size:11.5px;color:var(--mut);background:rgba(255,255,255,.045);border-bottom:1px solid rgba(170,190,255,.12)}
  .msg .codigo pre{margin:0;padding:10px 12px;overflow-x:auto;background:none;border-radius:0;font-size:13px;line-height:1.5}
  .msg .codigo code{background:none;padding:0;font-family:ui-monospace,"Cascadia Code",Consolas,monospace;white-space:pre}
  .ep-copiar{border:1px solid rgba(170,190,255,.25);background:rgba(255,255,255,.05);color:#dbe4ff;border-radius:8px;padding:3px 9px;font:inherit;font-size:11.5px;cursor:pointer}
  .ep-copiar.ok{color:#7ee2a8;border-color:rgba(126,226,168,.5)}
  .msg .bloque-pl{margin:.55em 0;padding:.6em .85em;border-radius:12px;background:rgba(var(--glow),.07);border:1px dashed rgba(var(--glow),.42);white-space:pre-wrap;font-size:.93em}
  .msg .bloque-pl::before{content:attr(data-t);display:block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:rgb(var(--glow));margin-bottom:4px}
  /* ---- espera: pastilla de vidrio con texto que brilla ---- */
  #espera{width:max-content;max-width:calc(100% - 24px);margin:0 12px 8px;padding:3px 16px 3px 8px!important;border-radius:999px;background:linear-gradient(135deg,rgba(var(--glow),.16),rgba(255,255,255,.035));border:1px solid rgba(var(--glow),.38);box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 26px rgba(var(--glow),.14),inset 0 1px 0 rgba(255,255,255,.1);-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4)}
  body.ocupado #espera{animation:ep-pastilla .45s cubic-bezier(.2,.9,.25,1.25) both}
  @keyframes ep-pastilla{from{opacity:0;transform:translateY(12px) scale(.9)}}
  #espera svg{width:118px!important;height:50px!important;flex:none}
  #esperaTxt{font-weight:650;font-variant-numeric:tabular-nums;background:linear-gradient(90deg,#c9d5f5 0%,#fff 40%,rgb(var(--glow)) 50%,#fff 60%,#c9d5f5 100%);background-size:240% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ep-brillo-txt 2.4s linear infinite}
  @keyframes ep-brillo-txt{from{background-position:120% 0}to{background-position:-120% 0}}
  /* ---- botón de enviar: el avioncito sale volando; mientras contesta se vuelve botón de parar ---- */
  #enviar{min-width:50px}
  #enviar .ep-ico{display:inline-block;pointer-events:none}
  #enviar.ep-vuela .ep-ico{animation:ep-vuela .5s cubic-bezier(.5,0,.2,1)}
  @keyframes ep-vuela{40%{transform:translate(20px,-20px) rotate(-30deg) scale(.6);opacity:0}41%{transform:translate(-16px,16px) scale(.6);opacity:0}to{transform:none;opacity:1}}
  body.generando #enviar{background:linear-gradient(135deg,#ff6b81,#d8344e)!important;box-shadow:0 8px 22px rgba(216,52,78,.42)!important;color:#fff!important;border-color:#ff8597!important}
  body.generando #enviar::after{content:'';position:absolute;inset:3px;border-radius:inherit;border:2px solid transparent;border-top-color:rgba(255,255,255,.9);animation:ep-gira .8s linear infinite;pointer-events:none}
  #enviar.ep-vacio{filter:saturate(.55) brightness(.8)}
  #enviar.ep-latir{animation:ep-latir .38s cubic-bezier(.2,.9,.25,1.4)}
  @keyframes ep-latir{50%{transform:scale(1.12)}}
  /* ---- bajar al final ---- */
  .ep-abajo{position:absolute;right:14px;top:-54px;z-index:5;width:42px;height:42px;border-radius:50%;border:1px solid rgba(var(--glow),.55);background:rgba(10,16,40,.85);color:#fff;font-size:18px;line-height:1;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 18px rgba(var(--glow),.25);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);opacity:0;transform:translateY(12px) scale(.7);pointer-events:none;transition:opacity .25s,transform .35s cubic-bezier(.2,.9,.25,1.3);cursor:pointer}
  .ep-abajo.on{opacity:1;transform:none;pointer-events:auto}
  .ep-abajo.on::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(var(--glow),.6);animation:ep-pulso 1.6s ease-out infinite}
  @keyframes ep-pulso{from{transform:scale(.85);opacity:1}to{transform:scale(1.35);opacity:0}}
  /* ---- bienvenida con ideas para empezar ---- */
  .bienvenida{position:relative;animation:ep-pop .7s cubic-bezier(.2,.9,.25,1.2) both}
  .bv-ico{position:relative;width:76px;height:76px;margin:2px auto 12px;display:grid;place-items:center;font-size:36px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.24),rgba(var(--glow),.2) 45%,rgba(var(--glow),.05) 70%);box-shadow:0 0 42px rgba(var(--glow),.36),inset 0 0 18px rgba(var(--glow),.26);animation:ep-flota 3.2s ease-in-out infinite}
  .bv-ico::before{content:'';position:absolute;inset:-8px;border-radius:50%;border:1.5px dashed rgba(var(--glow),.55);animation:ep-gira 12s linear infinite}
  .bv-ico::after{content:'';position:absolute;inset:-16px;border-radius:50%;border:1px solid rgba(var(--glow),.22);animation:ep-respira 2.6s ease-in-out infinite}
  .bienvenida .bv-t{display:block;font-size:21px;font-weight:850;color:#fff;margin-bottom:4px;letter-spacing:-.015em}
  .bienvenida .bv-d{font-size:14px;line-height:1.5;color:#cdd8f5}
  .sugs{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin-top:15px}
  .ep-sug{border:1px solid rgba(var(--glow),.38);background:rgba(var(--glow),.09);color:#eef3ff;border-radius:999px;padding:8px 12px;font:inherit;font-size:13px;line-height:1.2;cursor:pointer;opacity:0;animation:ep-pop .5s cubic-bezier(.2,.9,.25,1.3) forwards;animation-delay:calc(.28s + var(--i,0) * 70ms);transition:background .2s,border-color .2s}
  .ep-sug:active{background:rgba(var(--glow),.22)}
  @keyframes ep-pop{from{opacity:0;transform:translateY(14px) scale(.92)}to{opacity:1;transform:none}}
  @keyframes ep-flota{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  /* ---- 🔥 Mighty: anillo de fuego que gira ---- */
  #btnMighty{position:relative;overflow:hidden;isolation:isolate;border-color:transparent!important;background:transparent!important;color:#ffe6cc!important;text-shadow:0 0 10px rgba(255,120,50,.85);animation:ep-fuego 2.2s ease-in-out infinite}
  #btnMighty::before{content:'';position:absolute;z-index:-2;inset:-60%;background:conic-gradient(from var(--ep-giro),#ff2a00,#ffb300,#ff3d6e,#ff7a00,#ffd000,#ff2a00);animation:ep-giro 2.6s linear infinite}
  #btnMighty::after{content:'';position:absolute;z-index:-1;inset:1.7px;border-radius:inherit;background:radial-gradient(120% 140% at 50% 125%,rgba(255,90,20,.5),transparent 62%),linear-gradient(135deg,#2b0b05,#27041c)}
  @keyframes ep-fuego{0%,100%{box-shadow:0 0 14px rgba(255,90,40,.32)}45%{box-shadow:0 0 28px rgba(255,120,40,.58)}62%{box-shadow:0 0 16px rgba(255,70,60,.36)}}
  .ep-tiembla{animation:ep-tiembla .42s!important}
  @keyframes ep-tiembla{10%,90%{transform:translateX(-1px)}20%,80%{transform:translateX(3px)}30%,50%,70%{transform:translateX(-6px)}40%,60%{transform:translateX(6px)}}
  /* ---- detalles ---- */
  #pulso.on{animation:ep-latido 2.2s ease-out infinite}
  @keyframes ep-latido{0%{box-shadow:0 0 8px #3ddc84,0 0 0 0 rgba(61,220,132,.6)}70%{box-shadow:0 0 8px #3ddc84,0 0 0 9px rgba(61,220,132,0)}100%{box-shadow:0 0 8px #3ddc84,0 0 0 0 rgba(61,220,132,0)}}
  header h1 span{background-repeat:no-repeat;background-size:100% 100%;animation:ep-subraya .9s cubic-bezier(.7,0,.3,1) .35s both}
  @keyframes ep-subraya{from{background-size:0% 100%}}
  #entrar.on .tarjeta,#admin.on .adm,#memoria.on .adm,#bajar .tarjeta{animation:ep-pop .6s cubic-bezier(.2,.9,.25,1.15) both}
  .persona{animation:ep-pop .45s cubic-bezier(.2,.9,.25,1.15) both;animation-delay:calc(var(--n,0) * 45ms)}
  #llamada.on{animation:ep-llamada .5s cubic-bezier(.2,.9,.25,1.1) both}
  @keyframes ep-llamada{from{opacity:0;transform:scale(1.06)}}
  #llamada[data-e="habla"] .anillo{animation:none!important;transform:scale(calc(1 + var(--vol,0) * .24));transition:transform 90ms linear}
  #llamada[data-e="escucha"] .anillo{scale:calc(1 + var(--vol,0) * .2)}
  #orbe{filter:drop-shadow(0 0 calc(14px + var(--vol,0) * 46px) rgba(80,200,255,.55));transition:filter 90ms linear}
  textarea{transition:border-color .2s,box-shadow .25s,background .2s,height .12s}
  progress{accent-color:rgb(var(--glow))}
  .ep-carga{display:flex;flex-direction:column;align-items:center;gap:6px;margin:16px 0 2px}
  .ep-carga svg{width:124px;height:124px;overflow:visible}
  @media (prefers-reduced-motion:reduce){#ep-intro,.ep-ola,.ep-fugaz,#ep-chispas,#cielo .ep-pez,#cielo .ep-luz{display:none!important}.ep-sug{opacity:1;animation:none}#hilo .msg,.bienvenida,.bv-ico,.bv-ico::before,.bv-ico::after,#btnMighty,#btnMighty::before,.msg.ep-vivo::before,#esperaTxt,.persona,header h1 span{animation:none!important}}
  `;
  const st = document.createElement('style'); st.id = 'epico-css'; st.textContent = CSS_EPICO; (document.head || document.documentElement).appendChild(st);

  // ---------- chispas (partículas que brillan) ----------
  let lienzo = null, cx = null, parts = [], corriendo = false, dpr = 1;
  const sprites = new Map();
  function sprite(rgb) {
    let s = sprites.get(rgb); if (s) return s;
    s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, `rgba(${rgb},1)`); gr.addColorStop(0.5, `rgba(${rgb},.32)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); sprites.set(rgb, s); return s;
  }
  function medir() { if (!lienzo) return; dpr = Math.min(2, devicePixelRatio || 1); lienzo.width = Math.round(innerWidth * dpr); lienzo.height = Math.round(innerHeight * dpr); }
  function asegurarLienzo() {
    if (lienzo && lienzo.isConnected) return true; if (!document.body) return false;
    lienzo = document.createElement('canvas'); lienzo.id = 'ep-chispas'; lienzo.setAttribute('aria-hidden', 'true'); document.body.appendChild(lienzo);
    cx = lienzo.getContext('2d'); medir(); addEventListener('resize', medir, { passive: true }); return true;
  }
  function cuadro() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); cx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => (p.v -= p.dv) > 0);
    for (const p of parts) {
      p.vy += p.g; p.vx *= p.r; p.vy *= p.r; p.x += p.vx; p.y += p.vy;
      const sz = p.s * (0.35 + 0.65 * p.v); cx.globalAlpha = Math.min(1, p.v * 1.7);
      cx.drawImage(sprite(p.c), p.x - sz, p.y - sz, sz * 2, sz * 2);
    }
    cx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(cuadro); else { corriendo = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  // chispas(x, y, opciones) o chispas(elemento, opciones)
  function chispas(x, y, o) {
    if (quieto) return;
    if (x && x.getBoundingClientRect) { const r = x.getBoundingClientRect(); o = y || {}; x = r.left + r.width / 2; y = r.top + r.height / 2; }
    o = o || {}; if (!asegurarLienzo() || document.hidden) return;
    const n = o.n || 22, c = o.color || '255,213,77', f = o.fuerza || 1;
    for (let i = 0; i < n; i++) {
      const a = o.angulo != null ? o.angulo + al(-(o.abre || 0.6), o.abre || 0.6) : al(0, Math.PI * 2), v = al(1.4, 5.6) * f;
      parts.push({ x: x + al(-3, 3), y: y + al(-3, 3), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.sube || 0), g: o.gravedad == null ? 0.12 : o.gravedad, r: 0.955, s: al(3, 7.5) * (o.tam || 1), c: Array.isArray(c) ? c[i % c.length] : c, v: 1, dv: al(0.011, 0.026) / (o.vida || 1) });
    }
    if (parts.length > 420) parts.splice(0, parts.length - 420);
    if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
  }

  // ---------- onda al tocar cualquier botón ----------
  const SEL_ONDA = '.modo,.b,.fmt,.bt,.acc,.b2,.ep-sug,header button,.ll-bot button,.opc button,.adm-bar button,.acc3 button,.ep-mini,.mg-f';
  document.addEventListener('pointerdown', (e) => {
    if (quieto) return; const b = e.target && e.target.closest && e.target.closest(SEL_ONDA); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.3, o = document.createElement('span');
    o.className = 'ep-onda'; o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(o); setTimeout(() => o.remove(), 650);
  }, { passive: true, capture: true });

  // ---------- ola de color (cambio de modo) ----------
  function ola(origen, rgb) {
    if (quieto || !document.body) return;
    let x = innerWidth / 2, y = 0; if (origen && origen.getBoundingClientRect) { const r = origen.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    const o = document.createElement('div'); o.className = 'ep-ola'; o.style.cssText = `--x:${x}px;--y:${y}px;--c:${rgb || '255,213,77'}`;
    document.body.appendChild(o); setTimeout(() => o.remove(), 1050);
    chispas(x, y, { n: 18, color: [rgb || '255,213,77', '255,255,255'], fuerza: 0.9, gravedad: 0.06 });
  }
  // cambia el contenido de un elemento con una transición suave (sale, cambia, entra)
  async function transicion(el, cambiar) {
    if (quieto || !el || !el.animate) { cambiar(); return; }
    const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px) scale(.985)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' });
    try { await a.finished; } catch { /* se canceló */ }
    cambiar();
    el.animate([{ opacity: 0, transform: 'translateY(14px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    a.cancel();
  }
  // indicador que se desliza al modo elegido
  function indicador(cont) {
    if (!cont) return () => {};
    let ind = cont.querySelector('.ep-ind');
    if (!ind) { ind = document.createElement('i'); ind.className = 'ep-ind'; ind.setAttribute('aria-hidden', 'true'); cont.prepend(ind); cont.classList.add('ep-con-ind'); }
    const mover = (sin) => {
      const b = cont.querySelector('.modo[aria-pressed="true"]'); if (!b || !b.offsetWidth) { ind.style.opacity = '0'; return; }
      ind.style.opacity = '1'; if (sin) ind.style.transition = 'none';
      ind.style.left = b.offsetLeft + 'px'; ind.style.top = b.offsetTop + 'px'; ind.style.width = b.offsetWidth + 'px'; ind.style.height = b.offsetHeight + 'px';
      if (sin) { void ind.offsetWidth; ind.style.transition = ''; }
    };
    mover(true); addEventListener('resize', () => mover(true), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mover(true));
    return mover;
  }
  const tiembla = (el) => { if (!el) return; el.classList.remove('ep-tiembla'); void el.offsetWidth; el.classList.add('ep-tiembla'); setTimeout(() => el.classList.remove('ep-tiembla'), 450); };
  const vibrar = (p) => { try { if ((!window.SFX || window.SFX.on) && navigator.vibrate) navigator.vibrate(p); } catch { /* sin vibración */ } };

  // ---------- intro ----------
  function entrada() { if (!document.body) return; document.body.classList.add('ep-entra'); setTimeout(() => document.body.classList.remove('ep-entra'), 1300); }
  function intro(op) {
    const sub = (op && op.sub) || '';
    let visto = false; try { visto = sessionStorage.getItem('ep-intro') === '1'; sessionStorage.setItem('ep-intro', '1'); } catch { /* sin almacenamiento */ }
    if (quieto || visto || /[?&]intro=0\b/.test(location.search) || !document.body) { entrada(); return Promise.resolve(); }
    const COL = { fast: '255,213,77', pragmus: '94,226,212', mighty: '255,120,40', peach: '255,150,190' };
    const subHtml = sub ? sub.split(/\s*·\s*/).map((w, i) => `<span style="--i:${i};color:rgb(${COL[w.toLowerCase()] || '174,189,228'});text-shadow:0 0 14px rgba(${COL[w.toLowerCase()] || '174,189,228'},.7)">${esc(w)}</span>`).join('<span style="--i:1;color:#7c89b8">·</span>') : '';
    const d = document.createElement('div'); d.id = 'ep-intro'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<canvas></canvas><div class="ep-flash"></div><div class="ep-onda"></div><div class="ep-onda ep-b"></div><div class="ep-onda ep-c"></div>`
      + `<div class="ep-caja"><div class="ep-logo"><span class="ep-marca"></span><span class="ep-punta"></span>${[...'Highlight'].map((c, i) => `<span class="ep-l" style="--i:${i}">${c}</span>`).join('')}</div></div>`
      + (subHtml ? `<div class="ep-intro-sub">${subHtml}</div>` : '');
    document.body.appendChild(d);
    // 🌠 lienzo: estrellas a toda velocidad que frenan, y tres luces que giran en espiral hasta chocar en el centro
    const cv = d.querySelector('canvas'), cx = cv.getContext('2d'), dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let W = 0, H = 0; const medir = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }; medir();
    const est = Array.from({ length: 260 }, () => ({ x: al(-1, 1), y: al(-1, 1), z: al(0.05, 1), pz: 0 }));
    const luces = [COL.fast, COL.pragmus, COL.mighty].map((c, k) => ({ c, a: k * 2.094 }));
    const t0 = performance.now(); let vivoI = true;
    const paso = (ahora) => {
      if (!vivoI) return; const t = ahora - t0, mx = W / 2, my = H / 2, esc2 = Math.max(W, H) * 0.55;
      cx.fillStyle = 'rgba(2,4,14,0.34)'; cx.fillRect(0, 0, W, H);
      const vel = t < 700 ? 0.035 : t < 1300 ? 0.035 - (t - 700) / 600 * 0.031 : 0.004;   // rapidísimo y luego calma
      cx.globalCompositeOperation = 'lighter';
      for (const e of est) {
        e.pz = e.z; e.z -= vel; if (e.z <= 0.02) { e.x = al(-1, 1); e.y = al(-1, 1); e.z = 1; e.pz = 1; }
        const x = mx + e.x / e.z * esc2 * 0.35, y = my + e.y / e.z * esc2 * 0.35, px = mx + e.x / e.pz * esc2 * 0.35, py = my + e.y / e.pz * esc2 * 0.35;
        const b = Math.min(1, (1 - e.z) * 1.4); cx.strokeStyle = `rgba(${e.z < 0.3 ? '255,240,200' : '200,215,255'},${b})`; cx.lineWidth = (1 - e.z) * 2.6 * dpr;
        cx.beginPath(); cx.moveTo(px, py); cx.lineTo(x, y); cx.stroke();
      }
      if (t < 1000) {   // las tres luces (Fast, Pragmus, Mighty) en espiral hacia el centro
        const k = Math.min(1, t / 920), r = (1 - k * k * (3 - 2 * k)) * Math.min(W, H) * 0.42, giro = k * 7;
        for (const l of luces) {
          const x = mx + Math.cos(l.a + giro) * r, y = my + Math.sin(l.a + giro) * r, rr = (22 + k * 30) * dpr;
          const g = cx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, `rgba(${l.c},0.95)`); g.addColorStop(1, `rgba(${l.c},0)`);
          cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, rr, 0, 7); cx.fill();
        }
      }
      cx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso); addEventListener('resize', medir);
    return new Promise((ok) => {
      let ido = false;
      const fin = () => { if (ido) return; ido = true; d.classList.add('ep-fuera'); entrada(); setTimeout(() => { vivoI = false; removeEventListener('resize', medir); d.remove(); ok(); }, 660); };
      setTimeout(() => { if (!ido) chispas(innerWidth / 2, innerHeight / 2, { n: 70, color: PALETA, fuerza: 1.6, gravedad: 0.03, vida: 1.3 }); }, 930);
      setTimeout(() => { if (ido) return; const r = d.querySelector('.ep-logo').getBoundingClientRect(); chispas(r.right - r.width * 0.04, r.top + r.height * 0.8, { n: 34, color: ['255,213,77', '255,170,60', '255,255,255'], fuerza: 1.1, gravedad: 0.06, vida: 1 }); }, 2080);
      setTimeout(fin, 3150);
      d.addEventListener('pointerdown', fin);
    });
  }

  // ---------- 🌌 cielo vivo ----------
  // Una aurora boreal de verdad dibujada en WebGL (en Pragmus es el fondo del mar con rayos de luz), montañas en capas
  // con pinos y niebla, luciérnagas, peces, estrellas fugaces y paralaje. Reacciona a la IA: brilla más mientras piensa,
  // lanza una ola de luz cuando termina de contestar y en la llamada late con la voz.
  // Se dibuja a media resolución (la aurora es suave) y a 30 cuadros: gasta menos que la aurora borrosa de CSS que reemplaza.
  const vivo = { px: 0, py: 0, vol: 0, pulso: 0 };   // lo comparten el paralaje, la llamada y el fondo
  const modoDe = () => ((document.body && /\bm-(fast|pragmus|tareas)\b/.exec(document.body.className)) || [0, 'fast'])[1];
  function fugaz(grande) {
    const cielo = document.getElementById('cielo'); if (!cielo || quieto || document.hidden || modoDe() === 'pragmus') return;
    const s = document.createElement('span'); s.className = 'ep-fugaz' + (grande ? ' ep-grande' : '');
    s.style.cssText = `left:${al(4, 60).toFixed(1)}%;top:${al(3, 30).toFixed(1)}%;--ang:${al(14, 34).toFixed(1)}deg`;
    cielo.appendChild(s); setTimeout(() => s.remove(), 1800);
  }
  function fugaces() {
    if (!document.getElementById('cielo') || quieto) return;
    const una = () => { fugaz(Math.random() < 0.2); setTimeout(una, al(4500, 11000)); };
    setTimeout(una, al(1800, 4200));
  }
  function paralaje() {
    if (quieto) return; const capas = ['cielo', 'aurora'].map((id) => document.getElementById(id)).filter(Boolean); if (!capas.length) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const paso = () => { x += (tx - x) * 0.07; y += (ty - y) * 0.07; vivo.px = x; vivo.py = y; for (const c of capas) { c.style.setProperty('--px', x.toFixed(3)); c.style.setProperty('--py', y.toFixed(3)); } raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(paso) : 0; };
    const fijar = (a, b) => { tx = Math.max(-1, Math.min(1, a)); ty = Math.max(-1, Math.min(1, b)); if (!raf) raf = requestAnimationFrame(paso); };
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') fijar((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2); }, { passive: true });
    addEventListener('deviceorientation', (e) => { if (e.gamma == null || e.beta == null) return; fijar(e.gamma / 35, (e.beta - 50) / 35); }, { passive: true });
  }
  // la llamada: la esfera (y el cielo de atrás) crecen con el volumen de la voz
  function volumen(el, leer) {
    let sigue = true, v = 0;
    const paso = () => { if (!sigue) return; let x = 0; try { x = Math.max(0, Math.min(1, leer() || 0)); } catch { /* sin dato */ } v += (x - v) * (x > v ? 0.55 : 0.14); vivo.vol = v; el.style.setProperty('--vol', v.toFixed(3)); requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
    return () => { sigue = false; vivo.vol = 0; el.style.setProperty('--vol', '0'); };
  }

  // números al azar que salen siempre iguales (mulberry32): las montañas no cambian al girar el celular
  const semilla = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function cresta(seed, freq, oct, picos) {
    const r = semilla(seed), tabla = Array.from({ length: 256 }, r);
    const ruido = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return tabla[i & 255] * (1 - u) + tabla[(i + 1) & 255] * u; };
    return (x) => { let s = 0, a = 1, n = 0, k = freq; for (let o = 0; o < oct; o++) { let v = ruido(x * k + o * 17.3); if (picos) v = 1 - Math.abs(v * 2 - 1); s += v * a; n += a; a *= 0.48; k *= 2.17; } return s / n; };
  }
  // un pino de tres pisos
  const pino = (x, y, h, w) => { const f = (a, b) => `${(x + a * w).toFixed(1)},${(y - b * h).toFixed(1)}`; return `M${f(-0.5, 0)}L${f(-0.17, 0.34)}L${f(-0.4, 0.34)}L${f(-0.12, 0.64)}L${f(-0.3, 0.64)}L${f(0, 1)}L${f(0.3, 0.64)}L${f(0.12, 0.64)}L${f(0.4, 0.34)}L${f(0.17, 0.34)}L${f(0.5, 0)}Z`; };
  const CAPAS_MONTE = [
    { c: 'ep-m1', seed: 11, base: 0.64, alto: 0.28, freq: 2.3, oct: 4, picos: true, borde: 0.28 },
    { c: 'ep-m2', seed: 23, base: 0.48, alto: 0.18, freq: 2.9, oct: 4, picos: false, borde: 0.18, pinos: 0.5 },
    { c: 'ep-m3', seed: 37, base: 0.32, alto: 0.1, freq: 3.6, oct: 3, picos: false, borde: 0, pinos: 1 },
  ];
  function montanas() {
    const m = document.querySelector('#cielo .monte'); if (!m) return;
    let hecho = '';
    const dibujar = () => {
      const r = m.getBoundingClientRect(), W = Math.max(200, Math.round(r.width)), H = Math.max(60, Math.round(r.height));
      if (`${W}x${H}` === hecho) return; hecho = `${W}x${H}`;
      let html = '';
      CAPAS_MONTE.forEach((k, n) => {
        const h = cresta(k.seed, k.freq, k.oct, k.picos), y = (x) => H - (k.base + k.alto * (h(x / 400) - 0.5) * 2) * H;
        let linea = ''; for (let x = 0; x <= W + 6; x += 6) linea += `${x ? 'L' : 'M'}${x},${y(x).toFixed(1)}`;
        let arboles = '';
        if (k.pinos) {
          const rr = semilla(k.seed * 7);
          for (let x = rr() * 8; x < W; x += 4 + rr() * 10) {
            if (rr() < 0.15) { x += 14 + rr() * 34; continue; }   // claros en el bosque
            const alto = Math.min(56, H * (0.05 + rr() * 0.09) * k.pinos * (1 + Math.abs(x / W - 0.5) * 0.8));
            arboles += pino(x, y(x) + 2, alto, alto * (0.42 + rr() * 0.14));
          }
        }
        html += `<svg class="${k.c}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${k.c}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--${k.c}t)"/><stop offset=".62" style="stop-color:var(--${k.c})"/></linearGradient></defs>`
          + `<path d="${linea}L${W + 6},${H}L0,${H}Z" fill="url(#${k.c}-g)"/>`
          + (k.borde ? `<path class="ep-borde ep-halo" d="${linea}" style="stroke-opacity:${(k.borde * 0.2).toFixed(2)}"/><path class="ep-borde" d="${linea}" style="stroke-opacity:${k.borde}"/>` : '')
          + (arboles ? `<path class="ep-pino" d="${arboles}" style="fill:var(--${k.c})"/>` : '') + '</svg>';
        if (n === 1) html += '<div class="ep-niebla"></div>';
      });
      m.innerHTML = html;
    };
    dibujar();
    let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(dibujar, 160); }, { passive: true });
  }
  // las estrellas van en una caja para poder apagarlas juntas (bajo el mar no se ven)
  function estrellas(cielo) {
    let caja = cielo.querySelector('.ep-estrellas');
    if (!caja) { caja = document.createElement('div'); caja.className = 'ep-estrellas'; cielo.prepend(caja); }
    cielo.querySelectorAll(':scope > i').forEach((i) => caja.appendChild(i));
    if (!caja.children.length) {
      let h = ''; for (let i = 0; i < 60; i++) { const s = al(1, 2.7); h += `<i${s > 2.25 ? ' class="gr"' : ''} style="left:${al(0, 100).toFixed(1)}%;top:${al(0, 55).toFixed(1)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;animation-duration:${al(2.6, 6).toFixed(1)}s;animation-delay:${-al(0, 6).toFixed(1)}s"></i>`; }
      caja.innerHTML = h;
    }
  }
  // luciérnagas del color del modo (en el mar son plancton que brilla)
  function luciernagas(cielo) {
    if (cielo.querySelector('.ep-luz')) return;
    const n = innerWidth < 700 ? 11 : 18; let h = '';
    for (let i = 0; i < n; i++) h += `<span class="ep-luz" style="left:${al(2, 98).toFixed(1)}%;bottom:${al(4, 30).toFixed(1)}%;--dx:${al(-46, 46).toFixed(0)}px;--dy:${al(-74, -16).toFixed(0)}px;--s:${al(0.6, 1.35).toFixed(2)};animation-duration:${al(8, 15).toFixed(1)}s;animation-delay:${-al(0, 15).toFixed(1)}s"></span>`;
    cielo.insertAdjacentHTML('beforeend', h);
  }
  // peces que nadan en Pragmus... y de vez en cuando, a lo lejos, pasa un tiburón
  function peces(cielo) {
    if (cielo.querySelector('.ep-pez')) return;
    const A = 'M1,10C6,3 17,2 26,7L33,2C32,6 32,14 33,18L26,13C17,18 6,17 1,10Z', B = 'M1,10C6,3 17,2 26,8L32,4C31,7 31,13 32,16L26,12C17,18 6,17 1,10Z';
    let h = '';
    for (let i = 0; i < 4; i++) {
      const s = al(0.7, 1.3);
      h += `<svg class="ep-pez${i % 2 ? ' ep-izq' : ''}" viewBox="0 0 34 20" aria-hidden="true" style="top:${al(18, 62).toFixed(1)}%;width:${(34 * s).toFixed(0)}px;height:${(20 * s).toFixed(0)}px;animation-duration:${al(26, 44).toFixed(0)}s;animation-delay:${-al(0, 44).toFixed(0)}s"><path d="${A}"><animate attributeName="d" dur="${al(0.7, 1.1).toFixed(2)}s" repeatCount="indefinite" values="${A};${B};${A}"/></path></svg>`;
    }
    h += `<svg class="ep-pez ep-tiburon" viewBox="0 0 100 40" aria-hidden="true" style="top:${al(24, 40).toFixed(1)}%;animation-duration:70s;animation-delay:${-al(0, 70).toFixed(0)}s"><path d="M2,22C14,16 34,13 56,14L60,3L68,14C78,15 88,17 92,20L99,9C98,16 98,24 99,32L92,24C86,27 72,29 58,28L52,35L48,28C30,28 12,26 2,22Z"/></svg>`;
    cielo.insertAdjacentHTML('beforeend', h);
  }
  function burbujas() {
    const capa = document.getElementById('capa'); if (!capa || capa.querySelector('.bur')) return;
    let b = ''; for (let i = 0; i < 14; i++) { const s = al(6, 18); b += `<i class="bur" style="left:${al(2, 96).toFixed(1)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;animation-duration:${al(9, 20).toFixed(1)}s;animation-delay:${-al(0, 20).toFixed(1)}s"></i>`; }
    capa.insertAdjacentHTML('beforeend', b);
  }

  // --- el cielo en WebGL ---
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // h21: "hash sin seno" (idea de Dave Hoskins, licencia MIT). Lo demás es de Highlight.
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uR;uniform float uT;uniform vec3 uC[7];uniform vec3 uMF;uniform vec4 uX;uniform vec2 uM;
float h21(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),u.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),u.x),u.y);}
float fbm3(vec2 p){return .5*rn(p)+.25*rn(p*2.03+1.7)+.125*rn(p*4.01+3.1);}
float fbm2(vec2 p){return .62*rn(p)+.31*rn(p*2.1+5.2);}
vec3 cortina(vec2 uv,float asp,float k,float t,float onda){
  float x=(uv.x-.5)*asp*(1.+k*.32)+k*7.31+uM.x*(.012+.022*k);
  float y=uv.y+uM.y*(.006+.01*k);
  float base=.64-k*.05+(fbm3(vec2(x*.6+t*.016,k*3.7))-.44)*.3+sin(x*1.4+t*.09+k*2.1)*.03;
  float d=y-base;
  float perfil=exp(-max(d,0.)*(5.2-k*1.1))*exp(min(d,0.)*42.);
  float r1=rn(vec2(x*22.+t*(.2+.08*k),y*.8-t*.035+k*9.));
  float r2=rn(vec2(x*55.-t*.32,y*1.4+k*4.));
  float rayos=.12+1.6*r1*r1+.4*r2*r2;
  float pliegue=.35+.65*smoothstep(.2,.78,fbm2(vec2(x*1.5-t*.055,k*1.3+t*.018)));
  float brillo=.8+.2*sin(x*8.-t*1.1+k);
  float borde=exp(-abs(d)*55.)*.9;
  float I=(perfil+borde)*rayos*pliegue*brillo*(1.+onda*2.2);
  vec3 c=mix(uC[4]*1.3+.12,uC[4],smoothstep(0.,.03,d));
  c=mix(c,uC[5],smoothstep(.02,.16,d));
  c=mix(c,uC[6],smoothstep(.14,.36,d));
  return c*I*(.38+.18*k);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;
  float asp=uR.x/uR.y,t=uT,E=uX.x,V=uX.y,P=uX.z,mar=uMF.x,sol=uMF.z;
  vec2 p=vec2((uv.x-.5)*asp,uv.y);
  float q=(uv.x-(-.25+P*1.05))*4.5;
  float onda=P>=0.?exp(-q*q)*(1.-smoothstep(.85,1.35,P)):0.;
  vec3 col=mix(uC[2],uC[1],smoothstep(0.,.5,uv.y));
  col=mix(col,uC[0],smoothstep(.35,1.,uv.y));
  col+=uC[3]*exp(-uv.y*6.);
  if(mar<.999){
    float cielo=1.-mar;
    float dl=dot(p-vec2(0.,.64),vec2(-.48,.877));
    float banda=exp(-dl*dl*26.);
    if(banda>.015){
      float polvo=fbm3(p*4.2+2.);
      float grietas=smoothstep(.42,.7,fbm3(p*8.5+7.))*exp(-dl*dl*80.);
      col+=(vec3(.5,.55,1.)*banda*(.25+.9*polvo)*.085-grietas*.03)*cielo*(1.-sol*.75);
    }
    float sd=h21(floor(gl_FragCoord.xy));
    col+=vec3(.75,.8,1.)*smoothstep(.988,1.,sd)*(.35+.9*banda)*.5*cielo*(1.-sol*.6)*smoothstep(.2,.5,uv.y);
    if(uv.y>.26&&uMF.y>.01){
      vec3 a=(cortina(uv,asp,0.,t,onda)+cortina(uv,asp,1.,t,onda)+cortina(uv,asp,2.,t,onda))*uMF.y*(1.+E*.35+V*.9);
      col+=(1.-exp(-a*1.5))/1.5*cielo;
    }
    col+=uC[4]*.07*exp(-uv.y*5.)*cielo*uMF.y*(1.+E*.4+onda);
  }
  if(sol>.001){
    vec2 sc=vec2(.13*asp+uM.x*.01,.245+uM.y*.006),dv=p-sc;
    float r=length(dv);
    float disco=1.-smoothstep(.052,.058,r);
    float halo=exp(-r*6.5)*.5+exp(-r*20.)*.45;
    float cr=(.4+.6*rn(dv/max(r,.001)*3.2+vec2(t*.04,-t*.03)))*exp(-r*2.6)*.3*smoothstep(.05,.14,r);
    float nb=smoothstep(.5,.78,fbm3(vec2(p.x*1.3+t*.006,uv.y*6.5+.7)))*smoothstep(.27,.42,uv.y)*(1.-smoothstep(.62,.84,uv.y));
    vec3 cn=mix(vec3(1.,.62,.38),vec3(.85,.42,.62),smoothstep(.3,.7,uv.y));
    col+=sol*(vec3(1.,.8,.52)*disco*1.05+vec3(1.,.58,.26)*halo*(1.+E*.3)+vec3(1.,.66,.36)*cr*(1.+E*.5+V)+cn*nb*.42*(1.+onda*.9));
  }
  if(mar>.001){
    float sx=p.x+(1.-uv.y)*.32+uM.x*.025;
    float rayo=pow(rn(vec2(sx*4.,t*.09)),2.5)*1.1+.7*pow(rn(vec2(sx*10.+4.,t*.16)),3.);
    rayo*=smoothstep(-.1,.9,uv.y)*(.25+.75*uv.y);
    vec2 cq=p*vec2(5.,6.5)+vec2(0.,t*.04);
    float ca=rn(cq+vec2(t*.3,t*.07)),cb=rn(cq*1.17+vec2(-t*.24,t*.17)+5.2);
    float caus=pow(1.-abs(ca-cb),10.)*smoothstep(.3,.95,uv.y);
    float nieve=0.;
    for(int j=0;j<2;j++){
      float fj=float(j),z=13.+fj*10.;
      vec2 g=vec2(p.x*z+fj*3.7+uM.x*(.3+fj*.4),uv.y*z+t*(.22+fj*.16));
      vec2 id=floor(g),f=fract(g)-.5;
      float r=h21(id+fj*17.);
      vec2 o=vec2(fract(r*7.31)-.5,fract(r*13.17)-.5)*.6;
      nieve+=(1.-smoothstep(0.,.1,length(f-o)))*step(.78,r)*(.45+.55*fj);
    }
    vec3 m=uC[4]*rayo*.55+uC[5]*caus*(.34+onda*.6)+uC[6]*nieve*.32;
    m+=uC[4]*.12*smoothstep(.8,1.,uv.y)*(.6+.4*rn(vec2(p.x*7.+t*.4,t*.3)));
    col+=m*mar*(1.+E*.45+V*.9+onda*.7);
  }
  col+=(h21(gl_FragCoord.xy+fract(t*7.))-.5)/200.;
  gl_FragColor=vec4(col,1.);
}`;
  // colores de cada mundo: cielo (arriba, medio, horizonte, brillo del horizonte), aurora (borde, medio, punta) y cuánto hay de mar, aurora y sol
  const PALETAS = {
    fast: { top: [0.012, 0.022, 0.08], mid: [0.1, 0.085, 0.26], hor: [0.33, 0.16, 0.32], bri: [0.1, 0.05, 0.17], a1: [0.22, 1, 0.7], a2: [0.45, 0.36, 1], a3: [1, 0.42, 0.76], mar: 0, fuerza: 1, sol: 0 },
    pragmus: { top: [0.03, 0.2, 0.3], mid: [0.012, 0.085, 0.16], hor: [0.004, 0.03, 0.07], bri: [0, 0.02, 0.04], a1: [0.45, 0.95, 1], a2: [0.62, 1, 0.92], a3: [0.75, 0.95, 1], mar: 1, fuerza: 1, sol: 0 },
    tareas: { top: [0.045, 0.035, 0.13], mid: [0.3, 0.1, 0.3], hor: [0.95, 0.45, 0.22], bri: [0.5, 0.2, 0.06], a1: [1, 0.72, 0.4], a2: [1, 0.45, 0.3], a3: [0.6, 0.42, 1], mar: 0, fuerza: 0, sol: 1 },
  };
  const plano = (p) => Float32Array.from([...['top', 'mid', 'hor', 'bri', 'a1', 'a2', 'a3'].flatMap((k) => p[k]), p.mar, p.fuerza, p.sol]);
  function fondo() {
    if (document.getElementById('ep-fondo') || !document.body || /[?&]fondo=0\b/.test(location.search)) return;
    const cv = document.createElement('canvas'); cv.id = 'ep-fondo'; cv.setAttribute('aria-hidden', 'true');
    let gl = null;
    // si el celular solo tiene WebGL "de software" se queda la aurora de CSS (sería más lenta)
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !/[?&]fondo=1\b/.test(location.search) }); } catch { gl = null; }
    if (!gl) return;
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || !hp.precision) return;
    let U = {};
    const preparar = () => {
      const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || 'link');
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      U = {}; for (const n of ['uR', 'uT', 'uC', 'uMF', 'uX', 'uM']) U[n] = gl.getUniformLocation(pr, n);
    };
    try { preparar(); } catch (e) { console.warn('cielo vivo:', e.message); return; }
    const pocos = (navigator.deviceMemory || 4) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
    let escala = pocos ? 0.36 : 0.5; const fps = pocos ? 24 : 30;
    const medir = () => {
      const k = Math.min(escala, 820 / Math.max(innerWidth, innerHeight));
      const w = Math.max(80, Math.round(innerWidth * k)), h = Math.max(80, Math.round(innerHeight * k));
      if (cv.width === w && cv.height === h) return false;
      cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); return true;
    };
    let modo = modoDe(), cur = plano(PALETAS[modo]), desde = null, hacia = null, t0 = 0;
    let fase = al(0, 300), E = 0, ultimo = 0, raf = 0, lentos = 0;
    const dibujar = (now) => {
      const m = modoDe();
      if (m !== modo) { modo = m; desde = Float32Array.from(cur); hacia = plano(PALETAS[m]); t0 = now; if (quieto) { cur = hacia; hacia = null; } }
      if (hacia) { const k = Math.min(1, (now - t0) / 1500), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; for (let i = 0; i < cur.length; i++) cur[i] = desde[i] + (hacia[i] - desde[i]) * e; if (k >= 1) hacia = null; }
      const b = document.body.classList, ocupado = b.contains('generando') || b.contains('ocupado');
      E += ((ocupado ? 1 : 0) - E) * (ocupado ? 0.06 : 0.03);
      let P = -1; if (vivo.pulso) { P = (now - vivo.pulso) / 1400; if (P > 1.4) { vivo.pulso = 0; P = -1; } }
      gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform1f(U.uT, fase);
      gl.uniform3fv(U.uC, cur.subarray(0, 21)); gl.uniform3f(U.uMF, cur[21], cur[22], cur[23]);
      gl.uniform4f(U.uX, E, vivo.vol, P, 0); gl.uniform2f(U.uM, vivo.px, vivo.py);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const bucle = (now) => {
      raf = requestAnimationFrame(bucle);
      const dt = now - ultimo; if (dt < 1000 / fps - 3) return;
      ultimo = now; fase += (Math.min(dt, 100) / 1000) * (1 + E * 1.6 + vivo.vol * 1.5);
      // si el celular no alcanza, se dibujan menos puntos (nunca se traba la app por el fondo)
      if (dt > 75 && dt < 500 && E < 0.1) { if (++lentos > 30 && escala > 0.25) { escala *= 0.78; lentos = 0; medir(); } } else if (lentos > 0) lentos -= 0.2;
      dibujar(now);
    };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
    cv.addEventListener('webglcontextrestored', () => { try { preparar(); medir(); dibujar(performance.now()); if (!quieto) raf = requestAnimationFrame(bucle); } catch { cv.remove(); document.documentElement.classList.remove('ep-gl'); } });
    document.body.prepend(cv); medir(); dibujar(performance.now());
    document.documentElement.classList.add('ep-gl');
    const otra = () => { medir(); dibujar(performance.now()); };
    addEventListener('resize', () => { if (quieto || medir()) requestAnimationFrame(otra); }, { passive: true });
    if (quieto) new MutationObserver(() => requestAnimationFrame(otra)).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    else raf = requestAnimationFrame(bucle);
  }
  let ultimaFugaz = 0;
  // cuando termina una respuesta: una ola de luz cruza la aurora (o el mar) y a veces pasa una estrella fugaz
  function pulso() {
    if (quieto) return; vivo.pulso = performance.now();
    if (modoDe() !== 'pragmus' && vivo.pulso - ultimaFugaz > 6000) { ultimaFugaz = vivo.pulso; setTimeout(() => fugaz(true), 380); }
  }
  function cieloVivo() {
    const cielo = document.getElementById('cielo'); if (!cielo) return;
    for (const f of [() => estrellas(cielo), montanas, () => luciernagas(cielo), () => peces(cielo), burbujas, fondo]) { try { f(); } catch (e) { console.warn('cielo vivo:', e); } }
  }

  // ---------- Markdown bonito y seguro (todo se escapa primero) ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // fórmulas que se le escapen en LaTeX → texto normal; los precios ($30) se quedan como están
  const latex = (f) => f.replace(/\^\\circ|\^\{\\circ\}|\\degree/g, '°')
    .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => [a, b].map((x) => /^[\w.]+$/.test(x.trim()) ? x.trim() : `(${x})`).join('/'))
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\(times|cdot)/g, '×').replace(/\\div/g, '÷').replace(/\\pm/g, '±').replace(/\\(leq?|leqslant)(?![a-z])/g, '≤').replace(/\\(geq?|geqslant)(?![a-z])/g, '≥')
    .replace(/\\neq?(?![a-z])/g, '≠').replace(/\\approx/g, '≈').replace(/\\pi(?![a-z])/g, 'π').replace(/\\infty/g, '∞').replace(/\\(?:boxed|text|mathrm|mathbf|textbf|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(/\^\{([^{}]*)\}/g, '^$1').replace(/_\{([^{}]*)\}/g, '_$1').replace(/\\[,;:! ]/g, ' ').replace(/\\left|\\right/g, '').replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '');
  const formulas = (s) => s.replace(/\$\$([^$]+?)\$\$/g, (_, f) => latex(f)).replace(/\\\[(.+?)\\\]/g, (_, f) => latex(f)).replace(/\\\((.+?)\\\)/g, (_, f) => latex(f))
    .replace(/\$([^$\n]{1,200}?)\$/g, (m, f) => (/\\[a-zA-Z]+|\^|_\{|^\s*[a-zA-Z]\s*(=|&lt;|&gt;)/.test(f) ? latex(f) : m));
  function enLinea(s) {   // s ya viene escapado
    const guard = [], g = (html) => `\u0001${guard.push(html) - 1}\u0001`;
    s = s.replace(/`([^`\n]+)`/g, (_, c) => g(`<code>${c}</code>`));
    s = formulas(s);
    s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => g(`<a href="${u}" target="_blank" rel="noopener">${t}</a>`));
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]*[^\s<.,;:!?)\]'"])/g, (_, a, u) => a + g(`<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 46)}${u.length > 58 ? '…' : ''}</a>`));
    s = s.replace(/\*\*\*(?=\S)([^*\n]+?)\*\*\*/g, '<b><i>$1</i></b>').replace(/\*\*(?=\S)([^*\n]+?)\*\*/g, '<b>$1</b>').replace(/__(?=\S)([^_\n]+?)__/g, '<b>$1</b>')
      .replace(/(^|[^*\w])\*(?=[^*\s])([^*\n]+?)\*(?![*\w])/g, '$1<i>$2</i>').replace(/(^|[^_\w])_(?=[^_\s])([^_\n]+?)_(?![_\w])/g, '$1<i>$2</i>')
      .replace(/~~(?=\S)([^~\n]+?)~~/g, '<s>$1</s>');
    return s.replace(/\u0001(\d+)\u0001/g, (_, i) => guard[+i]);
  }
  // bloques de las plantillas del modo sin internet (se ven como tarjetas, no como código)
  const PL_TIPOS = { flujo: '🔀 Flujo', pasos: '🪜 Pasos', diagrama: '🔀 Diagrama', proceso: '🔀 Proceso', tiempo: '🕰️ Línea del tiempo', cifras: '📊 Cifras', arbol: '🗺️ Esquema', mapa: '🗺️ Mapa', esquema: '🗺️ Esquema', llaves: '🗺️ Cuadro sinóptico', cuadro: '🗺️ Cuadro' };
  const celdas = (f) => f.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  // mientras la respuesta se escribe no se enseña la fila de tabla a medias (ni un encabezado que aún no trae su |---|)
  const colaTabla = (t) => {
    const L = t.split('\n'), u = L.length - 1, fila = (x) => /^\s*\|/.test(x);
    if (fila(L[u])) L[u] = '';
    if (L[u] === '' && u >= 1 && fila(L[u - 1]) && !(u >= 2 && fila(L[u - 2]))) L[u - 1] = '';
    return L.join('\n');
  };
  function md(texto, op) {
    op = op || {};
    texto = String(texto == null ? '' : texto).replace(/\r/g, ''); if (op.vivo) texto = colaTabla(texto);
    const lineas = esc(texto).split('\n'), out = [], listas = [];
    let par = [], i = 0;
    const cerrarP = () => { if (par.length) { out.push(`<p>${par.map(enLinea).join('<br>')}</p>`); par = []; } };
    const cerrarListas = (hasta = -1) => { while (listas.length && listas[listas.length - 1].ind > hasta) out.push(`</li></${listas.pop().tipo}>`); };
    const cerrar = () => { cerrarP(); cerrarListas(); };
    while (i < lineas.length) {
      const l = lineas[i];
      if (op.plantilla && /^\s*@[a-z]+:/i.test(l)) { i++; continue; }   // directivas de diseño (@paleta: …)
      const f = l.match(/^\s*```\s*([\w+#.-]*)\s*$/);
      if (f) {
        cerrar(); const tipo = f[1].toLowerCase(), cod = []; i++;
        while (i < lineas.length && !/^\s*```\s*$/.test(lineas[i])) cod.push(lineas[i++]);
        i++;
        if (tipo === 'imagen') continue;
        if (PL_TIPOS[tipo]) out.push(`<div class="bloque-pl" data-t="${PL_TIPOS[tipo]}">${cod.map(enLinea).join('\n')}</div>`);
        else out.push(`<div class="codigo"><div class="codigo-top"><span>${tipo || 'código'}</span><button type="button" class="ep-copiar">Copiar</button></div><pre><code>${cod.join('\n')}</code></pre></div>`);
        continue;
      }
      if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lineas.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lineas[i + 1])) {
        cerrar(); const cab = celdas(l), ali = celdas(lineas[i + 1]).map((c) => (/^:-+:$/.test(c) ? ' class="ac"' : /-:$/.test(c) ? ' class="ad"' : '')); i += 2;
        const filas = []; while (i < lineas.length && /^\s*\|.*\|\s*$/.test(lineas[i])) filas.push(celdas(lineas[i++]));
        out.push(`<div class="tabla"><table><thead><tr>${cab.map((c, k) => `<th${ali[k] || ''}>${enLinea(c)}</th>`).join('')}</tr></thead><tbody>${filas.map((fi) => `<tr>${cab.map((_, k) => `<td${ali[k] || ''}>${enLinea(fi[k] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      const h = l.match(/^\s*(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (h) { cerrar(); const n = Math.min(6, h[1].length + 2); out.push(`<h${n}>${enLinea(h[2])}</h${n}>`); i++; continue; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { cerrar(); out.push('<hr>'); i++; continue; }
      if (/^\s*&gt;\s?/.test(l)) {
        cerrar(); const c = []; while (i < lineas.length && /^\s*&gt;\s?/.test(lineas[i])) c.push(lineas[i++].replace(/^\s*&gt;\s?/, ''));
        out.push(`<blockquote>${c.filter((x) => x.trim()).map((x) => `<p>${enLinea(x)}</p>`).join('')}</blockquote>`); continue;
      }
      const m = l.match(/^(\s*)([-*•+]|\d{1,3}[.)])\s+(.*)$/);
      if (m) {
        cerrarP(); const ind = m[1].replace(/\t/g, '    ').length, tipo = /\d/.test(m[2]) ? 'ol' : 'ul';
        cerrarListas(ind + 1);
        const tope = listas[listas.length - 1];
        if (tope && Math.abs(tope.ind - ind) <= 1) {
          if (tope.tipo === tipo) out.push('</li>');
          else { out.push(`</li></${listas.pop().tipo}>`); out.push(tipo === 'ol' ? `<ol start="${parseInt(m[2], 10)}">` : '<ul>'); listas.push({ tipo, ind }); }
        } else { out.push(tipo === 'ol' ? `<ol start="${parseInt(m[2], 10)}">` : '<ul>'); listas.push({ tipo, ind }); }
        out.push(`<li>${enLinea(m[3])}`); i++; continue;
      }
      if (!l.trim()) { cerrar(); i++; continue; }
      if (listas.length && /^\s{2,}\S/.test(l)) { out.push('<br>' + enLinea(l.trim())); i++; continue; }   // sigue el punto anterior
      cerrarListas(); par.push(l); i++;
    }
    cerrar();
    return out.join('');
  }
  // marca el último renglón para poner ahí el cursor mientras escribe
  function marcarCola(el) {
    if (!el) return; const v = el.querySelector('.ep-cola'); if (v) v.classList.remove('ep-cola');
    const todos = el.querySelectorAll('p, li, h3, h4, h5, h6, td, blockquote p, .bloque-pl, pre code'); const ult = todos[todos.length - 1]; if (ult) ult.classList.add('ep-cola');
  }
  async function copiar(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch { /* plan B */ }
    const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* nada */ } a.remove(); return ok;
  }
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.ep-copiar'); if (!b) return;
    const cod = b.closest('.codigo'); const code = cod && cod.querySelector('code'); if (!code) return;
    copiar(code.textContent).then((ok) => { b.textContent = ok ? '¡Copiado!' : 'No se pudo'; b.classList.toggle('ok', ok); if (ok) chispas(b, { n: 10, fuerza: 0.6, color: '126,226,168' }); setTimeout(() => { b.textContent = 'Copiar'; b.classList.remove('ok'); }, 1600); });
  });

  // ---------- animaciones de espera (SVG) ----------
  // 🌪️ Tornado (Fast): anillos que giran y serpentean, escombros en órbita, polvo, viento y relámpagos
  const TORNADO = (() => {
    const N = 15, cx0 = 80, f2 = (n) => n.toFixed(1);
    let anillos = '';
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1), y = 5 + i * 3.6, rx = 34 - k * 29, ry = 3.2 - k * 1.9, amp = 1 + k * 7, fase = i * 0.55;
      const xs = [0, 1, 2, 3, 0].map((p) => f2(Math.sin(fase + p * Math.PI / 2) * amp)).join(' 0;') + ' 0';
      const luz = Math.round(235 - k * 70), alfa = (0.92 - k * 0.25).toFixed(2), grosor = f2(2.6 - k * 1.2);
      anillos += `<g><animateTransform attributeName="transform" type="translate" values="${xs}" dur="${f2(1.6 + k * 0.6)}s" repeatCount="indefinite"/>`
        + `<ellipse cx="${cx0}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="none" stroke="rgba(${luz},${luz + 8},255,${alfa})" stroke-width="${grosor}" stroke-linecap="round" stroke-dasharray="${f2(rx * 0.9)} ${f2(rx * 0.35)}">`
        + `<animate attributeName="stroke-dashoffset" values="0;-${f2(rx * 2.5)}" dur="${f2(0.38 + k * 0.22)}s" repeatCount="indefinite"/></ellipse>`
        + `<ellipse cx="${cx0}" cy="${f2(y + 0.6)}" rx="${f2(rx * 0.82)}" ry="${f2(ry * 0.7)}" fill="rgba(170,185,230,${(0.10 - k * 0.04).toFixed(3)})"/></g>`;
    }
    const restos = [[12, 30, '#c7a56f', 2.4, 0.9], [20, 24, '#9fd3ff', 2, 1.3], [26, 18, '#ffd54d', 1.8, 0.7], [33, 14, '#e8edf7', 2.2, 1.1], [40, 11, '#c7a56f', 1.6, 0.8], [17, 27, '#7fbf6a', 2.6, 1.5], [44, 9, '#e8edf7', 1.4, 0.6], [8, 33, '#ffd54d', 1.6, 1.2]]
      .map(([y, rx, col, s, dur], i) => `<g><path d="M-${s},-${s * 0.6} L${s},-${s * 0.2} L${s * 0.5},${s} L-${s * 0.8},${s * 0.5} Z" fill="${col}"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="${f2(0.5 + i * 0.1)}s" repeatCount="indefinite"/></path><animateMotion dur="${dur}s" begin="-${f2(i * 0.17)}s" repeatCount="indefinite" path="M${cx0 - rx},${y} A${rx},${f2(rx * 0.16)} 0 1 0 ${cx0 + rx},${y} A${rx},${f2(rx * 0.16)} 0 1 0 ${cx0 - rx},${y}"/></g>`).join('');
    const viento = [10, 26, 42].map((y, i) => `<path d="M0,${y} q12,-3 24,0 t24,0" fill="none" stroke="rgba(210,225,255,.35)" stroke-width="1.2" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="-50 0;170 0" dur="${f2(0.9 + i * 0.35)}s" begin="-${f2(i * 0.4)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="${f2(0.9 + i * 0.35)}s" begin="-${f2(i * 0.4)}s" repeatCount="indefinite"/></path>`).join('');
    return `<defs><filter id="tdBlur" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.2"/></filter><radialGradient id="tdNube"><stop offset="0" stop-color="rgba(120,130,170,.7)"/><stop offset="1" stop-color="rgba(120,130,170,0)"/></radialGradient></defs>`
      + `<ellipse cx="${cx0}" cy="3" rx="46" ry="7" fill="url(#tdNube)"><animate attributeName="rx" values="44;50;44" dur="3s" repeatCount="indefinite"/></ellipse>`
      + `<path d="M132,2 l-6,10 h5 l-8,13" fill="none" stroke="#dff0ff" stroke-width="1.6" stroke-linejoin="round" opacity="0"><animate attributeName="opacity" values="0;0;0;1;0;.7;0;0" keyTimes="0;.6;.78;.8;.83;.86;.9;1" dur="3.3s" repeatCount="indefinite"/></path>`
      + viento
      + `<g><animateTransform attributeName="transform" type="translate" values="-5 0;5 0;-5 0" dur="2.6s" repeatCount="indefinite"/>`
      + `<path d="M44,4 C60,22 70,40 74,60 L86,60 C90,40 100,22 116,4 Z" fill="rgba(185,195,240,.32)" filter="url(#tdBlur)"><animate attributeName="d" dur="1.8s" repeatCount="indefinite" values="M44,4 C60,22 70,40 74,60 L86,60 C90,40 100,22 116,4 Z;M46,4 C58,24 76,40 78,60 L90,60 C94,40 98,24 114,4 Z;M44,4 C60,22 70,40 74,60 L86,60 C90,40 100,22 116,4 Z"/></path>`
      + `<path d="M58,6 C68,24 74,42 78,58 L82,58 C86,42 92,24 102,6 Z" fill="rgba(240,245,255,.18)" filter="url(#tdBlur)"/>`
      + `${anillos}${restos}</g>`
      + `<ellipse cx="${cx0}" cy="61" rx="24" ry="4.5" fill="rgba(200,190,175,.45)" filter="url(#tdBlur)"><animate attributeName="rx" values="20;30;20" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;.9;.5" dur="1.2s" repeatCount="indefinite"/></ellipse>`;
  })();
  // 🦈 Tiburón (Pragmus): nada entre rayos de luz, burbujas y peces que huyen
  const TIBURON = (() => {
    const burb = [[18, 1.9, 2.2], [44, 2.6, 1.6], [70, 2.2, 2.6], [96, 3, 1.9], [122, 2.4, 2.3], [140, 1.8, 1.4]].map(([x, d, r], i) => `<circle cx="${x}" cy="58" r="${r}" fill="rgba(200,245,255,.12)" stroke="rgba(200,245,255,.7)" stroke-width=".7"><animate attributeName="cy" values="60;2" dur="${d}s" begin="-${(i * 0.37).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x + 4};${x - 3};${x}" dur="${d}s" begin="-${(i * 0.37).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="${d}s" begin="-${(i * 0.37).toFixed(2)}s" repeatCount="indefinite"/></circle>`).join('');
    const rayos = [20, 62, 104].map((x, i) => `<path d="M${x},0 L${x + 14},0 L${x + 34},62 L${x + 6},62 Z" fill="rgba(170,230,255,.10)"><animate attributeName="opacity" values=".3;1;.3" dur="${2.4 + i * 0.7}s" repeatCount="indefinite"/></path>`).join('');
    const peces = [[14, '#ffd54d', 0], [22, '#ff9a8a', 0.25], [18, '#9fe7ff', 0.5]].map(([y, c, d]) => `<g><path d="M0,0 C3,-3 7,-3 9,0 C7,3 3,3 0,0 Z M0,0 L-4,-3 L-4,3 Z" fill="${c}"/><animateMotion dur="3.2s" begin="${d}s" repeatCount="indefinite" path="M60,${y} C90,${y - 6} 120,${y + 4} 190,${y - 2}"/></g>`).join('');
    const cola = `<path d="M0,1 L-11,-9 L-7,1 L-11,10 Z" fill="#5d7f9c"><animateTransform attributeName="transform" type="rotate" values="-14 0 1;14 0 1;-14 0 1" dur=".55s" repeatCount="indefinite"/></path>`;
    const cuerpo = `<path d="M0,0 C9,-8 28,-9 41,-2 C45,0 45,3 41,4 C28,9 9,8 0,3 Z" fill="#6f93b3"/><path d="M4,3 C14,7 28,8 40,4 C30,6 14,6 4,3 Z" fill="#e8f2fa"/>`
      + `<path d="M17,-6 L23,-17 L28,-6 Z" fill="#5d7f9c"/><path d="M20,4 L16,11 L25,5 Z" fill="#5d7f9c"/><circle cx="35" cy="-1.5" r="1.3" fill="#0b1a2a"/>`
      + `<path d="M28,-2 v4 M30.5,-2 v4 M33,-1.5 v3.5" stroke="#4b6a85" stroke-width=".7"/><path d="M37,3 Q40,4.5 43,3" fill="none" stroke="#2a3d50" stroke-width=".8"/>`;
    return `<defs><linearGradient id="tbAgua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(40,150,200,.35)"/><stop offset="1" stop-color="rgba(5,40,80,.15)"/></linearGradient></defs>`
      + `<rect x="0" y="0" width="160" height="62" rx="12" fill="url(#tbAgua)"/>${rayos}`
      + `<path d="M0,4 q10,-4 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0" fill="none" stroke="rgba(210,245,255,.55)" stroke-width="1.2"><animateTransform attributeName="transform" type="translate" values="0 0;-40 0" dur="2s" repeatCount="indefinite"/></path>`
      + peces + burb
      + `<g><animateMotion dur="3.6s" repeatCount="indefinite" rotate="auto" path="M-40,40 C20,26 60,48 100,34 S170,30 210,38"/>${cola}${cuerpo}</g>`
      + `<path d="M0,60 Q20,54 40,60 T80,60 T120,60 T160,60 V62 H0 Z" fill="rgba(230,205,150,.35)"/>`;
  })();
  // 📚 Cuaderno (Tareas): engranes que piensan y un lápiz que escribe renglón por renglón
  const CUADERNO = (() => {
    const renglones = [14, 24, 34, 44].map((y, i) => `<path d="M46,${y} q6,-3 12,0 t12,0 t12,0 t12,0 t12,0 t12,0" fill="none" stroke="#2c3e8f" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="80" stroke-dashoffset="80"><animate attributeName="stroke-dashoffset" values="80;80;0;0" keyTimes="0;${(i * 0.22).toFixed(2)};${(i * 0.22 + 0.2).toFixed(2)};1" dur="4s" repeatCount="indefinite"/></path>`).join('');
    const engrane = (cx1, cy, r, dur, dir) => { let d = ''; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; d += `<rect x="${(cx1 - 1.6).toFixed(1)}" y="${(cy - r - 2.6).toFixed(1)}" width="3.2" height="4" fill="#ffb86b" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${cx1} ${cy})"/>`; } return `<g>${d}<circle cx="${cx1}" cy="${cy}" r="${r}" fill="#ffb86b"/><circle cx="${cx1}" cy="${cy}" r="${(r * 0.4).toFixed(1)}" fill="#1a1030"/><animateTransform attributeName="transform" type="rotate" values="0 ${cx1} ${cy};${dir * 360} ${cx1} ${cy}" dur="${dur}s" repeatCount="indefinite"/></g>`; };
    return `<rect x="38" y="4" width="84" height="54" rx="4" fill="#f4f1e6"/><path d="M38,4 h84 v54 h-84 Z" fill="none" stroke="#c9c2a8"/>`
      + [12, 22, 32, 42, 52].map((y) => `<line x1="40" y1="${y + 3}" x2="120" y2="${y + 3}" stroke="#bcd0f0" stroke-width=".5"/>`).join('') + `<line x1="48" y1="4" x2="48" y2="58" stroke="#f2a0a0" stroke-width=".6"/>`
      + [10, 22, 34, 46].map((y) => `<circle cx="38" cy="${y}" r="2" fill="#1a1030" stroke="#9aa" stroke-width=".6"/>`).join('')
      + renglones
      + `<g><animateMotion dur="4s" repeatCount="indefinite" path="M46,10 L118,10 L46,20 L118,20 L46,30 L118,30 L46,40 L118,40"/><g transform="rotate(35)"><rect x="-2" y="-22" width="4.5" height="18" fill="#ffd54d"/><rect x="-2" y="-25" width="4.5" height="3" fill="#ff8fa3"/><path d="M-2,-4 L2.5,-4 L0.25,1 Z" fill="#e8c89a"/><path d="M-.6,-1 L1.1,-1 L.25,1 Z" fill="#333"/></g></g>`
      + engrane(16, 20, 8, 3, 1) + engrane(26, 38, 6, 2.2, -1)
      + `<g opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.6s" repeatCount="indefinite"/><path d="M8,6 l2,3 M24,4 v3 M30,9 l-2,2" stroke="#ffd54d" stroke-width="1.2" stroke-linecap="round"/></g>`;
  })();
  // 🧠 Núcleo (encendiendo el modo sin internet): un átomo de luz con órbitas
  const NUCLEO = (() => {
    const orb = [0, 60, 120].map((rot, i) => `<g transform="rotate(${rot} 60 60)"><ellipse cx="60" cy="60" rx="46" ry="15" fill="none" stroke="rgba(94,226,212,.38)" stroke-width="1"/><circle r="3.3" fill="#c8fbff"><animateMotion dur="${(1.9 + i * 0.55).toFixed(2)}s" repeatCount="indefinite" path="M14,60 A46,15 0 1 1 106,60 A46,15 0 1 1 14,60"/></circle></g>`).join('');
    return `<defs><radialGradient id="epNucleo"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#7ff0e4"/><stop offset="1" stop-color="rgba(20,120,140,0)"/></radialGradient></defs>`
      + `<circle cx="60" cy="60" r="57" fill="none" stroke="rgba(94,226,212,.28)" stroke-width="1.2" stroke-dasharray="3 7"><animateTransform attributeName="transform" type="rotate" values="0 60 60;360 60 60" dur="14s" repeatCount="indefinite"/></circle>`
      + `<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,213,77,.35)" stroke-width="2" stroke-linecap="round" stroke-dasharray="40 274"><animateTransform attributeName="transform" type="rotate" values="0 60 60;-360 60 60" dur="3s" repeatCount="indefinite"/></circle>`
      + orb
      + `<circle cx="60" cy="60" r="22" fill="url(#epNucleo)"><animate attributeName="r" values="18;25;18" dur="1.8s" repeatCount="indefinite"/></circle>`;
  })();
  const ANIM = { tornado: [TORNADO, '0 0 120 48'], tiburon: [TIBURON, '0 0 160 62'], cuaderno: [CUADERNO, '0 0 130 62'], nucleo: [NUCLEO, '0 0 120 120'] };
  function espera(svg, cual) { cual = ANIM[cual] ? cual : 'tornado'; if (!svg || svg.dataset.c === cual) return; svg.innerHTML = ANIM[cual][0]; svg.setAttribute('viewBox', ANIM[cual][1]); svg.dataset.c = cual; }

  const listo = (f) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f, { once: true }) : f());
  listo(() => { cieloVivo(); fugaces(); paralaje(); });

  window.EPICO = { quieto, PALETA, md, esc, enLinea, intro, entrada, chispas, ola, transicion, indicador, tiembla, vibrar, volumen, copiar, marcarCola, espera, ANIM, fondo: { pulso, fugaz } };
})();
