import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { otimizarImagensPdf } from './pdf/otimizarImagens';

const imagens = (doc: PDFDocument) => doc.context.enumerateIndirectObjects()
  .map(([, o]) => o).filter((o): o is PDFRawStream => o instanceof PDFRawStream && String(o.dict.get(PDFName.of('Subtype'))) === '/Image');

describe('otimização das imagens do PDF para impressão', () => {
  it('reduz foto grande e logo transparente, mantendo a transparência alinhada', async () => {
    const doc = await PDFDocument.create();
    const p = doc.addPage([595.28, 841.89]);
    // foto "ruidosa" 3000x2000 (não comprime bem em PNG) e logo 1600x900 com metade transparente
    const ruido = (await import('node:crypto')).randomBytes(3000 * 2000 * 3);
    const foto = await sharp(ruido, { raw: { width: 3000, height: 2000, channels: 3 } }).png().toBuffer();
    const alfa = Buffer.alloc(1600 * 900 * 4); for (let y = 0; y < 900; y++) for (let x = 0; x < 1600; x++) { const i = (y * 1600 + x) * 4; alfa[i] = 200; alfa[i + 1] = 30; alfa[i + 2] = 30; alfa[i + 3] = x < 800 ? 255 : 0; }
    const logo = await sharp(alfa, { raw: { width: 1600, height: 900, channels: 4 } }).png().toBuffer();
    p.drawImage(await doc.embedPng(foto), { x: 20, y: 400, width: 500, height: 333 });
    p.drawImage(await doc.embedPng(logo), { x: 20, y: 20, width: 160, height: 90 });
    const antes = (await doc.save()).length;

    const r = await otimizarImagensPdf(doc);
    expect(r.imagens).toBe(2);
    const depois = await doc.save();
    expect(depois.length).toBeLessThan(antes / 2);

    const recarregado = await PDFDocument.load(depois);
    const dims = imagens(recarregado).map(i => `${i.dict.get(PDFName.of('Width'))}x${i.dict.get(PDFName.of('Height'))}`).sort();
    // foto até 1600 px; logo transparente e sua máscara até 800 px, com o mesmo tamanho
    expect(dims).toEqual(['1600x1067', '800x450', '800x450']);
    const mascara = imagens(recarregado).find(i => String(i.dict.get(PDFName.of('ColorSpace'))) === '/DeviceGray')!;
    const { inflateSync } = await import('node:zlib');
    const a = inflateSync(Buffer.from(mascara.getContents()));
    expect(a.length).toBe(800 * 450);
    // metade esquerda opaca, metade direita transparente (máscara não embaralhada)
    expect(a[100 * 800 + 100]).toBeGreaterThan(240);
    expect(a[100 * 800 + 700]).toBeLessThan(15);
  });

  it('não mexe em imagem pequena (QR, assinatura)', async () => {
    const doc = await PDFDocument.create();
    const qr = await sharp({ create: { width: 300, height: 300, channels: 3, background: '#ffffff' } }).png().toBuffer();
    doc.addPage().drawImage(await doc.embedPng(qr), { x: 0, y: 0, width: 100, height: 100 });
    expect((await otimizarImagensPdf(doc)).imagens).toBe(0);
  });
});
