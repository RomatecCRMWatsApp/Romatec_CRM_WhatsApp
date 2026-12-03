/**
 * Carnê em LIVRETO para imprimir em A4, dobrar ao meio e grampear na dobra (como um carnê de banco).
 * Cada página do livreto é meia folha A4 deitada (210 × 148,5 mm); o boleto (lâmina) sai 1 por página em TAMANHO REAL
 * (mesmo desenho e código de barras do carnê A4). Capa, plano e contracapa são redesenhados nesse formato.
 *
 * Imposição (grampo na dobra horizontal, folheia para cima): N páginas (múltiplo de 4), folha s, de fora para dentro:
 *   frente: em cima = página N-2s, embaixo = página 1+2s; verso: em cima = 2+2s, embaixo = N-1-2s (1-based).
 * Impressão: frente e verso, virando pela BORDA CURTA; depois junta as folhas na ordem, dobra ao meio e grampeia.
 */
import { PDFDocument, rgb } from 'pdf-lib';
import { A4, COR, preferenciasImpressao, LAMINA_ALTURA, campo, desenharLamina, faixaModelo, novoKit, qrPng, retArredondado, texto, textoCentro, type Kit } from './comum';
import type { DadosCarne } from './documentos';
import type { Contato, OpcoesDoc } from './documentos';

export const MEIA: [number, number] = [A4[0], A4[1] / 2];
const [W, H] = MEIA;
const brl = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dataBR = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/');

/** Ordem das páginas em cada lado da folha: [cima, baixo] (índices 0-based; null = página em branco) */
export function ordemLivreto(n: number): { frente: [number, number]; verso: [number, number] }[] {
  const N = Math.max(4, Math.ceil(n / 4) * 4);
  const folhas: { frente: [number, number]; verso: [number, number] }[] = [];
  for (let s = 0; s < N / 4; s++) folhas.push({ frente: [N - 1 - 2 * s, 2 * s], verso: [2 * s + 1, N - 2 - 2 * s] });
  return folhas;
}

function moldura(p: import('pdf-lib').PDFPage) {
  p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: COR.verde });
  p.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, borderColor: COR.dourado, borderWidth: 1.6 });
  p.drawRectangle({ x: 23, y: 23, width: W - 46, height: H - 46, borderColor: COR.dourado, borderWidth: 0.4 });
}

function capa(k: Kit, d: DadosCarne, contato: Contato) {
  const p = k.doc.addPage(MEIA);
  moldura(p);
  const lw = 150, lh = (lw * k.logoVerde.height) / k.logoVerde.width;
  p.drawImage(k.logoVerde, { x: 48, y: H - 58 - lh, width: lw, height: lh });
  textoCentro(p, 'CARNÊ DE', 123, H - 92 - lh, 17, k.times, COR.branco);
  textoCentro(p, 'PAGAMENTO', 123, H - 112 - lh, 17, k.times, COR.branco);
  textoCentro(p, 'Bom Jardims · Açailândia/MA', 123, H - 128 - lh, 8.5, k.times, COR.dourado);
  const cx = 222, cw = W - cx - 38, ct = H - 40, ch = H - 120;
  retArredondado(p, cx, ct - ch, cw, ch, 8, { cor: COR.creme });
  const itens: [string, string][] = [
    ['Contrato', `${d.contratoNumero} · ${d.modeloVersao}`], ['Promissário(a) comprador(a)', `${d.compradorNome} — ${d.compradorDoc}`],
    ['Unidade', d.unidade], ['Este carnê', d.esteCarne], ['Saldo', d.saldoResumo], ['Beneficiário', d.beneficiario],
  ];
  let y = ct - 18;
  for (const [r, v] of itens) { campo(k, p, cx + 14, y, r, v, { size: 8.4, maxW: cw - 28 }); y -= 30.5; }
  [
    'Pague somente pelos boletos ou PIX deste carnê — nunca em dinheiro ou a corretores.',
    `Administração: ${contato.atendimento} · Corretor: ${contato.corretor} — ${contato.vendas}`,
  ].forEach((l, i) => textoCentro(p, l, W / 2, 54 - i * 12, 6.6, k.f, COR.branco));
  faixaModeloMeia(k, p);
}

function plano(k: Kit, d: DadosCarne) {
  const p = k.doc.addPage(MEIA);
  p.drawRectangle({ x: 0, y: H - 34, width: W, height: 34, color: COR.verde });
  p.drawRectangle({ x: 0, y: H - 36, width: W, height: 2, color: COR.dourado });
  texto(p, 'PLANO DE PAGAMENTO DESTE CARNÊ', 28, H - 22, 11.5, k.fb, COR.branco);
  texto(p, `Contrato ${d.contratoNumero} · Chácara ${d.loteCodigo}`, W - 28 - k.f.widthOfTextAtSize(`Contrato ${d.contratoNumero} · Chácara ${d.loteCodigo}`, 7.5), H - 21, 7.5, k.f, COR.dourado);
  const X0 = 28, X1 = W - 28;
  const cols = [{ t: 'Nº', w: 26 }, { t: 'Parcela', w: 96 }, { t: 'Vencimento', w: 72 }, { t: 'Valor', w: 80 }, { t: 'Juros', w: 74 }, { t: 'Amortização', w: 80 }, { t: 'Saldo devedor', w: X1 - X0 - 428 }];
  const linhas = d.linhas.length;
  const AL = Math.min(15, Math.max(10, Math.floor((H - 120) / (linhas + 2))));
  const fs = AL >= 13 ? 7.2 : 6.4;
  let y = H - 48;
  p.drawRectangle({ x: X0, y: y - AL, width: X1 - X0, height: AL, color: COR.verde });
  let x = X0;
  for (const c of cols) { texto(p, c.t, x + 3, y - AL + 4, fs, k.fb, COR.branco); x += c.w; }
  y -= AL;
  d.linhas.forEach((l, i) => {
    if (i % 2 === 1) p.drawRectangle({ x: X0, y: y - AL, width: X1 - X0, height: AL, color: COR.creme });
    const vals = [String(i + 1), l.parcela, dataBR(l.vencimento), brl(l.valor), brl(l.juros), brl(l.amortizacao), l.saldoApos != null && !/^Entrada/.test(l.parcela) ? brl(l.saldoApos) : '—'];
    x = X0;
    vals.forEach((v, j) => { texto(p, v, x + 3, y - AL + 4, fs, k.f, COR.preto, cols[j].w - 4); x += cols[j].w; });
    y -= AL;
  });
  const soma = (f: (l: DadosCarne['linhas'][number]) => number) => Math.round(d.linhas.reduce((s, l) => s + f(l), 0) * 100) / 100;
  p.drawRectangle({ x: X0, y: y - AL, width: X1 - X0, height: AL, color: COR.dourado });
  texto(p, 'TOTAL DESTE CARNÊ', X0 + 3, y - AL + 4, fs, k.fb, COR.verde);
  texto(p, brl(soma(l => l.valor)), X0 + 197, y - AL + 4, fs, k.fb, COR.verde);
  texto(p, brl(soma(l => l.juros)), X0 + 277, y - AL + 4, fs, k.fb, COR.verde);
  texto(p, brl(soma(l => l.amortizacao)), X0 + 351, y - AL + 4, fs, k.fb, COR.verde);
  y -= AL + 14;
  texto(p, `Preço de tabela ${brl(d.precoTabela)} · Entrada ${d.entradaQtd} × ${brl(d.entradaValor)} · Saldo ${d.saldoQtd} × ${brl(d.saldoParcela)} (Tabela Price, parcelas fixas se pagas em dia)`, X0, y, 6.8, k.f, COR.verde, X1 - X0);
  texto(p, 'Linha digitável, código de barras e PIX de cada parcela são os do Asaas, gerados na emissão.', X0, y - 11, 6.4, k.f, COR.cinza, X1 - X0);
  faixaModeloMeia(k, p);
}

async function contracapa(k: Kit, d: DadosCarne, contato: Contato) {
  const p = k.doc.addPage(MEIA);
  moldura(p);
  const lw = 130, lh = (lw * k.logoVerde.height) / k.logoVerde.width;
  p.drawImage(k.logoVerde, { x: 56, y: H - 62 - lh, width: lw, height: lh });
  textoCentro(p, 'CARNÊ DIGITAL', 121, H - 92 - lh, 15, k.times, COR.branco);
  textoCentro(p, 'E 2ª VIA', 121, H - 110 - lh, 15, k.times, COR.branco);
  const bw = 170, bx = W - 60 - bw, by = (H - bw) / 2 + 12;
  retArredondado(p, bx, by, bw, bw, 8, { cor: COR.branco });
  p.drawImage(await qrPng(k, d.urlCarneDigital), { x: bx + 18, y: by + 18, width: bw - 36, height: bw - 36 });
  textoCentro(p, 'Aponte a câmera: carnê digital, 2ª via atualizada e recibos.', bx + bw / 2, by - 14, 7, k.f, COR.dourado);
  [`Administração: ${contato.atendimento} · Corretor: ${contato.corretor} — ${contato.vendas}`, `Gestão e administração de vendas: ${contato.gestora}`]
    .forEach((l, i) => textoCentro(p, l, W / 2, 50 - i * 12, 6.6, k.f, COR.branco));
}

function faixaModeloMeia(k: Kit, p: import('pdf-lib').PDFPage) {
  if (!k.modelo) return;
  const t = 'MODELO — SEM VALOR', size = 30, w = k.fb.widthOfTextAtSize(t, size);
  p.drawText(t, { x: W / 2 - w / 2, y: H / 2 - 10, size, font: k.fb, color: COR.vermelho, opacity: 0.16 });
}

/** Páginas do livreto (meia A4 deitada), na ordem de leitura: capa, plano, um boleto por página, contracapa */
export async function paginasDoLivreto(d: DadosCarne, o: OpcoesDoc = {}, contato: Contato): Promise<Buffer> {
  const k = await novoKit({ marca: o.marca, modelo: o.modelo, titulo: `Carnê ${d.contratoNumero} (livreto)` });
  capa(k, d, contato);
  plano(k, d);
  const nTot = d.laminas.length;
  for (let i = 0; i < nTot; i++) {
    const p = k.doc.addPage(MEIA);
    const yTopo = H - (H - LAMINA_ALTURA) / 2 + 10;
    await desenharLamina(k, p, yTopo, d.laminas[i]);
    texto(p, `Folha ${i + 1} de ${nTot} · ${d.contratoNumero} · ${d.compradorNome}`, 28, 20, 6.2, k.f, COR.cinza, W - 56);
    faixaModeloMeia(k, p);
  }
  // páginas de anotações completam o múltiplo de 4, para a contracapa ficar na face de fora do livreto
  while ((k.doc.getPageCount() + 1) % 4 !== 0) {
    const p = k.doc.addPage(MEIA);
    texto(p, 'Anotações', 28, H - 34, 10, k.fb, COR.verde);
    for (let y = H - 58; y > 40; y -= 22) p.drawLine({ start: { x: 28, y }, end: { x: W - 28, y }, thickness: 0.4, color: COR.creme });
  }
  await contracapa(k, d, contato);
  void faixaModelo;
  return Buffer.from(await k.doc.save({ useObjectStreams: false }));
}

/** Monta as meias páginas em folhas A4 na ordem de dobra (frente e verso) com marcas de dobra nas bordas */
export async function imporLivreto(paginas: Buffer, titulo: string): Promise<Buffer> {
  const src = await PDFDocument.load(paginas);
  const out = await PDFDocument.create();
  out.setTitle(titulo); out.setProducer('Romatec CRM');
  preferenciasImpressao(out, { duplexBordaCurta: true });
  const n = src.getPageCount();
  const emb = await out.embedPdf(src, src.getPageIndices());
  const marca = (p: import('pdf-lib').PDFPage) => {
    for (const x of [0, A4[0] - 9]) p.drawLine({ start: { x, y: A4[1] / 2 }, end: { x: x + 9, y: A4[1] / 2 }, thickness: 0.5, color: rgb(0.6, 0.6, 0.6) });
  };
  for (const f of ordemLivreto(n)) {
    for (const lado of [f.frente, f.verso]) {
      const p = out.addPage(A4);
      const [cima, baixo] = lado;
      if (cima < n) p.drawPage(emb[cima], { x: 0, y: A4[1] / 2 });
      if (baixo < n) p.drawPage(emb[baixo], { x: 0, y: 0 });
      marca(p);
    }
  }
  return Buffer.from(await out.save({ useObjectStreams: false }));
}

export async function renderCarneLivreto(d: DadosCarne, o: OpcoesDoc = {}, contato: Contato): Promise<Buffer> {
  return imporLivreto(await paginasDoLivreto(d, o, contato), `Carnê ${d.contratoNumero} (livreto para dobrar)`);
}
