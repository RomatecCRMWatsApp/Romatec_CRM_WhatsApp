import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { paginasComTransparencia, semTransparencia } from './pdf/semTransparencia';

describe('cópia para impressão sem transparência', () => {
  it('tira a marca d\'água quase invisível e deixa opaco o que tinha opacidade; logo de verdade fica', async () => {
    const doc = await PDFDocument.create();
    const f = await doc.embedFont(StandardFonts.Helvetica);
    const rgba = (w: number, h: number, a: number) => sharp({ create: { width: w, height: h, channels: 4, background: { r: 10, g: 80, b: 40, alpha: a } } }).png().toBuffer();
    const marca = await doc.embedPng(await rgba(200, 100, 0.08)); // ~20/255: marca d'água
    const logo = await doc.embedPng(await sharp({ create: { width: 100, height: 50, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: await rgba(50, 50, 1), left: 0, top: 0 }]).png().toBuffer());
    const p1 = doc.addPage(); p1.drawImage(marca, { x: 50, y: 300, width: 400, height: 200 }); p1.drawText('Cláusula 1', { x: 60, y: 400, size: 12, font: f });
    const p2 = doc.addPage(); p2.drawRectangle({ x: 50, y: 50, width: 100, height: 100, opacity: 0.85 });
    const p3 = doc.addPage(); p3.drawImage(logo, { x: 50, y: 700, width: 100, height: 50 });
    const salvo = await PDFDocument.load(await doc.save());
    expect(paginasComTransparencia(salvo)).toBe(3);
    const r = semTransparencia(salvo);
    expect(r.marcasDagua).toBe(1);
    expect(r.opacidades).toBeGreaterThan(0);
    const de = await PDFDocument.load(await salvo.save());
    expect(paginasComTransparencia(de)).toBe(1); // só o logo com fundo transparente
  });
});
