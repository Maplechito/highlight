// Plantillas y PDF con diagramas, todo dentro del celular
let plantillas = [];
export async function cargarPlantillas() { try { plantillas = await (await fetch('plantillas.json')).json(); } catch { plantillas = []; } }
const sinAcentos = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const PIDE = /\b(haz|hazme|haga|has|crea|creame|escribe|escribeme|genera|generame|elabora|quiero|necesito|dame|prepara|realiza)\b/;

export function elegirPlantilla(texto) {
  const t = sinAcentos(texto); let mejor = null, largo = 0;
  for (const p of plantillas) for (const w of p.palabras) {
    if (w.length > largo && new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)').test(t)) { largo = w.length; mejor = p; }
  }
  if (!mejor || !(PIDE.test(t) || t.indexOf(mejor.palabras[0]) === 0 || /pdf/.test(t))) return null;
  const iguales = plantillas.filter(p => p.tipo === mejor.tipo);
  return iguales[Math.floor(Math.random() * iguales.length)];
}
export const guia = p => `\n\nHaz un trabajo de tipo "${p.tipo}" siguiendo esta plantilla. Sustituye cada texto entre [corchetes] por contenido real sobre el tema, conserva los títulos, los bloques con \`\`\` y las sangrías, y no escribas corchetes ni explicaciones:\n\n${p.cuerpo}`;

// el modelo pequeño a veces deja corchetes o no cierra un bloque: se arregla aqui
export function arreglar(texto) {
  const sale = []; let dentro = false;
  for (let l of texto.replace(/\r/g, '').split('\n')) {
    const t = l.trim();
    if (dentro && /^(#{1,3} |>)/.test(t)) { sale.push('```'); dentro = false; }
    if (t.startsWith('```')) { if (dentro && t.length > 3) sale.push('```'); dentro = t.length > 3 || !dentro; }
    l = l.replace(/\[([^\]\n]*)\](\*(?!\*))?/g, '$1').replace(/^(\s*(?:#+ |\*)?)T[IÍ]TULO[^:\n]*:\s*/i, '$1');
    sale.push(l);
  }
  if (dentro) sale.push('```');
  return sale.join('\n').replace(/```\w*\n```\n?/g, '');
}

// La orden de compra NO la escribe el modelo (inventaba nombres y precios): se arma solo con lo que dijo la persona
export function ordenDeCompra(pedido) {
  const dato = re => (pedido.match(re)?.[1] || '').trim() || 'Por definir';
  const proveedor = dato(/proveedor(?: es)?:?\s+([^,.;\n]+)/i), comprador = dato(/(?:comprador|cliente|a nombre de)(?: es)?:?\s+([^,.;\n]+)/i);
  const entrega = dato(/(?:fecha de entrega|entrega(?:r)?(?: el| para el| para)):?\s+([^,.;\n]+)/i), lugar = dato(/(?:lugar de entrega|entregar en):?\s+([^,.;\n]+)/i);
  const pago = dato(/(?:forma de pago|pago (?:con|en|por)):?\s+([^,.;\n]+)/i);
  const num = s => Number(s.replace(/,(?=\d{3}\b)/g, '').replace(',', '.')) || 0;
  const dinero = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const filas = []; let sub = 0;
  for (const m of pedido.matchAll(/(\d+(?:[.,]\d+)?)\s+([^\d,;:\n][^,;:\n]*?)\s+(?:a|de a|por)\s+\$?\s*(\d+(?:[.,]\d+)*)(?:\s*(?:pesos|mxn))?(?:\s*(?:cada (?:uno|una)|c\/u))?/gi)) {
    const c = num(m[1]), p = num(m[3]), que = m[2].trim(); sub += c * p;
    filas.push(`| ${c} | ${que[0].toUpperCase() + que.slice(1)} | ${dinero(p)} | ${dinero(c * p)} |`);
  }
  if (!filas.length) filas.push('|  |  |  |  |', '|  |  |  |  |', '|  |  |  |  |');
  const total = sub ? [`|  |  | Subtotal | ${dinero(sub)} |`, `|  |  | IVA 16 % | ${dinero(sub * 0.16)} |`, `|  |  | TOTAL | ${dinero(sub * 1.16)} |`] : ['|  |  | TOTAL |  |'];
  return ['@paleta: mar', '# Orden de compra', `Folio: OC-${String(Date.now()).slice(-5)} · Fecha: ${new Date().toLocaleDateString('es-MX')}`, '',
    '| Dato | Comprador | Proveedor |', '|---|---|---|', `| Nombre | ${comprador} | ${proveedor} |`, '| Contacto | Por definir | Por definir |', '| Dirección | Por definir | Por definir |', '',
    '## Productos', '| Cantidad | Descripción | Precio unitario | Importe |', '|---|---|---|---|', ...filas, ...total, '',
    '## Condiciones', `- Forma de pago: ${pago}`, `- Fecha de entrega: ${entrega}`, `- Lugar de entrega: ${lugar}`, '', '', 'Autoriza: ______________________      Recibe: ______________________'].join('\n');
}

const PALETAS = { indigo: [63, 81, 181], vino: [136, 14, 79], turquesa: [0, 131, 143], mar: [21, 101, 192], coral: [216, 67, 21], oro: [158, 111, 0], bosque: [46, 125, 50], uva: [106, 27, 154] };
const limpiar = s => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[•●]/g, '·').replace(/√/g, 'raíz ').replace(/→/g, '->').replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
const plano = s => s.replace(/\*\*/g, '').replace(/^\*|\*$/g, '').replace(/^[-*·] /, '').replace(/^[[(<]|[\])>]$/g, '').trim();

export function hacerPDF(texto, titulo) {
  const doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' }), M = 54, W = 612 - M * 2, FIN = 740; let y = M;
  const pal = (texto.match(/^@paleta:\s*(\w+)/m) || [])[1]; const C = PALETAS[pal] || PALETAS.mar;
  const claro = k => C.map(v => Math.round(v + (255 - v) * k));
  const espacio = h => { if (y + h > FIN) { doc.addPage(); y = M; } };
  const fuente = (tam, negrita, color) => { doc.setFont('helvetica', negrita ? 'bold' : 'normal'); doc.setFontSize(tam); doc.setTextColor(...color); };
  const partir = (s, w) => doc.splitTextToSize(limpiar(s), w);
  const parrafo = (s, tam, negrita, sangria = 0, color = [30, 38, 52]) => {
    fuente(tam, negrita, color);
    for (const l of partir(s, W - sangria)) { espacio(tam * 1.45); doc.text(l, M + sangria, y + tam); y += tam * 1.45; }
  };
  // caja con texto centrado; devuelve su alto
  const medir = (s, w, tam) => { fuente(tam, false, [0, 0, 0]); return partir(s, w - 14).length * tam * 1.25 + 12; };
  const caja = (s, x, yy, w, h, tam, fondo, tinta, radio = 7, borde = C) => {
    doc.setFillColor(...fondo); doc.setDrawColor(...borde); doc.setLineWidth(1.2); doc.roundedRect(x, yy, w, h, radio, radio, 'FD');
    fuente(tam, fondo === C, tinta); const ls = partir(s, w - 14); let ty = yy + (h - ls.length * tam * 1.25) / 2 + tam;
    for (const l of ls) { doc.text(l, x + w / 2, ty, { align: 'center' }); ty += tam * 1.25; }
  };
  // mapas, llaves y mapas mentales: arbol con conectores segun la sangria
  const arbol = lineas => {
    const nodos = lineas.filter(l => l.trim()).map(l => ({ n: l.match(/^\s*/)[0].replace(/\t/g, '  ').length, t: plano(l.trim()) }));
    if (!nodos.length) return;
    const niveles = [...new Set(nodos.map(x => x.n))].sort((a, b) => a - b), pila = [];
    for (const nodo of nodos) {
      const d = Math.min(niveles.indexOf(nodo.n), 3), x = M + d * 62, w = d === 0 ? 220 : Math.min(W - d * 62, 330), tam = d === 0 ? 13 : 10.5, h = medir(nodo.t, w, tam);
      if (y + h > FIN) { doc.addPage(); y = M; pila.length = 0; }
      const padre = pila[d - 1];
      if (d && padre) { doc.setDrawColor(...claro(0.35)); doc.setLineWidth(1.6); const px = x - 40; doc.line(px, padre.abajo, px, y + h / 2); doc.line(px, y + h / 2, x, y + h / 2); }
      caja(nodo.t, x, y, w, h, tam, d === 0 ? C : claro(d === 1 ? 0.78 : 0.92), d === 0 ? [255, 255, 255] : [20, 28, 44]);
      pila[d] = { abajo: y + h }; pila.length = d + 1; y += h + 8;
    }
  };
  // diagramas de flujo y pasos: cajas con flechas
  const flujo = lineas => {
    const ls = lineas.map(l => l.trim()).filter(Boolean);
    ls.forEach((l, i) => {
      const [paso, no] = l.split('|').map(s => s.trim()), decision = /^</.test(paso), extremo = /^\(/.test(paso), w = 270, x = M + (no ? 20 : (W - w) / 2), h = medir(plano(paso), w, 11) + (decision ? 8 : 0);
      espacio(h + 22);
      caja(plano(paso), x, y, w, h, 11, decision ? [255, 244, 214] : extremo ? C : claro(0.88), extremo ? [255, 255, 255] : [20, 28, 44], extremo ? h / 2 : decision ? 2 : 7, decision ? [201, 138, 0] : C);
      if (no) { const nx = x + w + 40, nw = M + W - nx, nh = medir(plano(no), nw, 9.5); doc.setDrawColor(201, 138, 0); doc.line(x + w, y + h / 2, nx, y + h / 2); fuente(9, true, [150, 100, 0]); doc.text('NO', x + w + 12, y + h / 2 - 4); caja(plano(no), nx, y + h / 2 - nh / 2, nw, nh, 9.5, [255, 255, 255], [20, 28, 44]); }
      y += h;
      if (i < ls.length - 1) { const cx = x + w / 2; doc.setDrawColor(...C); doc.setFillColor(...C); doc.setLineWidth(1.6); doc.line(cx, y, cx, y + 14); doc.triangle(cx - 5, y + 13, cx + 5, y + 13, cx, y + 20, 'F'); y += 21; }
    });
    y += 10;
  };
  const tiempo = lineas => {
    for (const l of lineas.filter(s => s.includes('|'))) {
      const [f, ...r] = l.split('|'), w = W - 110, t = plano(r.join('|')), h = Math.max(medir(t, w, 10.5), 28); espacio(h + 8);
      doc.setDrawColor(...claro(0.4)); doc.setLineWidth(3); doc.line(M + 92, y - 4, M + 92, y + h + 4);
      caja(plano(f), M, y + h / 2 - 12, 74, 24, 10, C, [255, 255, 255]);
      doc.setFillColor(...C); doc.circle(M + 92, y + h / 2, 5, 'F');
      caja(t, M + 110, y, w, h, 10.5, claro(0.92), [20, 28, 44]); y += h + 8;
    }
    y += 6;
  };
  const cifras = lineas => {
    const d = lineas.filter(s => s.includes('|')).slice(0, 4); if (!d.length) return;
    const w = (W - (d.length - 1) * 8) / d.length; espacio(74);
    d.forEach((l, i) => {
      const [n, que = ''] = l.split('|').map(plano), x = M + i * (w + 8); doc.setFillColor(...C); doc.roundedRect(x, y, w, 68, 8, 8, 'F');
      let tam = 20; fuente(tam, true, [255, 255, 255]); while (tam > 9 && doc.getTextWidth(limpiar(n)) > w - 10) doc.setFontSize(--tam);
      doc.text(limpiar(n), x + w / 2, y + 28, { align: 'center' }); fuente(8.5, false, [255, 255, 255]);
      partir(que, w - 10).slice(0, 3).forEach((q, k) => doc.text(q, x + w / 2, y + 43 + k * 10, { align: 'center' }));
    });
    y += 80;
  };
  const tabla = filas => {
    const celdas = filas.filter(f => !/^\|?[\s:|-]+\|?$/.test(f)).map(f => f.replace(/^\||\|$/g, '').split('|').map(plano));
    if (!celdas.length) return;
    const n = Math.max(...celdas.map(c => c.length)), w = W / n;
    celdas.forEach((fila, i) => {
      fuente(10, i === 0, [0, 0, 0]);
      const partes = Array.from({ length: n }, (_, k) => partir(fila[k] || '', w - 10)), h = Math.max(...partes.map(p => p.length)) * 12.5 + 10; espacio(h);
      partes.forEach((p, k) => {
        doc.setFillColor(...(i === 0 ? C : k === 0 ? claro(0.85) : [255, 255, 255])); doc.setDrawColor(...claro(0.55)); doc.setLineWidth(0.8); doc.rect(M + k * w, y, w, h, 'FD');
        fuente(10, i === 0 || k === 0, i === 0 ? [255, 255, 255] : [20, 28, 44]); p.forEach((q, j) => doc.text(q, M + k * w + 5, y + 14 + j * 12.5));
      });
      y += h;
    });
    y += 12;
  };

  const lineas = texto.replace(/\r/g, '').split('\n').filter(l => !/^@\w+:/.test(l.trim()) && !/^===\w+===$/.test(l.trim()));
  let t = titulo;
  const h1 = lineas.findIndex(l => /^(#{1,2} |\*\*[^*]+\*\*\s*$)/.test(l.trim()));
  if (h1 >= 0 && h1 < 4) t = plano(lineas.splice(h1, 1)[0].replace(/^\s*#+ /, ''));
  // banda de titulo
  fuente(20, true, [255, 255, 255]); const tl = partir(t, W - 24), alto = tl.length * 26 + 30;
  doc.setFillColor(...C); doc.rect(0, 0, 612, alto + 26, 'F'); tl.forEach((l, i) => doc.text(l, 306, 50 + i * 26, { align: 'center' }));
  y = alto + 44;

  for (let i = 0; i < lineas.length; i++) {
    let l = lineas[i].trim();
    if (l.startsWith('```')) {
      const tipo = l.slice(3).trim().toLowerCase(), bloque = [];
      for (i++; i < lineas.length && !lineas[i].trim().startsWith('```'); i++) bloque.push(lineas[i]);
      if (/flujo|pasos|diagrama|proceso/.test(tipo)) flujo(bloque); else if (tipo === 'tiempo') tiempo(bloque); else if (tipo === 'cifras') cifras(bloque); else if (tipo !== 'imagen') { arbol(bloque); y += 8; }
      continue;
    }
    if (l.startsWith('|')) { const filas = []; for (; i < lineas.length && lineas[i].trim().startsWith('|'); i++) filas.push(lineas[i].trim()); i--; tabla(filas); continue; }
    if (!l || /^-{3,}$/.test(l)) { y += 6; continue; }
    if (l.startsWith('>')) {
      const s = plano(l.replace(/^>\s*/, '')); fuente(11, true, C); const ls = partir(s, W - 30), h = ls.length * 15 + 16; espacio(h + 6);
      doc.setFillColor(...claro(0.9)); doc.roundedRect(M, y, W, h, 6, 6, 'F'); doc.setFillColor(...C); doc.rect(M, y, 5, h, 'F');
      ls.forEach((q, k) => doc.text(q, M + 18, y + 19 + k * 15)); y += h + 8; continue;
    }
    if (/^#{1,6} |^\*\*[^*]+\*\*:?$/.test(l)) { espacio(60); y += 8; parrafo(plano(l.replace(/^#+ /, '')), 13.5, true, 0, C); doc.setDrawColor(...claro(0.5)); doc.setLineWidth(1); doc.line(M, y + 2, M + W, y + 2); y += 8; continue; }
    const vin = /^[-*•] /.test(l), num = /^\d+[.)] /.test(l);
    parrafo(vin ? '· ' + plano(l) : plano(l), 11, false, vin || num ? 14 : 0);
  }
  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); fuente(9, false, [130, 130, 130]); doc.text(`Pragmus · ${i} de ${n}`, 306, 770, { align: 'center' }); }
  doc.save((limpiar(t).normalize('NFD').replace(/[^\w ]/g, '').trim().slice(0, 40) || 'pragmus') + '.pdf');
}
