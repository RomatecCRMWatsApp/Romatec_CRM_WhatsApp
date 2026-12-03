/**
 * Cópia para impressão sem transparência. Leitores como o Acrobat "achatam" a transparência página por página
 * antes de imprimir ("Achatamento: 80%"), o que deixa a impressão muito lenta. Aqui:
 *  - marcas d'água quase invisíveis (imagens cuja transparência nunca passa de ~25%) deixam de ser desenhadas;
 *  - opacidades parciais (ca/CA < 1), modos de mistura e máscaras de estado gráfico viram opacos/normais;
 *  - grupos de transparência das páginas e formulários são removidos.
 * O conteúdo (texto, tabelas, assinaturas, fotos, logos) continua; só o efeito de transparência some.
 */
import zlib from 'node:zlib';
import { PDFArray, PDFDict, PDFName, PDFNumber, PDFRawStream, PDFRef, PDFStream, type PDFDocument, type PDFObject } from 'pdf-lib';

export interface ResultadoImpressao { marcasDagua: number; opacidades: number; grupos: number }

const N = (s: string) => PDFName.of(s);

/** Maior valor da máscara de transparência (0–255); null se não der para ler */
function alfaMaximo(m: PDFRawStream): number | null {
  const d = m.dict;
  if (String(d.get(N('Filter'))) !== '/FlateDecode' || d.has(N('DecodeParms'))) return null;
  const bpc = d.get(N('BitsPerComponent'));
  if (!(bpc instanceof PDFNumber) || bpc.asNumber() !== 8) return null;
  // /Decode [1 0] inverte a máscara: o alfa é 255 − valor gravado
  const dec = d.get(N('Decode'));
  const invertida = dec instanceof PDFArray && dec.size() === 2 && (dec.get(0) as PDFNumber).asNumber?.() === 1 && (dec.get(1) as PDFNumber).asNumber?.() === 0;
  if (dec && !invertida && !(dec instanceof PDFArray && (dec.get(0) as PDFNumber).asNumber?.() === 0 && (dec.get(1) as PDFNumber).asNumber?.() === 1)) return null;
  try {
    const raw = zlib.inflateSync(Buffer.from(m.getContents()));
    let max = 0, min = 255;
    for (let i = 0; i < raw.length; i++) { if (raw[i] > max) max = raw[i]; if (raw[i] < min) min = raw[i]; }
    return invertida ? 255 - min : max;
  } catch { return null; }
}

/** Ajusta um estado gráfico (ExtGState) para opaco; devolve true se mudou algo */
function opacificar(d: PDFDict): boolean {
  let mudou = false;
  for (const k of ['ca', 'CA']) {
    const v = d.get(N(k));
    if (v instanceof PDFNumber && v.asNumber() < 1) { d.set(N(k), PDFNumber.of(1)); mudou = true; }
  }
  const bm = d.get(N('BM'));
  if (bm && String(bm) !== '/Normal' && String(bm) !== '/Compatible') { d.set(N('BM'), N('Normal')); mudou = true; }
  const sm = d.get(N('SMask'));
  if (sm && String(sm) !== '/None') { d.set(N('SMask'), N('None')); mudou = true; }
  return mudou;
}

export function semTransparencia(doc: PDFDocument, o: { alfaMarcaDagua?: number } = {}): ResultadoImpressao {
  const ctx = doc.context;
  const limite = o.alfaMarcaDagua ?? 64;
  const r: ResultadoImpressao = { marcasDagua: 0, opacidades: 0, grupos: 0 };
  const look = (x: PDFObject | undefined) => (x instanceof PDFRef ? ctx.lookup(x) : x);

  // 1) Marcas d'água: imagem com máscara sempre quase transparente vira um desenho vazio
  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream) || String(obj.dict.get(N('Subtype'))) !== '/Image') continue;
    const sm = obj.dict.get(N('SMask'));
    if (!(sm instanceof PDFRef)) continue;
    const m = ctx.lookup(sm);
    const max = m instanceof PDFRawStream ? alfaMaximo(m) : null;
    if (max == null || max > limite) continue;
    ctx.assign(ref, ctx.stream(new Uint8Array(0), { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 1, 1] }));
    r.marcasDagua++;
  }

  // 2) Estados gráficos e grupos de transparência, em qualquer lugar do arquivo (diretos ou indiretos)
  const vistos = new Set<PDFObject>();
  const visitar = (x: PDFObject | undefined, prof: number) => {
    if (!x || prof > 12) return;
    const v = look(x);
    if (!v || vistos.has(v)) return;
    vistos.add(v);
    const d = v instanceof PDFDict ? v : v instanceof PDFStream ? v.dict : null;
    if (d) {
      if (d.has(N('ca')) || d.has(N('CA')) || String(d.get(N('Type'))) === '/ExtGState') { if (opacificar(d)) r.opacidades++; }
      const g = look(d.get(N('Group')));
      if (g instanceof PDFDict && String(g.get(N('S'))) === '/Transparency') { d.delete(N('Group')); r.grupos++; }
      d.entries().forEach(([k, filho]) => { if (String(k) !== '/Parent' && String(k) !== '/SMask') visitar(filho, prof + 1); });
    } else if (v instanceof PDFArray) {
      v.asArray().forEach(filho => visitar(filho, prof + 1));
    }
  };
  ctx.enumerateIndirectObjects().forEach(([, obj]) => visitar(obj, 0));
  return r;
}

/** Quantas páginas ainda têm transparência (para conferir em teste) */
export function paginasComTransparencia(doc: PDFDocument): number {
  const ctx = doc.context;
  const look = (x: PDFObject | undefined) => (x instanceof PDFRef ? ctx.lookup(x) : x);
  let n = 0;
  doc.getPages().forEach(p => {
    const res = look(p.node.get(N('Resources'))) as PDFDict | undefined;
    let tem = false;
    const gs = look(res?.get(N('ExtGState'))) as PDFDict | undefined;
    gs?.entries().forEach(([, v]) => {
      const d = look(v) as PDFDict;
      const ca = d?.get(N('ca')), CA = d?.get(N('CA'));
      if ((ca instanceof PDFNumber && ca.asNumber() < 1) || (CA instanceof PDFNumber && CA.asNumber() < 1)) tem = true;
    });
    const xo = look(res?.get(N('XObject'))) as PDFDict | undefined;
    xo?.entries().forEach(([, v]) => { const o: any = look(v); if (o?.dict?.get(N('SMask')) instanceof PDFRef) tem = true; });
    if (p.node.get(N('Group'))) tem = true;
    if (tem) n++;
  });
  return n;
}
