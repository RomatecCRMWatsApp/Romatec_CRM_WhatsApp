/**
 * Deixa um PDF leve para imprimir: as imagens grandes (fotos, documentos digitalizados, logos em alta resolução)
 * são reduzidas para no máximo `maxLado` pixels e regravadas em JPEG. A transparência (SMask) é mantida,
 * reduzida junto. Texto, vetores, códigos de barras e QR (imagens pequenas) não mudam.
 * Usado na via assinada: o arquivo original do contrato fica intacto no armazenamento.
 */
import zlib from 'node:zlib';
import { PDFArray, PDFDict, PDFName, PDFNumber, PDFRawStream, PDFRef, type PDFDocument } from 'pdf-lib';

const nome = (d: PDFDict, k: string) => {
  const v = d.get(PDFName.of(k));
  return v instanceof PDFName ? v.decodeText() : undefined;
};
const numero = (d: PDFDict, k: string) => {
  const v = d.get(PDFName.of(k));
  return v instanceof PDFNumber ? v.asNumber() : undefined;
};

/** Nº de canais da imagem (1 = cinza, 3 = RGB); null = espaço de cor que não mexemos (CMYK, indexado...) */
function canais(doc: PDFDocument, d: PDFDict): 1 | 3 | null {
  const cs = d.get(PDFName.of('ColorSpace'));
  const n = cs instanceof PDFName ? cs.decodeText() : undefined;
  if (n === 'DeviceRGB') return 3;
  if (n === 'DeviceGray') return 1;
  const arr = cs instanceof PDFRef ? doc.context.lookup(cs) : cs;
  if (arr instanceof PDFArray && arr.size() === 2 && arr.get(0) instanceof PDFName && (arr.get(0) as PDFName).decodeText() === 'ICCBased') {
    const perfil = doc.context.lookup(arr.get(1));
    const N = perfil instanceof PDFRawStream ? numero(perfil.dict, 'N') : undefined;
    return N === 3 ? 3 : N === 1 ? 1 : null;
  }
  return null;
}

/** /Decode ausente ou neutro ([0 1 0 1 ...]); qualquer outro inverte/remapeia as cores e não mexemos */
function decodeNeutro(d: PDFDict): boolean {
  const v = d.get(PDFName.of('Decode'));
  if (!v) return true;
  if (!(v instanceof PDFArray)) return false;
  return v.asArray().every((x, i) => x instanceof PDFNumber && x.asNumber() === (i % 2 === 0 ? 0 : 1));
}

/** Pixels crus (8 bits) da imagem, quando o formato é simples o bastante; senão null (fica como está) */
function pixelsCrus(s: PDFRawStream, w: number, h: number, c: number): Buffer | null {
  if (nome(s.dict, 'Filter') !== 'FlateDecode' || s.dict.has(PDFName.of('DecodeParms')) || !decodeNeutro(s.dict)) return null;
  try {
    const raw = zlib.inflateSync(Buffer.from(s.getContents()));
    return raw.length === w * h * c ? raw : null;
  } catch { return null; }
}

export interface ResultadoOtimizacao { imagens: number; antes: number; depois: number }

export async function otimizarImagensPdf(doc: PDFDocument, o: { maxLado?: number; maxLadoTransparente?: number; qualidade?: number; minBytes?: number } = {}): Promise<ResultadoOtimizacao> {
  const sharp = (await import('sharp')).default;
  const maxLado = o.maxLado ?? 1600, qualidade = o.qualidade ?? 80, minBytes = o.minBytes ?? 150_000;
  const ctx = doc.context;
  const r: ResultadoOtimizacao = { imagens: 0, antes: 0, depois: 0 };
  const imagens = ctx.enumerateIndirectObjects().filter(([, obj]) => obj instanceof PDFRawStream && nome(obj.dict, 'Subtype') === 'Image') as [PDFRef, PDFRawStream][];
  // Máscaras de transparência são tratadas junto da imagem dona
  const mascaras = new Set(imagens.map(([, s]) => s.dict.get(PDFName.of('SMask'))).filter((m): m is PDFRef => m instanceof PDFRef).map(m => m.toString()));

  for (const [ref, s] of imagens) {
    if (mascaras.has(ref.toString())) continue;
    const d = s.dict;
    const w = numero(d, 'Width'), h = numero(d, 'Height');
    if (!w || !h || numero(d, 'BitsPerComponent') !== 8 || d.has(PDFName.of('ImageMask')) || !decodeNeutro(d)) continue;
    const c = canais(doc, d);
    if (!c) continue;
    const tamanho = s.getContents().length;
    // Imagem com transparência é logo/selo, impresso pequeno: 800 px sobram
    const limite = d.get(PDFName.of('SMask')) instanceof PDFRef ? Math.min(maxLado, o.maxLadoTransparente ?? 800) : maxLado;
    const escala = Math.min(1, limite / Math.max(w, h));
    if (escala === 1 && tamanho < minBytes) continue;
    const nw = Math.max(1, Math.round(w * escala)), nh = Math.max(1, Math.round(h * escala));
    try {
      const filtro = nome(d, 'Filter');
      let img;
      if (filtro === 'DCTDecode') {
        if (escala === 1) continue; // JPEG já comprimido e no tamanho: deixa
        img = sharp(Buffer.from(s.getContents()));
      } else {
        const px = pixelsCrus(s, w, h, c);
        if (!px) continue;
        img = sharp(px, { raw: { width: w, height: h, channels: c } });
      }
      const jpeg = await img.resize(nw, nh, { fit: 'fill' }).toColourspace(c === 1 ? 'b-w' : 'srgb').jpeg({ quality: qualidade, mozjpeg: true }).toBuffer();
      const novo: Record<string, any> = { Type: 'XObject', Subtype: 'Image', Width: nw, Height: nh, ColorSpace: c === 1 ? 'DeviceGray' : 'DeviceRGB', BitsPerComponent: 8, Filter: 'DCTDecode' };

      const smaskRef = d.get(PDFName.of('SMask'));
      let gastoMascara = 0;
      if (smaskRef instanceof PDFRef) {
        const m = ctx.lookup(smaskRef);
        if (!(m instanceof PDFRawStream)) continue;
        const mw = numero(m.dict, 'Width'), mh = numero(m.dict, 'Height');
        const mpx = mw && mh ? pixelsCrus(m, mw, mh, 1) : null;
        if (!mpx) continue; // máscara em formato incomum: não arrisca
        // extractChannel(0): sem ele o sharp devolve a máscara com 3 canais e a transparência sai embaralhada
        const { data: alfa, info } = await sharp(mpx, { raw: { width: mw!, height: mh!, channels: 1 } }).resize(nw, nh, { fit: 'fill' }).extractChannel(0).raw().toBuffer({ resolveWithObject: true });
        if (info.channels !== 1 || alfa.length !== nw * nh) continue;
        const comp = zlib.deflateSync(alfa, { level: 9 });
        gastoMascara = m.getContents().length - comp.length;
        ctx.assign(smaskRef, ctx.stream(comp, { Type: 'XObject', Subtype: 'Image', Width: nw, Height: nh, ColorSpace: 'DeviceGray', BitsPerComponent: 8, Filter: 'FlateDecode' }));
        novo.SMask = smaskRef;
      }
      if (jpeg.length >= tamanho && escala === 1) continue; // não compensou
      ctx.assign(ref, ctx.stream(jpeg, novo));
      r.imagens++; r.antes += tamanho + Math.max(0, gastoMascara); r.depois += jpeg.length;
    } catch { /* imagem que o sharp não abre: fica como está */ }
  }
  return r;
}
