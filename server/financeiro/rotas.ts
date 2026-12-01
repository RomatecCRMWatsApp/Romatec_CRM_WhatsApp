/**
 * Rotas do Bloco Financeiro (Express): PDFs, 2ª via, recibos, declaração, verificação pública e webhook do Asaas.
 * Acesso: Administrador/Secretário logados, ou link assinado (HMAC, 7 dias) para o comprador. Tudo vai para a auditoria.
 */
import express, { type Express, type Request, type Response } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { declaracoesQuitacao, recibos } from '../../drizzle/schema';
import { lerArquivo } from '../contratos/arquivos';
import { linkValido } from './links';
import { blocoDoCarne, dadosCarne, dadosParcela, SemDadosAsaasError } from './dados';
import { renderBoletoA4, renderCarneV2 } from './render/documentos';
import {
  auditar, cobrancaPorId, cobrancasDoContrato, contextoDocs, enviarRecibo, FinanceiroErro, pdfRecibo, processarEventoAsaas, segundaVia,
  type EventoAsaas,
} from './servico';
import { AsaasErro } from './asaas';

type Acesso = { usuarioId: number | null; origem: 'perfil' | 'link' };

/** Administrador e Secretário (perfil) ou link assinado válido para este caminho */
async function acesso(req: Request, caminho: string, permitirLink = true): Promise<Acesso | null> {
  const { sdk } = await import('../_core/sdk');
  const user: any = await sdk.authenticateRequest(req).catch(() => null);
  if (user && user.ativo !== false && user.ativo !== 0) {
    const { perfilDe } = await import('../../shared/equipe');
    const perfil = perfilDe(user);
    if (perfil === 'admin' || perfil === 'secretario') return { usuarioId: user.id, origem: 'perfil' };
  }
  if (permitirLink && linkValido(caminho, req.query.exp, req.query.sig)) return { usuarioId: null, origem: 'link' };
  return null;
}

function erro(res: Response, e: any) {
  if (e instanceof FinanceiroErro || e instanceof AsaasErro) return res.status(e.status).json({ erro: e.codigo, mensagem: e.message });
  if (e instanceof SemDadosAsaasError) return res.status(409).json({ erro: 'sem_asaas', mensagem: e.message });
  if (e?.name === 'ContratoErro' && typeof e.status === 'number') return res.status(e.status).json({ erro: e.codigo, mensagem: e.message });
  console.error('[Financeiro]', e);
  return res.status(500).json({ erro: 'falha', mensagem: 'Falha ao gerar o documento' });
}

const pdf = (res: Response, buf: Buffer, nome: string) => {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${nome}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.send(buf);
};

/** Webhook: token do painel do Asaas (header asaas-access-token, ou ?token= na URL), comparado em tempo constante */
export function tokenConfere(recebido: unknown, esperado: string | undefined): boolean {
  if (!esperado || typeof recebido !== 'string' || !recebido) return false;
  const a = createHash('sha256').update(recebido).digest();
  const b = createHash('sha256').update(esperado).digest();
  return timingSafeEqual(a, b);
}

/** O Asaas às vezes manda JSON com content-type que o express.json não reconhece (lição do ZAYRA) */
export function corpoDoEvento(body: unknown): EventoAsaas {
  if (typeof body === 'string') {
    const s = body.trim();
    if (!s) return {};
    try { return JSON.parse(s); } catch { /* form-urlencoded */ }
    try { const p = new URLSearchParams(s); const d = p.get('data') || p.get('payload'); if (d) return JSON.parse(d); } catch { /* desconhecido */ }
    return {};
  }
  if (Buffer.isBuffer(body)) return corpoDoEvento(body.toString('utf8'));
  return (body && typeof body === 'object' ? body : {}) as EventoAsaas;
}

/** Página pública de verificação do recibo: dados mínimos, sem CPF; o PDF só com o código de verificação */
export async function verificarRecibo(numero: string, codigo?: string): Promise<{ status: number; html?: string; pdf?: Buffer }> {
  const db = (await getDb()) as any;
  const [r] = await db.select().from(recibos).where(eq(recibos.numero, numero)).limit(1);
  if (!r) return { status: 404, html: pagina('Recibo não encontrado', '<p>Confira o número impresso no recibo.</p>') };
  // Recibo cancelado pelo administrador: a verificação pública avisa e não entrega o PDF
  if (r.canceladoEm) return { status: 410, html: pagina(`Recibo ${r.numero} — CANCELADO`, '<p>Este recibo foi cancelado pela administração e não tem mais validade. Em caso de dúvida, fale com a Romatec.</p>') };
  if (codigo) {
    const ok = codigo.trim().toUpperCase() === String(r.codigoVerif).toUpperCase();
    if (!ok) return { status: 403, html: pagina('Código de verificação incorreto', '<p>Confira o código impresso no recibo.</p>') };
    return { status: 200, pdf: await pdfRecibo(r.id, true) };
  }
  const { cobranca, ctx } = await (await import('./servico')).dadosRecibo(r.id, true);
  const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const br = (s: string) => String(s).slice(0, 10).split('-').reverse().join('/');
  return {
    status: 200,
    html: pagina(`Recibo ${r.numero} — autêntico`, `
      <dl><dt>Contrato</dt><dd>${ctx.contrato.numero}</dd><dt>Parcela</dt><dd>${(await import('./dados')).rotuloParcela(cobranca)} · Chácara ${ctx.lote.codigo}</dd>
      <dt>Valor pago</dt><dd>${brl(Number(r.valorPago))}</dd><dt>Data do pagamento</dt><dd>${br(r.pagoEm)}</dd></dl>
      <form method="get"><label>Código de verificação para ver o PDF</label><input name="codigo" placeholder="XXXX-XXXX-XXXX" maxlength="14" required><button>Ver recibo</button></form>`),
  };
}

function pagina(titulo: string, corpo: string): string {
  const esc = (s: string) => s.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]!));
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#F7F3E8;color:#1d2b22}header{background:#0C3320;color:#fff;padding:16px;border-bottom:3px solid #C9A646}
main{max-width:520px;margin:24px auto;padding:0 16px}h1{font-size:20px;color:#0C3320}dl{display:grid;grid-template-columns:auto 1fr;gap:8px 16px;background:#fff;padding:16px;border-radius:10px;border:1px solid #C9A646}
dt{color:#666;font-size:13px}dd{margin:0;font-weight:600}form{margin-top:20px;display:grid;gap:8px}input{padding:10px;font-size:16px;border:1px solid #bbb;border-radius:8px}
button{padding:10px;background:#0C3320;color:#fff;border:0;border-radius:8px;font-size:16px}</style></head>
<body><header><strong>Condomínio de Chácaras Bom Jardims</strong></header><main><h1>${esc(titulo)}</h1>${corpo}</main></body></html>`;
}

export function registrarRotasFinanceiro(app: Express) {
  // Todas as condições de pagamento (chácara padrão) em PDF: equipe logada baixa; o cliente abre pelo link assinado do corretor
  const enviarCondicoes = async (res: Response, slug: string, corretorId: number | null) => {
    const { dadosCondicoes, pdfCondicoesGerais, CondicoesErro } = await import('./condicoesGeraisPdf');
    try {
      const pdf = await pdfCondicoesGerais(await dadosCondicoes(slug, corretorId));
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex');
      res.setHeader('Content-Disposition', `inline; filename="CONDICOES-DE-PAGAMENTO-${slug.toUpperCase()}.pdf"`);
      res.send(pdf);
    } catch (e: any) {
      if (e instanceof CondicoesErro) return res.status(e.status).send(e.message);
      console.error('[Condições] PDF:', e);
      res.status(500).send('Falha ao gerar as condições de pagamento');
    }
  };
  app.get('/api/condicoes/:slug.pdf', async (req: Request, res: Response) => {
    const { sdk } = await import('../_core/sdk');
    const user: any = await sdk.authenticateRequest(req).catch(() => null);
    if (!user || user.ativo === false || user.ativo === 0) return res.status(401).send('Faça login');
    const slug = /^[a-z0-9-]{1,80}$/.test(req.params.slug) ? req.params.slug : '';
    if (!slug) return res.status(400).send('Empreendimento inválido');
    const { carregarPermissoes } = await import('../permissoes');
    const { temAcesso } = await import('../../shared/permissoes');
    const perm = await carregarPermissoes(user);
    const d: any = await getDb();
    const { empreendimentos } = await import('../../drizzle/schema');
    const [emp]: any[] = d ? await d.select({ id: empreendimentos.id }).from(empreendimentos).where(eq(empreendimentos.slug, slug)).limit(1) : [];
    if (!emp) return res.status(404).send('Empreendimento não encontrado');
    if (!temAcesso(perm.perfil, perm.acessos, 'empreendimento', Number(emp.id))) return res.status(403).send('Sem acesso a este empreendimento');
    await enviarCondicoes(res, slug, Number(user.id));
  });
  app.get('/api/public/condicoes/:slug/:token.pdf', async (req: Request, res: Response) => {
    const slug = /^[a-z0-9-]{1,80}$/.test(req.params.slug) ? req.params.slug : '';
    const { corretorDoToken } = await import('./condicoesGeraisPdf');
    const corretorId = slug ? corretorDoToken(slug, req.params.token) : null;
    if (!corretorId) return res.status(404).send('Link inválido');
    await enviarCondicoes(res, slug, corretorId);
  });

  // Tabela de comissão em PDF (corretor 2% ou escritório 5%) — mesmas regras de quem vê da tela (shared/tabelaComissao.ts).
  // ?baixar=1 baixa o arquivo; sem ele, abre no navegador.
  const enviarTabelaComissao = async (req: Request, res: Response, user: any, slug: string, tipo: 'corretor' | 'escritorio', lote: string | undefined) => {
    const { carregarPermissoes } = await import('../permissoes');
    const { dadosTabelaComissao, TabelaComissaoErro } = await import('./tabelaComissao');
    const dados = await dadosTabelaComissao(slug, tipo, lote, await carregarPermissoes(user)).catch((e: any) => {
      if (e instanceof TabelaComissaoErro) { res.status(e.status).send(e.message); return null; }
      throw e;
    });
    if (!dados) return;
    const { pdfTabelaComissao } = await import('./tabelaComissaoPdf');
    const pdf = await pdfTabelaComissao(dados);
    const { nomeArquivoTabelaComissao } = await import('./tabelaComissaoLink');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.setHeader('Content-Disposition', `${req.query.baixar === '1' ? 'attachment' : 'inline'}; filename="${nomeArquivoTabelaComissao(slug, tipo, dados.exemplo?.codigo)}"`);
    res.send(pdf);
  };
  const pedidoTabela = (q: Request['query']) => ({
    slug: typeof q.slug === 'string' && /^[a-z0-9-]{1,80}$/.test(q.slug) ? q.slug : '',
    tipo: (q.tipo === 'escritorio' ? 'escritorio' : 'corretor') as 'corretor' | 'escritorio',
    lote: typeof q.lote === 'string' && /^[A-Za-z0-9]{1,10}$/.test(q.lote) ? q.lote : undefined,
  });
  app.get('/api/comissao/tabela.pdf', async (req: Request, res: Response) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      if (!user || user.ativo === false || user.ativo === 0) return res.status(401).send('Faça login');
      const p = pedidoTabela(req.query);
      if (!p.slug) return res.status(400).send('Empreendimento inválido');
      await enviarTabelaComissao(req, res, user, p.slug, p.tipo, p.lote);
    } catch (e) {
      console.error('[Comissão] tabela PDF:', e);
      res.status(500).send('Falha ao gerar a tabela de comissão');
    }
  });
  // Proposta do simulador em PDF (mesmas regras do simulador; com link assinado, abre sem login como quem gerou)
  app.get('/api/simulador/proposta.pdf', async (req: Request, res: Response) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      if (!user || user.ativo === false || user.ativo === 0) return res.status(401).send('Faça login');
      const slug = typeof req.query.slug === 'string' && /^[a-z0-9-]{1,80}$/.test(req.query.slug) ? req.query.slug : 'bom-jardims';
      const lote = typeof req.query.lote === 'string' && /^[A-Za-z0-9]{2,10}$/.test(req.query.lote) ? req.query.lote : '';
      if (!lote) return res.status(400).send('Informe a chácara');
      const entrada = Math.max(1, Math.min(60, Number(req.query.entrada) || 1));
      const prazo = Math.max(1, Math.min(600, Number(req.query.prazo) || 120));
      const condicao = (['A', 'B', 'C'].includes(String(req.query.condicao)) ? req.query.condicao : 'padrao') as any;
      const { carregarPermissoes } = await import('../permissoes');
      const { contexto } = await import('../routers/simulador.router');
      const d: any = await getDb();
      const cx = await contexto(d, slug, lote, await carregarPermissoes(user)).catch((e: any) => { res.status(e?.code === 'NOT_FOUND' ? 404 : e?.code === 'FORBIDDEN' ? 403 : 422).send(e?.message || 'Chácara inválida'); return null; });
      if (!cx) return;
      if (cx.selo === 'vendido') return res.status(409).send(`Chácara ${cx.lote.codigo} vendida — sem proposta`);
      const { pdfProposta, PropostaErro } = await import('../simulador/propostaPdf');
      const { corretorParaPdf } = await import('../pdf/cartaoCorretor');
      const corretor = await corretorParaPdf(user.id) ?? { nome: String(user.name ?? ''), creci: null, telefone: null, email: user.email ?? null };
      const pdf = await pdfProposta({
        lote: { codigo: String(cx.lote.codigo), quadra: cx.lote.quadra ?? null, areaM2: cx.areaM2, precoTabela: cx.lote.precoTabela != null ? Number(cx.lote.precoTabela) : null },
        empreendimento: String(cx.emp.nome), c: cx.c, entrada, prazo, condicao,
        corretor,
      }).catch((e: any) => { if (e instanceof PropostaErro) { res.status(e.status).send(e.message); return null; } throw e; });
      if (!pdf) return;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Disposition', `inline; filename="PROPOSTA-${String(cx.lote.codigo)}-${condicao === 'padrao' ? 'ENTRADA-30' : `PLANO-${condicao}`}-${prazo}X.pdf"`);
      res.send(pdf);
    } catch (e) {
      console.error('[Simulador] proposta PDF:', e);
      res.status(500).send('Falha ao gerar a proposta');
    }
  });

  // Link da proposta enviado pelo WhatsApp: página com prévia (imagem do financiamento + nome da proposta) que abre o PDF.
  // A assinatura (_u/_e/_s) segue intacta para o PDF; a página não mostra valores, só o nome do plano e a chácara.
  app.get('/proposta', async (req: Request, res: Response) => {
    const { tituloProposta, ROTULO_CONDICAO, condicaoValida } = await import('../../shared/condicoesLancamento');
    const cond = condicaoValida(req.query.condicao) ? req.query.condicao : 'padrao';
    const lote = typeof req.query.lote === 'string' && /^[A-Za-z0-9]{2,10}$/.test(req.query.lote) ? req.query.lote.toUpperCase() : '';
    const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    const destino = `/api/simulador/proposta.pdf${qs}`;
    const base = (process.env.APP_PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
    const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const titulo = `${tituloProposta(cond)}${lote ? ` · Chácara ${lote}` : ''} — Bom Jardims`;
    const desc = `${ROTULO_CONDICAO[cond].resumo} Toque para abrir a proposta em PDF.`;
    const img = `${base}/bom-jardims/og-proposta-${cond === 'padrao' ? 'padrao' : cond.toLowerCase()}.jpg`;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.type('html').send(
      `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">` +
      `<title>${esc(titulo)}</title><meta name="description" content="${esc(desc)}">` +
      `<meta property="og:type" content="website"><meta property="og:site_name" content="Romatec Imóveis">` +
      `<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}">` +
      `<meta property="og:image" content="${esc(img)}"><meta property="og:image:secure_url" content="${esc(img)}">` +
      `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(tituloProposta(cond))}">` +
      `<meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=${esc(destino)}"></head>` +
      `<body style="font-family:system-ui,sans-serif;background:#0d1f17;color:#f5eedc;display:grid;place-items:center;min-height:90vh;margin:0;padding:16px;text-align:center">` +
      `<div><h1 style="font-size:20px">${esc(titulo)}</h1><p><a style="color:#e8c05c" href="${esc(destino)}">Abrir a proposta em PDF</a></p></div></body></html>`,
    );
  });

  // Link assinado (30 dias) para quem recebe por WhatsApp abrir sem login: gera com as permissões de quem compartilhou,
  // e para de abrir se essa pessoa for desativada ou perder o acesso
  app.get('/api/public/comissao/tabela.pdf', async (req: Request, res: Response) => {
    try {
      const { lerLinkTabelaComissao } = await import('./tabelaComissaoLink');
      const l = lerLinkTabelaComissao(req.query);
      if (!l) return res.status(410).send('Link expirado ou inválido. Peça um novo link a quem enviou.');
      const d: any = await getDb();
      const { users } = await import('../../drizzle/schema');
      const [user]: any[] = d ? await d.select().from(users).where(eq(users.id, l.usuarioId)).limit(1) : [];
      if (!user || user.ativo === false || user.ativo === 0) return res.status(410).send('Link expirado ou inválido. Peça um novo link a quem enviou.');
      await enviarTabelaComissao(req, res, user, l.slug, l.tipo, l.lote);
    } catch (e) {
      console.error('[Comissão] tabela PDF (link):', e);
      res.status(500).send('Falha ao gerar a tabela de comissão');
    }
  });

  const base = '/api/financeiro';

  // Extrato por comprador em planilha (administrador e secretária)
  app.get(`${base}/extrato.xlsx`, async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      const { podeOperarCobranca } = await import('../../shared/contratos');
      if (!user || !podeOperarCobranca(perfilDe(user))) return res.status(404).json({ erro: 'Não encontrado' });
      const { extratoXlsx } = await import('./relatorios');
      const buf = await extratoXlsx();
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="Extrato-compradores-${new Date().toISOString().slice(0, 10)}.xlsx"`);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(buf);
    } catch (e) { erro(res, e); }
  });

  // Associados com parcelas em aberto, em PDF (administrador e secretária): nome, chácara, parcelas em aberto e saldo devedor
  app.get(`${base}/parcelas-em-aberto.pdf`, async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      const { podeOperarCobranca } = await import('../../shared/contratos');
      if (!user || !podeOperarCobranca(perfilDe(user))) return res.status(404).json({ erro: 'Não encontrado' });
      const { parcelasEmAberto } = await import('./relatorios');
      const { pdfParcelasEmAberto } = await import('./parcelasAbertasPdf');
      const buf = await pdfParcelasEmAberto(await parcelasEmAberto());
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="Parcelas-em-aberto-${new Date().toISOString().slice(0, 10)}.pdf"`);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(buf);
    } catch (e) { erro(res, e); }
  });

  // Planilha anual para o contador / DIMOB (administrador e secretária)
  app.get(`${base}/dimob.xlsx`, async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      const { podeOperarCobranca } = await import('../../shared/contratos');
      if (!user || !podeOperarCobranca(perfilDe(user))) return res.status(404).json({ erro: 'Não encontrado' });
      const ano = Number(req.query.ano) || new Date().getFullYear() - 1;
      const { dimobXlsx } = await import('./relatorios');
      const buf = await dimobXlsx(ano);
      await auditar('dimob_xlsx', { usuarioId: user.id, origem: 'admin', ip: req.ip, detalhe: { ano } }).catch(() => {});
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="Contador-DIMOB-${ano}.xlsx"`);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(buf);
    } catch (e) { erro(res, e); }
  });

  // Despesas filtradas em planilha (administrador e secretária)
  app.get(`${base}/despesas.xlsx`, async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      const { podeOperarCobranca } = await import('../../shared/contratos');
      if (!user || !podeOperarCobranca(perfilDe(user))) return res.status(404).json({ erro: 'Não encontrado' });
      const q = (k: string) => (typeof req.query[k] === 'string' && req.query[k] ? String(req.query[k]) : null);
      const emp = q('empreendimentoId');
      const { despesasXlsx } = await import('./despesas');
      const buf = await despesasXlsx({ de: q('de'), ate: q('ate'), categoria: q('categoria'), empreendimentoId: emp == null ? null : Number(emp), situacao: (q('situacao') as any) ?? 'todas' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="Despesas-${new Date().toISOString().slice(0, 10)}.xlsx"`);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(buf);
    } catch (e) { erro(res, e); }
  });

  // Boleto de TESTE da integração (só administrador): cria, PDF, situação e cancelamento — só cobranças "crm-teste-"
  const soAdmin = async (req: Request) => {
    const { sdk } = await import('../_core/sdk');
    const user: any = await sdk.authenticateRequest(req).catch(() => null);
    const { perfilDe } = await import('../../shared/equipe');
    return user && perfilDe(user) === 'admin' ? user : null;
  };
  const erroTeste = (res: Response, e: any) => res.status(e instanceof AsaasErro ? (e as any).status ?? 400 : 500).json({ erro: e?.message ?? 'Falha no teste' });
  app.post(`${base}/teste-boleto`, async (req, res) => {
    try {
      const u = await soAdmin(req);
      if (!u) return res.status(404).json({ erro: 'Não encontrado' });
      const { criarBoletoTeste } = await import('./testeAsaas');
      const r = await criarBoletoTeste(u.id, Number(req.query.valor) || undefined);
      console.log(`[Asaas teste] boleto ${r.paymentId} criado por ${u.id} (${r.ambiente})`);
      res.json(r);
    } catch (e) { erroTeste(res, e); }
  });
  app.get(`${base}/teste-boleto/:id.pdf`, async (req, res) => {
    try {
      if (!(await soAdmin(req))) return res.status(404).json({ erro: 'Não encontrado' });
      const { pdfBoletoTeste } = await import('./testeAsaas');
      const buf = await pdfBoletoTeste(String(req.params.id));
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="Boleto-TESTE-${req.params.id}.pdf"`);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(buf);
    } catch (e) { erroTeste(res, e); }
  });
  app.get(`${base}/teste-boleto/:id`, async (req, res) => {
    try {
      if (!(await soAdmin(req))) return res.status(404).json({ erro: 'Não encontrado' });
      const { situacaoBoletoTeste } = await import('./testeAsaas');
      res.json(await situacaoBoletoTeste(String(req.params.id)));
    } catch (e) { erroTeste(res, e); }
  });
  app.post(`${base}/teste-boleto/:id/cancelar`, async (req, res) => {
    try {
      if (!(await soAdmin(req))) return res.status(404).json({ erro: 'Não encontrado' });
      const { cancelarBoletoTeste } = await import('./testeAsaas');
      res.json(await cancelarBoletoTeste(String(req.params.id)));
    } catch (e) { erroTeste(res, e); }
  });

  // Diagnóstico do Asaas (só administrador; nunca mostra a chave): ambiente, se a chave é aceita e o titular da conta
  app.get(`${base}/diagnostico`, async (req, res) => {
    const { sdk } = await import('../_core/sdk');
    const user: any = await sdk.authenticateRequest(req).catch(() => null);
    const { perfilDe } = await import('../../shared/equipe');
    if (!user || perfilDe(user) !== 'admin') return res.status(404).json({ success: false });
    const slug = typeof req.query.emp === 'string' && /^[a-z0-9-]{1,80}$/.test(req.query.emp) ? req.query.emp : 'bom-jardims';
    const { configAsaas, beneficiarioDaConta, chaveDoEmpreendimento, sufixoEnv } = await import('./asaas');
    const chave = chaveDoEmpreendimento(slug);
    const cfg = configAsaas(process.env, slug);
    const base_ = {
      empreendimento: slug, variavel: `ASAAS_API_KEY_${sufixoEnv(slug)}`, chaveDefinida: !!chave, chaveFinal: chave ? `…${chave.slice(-4)}` : null,
      // Como a variável chega ao servidor (sem mostrar a chave): mostra se o painel apagou o valor por causa do "$"
      variavelNoServidor: (() => {
        const v = process.env[`ASAAS_API_KEY_${sufixoEnv(slug)}`];
        if (v == null) return 'ausente';
        const inicio = v.trim().startsWith('$') ? ', começa com $' : v.trim().startsWith('aact_') ? ', sem o $ (o sistema completa)' : '';
        return `${v.length} caracteres${inicio}`;
      })(),
      ambiente: cfg?.ambiente ?? null, webhookToken: !!(process.env.ASAAS_WEBHOOK_TOKEN || '').trim(), webhookUrl: 'https://romateccrm.com/api/webhook/asaas',
    };
    if (!cfg) return res.json({ success: true, ...base_, chaveValida: false, erro: 'Chave não definida — cobrança desligada' });
    try {
      const b = await beneficiarioDaConta(cfg);
      res.json({ success: true, ...base_, chaveValida: true, titular: b.nome, documentoFinal: b.cpfCnpj ? `…${b.cpfCnpj.slice(-4)}` : null, agenciaConta: b.agenciaConta || null });
    } catch (e: any) {
      res.json({ success: true, ...base_, chaveValida: false, erro: e?.message ?? 'Falha ao consultar o Asaas' });
    }
  });

  // Tabelas de financiamento (aba Financeiro): PDF de um lote/área/valor e a tabela geral — escopo do usuário
  const tabelaPdf = (geral: boolean) => async (req: any, res: any) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      if (!user || user.ativo === false || user.ativo === 0) return res.status(401).send('Faça login');
      const { carregarPermissoes } = await import('../permissoes');
      const { moduloLiberado } = await import('../../shared/permissoes');
      const perm = await carregarPermissoes(user);
      if (!moduloLiberado(perm.perfil, perm.modulos, 'financeiro.tabela')) return res.status(403).send('Sem acesso ao Financeiro');
      const T = await import('./tabelas');
      const { cartaoDoUsuario } = await import('../cartaoVendas');
      const q = req.query as Record<string, string | undefined>;
      const slug = q.slug && /^[a-z0-9-]{1,80}$/.test(q.slug) ? q.slug : 'bom-jardims';
      const b = await T.baseDoEmpreendimento(slug, perm);
      const cartao = await cartaoDoUsuario(user.id).catch(() => null);
      const { corretorParaPdf } = await import('../pdf/cartaoCorretor');
      const corretor = await corretorParaPdf(user.id);
      if (geral) return pdf(res, await T.pdfTabelaGeral(b, cartao, corretor), `Tabela-geral-${slug}.pdf`);
      const n = (v?: string) => (v && Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);
      const t = T.calcularTabela(b, {
        lote: q.lote && /^[A-Za-z0-9]{1,10}$/.test(q.lote) ? q.lote : null, areaM2: n(q.area), preco: n(q.preco),
        entrada: Number(q.entrada) || 6, prazo: Number(q.prazo) || 120, dataPrimeiro: q.data ?? null,
        condicao: q.condicao === 'A' || q.condicao === 'B' || q.condicao === 'C' ? q.condicao : 'padrao',
      });
      const nome = t.origem.tipo === 'lote' ? t.origem.codigo : t.origem.tipo === 'area' ? `area-${Math.round(t.origem.areaM2)}` : `valor-${Math.round(t.origem.preco)}`;
      pdf(res, await T.pdfTabelaFinanciamento(b, t, cartao, corretor), `Tabela-financiamento-${slug}-${nome}.pdf`);
    } catch (e: any) {
      if (e?.name === 'TabelaErro') return res.status(e.status).send(e.message);
      console.error('[Financeiro] tabela:', e);
      res.status(500).send('Falha ao gerar a tabela');
    }
  };
  app.get(`${base}/tabela.pdf`, tabelaPdf(false));
  app.get(`${base}/tabela-geral.pdf`, tabelaPdf(true));

  app.get(`${base}/cobrancas/:id/boleto-a4.pdf`, async (req, res) => {
    try {
      const a = await acesso(req, req.path);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const c = await cobrancaPorId(Number(req.params.id) || 0);
      const ctx = await contextoDocs(c.contratoId);
      const buf = await renderBoletoA4(dadosParcela(ctx, c, []));
      await auditar('boleto_a4', { contratoId: c.contratoId, cobrancaId: c.id, usuarioId: a.usuarioId, origem: a.origem, ip: req.ip });
      pdf(res, buf, `Boleto${c.status === 'paga' ? '-pago' : ''}-${ctx.contrato.numero}-${c.tipo}-${c.numero}.pdf`);
    } catch (e) { erro(res, e); }
  });

  app.post(`${base}/cobrancas/:id/segunda-via`, async (req, res) => {
    try {
      const a = await acesso(req, req.path);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const id = Number(req.params.id) || 0;
      const r = await segundaVia(id);
      const c = await cobrancaPorId(id);
      await auditar('segunda_via_pedida', { contratoId: c.contratoId, cobrancaId: id, usuarioId: a.usuarioId, origem: a.origem, ip: req.ip, detalhe: { total: r.total } });
      pdf(res, r.pdf, `2a-via-${id}.pdf`);
    } catch (e) { erro(res, e); }
  });

  app.get(`${base}/contratos/:id/carne-v2.pdf`, async (req, res) => {
    try {
      const bloco = req.query.bloco === 'completo' ? 'completo' : Math.max(1, Number(req.query.bloco) || 1);
      const a = await acesso(req, `${req.path}?bloco=${bloco}`);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const contratoId = Number(req.params.id) || 0;
      const ctx = await contextoDocs(contratoId);
      const doBloco = blocoDoCarne(await cobrancasDoContrato(contratoId), bloco);
      if (!doBloco.length) return res.status(404).json({ erro: 'bloco_vazio' });
      const buf = await renderCarneV2(dadosCarne(ctx, doBloco, bloco));
      await auditar('carne_v2', { contratoId, usuarioId: a.usuarioId, origem: a.origem, ip: req.ip, detalhe: { bloco } });
      pdf(res, buf, `Carne-${ctx.contrato.numero}-${bloco}.pdf`);
    } catch (e) { erro(res, e); }
  });

  // Carnê em livreto: imprime em A4 frente e verso (virar pela borda curta), dobra ao meio e grampeia
  app.get(`${base}/contratos/:id/carne-livreto.pdf`, async (req, res) => {
    try {
      const bloco = req.query.bloco === 'completo' ? 'completo' : Math.max(1, Number(req.query.bloco) || 1);
      const a = await acesso(req, `${req.path}?bloco=${bloco}`);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const contratoId = Number(req.params.id) || 0;
      const ctx = await contextoDocs(contratoId);
      const doBloco = blocoDoCarne(await cobrancasDoContrato(contratoId), bloco);
      if (!doBloco.length) return res.status(404).json({ erro: 'bloco_vazio' });
      const { renderCarneLivreto } = await import('./render/carneLivreto');
      const { CONTATO_PADRAO } = await import('./render/documentos');
      const buf = await renderCarneLivreto(dadosCarne(ctx, doBloco, bloco), {}, CONTATO_PADRAO);
      await auditar('carne_livreto', { contratoId, usuarioId: a.usuarioId, origem: a.origem, ip: req.ip, detalhe: { bloco } });
      pdf(res, buf, `Carne-livreto-${ctx.contrato.numero}-${bloco}.pdf`);
    } catch (e) { erro(res, e); }
  });

  // Plano completo do contrato em planilha (todas as parcelas, com status e pagamento)
  app.get(`${base}/contratos/:id/plano.xlsx`, async (req, res) => {
    try {
      const a = await acesso(req, req.path, false);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const contratoId = Number(req.params.id) || 0;
      const ctx = await contextoDocs(contratoId);
      const cobs = await cobrancasDoContrato(contratoId);
      const { rotuloParcela } = await import('./dados');
      const { gerarXlsx } = await import('./planilha');
      const br = (s: string | null) => (s ? s.split('-').reverse().join('/') : '');
      const linhas = cobs.length
        ? cobs.map((c, i) => [i + 1, rotuloParcela(c), br(c.vencimentoOriginal ?? c.vencimento), c.valorOriginal ?? c.valor, c.juros, c.amortizacao, c.saldoDevedor, c.status, br(c.pagoEm || null), c.valorPago])
        : ctx.plano.parcelas.map((p, i) => [i + 1, rotuloParcela(p), br(p.vencimento), p.valor, p.juros, p.amortizacao, p.saldoDevedor, 'prevista', '', null]);
      const buf = gerarXlsx(`Plano ${ctx.contrato.numero}`, [
        ['Nº', 'Parcela', 'Vencimento', 'Valor (R$)', 'Juros (R$)', 'Amortização (R$)', 'Saldo após (R$)', 'Situação', 'Pago em', 'Valor pago (R$)'],
        ...linhas as any,
      ], [6, 16, 13, 14, 12, 16, 16, 12, 12, 15]);
      await auditar('plano_xlsx', { contratoId, usuarioId: a.usuarioId, origem: a.origem, ip: req.ip });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="Plano-${ctx.contrato.numero}.xlsx"`);
      res.send(buf);
    } catch (e) { erro(res, e); }
  });

  app.get(`${base}/recibos/:id.pdf`, async (req, res) => {
    try {
      const a = await acesso(req, req.path);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const id = Number(req.params.id) || 0;
      const buf = await pdfRecibo(id);
      await auditar('recibo_pdf', { usuarioId: a.usuarioId, origem: a.origem, ip: req.ip, detalhe: { reciboId: id } });
      pdf(res, buf, `Recibo-${id}.pdf`);
    } catch (e) { erro(res, e); }
  });

  app.post(`${base}/recibos/:id/reenviar`, async (req, res) => {
    try {
      const a = await acesso(req, req.path, false);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const r = await enviarRecibo(Number(req.params.id) || 0, 'perfil');
      res.status(r.enviado ? 200 : 409).json(r);
    } catch (e) { erro(res, e); }
  });

  app.get(`${base}/contratos/:id/declaracao/:ano.pdf`, async (req, res) => {
    try {
      const a = await acesso(req, req.path);
      if (!a) return res.status(401).json({ erro: 'nao_autorizado' });
      const db = (await getDb()) as any;
      const contratoId = Number(req.params.id) || 0, ano = Number(req.params.ano) || 0;
      const linhas = await db.select().from(declaracoesQuitacao).where(eq(declaracoesQuitacao.contratoId, contratoId));
      const dcl = linhas.find((l: any) => Number(l.anoRef) === ano);
      if (!dcl) return res.status(404).json({ erro: 'nao_emitida' });
      if (dcl.status !== 'emitida' || !dcl.pdfArquivo) return res.status(409).json({ erro: 'retida', mensagem: dcl.motivo ?? 'Declaração retida — débito em aberto' });
      const arq = await lerArquivo(dcl.pdfArquivo);
      if (!arq) return res.status(404).json({ erro: 'arquivo' });
      await auditar('declaracao_pdf', { contratoId, usuarioId: a.usuarioId, origem: a.origem, ip: req.ip, detalhe: { ano } });
      pdf(res, arq.buf, `Declaracao-quitacao-${ano}.pdf`);
    } catch (e) { erro(res, e); }
  });

  // Carnê digital do comprador (/c/:codigo) — os documentos saem por links assinados
  app.get('/api/c/:codigo', async (req, res) => {
    try {
      const { carneDigital, dentroDoLimite } = await import('./carneDigital');
      // Último IP do X-Forwarded-For (o que o proxy do Railway viu); o primeiro pode ser forjado e furaria o limite
      const ip = String(req.headers['x-forwarded-for'] ?? '').split(',').map(x => x.trim()).filter(Boolean).pop() || req.socket.remoteAddress || '';
      if (!dentroDoLimite(ip)) return res.status(429).json({ erro: 'limite', mensagem: 'Muitas consultas — tente de novo em alguns minutos' });
      res.setHeader('Cache-Control', 'no-store');
      res.json(await carneDigital(String(req.params.codigo).toUpperCase(), { ip }));
    } catch (e) { erro(res, e); }
  });

  // Portal do comprador (/c/:codigo): documentos, obra, chamados e antecipação — mesmo limite por IP do carnê
  const ipPortal = (req: any) => String(req.headers['x-forwarded-for'] ?? '').split(',').map((x: string) => x.trim()).filter(Boolean).pop() || req.socket.remoteAddress || '';
  const codigoDe = (req: any) => String(req.params.codigo).toUpperCase();
  const limitePortal = async (req: any, res: Response) => {
    const { dentroDoLimite } = await import('./carneDigital');
    if (dentroDoLimite(ipPortal(req))) return true;
    res.status(429).json({ erro: 'limite', mensagem: 'Muitas consultas — tente de novo em alguns minutos' });
    return false;
  };
  app.get('/api/c/:codigo/portal', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { portalDoComprador } = await import('./portalComprador');
      res.setHeader('Cache-Control', 'no-store');
      res.json(await portalDoComprador(codigoDe(req)));
    } catch (e) { erro(res, e); }
  });
  app.post('/api/c/:codigo/antecipacao/simular', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { simularDoCodigo } = await import('./portalComprador');
      res.json(await simularDoCodigo(codigoDe(req), Number(req.body?.quantidade) || 0));
    } catch (e) { erro(res, e); }
  });
  app.post('/api/c/:codigo/chamados', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { abrirChamado } = await import('./portalComprador');
      const b = req.body ?? {};
      res.json(await abrirChamado(codigoDe(req), { tipo: String(b.tipo ?? ''), assunto: b.assunto, mensagem: b.mensagem, quantidade: Number(b.quantidade) || 0 }));
    } catch (e) { erro(res, e); }
  });
  app.get('/api/c/:codigo/contrato.pdf', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { contratoPdfDoCodigo } = await import('./portalComprador');
      const r = await contratoPdfDoCodigo(codigoDe(req));
      if (!r) return res.status(404).json({ erro: 'arquivo', mensagem: 'O contrato assinado é liberado depois da compensação do pagamento da entrada' });
      await auditar('portal_contrato_pdf', { origem: 'publico', ip: ipPortal(req), detalhe: { numero: r.numero } });
      res.setHeader('Cache-Control', 'private, no-store');
      pdf(res, r.buf, `Contrato-${r.numero}.pdf`);
    } catch (e) { erro(res, e); }
  });
  app.get('/api/c/:codigo/obra/:id.webp', async (req, res) => {
    try {
      const { fotoObra } = await import('./portalComprador');
      const buf = await fotoObra(codigoDe(req), Number(req.params.id) || 0);
      if (!buf) return res.status(404).end();
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.send(buf);
    } catch (e) { erro(res, e); }
  });

  // Termo aditivo de renegociação: página do comprador (/aditivo/:token), código no WhatsApp e assinatura
  // Pix da cobrança (/pix/<token>): botão "copiar o Pix" do boleto e do carnê — público, sem cache, fora das buscas
  const contadorPix = new Map<string, { n: number; desde: number }>();
  app.get('/api/public/pix/:token', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? '').split(',').pop()!.trim();
    const c = contadorPix.get(ip);
    if (c && Date.now() - c.desde < 10 * 60_000 && c.n >= 60) return res.status(429).json({ ok: false, error: 'Muitas tentativas. Tente em alguns minutos.' });
    contadorPix.set(ip, c && Date.now() - c.desde < 10 * 60_000 ? { n: c.n + 1, desde: c.desde } : { n: 1, desde: Date.now() });
    try {
      const { paginaPix } = await import('./pixPublico');
      const p = await paginaPix(String(req.params.token));
      if (!p) return res.status(404).json({ ok: false, error: 'Link inválido' });
      res.json({ ok: true, ...p });
    } catch (e: any) {
      console.error('[Pix público]', e?.message);
      res.status(500).json({ ok: false, error: 'Não foi possível carregar o Pix agora' });
    }
  });

  app.get('/api/aditivo/:token', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { paginaAditivo } = await import('./renegociacao');
      res.setHeader('Cache-Control', 'no-store');
      // Autorização de venda da proprietária: mesma página de assinatura dos termos aditivos
      const A = await import('../autorizacoes/servico');
      const aut = await A.porToken(String(req.params.token));
      if (aut) return res.json(await A.paginaPublica(aut));
      // Ciência da proprietária numa saída de recursos (despesa)
      const C = await import('./despesaCiencia');
      const ci = await C.porToken(String(req.params.token));
      if (ci) return res.json(await C.paginaPublica(ci));
      res.json(await paginaAditivo(String(req.params.token)));
    } catch (e) { erro(res, e); }
  });
  app.get('/api/aditivo/:token/termo.pdf', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { pdfDoToken } = await import('./renegociacao');
      const A = await import('../autorizacoes/servico');
      const aut = await A.porToken(String(req.params.token));
      const C = await import('./despesaCiencia');
      const ci = aut ? null : await C.porToken(String(req.params.token));
      const r = aut ? await A.pdfPublico(aut) : ci ? await C.pdfPublico(ci) : await pdfDoToken(String(req.params.token));
      if (!r) return res.status(404).json({ erro: 'arquivo', mensagem: 'Termo indisponível' });
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${r.nome}"`);
      res.send(r.buf);
    } catch (e) { erro(res, e); }
  });
  app.post('/api/aditivo/:token/codigo', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { enviarCodigo } = await import('./renegociacao');
      const A = await import('../autorizacoes/servico');
      const aut = await A.porToken(String(req.params.token));
      const C = await import('./despesaCiencia');
      const ci = aut ? null : await C.porToken(String(req.params.token));
      res.json(aut ? await A.enviarCodigoPublico(aut) : ci ? await C.enviarCodigoPublico(ci) : await enviarCodigo(String(req.params.token)));
    } catch (e) { erro(res, e); }
  });
  app.post('/api/aditivo/:token/assinar', async (req, res) => {
    try {
      if (!(await limitePortal(req, res))) return;
      const { assinarAditivo } = await import('./renegociacao');
      // IP de evidência: o que o proxy do Railway acrescentou (último da lista), não o informado pelo navegador
      const ev = { aceite: req.body?.aceite === true, ip: String(req.headers['x-forwarded-for'] ?? '').split(',').map(x => x.trim()).filter(Boolean).pop() || req.socket.remoteAddress || '', ua: String(req.headers['user-agent'] ?? '') };
      const A = await import('../autorizacoes/servico');
      const aut = await A.porToken(String(req.params.token));
      const C = await import('./despesaCiencia');
      const ci = aut ? null : await C.porToken(String(req.params.token));
      const codigo = String(req.body?.codigo ?? '').trim();
      res.json(aut ? await A.assinarPublico(aut, codigo, ev) : ci ? await C.assinarPublico(ci, codigo, ev) : await assinarAditivo(String(req.params.token), codigo, ev));
    } catch (e) { erro(res, e); }
  });
  // Via do cliente da autorização (só autorizada): condições aprovadas com o selo da assinatura da proprietária
  app.get('/api/autorizacoes/:id/via-cliente.pdf', async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      if (!user || !['admin', 'secretario'].includes(String(perfilDe(user)))) return res.status(403).json({ erro: 'nao_autorizado' });
      const { viaDoCliente } = await import('../autorizacoes/servico');
      const r = await viaDoCliente(Number(req.params.id) || 0);
      if (!r) return res.status(404).json({ erro: 'arquivo' });
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${r.nome}"`);
      res.send(r.buf);
    } catch (e) { erro(res, e); }
  });
  // PDF da ciência da proprietária numa despesa (administrador e secretária)
  async function despesaDoEmpreendimento(despesaId: number, slug: string | null | undefined): Promise<boolean> {
    if (!despesaId || !slug) return false;
    const { getDb } = await import('../db');
    const { financeiroDespesas, empreendimentos } = await import('../../drizzle/schema');
    const { eq } = await import('drizzle-orm');
    const d: any = await getDb();
    if (!d) return false;
    const [x]: any[] = await d.select({ e: financeiroDespesas.empreendimentoId }).from(financeiroDespesas).where(eq(financeiroDespesas.id, despesaId)).limit(1);
    const [e]: any[] = await d.select({ id: empreendimentos.id }).from(empreendimentos).where(eq(empreendimentos.slug, String(slug))).limit(1);
    return !!x && !!e && x.e != null && Number(x.e) === Number(e.id);
  }
  app.get('/api/despesas/:id/ciencia.pdf', async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      const perfil = String(perfilDe(user));
      if (!user || !['admin', 'secretario', 'empreendedor'].includes(perfil)) return res.status(403).json({ erro: 'nao_autorizado' });
      // Proprietária: só a ciência das despesas do empreendimento dela
      if (perfil === 'empreendedor' && !(await despesaDoEmpreendimento(Number(req.params.id) || 0, user.empreendimentoSlug))) return res.status(403).json({ erro: 'nao_autorizado' });
      const { pdfDaCiencia } = await import('./despesaCiencia');
      const r = await pdfDaCiencia(Number(req.params.id) || 0);
      if (!r) return res.status(404).json({ erro: 'arquivo' });
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${r.nome}"`);
      res.send(r.buf);
    } catch (e) { erro(res, e); }
  });
  // PDF da autorização de venda (administrador e secretária)
  app.get('/api/autorizacoes/:id.pdf', async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      if (!user || !['admin', 'secretario'].includes(String(perfilDe(user)))) return res.status(403).json({ erro: 'nao_autorizado' });
      const { pdfDaAutorizacao } = await import('../autorizacoes/servico');
      const r = await pdfDaAutorizacao(Number(req.params.id) || 0);
      if (!r) return res.status(404).json({ erro: 'arquivo' });
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${r.nome}"`);
      res.send(r.buf);
    } catch (e) { erro(res, e); }
  });
  // PDF do termo para o escritório (administrador e secretária)
  // Word do termo aditivo livre (motor de aditivos); o PDF guardado continua sendo o oficial
  app.get('/api/financeiro/aditivos/:id.docx', async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      if (!user || !['admin', 'secretario'].includes(String(perfilDe(user)))) return res.status(403).json({ erro: 'nao_autorizado' });
      const { docxAditivoLivre } = await import('../aditivos/cpcv');
      const r = await docxAditivoLivre(Number(req.params.id) || 0);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${r.nome}"`);
      res.setHeader('Cache-Control', 'private, no-store');
      res.send(r.docx);
    } catch (e: any) {
      if (e?.status === 404) return res.status(404).json({ erro: 'nao_encontrado' });
      erro(res, e);
    }
  });

  app.get('/api/financeiro/aditivos/:id.pdf', async (req, res) => {
    try {
      const { sdk } = await import('../_core/sdk');
      const user: any = await sdk.authenticateRequest(req).catch(() => null);
      const { perfilDe } = await import('../../shared/equipe');
      const juridico = !!user && perfilDe(user) === 'juridico' && user.ativo !== false && user.ativo !== 0;
      if (!user || (!['admin', 'secretario'].includes(String(perfilDe(user))) && !juridico)) return res.status(403).json({ erro: 'nao_autorizado' });
      const { pdfDoAditivo } = await import('./renegociacao');
      const r = await pdfDoAditivo(Number(req.params.id) || 0);
      if (!r) return res.status(404).json({ erro: 'arquivo' });
      // Advogado: só aditivos de contratos do empreendimento dele
      if (juridico) {
        const { contratoPorId } = await import('../contratos/servico');
        const c = await contratoPorId(r.contratoId).catch(() => null);
        const { juridicoDoEmpreendimento } = await import('../juridico/acesso');
        if (!c || !(await juridicoDoEmpreendimento(user, c.empreendimentoId))) return res.status(403).json({ erro: 'nao_autorizado' });
      }
      await auditar('aditivo_pdf', { contratoId: r.contratoId, usuarioId: user.id, origem: 'perfil', ip: req.ip });
      pdf(res, r.buf, r.nome);
    } catch (e) { erro(res, e); }
  });

  // Verificação pública do recibo (sem CPF; PDF só com o código de verificação)
  app.get('/r/:numero', async (req, res) => {
    try {
      const codigo = typeof req.query.codigo === 'string' ? req.query.codigo : undefined;
      const r = await verificarRecibo(String(req.params.numero), codigo);
      if (r.pdf) {
        await auditar('recibo_verificado', { origem: 'publico', ip: req.ip, detalhe: { numero: req.params.numero } });
        return pdf(res, r.pdf, `${req.params.numero}.pdf`);
      }
      res.status(r.status).type('html').send(r.html);
    } catch (e) { erro(res, e); }
  });

  // Webhook do Asaas
  app.post('/api/webhook/asaas', express.text({ type: () => true, limit: '2mb' }), async (req, res) => {
    const esperado = (process.env.ASAAS_WEBHOOK_TOKEN || '').trim();
    if (!esperado) return res.status(503).json({ erro: 'webhook não configurado' });
    const recebido = (req.header('asaas-access-token') || '').trim() || (typeof req.query.token === 'string' ? req.query.token.trim() : '');
    if (!tokenConfere(recebido, esperado)) {
      console.warn(`[Asaas webhook] 401: token ${recebido ? 'diferente' : 'ausente'}`);
      return res.status(401).json({ erro: 'token inválido' });
    }
    try {
      const ev = corpoDoEvento(req.body);
      const r = await processarEventoAsaas(ev);
      console.log(`[Asaas webhook] ${ev.event ?? '-'} ${ev.payment?.id ?? '-'} → ${r.acao}`);
      res.json({ ok: true, ...r });
    } catch (e) {
      console.error('[Asaas webhook] falha:', e);
      res.status(500).json({ erro: 'falha ao processar' });
    }
  });
}
