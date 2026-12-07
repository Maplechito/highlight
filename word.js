// Documento de Word (.docx) hecho en el celular, sin librerias ni internet
const PALETAS = { indigo: '3F51B5', vino: '880E4F', turquesa: '00838F', mar: '1565C0', coral: 'D84315', oro: '9E6F00', bosque: '2E7D32', uva: '6A1B9A' };
const x = s => s.replace(/[\x00-\x08\x0B-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plano = s => s.replace(/\*\*/g, '').replace(/^\*|\*$/g, '').replace(/^[-*·] /, '').replace(/^[[(<]|[\])>]$/g, '').trim();
const claro = (c, k) => [0, 2, 4].map(i => { const v = parseInt(c.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('').toUpperCase();

const R = (t, { b, tam = 11, color = '1E2634' } = {}) => `<w:r><w:rPr>${b ? '<w:b/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${Math.round(tam * 2)}"/></w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
function P(t, o = {}) {
  const borde = o.borde ? `<w:pBdr>${['top', 'left', 'bottom', 'right'].map(l => `<w:${l} w:val="single" w:sz="${l === 'left' && o.barra ? 36 : 8}" w:space="4" w:color="${o.borde}"/>`).join('')}</w:pBdr>` : o.linea ? `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="${o.linea}"/></w:pBdr>` : '';
  const pr = `<w:pPr>${borde}${o.fondo ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fondo}"/>` : ''}<w:spacing w:before="${o.antes || 0}" w:after="${o.despues ?? 120}"/>${o.sangria || o.derecha ? `<w:ind w:left="${o.sangria || 0}" w:right="${o.derecha || 0}"/>` : ''}${o.centro ? '<w:jc w:val="center"/>' : ''}</w:pPr>`;
  return `<w:p>${pr}${R(t, o)}</w:p>`;
}
function tabla(filas, color) {
  const n = Math.max(...filas.map(f => f.length)), w = Math.floor(9360 / n);
  const bordes = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(l => `<w:${l} w:val="single" w:sz="6" w:color="${claro(color, 0.55)}"/>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders>${bordes}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(n)}</w:tblGrid>` +
    filas.map((f, i) => '<w:tr>' + Array.from({ length: n }, (_, k) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${i === 0 || k === 0 ? `<w:shd w:val="clear" w:color="auto" w:fill="${i === 0 ? color : claro(color, 0.85)}"/>` : ''}</w:tcPr>${P(f[k] || '', { b: i === 0 || k === 0, tam: 10, color: i === 0 ? 'FFFFFF' : '1E2634', despues: 40, antes: 40 })}</w:tc>`).join('') + '</w:tr>').join('') + `</w:tbl>${P('', { despues: 60 })}`;
}

function cuerpo(texto, titulo) {
  const C = PALETAS[(texto.match(/^@paleta:\s*(\w+)/m) || [])[1]] || PALETAS.mar;
  const lineas = texto.replace(/\r/g, '').split('\n').filter(l => !/^@\w+:/.test(l.trim()) && !/^===\w+===$/.test(l.trim()));
  let t = titulo; const h1 = lineas.findIndex(l => /^(#{1,2} |\*\*[^*]+\*\*\s*$)/.test(l.trim()));
  if (h1 >= 0 && h1 < 4) t = plano(lineas.splice(h1, 1)[0].replace(/^\s*#+ /, ''));
  let s = P(t, { b: true, tam: 20, color: 'FFFFFF', fondo: C, centro: true, antes: 120, despues: 240 });
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i].trim();
    if (l.startsWith('```')) {
      const tipo = l.slice(3).trim().toLowerCase(), b = [];
      for (i++; i < lineas.length && !lineas[i].trim().startsWith('```'); i++) if (lineas[i].trim()) b.push(lineas[i]);
      if (!b.length || tipo === 'imagen') continue;
      if (/flujo|pasos|diagrama|proceso/.test(tipo)) {
        b.forEach((p, k) => { const [paso, no] = p.trim().split('|').map(v => v.trim()); s += P(plano(paso) + (no ? `   (si la respuesta es NO: ${plano(no)})` : ''), { centro: true, borde: C, fondo: claro(C, 0.9), sangria: 1400, derecha: 1400, despues: 0 }); if (k < b.length - 1) s += P('↓', { centro: true, b: true, color: C, tam: 14, despues: 0 }); });
        s += P('');
      } else if (tipo === 'tiempo') s += tabla([['Fecha', 'Acontecimiento'], ...b.map(v => v.split('|').map(plano))], C);
      else if (tipo === 'cifras') s += tabla([b.map(v => plano(v.split('|')[0])), b.map(v => plano(v.split('|')[1] || ''))], C);
      else {
        const nodos = b.map(v => ({ n: v.match(/^\s*/)[0].length, t: plano(v.trim()) })), niveles = [...new Set(nodos.map(v => v.n))].sort((a, z) => a - z);
        for (const v of nodos) { const d = Math.min(niveles.indexOf(v.n), 3); s += P(v.t, { sangria: d * 720, derecha: d ? 0 : 3600, borde: C, fondo: d === 0 ? C : claro(C, d === 1 ? 0.78 : 0.92), color: d === 0 ? 'FFFFFF' : '14202C', b: d < 2, tam: d === 0 ? 13 : 10.5, despues: 100 }); }
      }
      continue;
    }
    if (l.startsWith('|')) {
      const f = []; for (; i < lineas.length && lineas[i].trim().startsWith('|'); i++) f.push(lineas[i].trim()); i--;
      const celdas = f.filter(v => !/^\|?[\s:|-]+\|?$/.test(v)).map(v => v.replace(/^\||\|$/g, '').split('|').map(plano));
      if (celdas.length) s += tabla(celdas, C); continue;
    }
    if (!l || /^-{3,}$/.test(l)) continue;
    if (l.startsWith('>')) { s += P(plano(l.replace(/^>\s*/, '')), { b: true, color: C, fondo: claro(C, 0.9), borde: C, barra: true }); continue; }
    if (/^#{1,6} |^\*\*[^*]+\*\*:?$/.test(l)) { s += P(plano(l.replace(/^#+ /, '')), { b: true, tam: 13.5, color: C, linea: claro(C, 0.5), antes: 200 }); continue; }
    const vin = /^[-*•] /.test(l);
    s += P(vin ? '• ' + plano(l) : plano(l), { sangria: vin ? 360 : 0, despues: vin ? 60 : 140 });
  }
  return { s, t };
}

// zip sin compresion (un .docx es un zip)
const tablaCrc = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = d => { let c = 0xFFFFFFFF; for (const b of d) c = tablaCrc[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(archivos) {
  const enc = new TextEncoder(), partes = [], indice = []; let pos = 0;
  const num = (v, n) => Array.from({ length: n }, (_, i) => (v >>> (8 * i)) & 255);
  for (const [nombre, texto] of archivos) {
    const n = enc.encode(nombre), d = enc.encode(texto), comun = [...num(20, 2), ...num(0, 2), ...num(0, 2), ...num(0, 2), ...num(33, 2), ...num(crc(d), 4), ...num(d.length, 4), ...num(d.length, 4), ...num(n.length, 2), ...num(0, 2)];
    partes.push(new Uint8Array([0x50, 0x4B, 3, 4, ...comun]), n, d);
    indice.push(new Uint8Array([0x50, 0x4B, 1, 2, ...num(20, 2), ...comun, ...num(0, 2), ...num(0, 2), ...num(0, 2), ...num(0, 4), ...num(pos, 4)]), n);
    pos += 30 + n.length + d.length;
  }
  const largo = indice.reduce((a, p) => a + p.length, 0);
  return [...partes, ...indice, new Uint8Array([0x50, 0x4B, 5, 6, 0, 0, 0, 0, ...num(archivos.length, 2), ...num(archivos.length, 2), ...num(largo, 4), ...num(pos, 4), 0, 0])];
}

export function hacerWord(texto, titulo) {
  const { s, t } = cuerpo(texto, titulo), X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const partes = zip([
    ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ['_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/document.xml', X + `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${s}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1440" w:bottom="1080" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`],
  ]);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(partes, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  a.download = (t.normalize('NFD').replace(/[^\w ]/g, '').trim().slice(0, 40) || 'pragmus') + '.docx';
  document.body.append(a); a.click(); a.remove();
}
