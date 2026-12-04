/**
 * Ponte do WhatsApp oficial para os outros sistemas da Romatec (AvalieImob e ZAYRA/RomatecVoiceAgent).
 *
 * Só existe um número oficial e um webhook de entrada (o do CRM). Por isso os outros sistemas não falam direto com a
 * Meta: pedem o envio aqui. A ponte aplica as mesmas regras do CRM (janela de 24 h, modelo aprovado fora dela, modelo de
 * Autenticação para códigos), registra tudo no histórico do número com a origem e devolve as mensagens daquela origem
 * para o painel de administrador de cada sistema.
 *
 * Autenticação: HMAC-SHA256 hex de `${timestamp}.${conteudo}` com o segredo da origem, nos cabeçalhos
 * X-Romatec-Origem, X-Romatec-Timestamp (segundos) e X-Romatec-Signature; janela de ±300 s.
 * POST: conteudo = corpo bruto. GET: conteudo = caminho + query (ex.: /api/integracoes/whatsapp-oficial/mensagens?desde=...).
 * Segredos: AVALIEIMOB_INTEGRACAO_SECRET (o mesmo do SSO) e ZAYRA_INTEGRACAO_SECRET.
 *
 * Arquivo ou áudio para quem não escreveu nas últimas 24 h: a Meta descartaria a mídia. A ponte manda o aviso pelo
 * modelo aprovado ("…responda esta mensagem para receber") e guarda a mídia; quando a pessoa responde, sai sozinha.
 */
import crypto from 'node:crypto';
import { and, desc, eq, gte, inArray, isNull } from 'drizzle-orm';
import { getDb } from '../db';
import { whatsappMensagens, whatsappPendentes } from '../../drizzle/schema';

export const ORIGENS = ['avalieimob', 'zayra'] as const;
export type Origem = typeof ORIGENS[number];
const SEGREDO: Record<Origem, string> = { avalieimob: 'AVALIEIMOB_INTEGRACAO_SECRET', zayra: 'ZAYRA_INTEGRACAO_SECRET' };
const NOME: Record<Origem, string> = { avalieimob: 'AvalieImob', zayra: 'ZAYRA' };
const JANELA_S = 300;
const MAX_ARQUIVO = 25 * 1024 * 1024; // dossiê assinado da ZAYRA passa de 12 MB; o WhatsApp oficial aceita documento até 100 MB

export class GatewayErro extends Error { constructor(msg: string, public status = 400) { super(msg); this.name = 'GatewayErro'; } }

const segredoDe = (o: Origem, env = process.env) => String(env[SEGREDO[o]] ?? '').trim();
export const assinar = (segredo: string, ts: string, conteudo: string) => crypto.createHmac('sha256', segredo).update(`${ts}.${conteudo}`).digest('hex');

/** Confere origem, horário e assinatura; devolve a origem */
export function autenticar(h: { origem?: unknown; ts?: unknown; sig?: unknown }, conteudo: string, agora = Date.now(), env = process.env): Origem {
  const origem = String(h.origem ?? '') as Origem;
  if (!ORIGENS.includes(origem)) throw new GatewayErro('Origem desconhecida', 401);
  const segredo = segredoDe(origem, env);
  if (!segredo) throw new GatewayErro(`Ponte desligada para ${NOME[origem]}: defina ${SEGREDO[origem]} no CRM`, 503);
  const ts = String(h.ts ?? '');
  if (!/^\d{9,11}$/.test(ts) || Math.abs(agora / 1000 - Number(ts)) > JANELA_S) throw new GatewayErro('Horário fora da janela (confira o relógio)', 401);
  const esperado = Buffer.from(assinar(segredo, ts, conteudo));
  const recebido = Buffer.from(String(h.sig ?? ''));
  if (esperado.length !== recebido.length || !crypto.timingSafeEqual(esperado, recebido)) throw new GatewayErro('Assinatura inválida', 401);
  return origem;
}

export interface PedidoEnvio {
  telefone: string;
  tipo?: 'texto' | 'documento' | 'imagem' | 'audio';
  texto?: string;
  arquivoBase64?: string;
  mime?: string;
  nomeArquivo?: string;
  legenda?: string;
  /** Identificador no sistema de origem (aparece no histórico) */
  referencia?: string;
}

function validar(p: PedidoEnvio) {
  const fone = String(p.telefone ?? '').replace(/\D/g, '');
  if (fone.length < 10 || fone.length > 13) throw new GatewayErro('Telefone inválido (DDD + número)');
  const tipo = p.tipo ?? 'texto';
  if (!['texto', 'documento', 'imagem', 'audio'].includes(tipo)) throw new GatewayErro('Tipo inválido');
  if (tipo === 'texto') {
    if (!String(p.texto ?? '').trim()) throw new GatewayErro('Texto vazio');
    if (String(p.texto).length > 4000) throw new GatewayErro('Texto acima de 4.000 caracteres');
  } else {
    if (!p.arquivoBase64 || !p.mime) throw new GatewayErro('Informe arquivoBase64 e mime');
    if (Buffer.byteLength(p.arquivoBase64, 'base64') > MAX_ARQUIVO) throw new GatewayErro('Arquivo acima de 25 MB', 413);
    if (tipo === 'documento' && !p.nomeArquivo) throw new GatewayErro('Informe nomeArquivo');
  }
  return { fone, tipo };
}

async function mandarMidia(tipo: string, fone: string, c: any, opts: any) {
  const W = await import('../leads/whatsappCloud');
  if (tipo === 'documento') return W.enviarDocumentoCloud(fone, { base64: c.arquivoBase64, mime: c.mime, nomeArquivo: c.nomeArquivo, legenda: c.legenda }, opts);
  if (tipo === 'imagem') return W.enviarImagemCloud(fone, { base64: c.arquivoBase64, mime: c.mime, legenda: c.legenda }, opts);
  return W.enviarAudioCloud(fone, { base64: c.arquivoBase64, mime: c.mime }, opts);
}

/**
 * Aviso que vai no modelo aprovado quando a mídia fica esperando a janela de 24 h.
 * Só a 1ª linha da legenda (saudação): a legenda inteira (ex.: dossiê da ZAYRA, ~1.000 caracteres) dentro do modelo
 * passava do limite de 1.024 caracteres do corpo e a Meta recusava com "Generic user error" (135000). A legenda
 * completa continua indo junto com o arquivo quando a pessoa responder.
 */
export function avisoPendente(tipo: string, nomeArquivo?: string, legenda?: string): string {
  const oQue = tipo === 'audio' ? 'um áudio' : tipo === 'imagem' ? 'uma imagem' : `o documento ${String(nomeArquivo ?? '').slice(0, 80)}`;
  let saudacao = String(legenda ?? '').split(/\r?\n/).map(l => l.trim()).find(Boolean) ?? '';
  if (saudacao.length > 160) saudacao = `${saudacao.slice(0, 157).trimEnd()}…`;
  return `${saudacao ? `${saudacao} ` : ''}Temos ${oQue} para você. Responda esta mensagem (pode ser um "ok") para receber.`;
}

/** Envia pelo número oficial com as regras do CRM; devolve como saiu */
export async function enviar(origem: Origem, p: PedidoEnvio): Promise<{ ok: true; via: 'texto' | 'modelo' | 'midia' | 'pendente'; waId: string }> {
  const { fone, tipo } = validar(p);
  const W = await import('../leads/whatsappCloud');
  if (!W.cloudAtivo()) throw new GatewayErro('WhatsApp oficial desligado no CRM (WHATSAPP_PROVIDER)', 503);
  const opts = { origem, referencia: p.referencia ?? null };
  try {
    if (tipo === 'texto') {
      const aberta = await W.janelaAbertaCloud(fone);
      const waId = await W.enviarTextoCloud(fone, String(p.texto), opts);
      return { ok: true, via: aberta ? 'texto' : 'modelo', waId };
    }
    if (await W.janelaAbertaCloud(fone)) return { ok: true, via: 'midia', waId: await mandarMidia(tipo, fone, p, opts) };
    // Fora da janela: avisa pelo modelo e guarda a mídia para quando a pessoa responder
    const d: any = await getDb();
    if (!d) throw new GatewayErro('Banco indisponível', 503);
    const waId = await W.enviarTextoCloud(fone, avisoPendente(tipo, p.nomeArquivo, p.legenda), opts);
    await d.insert(whatsappPendentes).values({ chave: W.chaveJanela(fone), telefone: fone, origem, tipo,
      conteudoJson: JSON.stringify({ arquivoBase64: p.arquivoBase64, mime: p.mime, nomeArquivo: p.nomeArquivo, legenda: p.legenda }), referencia: p.referencia ?? null, criadoEm: new Date() });
    return { ok: true, via: 'pendente', waId };
  } catch (e: any) {
    if (e instanceof GatewayErro) throw e;
    throw new GatewayErro(`A Meta não aceitou: ${e?.message ?? e}`, 502);
  }
}

/** Quando a pessoa escreve (webhook): manda as mídias que estavam esperando a janela abrir (até 7 dias) */
export async function entregarPendentes(telefone: string): Promise<number> {
  const d: any = await getDb();
  if (!d) return 0;
  const W = await import('../leads/whatsappCloud');
  const desde = new Date(Date.now() - 7 * 86_400_000);
  const ps: any[] = await d.select().from(whatsappPendentes)
    .where(and(eq(whatsappPendentes.chave, W.chaveJanela(telefone)), isNull(whatsappPendentes.enviadoEm), gte(whatsappPendentes.criadoEm, desde)));
  let n = 0;
  for (const x of ps) {
    try {
      const c = JSON.parse(String(x.conteudoJson));
      await mandarMidia(x.tipo, x.telefone, c, { origem: x.origem, referencia: x.referencia });
      await d.update(whatsappPendentes).set({ enviadoEm: new Date(), conteudoJson: '{}' }).where(eq(whatsappPendentes.id, x.id));
      n++;
    } catch (e: any) { console.warn('[Ponte WhatsApp] pendente não saiu:', e?.message); }
  }
  return n;
}

/**
 * Mensagens da origem (para o painel de administrador do sistema): os envios dela e as respostas dos mesmos telefones.
 * Códigos de assinatura já vêm mascarados do histórico.
 */
export async function mensagensDaOrigem(origem: Origem, f: { desde?: string; telefone?: string; limite?: number } = {}) {
  const d: any = await getDb();
  if (!d) throw new GatewayErro('Banco indisponível', 503);
  const W = await import('../leads/whatsappCloud');
  const desde = f.desde && !Number.isNaN(Date.parse(f.desde)) ? new Date(f.desde) : new Date(Date.now() - 30 * 86_400_000);
  const limite = Math.min(Math.max(Number(f.limite) || 500, 1), 2000);
  const chaveFiltro = f.telefone ? W.chaveJanela(f.telefone) : null;
  const meus: any[] = await d.select({ chave: whatsappMensagens.chave }).from(whatsappMensagens)
    .where(and(eq(whatsappMensagens.origem, origem), gte(whatsappMensagens.criadoEm, desde), ...(chaveFiltro ? [eq(whatsappMensagens.chave, chaveFiltro)] : [])));
  const chaves = Array.from(new Set(meus.map(m => String(m.chave))));
  if (!chaves.length) return [];
  const ms: any[] = await d.select().from(whatsappMensagens)
    .where(and(inArray(whatsappMensagens.chave, chaves.slice(0, 500)), gte(whatsappMensagens.criadoEm, desde)))
    .orderBy(desc(whatsappMensagens.criadoEm), desc(whatsappMensagens.id)).limit(limite);
  // Das outras origens, só as respostas do cliente (entrada); envios de outro sistema ficam de fora
  return ms.filter(m => m.direcao === 'in' || m.origem === origem).map(m => ({
    id: Number(m.id), telefone: String(m.telefone), nome: m.nome ?? null, direcao: String(m.direcao), texto: String(m.texto),
    status: m.status ?? null, erro: m.erro ?? null, referencia: m.referencia ?? null, em: new Date(m.criadoEm).toISOString(),
  }));
}

export type Sistema = 'crm' | Origem;
export const ROTULO_SISTEMA: Record<Sistema, string> = { crm: 'CRM', zayra: 'ZAYRA', avalieimob: 'AvalieImob' };

/**
 * De qual sistema é a conversa deste telefone: a origem do envio mais recente pelo número oficial (últimos 30 dias).
 * Sem envio nosso, é do CRM (cliente que escreveu primeiro = lead).
 */
export async function sistemaDaConversa(telefone: string, agora = Date.now()): Promise<Sistema> {
  const d: any = await getDb();
  if (!d) return 'crm';
  const W = await import('../leads/whatsappCloud');
  const [m]: any[] = await d.select({ origem: whatsappMensagens.origem }).from(whatsappMensagens)
    .where(and(eq(whatsappMensagens.chave, W.chaveJanela(telefone)), eq(whatsappMensagens.direcao, 'out'), gte(whatsappMensagens.criadoEm, new Date(agora - 30 * 86_400_000))))
    .orderBy(desc(whatsappMensagens.criadoEm), desc(whatsappMensagens.id)).limit(1);
  const o = String(m?.origem ?? 'crm');
  return (ORIGENS as readonly string[]).includes(o) ? (o as Origem) : 'crm';
}

/**
 * Resposta de cliente da ZAYRA ou do AvalieImob (ex.: quem recebeu recibo ou laudo) NÃO vai para o robô de leads do CRM:
 * fica na Caixa de entrada com a etiqueta do sistema e aparece no painel daquele sistema. Quem já é lead segue no CRM.
 */
export async function foraDoRoboDoCrm(telefone: string): Promise<{ fora: boolean; sistema: Sistema }> {
  const sistema = await sistemaDaConversa(telefone).catch(() => 'crm' as Sistema);
  if (sistema === 'crm') return { fora: false, sistema };
  const d: any = await getDb();
  if (!d) return { fora: true, sistema };
  const { leadQualifications } = await import('../../drizzle/schema');
  const { like } = await import('drizzle-orm');
  const fim = String(telefone).replace(/\D/g, '').slice(-8);
  const [l]: any[] = await d.select({ id: leadQualifications.id }).from(leadQualifications).where(like(leadQualifications.phone, `%${fim}`)).limit(1);
  return { fora: !l, sistema };
}
