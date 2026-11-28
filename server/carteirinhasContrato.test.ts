import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { anexoCarteirinhas } from './contratos/anexosLote';
import { renderCarteirinhas } from './contratos/carteirinhas';

const ctx = { ctr_numero: 'BJ-2026-0007', emp_nome: 'Condomínio de Chácaras Bom Jardims', lote_codigo: 'C11' } as any;

describe('complemento do Anexo X — carteirinhas no contrato', () => {
  it('uma página por pessoa (foto, dados, carteirinha e documento) e PDF do dependente nas folhas seguintes', async () => {
    const foto = await sharp({ create: { width: 600, height: 800, channels: 3, background: '#a0a0a0' } }).jpeg().toBuffer();
    const docImg = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#dddddd' } }).png().toBuffer();
    const pdfDoc = await PDFDocument.create(); pdfDoc.addPage(); pdfDoc.addPage();
    const docPdf = Buffer.from(await pdfDoc.save());
    const cartao = (nome: string) => renderCarteirinhas([{ nome, vinculo: 'Dependente · Filha', unidade: 'Chácara C11', numero: 'BJ-C11-03', validade: '2028-11-28', qrToken: '0'.repeat(32), foto: null, contratoNumero: 'BJ-2026-0007', empreendimento: 'Bom Jardims' }], 'cr80', { tarja: 'MODELO · EMITIDA APÓS A ASSINATURA' });
    const out = await anexoCarteirinhas(ctx, 'bomjardims', [
      { nome: 'Cícero Rocha Costa', vinculo: 'Titular', detalhes: ['Carteirinha n.º BJ-C11-01 (prevista)'], foto, cartao: await cartao('Cícero Rocha Costa'), documentos: [], notaDocumentos: 'Documentos pessoais no Anexo X.' },
      { nome: 'Hellem de Souza Costa', vinculo: 'Dependente · Filha', detalhes: ['CPF: 111.444.777-35'], foto, cartao: await cartao('Hellem de Souza Costa'),
        documentos: [{ rotulo: 'RG — Hellem', nome: 'rg.png', mime: 'image/png', conteudo: docImg }, { rotulo: 'Certidão — Hellem', nome: 'c.pdf', mime: 'application/pdf', conteudo: docPdf }] },
    ]);
    expect(out).not.toBeNull();
    const lido = await PDFDocument.load(out!);
    expect(lido.getPageCount()).toBe(4); // titular + dependente (com o RG na mesma página) + 2 folhas da certidão
    if (process.env.SALVAR_PDF) await writeFile(process.env.SALVAR_PDF, out!);
    expect(await anexoCarteirinhas(ctx, 'bomjardims', [])).toBeNull();
  });
});
