/**
 * Contratos no banco: numeração, criação com reserva exclusiva do lote, contexto do merge a partir do banco,
 * geração de versões (nunca sobrescritas), ativação e cancelamento.
 */
import { randomBytes } from 'node:crypto';
import { and, asc, eq, inArray, or, sql } from 'drizzle-orm';
import { getDb } from '../db';
import { assinaturaPosicoes,
  carteiras, chacaraDependentes, condicoesPagamento, contratoPessoas, contratos, contratoSeq, contratoVersoes, empJuridico, empreendimentoArquivos, empreendimentos, loteHistorico, lotes, pessoas,
  usuarioDocumentos, users,
} from '../../drizzle/schema';
import { condicoesDaLinha, simular, type CondicoesPagamento } from '../../shared/simulador';
import { HORAS_RESERVA_LOTE, statusPublicoDe } from '../../shared/lotes';
import { CATEGORIA_ORIGEM, exigeConjuge, pendenciasComprador, pendenciasDependentes, type Dependente, type PessoaForm } from '../../shared/contratos';
import { memorialDoLote, type RuaMemorial } from '../lotes/memorial';
import { montarContexto, type CredenciaisCorretor, type EntradaContexto, type PessoaContrato } from './contexto';
import { modeloDaCondicao, planoDoContrato, type EscolhaPlano, type PlanoContrato } from './plano';
import { gerarContratoPdf } from './gerar';
import type { DadosUnidade, DocumentoOrigem } from './anexosLote';
import { carregarCamadas } from './mapaEmpreendimento';
import { lerArquivo, salvarArquivo } from './arquivos';
import { avaliarGate } from './gate';
import { hojeIso } from './formato';

export class ContratoErro extends Error {
  constructor(public codigo: string, mensagem: string, public status = 400, public campos?: Record<string, string>) { super(mensagem); this.name = 'ContratoErro'; }
}

type XY = [number, number];
const db = async () => {
  const d = (await getDb()) as any;
  if (!d) throw new ContratoErro('BANCO', 'Banco indisponível', 503);
  return d;
};
const json = <T>(v: unknown): T | null => (v == null ? null : typeof v === 'string' ? JSON.parse(v) : (v as T));
const afetadas = (r: any): number => Number(r?.[0]?.affectedRows ?? r?.affectedRows ?? r?.changes ?? r?.rowsAffected ?? 0);
const soDigitos = (s: unknown) => String(s ?? '').replace(/\D/g, '');

/** Sigla do contrato: 'bom-jardims' → 'BJ' (ou emp_sigla no jurídico) */
export const siglaDoEmpreendimento = (slug: string, defaults?: Record<string, unknown> | null) =>
  String(defaults?.emp_sigla ?? slug.split('-').filter(Boolean).map(p => p[0]).join('')).toUpperCase().slice(0, 4);

/** Próximo número do ano (BJ-2026-0001), com retentativa se dois contratos forem criados juntos */
export async function proximoNumero(sigla: string, ano: number): Promise<string> {
  const d = await db();
  for (let t = 0; t < 5; t++) {
    const [s] = await d.select().from(contratoSeq).where(eq(contratoSeq.ano, ano)).limit(1);
    if (!s) {
      try { await d.insert(contratoSeq).values({ ano, ultimo: 1 }); return `${sigla}-${ano}-0001`; } catch { continue; }
    }
    const r = await d.update(contratoSeq).set({ ultimo: s.ultimo + 1 }).where(and(eq(contratoSeq.ano, ano), eq(contratoSeq.ultimo, s.ultimo)));
    if (afetadas(r) === 1) return `${sigla}-${ano}-${String(s.ultimo + 1).padStart(4, '0')}`;
  }
  throw new ContratoErro('NUMERACAO', 'Não foi possível numerar o contrato, tente de novo', 409);
}

export const codigoVerificacaoContrato = () => {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(randomBytes(12), x => A[x % A.length]).join('');
};

// ─── Credenciais dos corretores (cadastro do usuário) ────────────────────────

const creciFormatado = (c: string | null | undefined) => { const d = soDigitos(c); return d.length > 3 ? `${d.slice(0, -3)}.${d.slice(-3)}` : d; };

/** Lê o número/código da certidão de regularidade no PDF enviado e grava no cadastro (uma vez) */
export async function numeroDaCertidao(userId: number): Promise<string | null> {
  const d = await db();
  const docs: any[] = await d.select().from(usuarioDocumentos).where(eq(usuarioDocumentos.usuarioId, userId));
  const x = docs.filter(z => z.tipo === 'certidao_creci' && (z.titular ?? 'usuario') === 'usuario').sort((a, b) => String(b.validade ?? '').localeCompare(String(a.validade ?? '')))[0];
  if (!x?.conteudoBase64 || !/pdf/i.test(String(x.mime ?? '')) && !/\.pdf$/i.test(String(x.nome ?? ''))) return null;
  const pdfjs: any = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(Buffer.from(x.conteudoBase64, 'base64')), disableFontFace: true, isEvalSupported: false, verbosity: 0 }).promise;
  let texto = '';
  try { for (let n = 1; n <= Math.min(doc.numPages, 2); n++) texto += ' ' + (await (await doc.getPage(n)).getTextContent()).items.map((i: any) => i.str).join(' '); }
  finally { await doc.destroy?.(); }
  const numero = numeroNaCertidao(texto);
  if (numero) await d.update(usuarioDocumentos).set({ numero: numero.slice(0, 30) } as any).where(eq(usuarioDocumentos.id, x.id));
  return numero;
}

/** Nº ou código da certidão no texto ("Certidão n.º 1234/2026", "Código de controle: AB12-…", "Autenticação: …") */
export function numeroNaCertidao(texto: string): string | null {
  const t = String(texto ?? '').replace(/\s+/g, ' ');
  const padroes = [
    /certid[aã]o\s*(?:de\s+regularidade\s*)?n[º°o.]*\s*[:\-]?\s*([0-9][0-9.\-\/]{2,})/i,
    /c[oó]digo\s*(?:de\s*)?(?:controle|autentica[cç][aã]o|autenticidade|verifica[cç][aã]o|valida[cç][aã]o)\s*[:\-]?\s*([A-Z0-9][A-Z0-9.\-\/]{3,})/i,
    /autentica[cç][aã]o\s*[:\-]?\s*([A-Z0-9][A-Z0-9.\-\/]{5,})/i,
    /protocolo\s*n?[º°o.]*\s*[:\-]?\s*([0-9][0-9.\-\/]{3,})/i,
  ];
  for (const p of padroes) { const m = p.exec(t); if (m) return m[1].replace(/[.\-\/]+$/, ''); }
  return null;
}

export async function credenciaisDoUsuario(userId: number): Promise<CredenciaisCorretor> {
  const d = await db();
  const [u] = await d.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!u) throw new ContratoErro('CORRETOR', 'Corretor não encontrado', 404);
  // Só os metadados: o arquivo de cada documento (vários MB) não é usado aqui
  const docs: any[] = await d.select({ tipo: usuarioDocumentos.tipo, titular: usuarioDocumentos.titular, validade: usuarioDocumentos.validade, numero: usuarioDocumentos.numero, emissao: usuarioDocumentos.emissao })
    .from(usuarioDocumentos).where(eq(usuarioDocumentos.usuarioId, userId));
  const doTipo = (t: string) => docs.filter(x => x.tipo === t && (x.titular ?? 'usuario') === 'usuario').sort((a, b) => String(b.validade ?? '').localeCompare(String(a.validade ?? '')))[0];
  const cartao = doTipo('cartao_creci'), certidao = doTipo('certidao_creci');
  const certidaoValidade = certidao?.validade ?? u.certidaoCreciValidade ?? '';
  // Nº da certidão: o do cadastro; sem ele, lido do próprio PDF (e gravado); sem achar, "constante da certidão anexa"
  let certidaoCodigo = String(certidao?.numero ?? '').trim();
  if (certidao && !certidaoCodigo) certidaoCodigo = (await numeroDaCertidao(userId).catch(() => null)) || 'constante da certidão anexa';
  // Emissão: a do cadastro; sem ela, a validade menos 30 dias (a certidão do CRECI vale 30 dias)
  const emissao = String(certidao?.emissao ?? '').trim() || (/^\d{4}-\d{2}-\d{2}$/.test(String(certidaoValidade))
    ? new Date(Date.parse(`${certidaoValidade}T12:00:00Z`) - 30 * 86_400_000).toISOString().slice(0, 10) : '');
  return {
    nome: String(u.name ?? ''), cpf: u.cpf ?? '', creci: creciFormatado(u.creci), creciUf: u.creciUf ?? 'MA',
    creciValidade: cartao?.validade ?? '', certidaoCodigo, certidaoEmissao: emissao, certidaoValidade,
  };
}

/** Responsável técnico da Romatec (corr_* do contrato): jurídico › responsavel_tecnico_user_id, senão o administrador com CRECI */
export async function responsavelTecnicoId(defaults: Record<string, unknown>): Promise<number | null> {
  const id = Number(defaults.responsavel_tecnico_user_id);
  if (id > 0) return id;
  const d = await db();
  const admins: any[] = await d.select({ id: users.id, creci: users.creci }).from(users).where(eq(users.role, 'admin'));
  return admins.find(a => a.creci)?.id ?? admins[0]?.id ?? null;
}

// ─── Leitura ─────────────────────────────────────────────────────────────────

export async function contratoPorId(id: number) {
  const d = await db();
  const [c] = await d.select().from(contratos).where(eq(contratos.id, id)).limit(1);
  if (!c) throw new ContratoErro('NAO_ENCONTRADO', 'Contrato não encontrado', 404);
  return c;
}

export async function juridicoDe(empreendimentoId: number) {
  const d = await db();
  const [j] = await d.select().from(empJuridico).where(eq(empJuridico.empreendimentoId, empreendimentoId)).limit(1);
  if (!j) throw new ContratoErro('SEM_JURIDICO', 'Configuração jurídica do empreendimento ausente', 409);
  return { ...j, defaults: json<Record<string, unknown>>(j.defaultsJson) ?? {}, vendedora: json<Record<string, unknown>>(j.vendedoraJson) ?? {} };
}

export async function condicoesDe(empreendimentoId: number): Promise<CondicoesPagamento> {
  const d = await db();
  const rs: any[] = (await d.select().from(condicoesPagamento).where(eq(condicoesPagamento.empreendimentoId, empreendimentoId))).filter((x: any) => !!Number(x.ativo) || x.ativo === true);
  const r = rs.sort((a, b) => String(a.vigenteDesde).localeCompare(String(b.vigenteDesde))).at(-1);
  if (!r) throw new ContratoErro('SEM_CONDICOES', 'Empreendimento sem condições de pagamento', 409);
  return condicoesDaLinha(r);
}

const linhaParaPessoa = (p: any): PessoaContrato => ({
  nome: p.nome, cpfCnpj: p.cpfCnpj, nacionalidade: p.nacionalidade, estadoCivil: p.estadoCivil, regimeBens: p.regimeBens,
  pactoAntenupcial: p.pactoAntenupcial, profissao: p.profissao, nascimento: p.nascimento ? String(p.nascimento).slice(0, 10) : null, sexo: p.sexo,
  rg: p.rg, rgOrgao: p.rgOrgao, rgUf: p.rgUf, email: p.email, telefone1: p.telefone1, cep: p.cep, logradouro: p.logradouro, numero: p.numero,
  complemento: p.complemento, bairro: p.bairro, cidade: p.cidade, uf: p.uf,
});

export async function pessoasDe(contratoId: number) {
  const d = await db();
  const rs: any[] = await d.select({ papel: contratoPessoas.papel, p: pessoas }).from(contratoPessoas)
    .innerJoin(pessoas, eq(pessoas.id, contratoPessoas.pessoaId)).where(eq(contratoPessoas.contratoId, contratoId));
  const de = (papel: string) => rs.find(r => r.papel === papel)?.p ?? null;
  // Empresa compradora: os sócios (todos assinam pela empresa)
  const socios = rs.filter(r => r.papel === 'socio').map(r => r.p);
  return { comprador: de('comprador'), conjuge: de('conjuge'), socios };
}

// ─── Criação ─────────────────────────────────────────────────────────────────

export interface NovoContrato {
  empreendimentoSlug: string;
  loteCodigo: string;
  leadId?: number | null;
  /** Corretor que vendeu (admin/secretário escolhem; corretor = ele mesmo) */
  corretorUserId: number;
  plano: { modalidade: 'financiado' | 'avista'; entradaParcelas: number; prazo?: number; entradaValor?: number | null; dataPrimeiroPagamento: string; condicao?: 'padrao' | 'A' | 'B' | 'C'; modoC?: 'unificado' | 'sequencial' | 'congelado'; inicioComplemento?: number;
    /** Planos A/B/C: entrada única ou dividida (boleto/PIX + cartão) e 1º vencimento das parcelas */
    entradaForma?: 'unica' | 'boleto_cartao'; inicioParcelas?: string | null;
    sinalParcelas?: number | null; parcelaPersonalizada?: number | null;
    personalizado?: { preco?: number | null; entrada: number; entradaParcelas: number; prazo: number; parcela: number; inicioParcelas?: string | null } | null;
    /** Concessão por liberalidade da proprietária (sem venda) */
    concessao?: { motivo?: string; comissaoValor?: number; comissaoPrazo?: string; comissaoVencimento?: string; despesasPor?: 'beneficiario' | 'proprietaria'; natureza?: 'liberalidade' | 'acordo'; acordo?: string } | null };
  comprador: PessoaForm;
  conjuge?: PessoaForm | null;
  /** Dependentes para as carteirinhas (até 6; opcional) */
  dependentes?: Dependente[] | null;
  condicoes?: { especificas?: string; modoAssinatura?: 'eletronica' | 'manuscrita' };
}

export const pessoaParaLinha = (p: PessoaForm) => ({
  tipo: p.tipo === 'PJ' ? 'PJ' : 'PF', nome: p.nome.trim(), cpfCnpj: soDigitos(p.cpf), sexo: p.sexo || null, nacionalidade: p.nacionalidade || 'brasileira',
  estadoCivil: p.estadoCivil || null, regimeBens: p.regimeBens || null, pactoAntenupcial: p.pactoAntenupcial || null, profissao: p.profissao || null,
  nascimento: p.nascimento || null, rg: p.rg || null, rgOrgao: p.rgOrgao || null, rgUf: p.rgUf || null, email: p.email || null,
  telefone1: soDigitos(p.telefone1) || null, cep: soDigitos(p.cep) || null, logradouro: p.logradouro || null, numero: p.numero || null,
  complemento: p.complemento || null, bairro: p.bairro || null, cidade: p.cidade || null, uf: p.uf ? p.uf.toUpperCase() : null,
});

/**
 * Cadastro já existente pelo CPF (para preencher o Novo contrato sem redigitar): a pessoa e, se ela já foi compradora
 * casada/em união estável, o cônjuge do contrato mais recente. Corretor: só quem já está num contrato dele.
 */
export async function pessoaPorCpf(cpf: string, o: { corretorUserId?: number | null } = {}): Promise<{ pessoa: PessoaForm; conjuge: PessoaForm | null } | null> {
  const dig = soDigitos(cpf);
  if (dig.length !== 11) return null;
  const d = await db();
  const [p]: any[] = await d.select().from(pessoas).where(eq(pessoas.cpfCnpj, dig)).limit(1);
  if (!p) return null;
  const vinculos: any[] = await d.select({ contratoId: contratoPessoas.contratoId, papel: contratoPessoas.papel, corretor: contratos.corretorUserId, criadoEm: contratos.criadoEm })
    .from(contratoPessoas).innerJoin(contratos, eq(contratos.id, contratoPessoas.contratoId)).where(eq(contratoPessoas.pessoaId, p.id));
  if (o.corretorUserId != null && !vinculos.some(v => Number(v.corretor) === Number(o.corretorUserId))) return null;
  const paraForm = (x: any): PessoaForm => ({
    nome: x.nome ?? '', cpf: x.cpfCnpj ?? '', sexo: x.sexo, nacionalidade: x.nacionalidade, estadoCivil: x.estadoCivil, regimeBens: x.regimeBens,
    pactoAntenupcial: x.pactoAntenupcial, profissao: x.profissao, nascimento: x.nascimento ? String(x.nascimento).slice(0, 10) : null,
    rg: x.rg, rgOrgao: x.rgOrgao, rgUf: x.rgUf, email: x.email, telefone1: x.telefone1, cep: x.cep, logradouro: x.logradouro, numero: x.numero,
    complemento: x.complemento, bairro: x.bairro, cidade: x.cidade, uf: x.uf,
  });
  let conjuge: PessoaForm | null = null;
  const comoComprador = vinculos.filter(v => v.papel === 'comprador').sort((a, b) => String(b.criadoEm ?? '').localeCompare(String(a.criadoEm ?? '')))[0];
  if (comoComprador) {
    const { conjuge: cj } = await pessoasDe(Number(comoComprador.contratoId));
    if (cj) conjuge = paraForm(cj);
  }
  return { pessoa: paraForm(p), conjuge };
}

/** Cadastro único por CPF: atualiza quem já existe, cria quem não existe */
/** Sócios da empresa compradora: cada um vira pessoa (PF) ligada ao contrato como "socio" */
export async function salvarSocios(contratoId: number, socios: { nome: string; cpf: string; telefone1: string; email?: string | null }[]): Promise<void> {
  const d = await db();
  await d.delete(contratoPessoas).where(and(eq(contratoPessoas.contratoId, contratoId), eq(contratoPessoas.papel, 'socio')));
  for (const s of socios) {
    const id = await salvarPessoa({ tipo: 'PF', nome: s.nome, cpf: s.cpf, telefone1: s.telefone1, email: s.email ?? null }, null);
    await d.insert(contratoPessoas).values({ contratoId, pessoaId: id, papel: 'socio' } as any);
  }
}

export async function salvarPessoa(p: PessoaForm, leadId: number | null): Promise<number> {
  const d = await db();
  const linha = pessoaParaLinha(p);
  const [ja] = await d.select({ id: pessoas.id }).from(pessoas).where(eq(pessoas.cpfCnpj, linha.cpfCnpj)).limit(1);
  const agora = new Date();
  // Toda pessoa de contrato vai para a lista de Clientes (casada pelo telefone)
  const paraClientes = (id: number) => { import('../clientes/sincronizar').then(m => m.sincronizarPessoa(id)).catch(() => undefined); return id; };
  if (ja) { await d.update(pessoas).set({ ...linha, atualizadoEm: agora }).where(eq(pessoas.id, ja.id)); return paraClientes(ja.id); }
  // Booleanos em SQL: o SQLite local não aceita true/false do drizzle (no MySQL tanto faz)
  await d.insert(pessoas).values({ ...linha, leadId, telefone1Whatsapp: sql`TRUE` as any, telefone2Whatsapp: sql`FALSE` as any, lgpdMarketing: sql`FALSE` as any, criadoEm: agora, atualizadoEm: agora });
  const [novo] = await d.select({ id: pessoas.id }).from(pessoas).where(eq(pessoas.cpfCnpj, linha.cpfCnpj)).limit(1);
  return paraClientes(novo.id);
}

export function planoEscolhido(n: NovoContrato['plano'], areaM2: number, precoTabela: number | null, c: CondicoesPagamento, comCorretor: boolean): PlanoContrato {
  // Plano negociado (autorizado pela proprietária): entrada/prazo/parcela livres, sobre o preço de tabela do lote
  if (n.modalidade === 'financiado' && n.personalizado) {
    return planoDoContrato(simular(areaM2, 1, c, precoTabela), { modalidade: 'financiado', dataPrimeiroPagamento: n.dataPrimeiroPagamento, personalizado: n.personalizado }, c, comCorretor);
  }
  const lancamento = n.modalidade === 'financiado' && !!n.condicao && n.condicao !== 'padrao';
  // Entrada digitada (acima dos 30%): só na entrada de 30% do financiado
  const entradaValor = n.modalidade === 'financiado' && !lancamento && n.entradaValor != null ? n.entradaValor : null;
  const sim = simular(areaM2, n.modalidade === 'avista' || lancamento ? 1 : n.entradaParcelas, c, precoTabela, entradaValor);
  const escolha: EscolhaPlano = { modalidade: n.modalidade, prazo: n.prazo, dataPrimeiroPagamento: n.dataPrimeiroPagamento, condicao: n.modalidade === 'financiado' ? n.condicao ?? 'padrao' : 'padrao', modoC: n.modoC, inicioComplemento: n.inicioComplemento,
    ...(!lancamento && n.modalidade === 'financiado' && n.inicioParcelas ? { inicioParcelas: n.inicioParcelas } : {}),
    ...(lancamento ? { entradaForma: n.entradaForma ?? 'unica', inicioParcelas: n.inicioParcelas || undefined, sinalParcelas: n.sinalParcelas || undefined, parcelaPersonalizada: n.parcelaPersonalizada ?? undefined } : {}) };
  return planoDoContrato(sim, escolha, c, comCorretor);
}

export async function criarContrato(n: NovoContrato, autorId: number): Promise<{ id: number; numero: string }> {
  const campos = { ...pendenciasComprador(n.comprador, exigeConjuge(n.comprador.estadoCivil) ? n.conjuge : null), ...pendenciasDependentes(n.dependentes) };
  if (Object.keys(campos).length) throw new ContratoErro('CAMPOS', 'Confira os dados do comprador', 400, campos);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(n.plano.dataPrimeiroPagamento)) throw new ContratoErro('DATA', 'Data do 1º pagamento inválida', 400);
  const d = await db();
  const [emp] = await d.select().from(empreendimentos).where(eq(empreendimentos.slug, n.empreendimentoSlug)).limit(1);
  if (!emp) throw new ContratoErro('NAO_ENCONTRADO', 'Empreendimento não encontrado', 404);
  const [lote] = await d.select().from(lotes).where(and(eq(lotes.empreendimentoId, emp.id), eq(lotes.codigo, n.loteCodigo))).limit(1);
  if (!lote) throw new ContratoErro('LOTE', `Chácara ${n.loteCodigo} não encontrada`, 404);
  if (!lote.comercializavel || lote.situacao === 'bloqueado') throw new ContratoErro('LOTE', `Chácara ${lote.codigo} não é comercializável`, 409);
  // Concessão: a chácara pode já estar marcada no mapa como "Concedida pela proprietária" (sem contrato ainda)
  const livreParaEste = (lote.situacao ?? 'disponivel') === 'disponivel' || (!!n.plano.concessao && lote.situacao === 'concedido' && !lote.contratoReservaId);
  if (!livreParaEste) throw new ContratoErro('LOTE_INDISPONIVEL', `Chácara ${lote.codigo} está ${lote.situacao}`, 409);
  const j = await juridicoDe(emp.id);
  const cond = await condicoesDe(emp.id);
  const resp = await responsavelTecnicoId(j.defaults);
  const k = n.plano.concessao ?? null;
  // Concessão: a receita (comissão de gestão) fica com o corretor administrador, o responsável técnico da gestora
  const corretorId = k && resp ? resp : n.corretorUserId;
  // Concessão: sem plano de pagamento do beneficiário (à vista só para montar o documento; não vira cobrança)
  const plano = planoEscolhido(k ? { ...n.plano, modalidade: 'avista', entradaParcelas: 1, condicao: undefined } : n.plano, Number(lote.areaM2), lote.precoTabela != null ? Number(lote.precoTabela) : null, cond, k ? false : corretorId !== resp);
  if (k) {
    // Valor de referência = valor à vista do imóvel (base da transferência no cartório e do imposto de transmissão)
    const valor = Math.round(((k.comissaoValor ?? plano.preco_avista * plano.comissao_percentual) + Number.EPSILON) * 100) / 100;
    const venc = /^\d{4}-\d{2}-\d{2}$/.test(String(k.comissaoVencimento ?? '')) ? String(k.comissaoVencimento) : new Date(Date.now() - 3 * 3600_000 + 30 * 86_400_000).toISOString().slice(0, 10);
    plano.concessao = { motivo: String(k.motivo ?? '').trim(), comissaoValor: valor, comissaoPrazo: String(k.comissaoPrazo ?? '').trim(), comissaoVencimento: venc, despesasPor: k.despesasPor === 'proprietaria' ? 'proprietaria' : 'beneficiario',
      ...naturezaConcessao(k) };
    // Comissão de gestão: toda da gestora, paga pela proprietária (não há corretor terceiro nem repasse)
    plano.comissao_total = valor; plano.comissao_romatec = valor; plano.comissao_corretor = 0;
  }

  const numero = await proximoNumero(siglaDoEmpreendimento(emp.slug, j.defaults), new Date().getFullYear());
  const codigo = codigoVerificacaoContrato();
  const agora = new Date();
  await d.insert(contratos).values({
    numero, empreendimentoId: emp.id, loteId: lote.id, loteCodigo: lote.codigo, leadId: n.leadId ?? null, corretorUserId: corretorId,
    simulacaoJson: plano as any, dadosJson: { condicionantes: { ctr_condicoes_especificas: n.condicoes?.especificas?.trim() || 'Não há.' } } as any,
    status: 'rascunho', modoAssinatura: n.condicoes?.modoAssinatura ?? 'eletronica', codigoVerificacao: codigo, usoLiberado: sql`FALSE` as any,
    criadoPor: autorId, criadoEm: agora, atualizadoEm: agora,
  });
  const [c] = await d.select().from(contratos).where(eq(contratos.numero, numero)).limit(1);

  // Reserva exclusiva: só pega o lote se ninguém pegou entre a leitura e agora
  const r = await d.update(lotes).set({
    situacao: 'reservado', status: statusPublicoDe('reservado'), contratoReservaId: c.id, reservadoAte: new Date(Date.now() + HORAS_RESERVA_LOTE * 3600_000),
    leadId: n.leadId ?? null, corretorId: corretorId, clienteNome: n.comprador.nome.trim(), valorVenda: String(plano.total_pagar),
    valorEntrada: String(plano.entrada_valor || plano.total_pagar), numParcelas: plano.saldo_qtd || 1, dataSituacao: agora,
  } as any).where(and(eq(lotes.id, lote.id), or(eq(lotes.situacao, 'disponivel'), ...(k ? [eq(lotes.situacao, 'concedido')] : []))));
  if (afetadas(r) !== 1) {
    await d.update(contratos).set({ status: 'cancelado', atualizadoEm: agora }).where(eq(contratos.id, c.id));
    throw new ContratoErro('LOTE_INDISPONIVEL', `Chácara ${lote.codigo} acabou de ser reservada por outra pessoa`, 409);
  }
  await d.insert(loteHistorico).values({ loteId: lote.id, de: lote.situacao ?? 'disponivel', para: 'reservado', leadId: n.leadId ?? null,
    corretorId: corretorId, usuarioId: autorId, detalhe: `Contrato ${numero}`, createdAt: agora } as any);

  // Contrato emitido para o lead: finaliza o atendimento do encaminhamento (relatório de distribuição)
  if (n.leadId) await import('../leads/distribuicao').then(m => m.finalizarPorEvento(Number(n.leadId), 'vendido', `Contrato ${numero} · chácara ${lote.codigo}`, autorId)).catch(() => 0);
  const compradorId = await salvarPessoa(n.comprador, n.leadId ?? null);
  await d.insert(contratoPessoas).values({ contratoId: c.id, pessoaId: compradorId, papel: 'comprador' });
  if (n.comprador.tipo === 'PJ') await salvarSocios(c.id, n.comprador.socios ?? []);
  if (n.comprador.tipo !== 'PJ' && exigeConjuge(n.comprador.estadoCivil) && n.conjuge) {
    const conjugeId = await salvarPessoa({ ...n.conjuge, estadoCivil: n.comprador.estadoCivil, regimeBens: n.comprador.regimeBens }, null);
    await d.insert(contratoPessoas).values({ contratoId: c.id, pessoaId: conjugeId, papel: 'conjuge' });
  }
  await salvarDependentes(c.id, n.dependentes ?? []);
  return { id: c.id, numero };
}

// ─── Dependentes (carteirinhas) ──────────────────────────────────────────────

const ativoSql = (v: boolean) => (v ? sql`TRUE` : sql`FALSE`) as any;
const ehAtivo = (v: unknown) => v === true || v === 1 || v === '1';

/**
 * Grava os dependentes da chácara (chacaraDependentes): atualiza os que vêm com id, cria os novos e desativa os que
 * saíram da lista — a carteirinha deles é cancelada (nada é apagado). Até 6 ativos por contrato.
 */
export async function salvarDependentes(contratoId: number, deps: Dependente[]): Promise<void> {
  const erros = pendenciasDependentes(deps);
  if (Object.keys(erros).length) throw new ContratoErro('CAMPOS', 'Confira os dependentes', 400, erros);
  const d = await db();
  const atuais: any[] = (await d.select().from(chacaraDependentes).where(eq(chacaraDependentes.contratoId, contratoId))).filter((x: any) => ehAtivo(x.ativo));
  const idsAtuais = new Set(atuais.map(x => Number(x.id)));
  const linha = (x: Dependente) => ({
    nome: x.nome.trim(), parentesco: x.parentesco, cpf: soDigitos(x.cpf), nascimento: x.nascimento || null,
    telefone1: soDigitos(x.telefone1).replace(/^55(?=\d{10,11}$)/, ''), telefone2: soDigitos(x.telefone2 ?? '') || null, email: x.email.trim().toLowerCase(),
  });
  const mantidos = new Set<number>();
  for (const x of deps) {
    if (x.id && idsAtuais.has(Number(x.id))) {
      await d.update(chacaraDependentes).set(linha(x)).where(eq(chacaraDependentes.id, Number(x.id)));
      mantidos.add(Number(x.id));
    } else {
      await d.insert(chacaraDependentes).values({ contratoId, ...linha(x), ativo: ativoSql(true), criadoEm: new Date() } as any);
    }
  }
  for (const x of atuais) {
    if (mantidos.has(Number(x.id))) continue;
    await d.update(chacaraDependentes).set({ ativo: ativoSql(false) } as any).where(eq(chacaraDependentes.id, x.id));
    await d.update(carteiras).set({ status: 'cancelada' }).where(and(eq(carteiras.contratoId, contratoId), eq(carteiras.titularTipo, 'dependente'), eq(carteiras.titularId, x.id)));
  }
}

/** Dependentes ativos do contrato, na ordem de cadastro */
export async function dependentesDo(contratoId: number): Promise<(Dependente & { id: number; foto: string | null })[]> {
  const d = await db();
  const r: any[] = await d.select().from(chacaraDependentes).where(eq(chacaraDependentes.contratoId, contratoId)).orderBy(asc(chacaraDependentes.id));
  return r.filter(x => ehAtivo(x.ativo)).map(x => ({
    id: Number(x.id), nome: x.nome, parentesco: x.parentesco, cpf: x.cpf ?? '', nascimento: x.nascimento ? String(x.nascimento).slice(0, 10) : null,
    telefone1: x.telefone1 ?? '', telefone2: x.telefone2 ?? null, email: x.email ?? '', foto: x.foto ?? null, temFoto: !!x.foto,
  }));
}

// ─── Contexto do merge a partir do banco ─────────────────────────────────────

/** Titular da conta Asaas do empreendimento (recebedor da Cláusula 4ª); sem conta configurada ou sem resposta, null */
export async function recebedorDoEmpreendimento(empreendimentoId: number, slug: string): Promise<{ nome: string; cpfCnpj: string } | null> {
  try {
    const { beneficiarioDoEmpreendimento } = await import('../financeiro/servico');
    const b = await beneficiarioDoEmpreendimento(empreendimentoId, slug);
    return b.configurado && b.nome ? { nome: b.nome, cpfCnpj: b.cpfCnpj } : null;
  } catch { return null; }
}

export async function entradaDoContrato(contratoId: number): Promise<{ entrada: EntradaContexto; unidade: DadosUnidade; plano: PlanoContrato; marca: string; modelo: string }> {
  const d = await db();
  const c = await contratoPorId(contratoId);
  const [emp] = await d.select().from(empreendimentos).where(eq(empreendimentos.id, c.empreendimentoId)).limit(1);
  const j = await juridicoDe(c.empreendimentoId);
  const todos: any[] = await d.select().from(lotes).where(eq(lotes.empreendimentoId, c.empreendimentoId));
  const lote = todos.find(l => l.codigo === c.loteCodigo);
  if (!lote) throw new ContratoErro('LOTE', 'Lote do contrato não encontrado', 404);
  const { comprador: comp0, conjuge, socios } = await pessoasDe(contratoId);
  if (!comp0) throw new ContratoErro('SEM_COMPRADOR', 'Contrato sem comprador', 409);
  const comprador = { ...comp0, socios };
  const plano = json<PlanoContrato>(c.simulacaoJson)!;
  const resp = await responsavelTecnicoId(j.defaults);
  const corretor = resp ? await credenciaisDoUsuario(resp) : { nome: '', cpf: '', creci: '', creciUf: 'MA', creciValidade: '', certidaoCodigo: '', certidaoEmissao: '', certidaoValidade: '' };
  const parceiro = c.corretorUserId && c.corretorUserId !== resp ? await credenciaisDoUsuario(c.corretorUserId) : null;

  const geom = (l: any) => json<XY[]>(l.verticesUtm) ?? [];
  const lm = (l: any) => ({ codigo: l.codigo, quadra: l.quadra, numero: l.numero, areaM2: Number(l.areaM2 ?? 0), perimetroM: Number(l.perimetroM ?? 0), verticesUtm: geom(l) });
  const ruas = (json<{ nome: string; e: number; n: number; angulo: number }[]>(emp?.ruas) ?? []) as RuaMemorial[];
  const perimetroUtm = json<{ verticesUtm: XY[] }>(emp?.perimetro)?.verticesUtm ?? null;
  const fuso = emp?.utmFuso ?? 23;
  const comGeometria = geom(lote).length >= 3;
  const memorial = comGeometria
    ? memorialDoLote(lm(lote), todos.filter(l => geom(l).length >= 3).map(lm),
      { nome: emp?.nome ?? '', municipio: emp?.municipio, uf: emp?.uf, fuso, matricula: emp?.registroMatricula, ruas, perimetroUtm })
    : { titulo: `Chácara ${lote.codigo}`, cabecalho: [], descricao: 'Geometria da unidade ainda não importada do DXF.', vertices: [] };
  const viaFrente = lote.viaFrente || memorial.vertices.map(v => v.confronta).find(t => /^a /.test(t))?.replace(/^a /, '') || '';
  const dados = json<{ condicionantes?: Record<string, string> }>(c.dadosJson) ?? {};

  const entrada: EntradaContexto = {
    contrato: { numero: c.numero, codigoVerificacao: c.codigoVerificacao, modoAssinatura: c.modoAssinatura, dataGeracao: hojeIso() },
    juridico: { defaults: j.defaults, vendedoraTipo: j.vendedoraTipo === 'PJ' ? 'PJ' : 'PF', vendedora: j.vendedora, modeloVersao: j.modeloVersao },
    overrides: json<Record<string, unknown>>(c.overridesJson),
    lote: { codigo: lote.codigo, quadra: lote.quadra, numero: lote.numero, areaM2: Number(lote.areaM2), perimetroM: Number(lote.perimetroM ?? 0),
      descricao: lote.memorialTexto || memorial.descricao, viaFrente, matricula: lote.matricula ?? '' },
    plano, comprador: linhaParaPessoa(comprador), conjuge: conjuge ? linhaParaPessoa(conjuge) : null, corretor, parceiro,
    condicionantes: dados.condicionantes, recebedor: await recebedorDoEmpreendimento(c.empreendimentoId, emp?.slug ?? 'bom-jardims'),
  };
  const unidade: DadosUnidade = {
    codigo: lote.codigo, quadra: lote.quadra, numero: lote.numero, areaM2: Number(lote.areaM2), perimetroM: Number(lote.perimetroM ?? 0),
    verticesUtm: geom(lote), memorial, outros: todos.filter(l => l.id !== lote.id && geom(l).length >= 3).map(l => ({ codigo: l.codigo, verticesUtm: geom(l) })),
    perimetroUtm, ruas, fuso, responsavelTecnico: emp?.responsavelTecnico ?? null, camadas: await carregarCamadas(emp?.slug, fuso),
  };
  // Modelo do CPCV da forma de pagamento: v3 (entrada de 30%) ou o do plano de lançamento (…-PLANO-A/B/C.docx)
  return { entrada, unidade, plano, marca: j.marcaSlug, modelo: modeloDaCondicao(j.modeloCpcv, plano.condicao) };
}

/** Gate atual do contrato (para a tela: o que falta e o que bloqueia) */
export async function gateDoContrato(contratoId: number) {
  const { entrada, plano } = await entradaDoContrato(contratoId);
  const { situacaoAutorizacao } = await import('./autorizacaoProprietaria');
  const ctx = { ...montarContexto(entrada), aut_proprietaria: (await situacaoAutorizacao(contratoId, plano)).situacao };
  return { minuta: avaliarGate(ctx, 'minuta'), definitivo: avaliarGate(ctx, 'definitivo') };
}

// ─── Versões ─────────────────────────────────────────────────────────────────

/** Arquivos da categoria "origem" do empreendimento (Empreendimento › Arquivos) — Anexo IX do contrato */
export async function documentosOrigemDoEmpreendimento(empreendimentoId: number | null | undefined): Promise<DocumentoOrigem[]> {
  if (!empreendimentoId) return [];
  const d = await db();
  const rows: any[] = await d.select({ nome: empreendimentoArquivos.nome, mime: empreendimentoArquivos.mime, conteudoBase64: empreendimentoArquivos.conteudoBase64 })
    .from(empreendimentoArquivos)
    .where(and(eq(empreendimentoArquivos.empreendimentoId, empreendimentoId), eq(empreendimentoArquivos.categoria, CATEGORIA_ORIGEM)));
  return rows.map(r => ({ nome: String(r.nome), mime: r.mime ?? null, conteudo: Buffer.from(String(r.conteudoBase64 ?? ''), 'base64') }));
}

/** Carteira CRECI e certidão de regularidade dos corretores do contrato (responsável técnico e, se houver, o parceiro) */
export async function credenciaisAnexoDoContrato(contratoId: number) {
  const d = await db();
  const c = await contratoPorId(contratoId);
  const j = await juridicoDe(c.empreendimentoId);
  const resp = await responsavelTecnicoId(j.defaults);
  const ids = Array.from(new Set([resp, c.corretorUserId].filter((x): x is number => !!x)));
  const out: { rotulo: string; nome: string; mime: string | null; conteudo: Buffer }[] = [];
  const ROT: Record<string, string> = { cartao_creci: 'Carteira de identidade profissional (CRECI)', certidao_creci: 'Certidão de regularidade do CRECI' };
  for (const uid of ids) {
    const [u]: any[] = await d.select({ name: users.name }).from(users).where(eq(users.id, uid)).limit(1);
    const docs: any[] = await d.select().from(usuarioDocumentos).where(eq(usuarioDocumentos.usuarioId, uid));
    for (const tipo of ['cartao_creci', 'certidao_creci']) {
      const x = docs.filter(z => z.tipo === tipo && (z.titular ?? 'usuario') === 'usuario').sort((a, b) => String(b.validade ?? '').localeCompare(String(a.validade ?? '')))[0];
      if (!x?.conteudoBase64) continue;
      out.push({ rotulo: `${ROT[tipo]} — ${u?.name ?? 'corretor'}${x.validade ? ` (válida até ${String(x.validade).split('-').reverse().join('/')})` : ''}`, nome: x.nome, mime: x.mime ?? null, conteudo: Buffer.from(x.conteudoBase64, 'base64') });
    }
  }
  return out;
}

/** Documentos do comprador e do cônjuge enviados na ficha do contrato (os dos dependentes vão no complemento do Anexo X, com as carteirinhas) */
export async function documentosPartesDoContrato(contratoId: number) {
  const { listarAnexos, lerAnexo } = await import('./documentosContrato');
  const { comprador, conjuge } = await pessoasDe(contratoId);
  const quem = { comprador: comprador?.nome ? `${comprador.nome} (comprador(a))` : 'Comprador(a)', conjuge: conjuge?.nome ? `${conjuge.nome} (cônjuge)` : 'Cônjuge' } as Record<string, string>;
  const lista = (await listarAnexos(contratoId)).filter(a => a.alvo === 'comprador' || a.alvo === 'conjuge');
  const out: { rotulo: string; nome: string; mime: string | null; conteudo: Buffer }[] = [];
  for (const a of lista) {
    const f = await lerAnexo(contratoId, a.id).catch(() => null);
    if (f) out.push({ rotulo: `${a.rotulo} — ${quem[a.alvo] ?? a.alvo}`, nome: f.nome, mime: f.mime, conteudo: f.buf });
  }
  return out;
}

export async function gerarVersao(contratoId: number, alvo: 'minuta' | 'definitivo', o: { licenca?: Buffer | null } = {}) {
  const d = await db();
  const c = await contratoPorId(contratoId);
  if (['ativo', 'quitado', 'distratado', 'cancelado', 'assinado'].includes(c.status)) throw new ContratoErro('STATUS', `Contrato ${c.status}: não gera nova versão`, 409);
  const { entrada, unidade, plano, marca, modelo } = await entradaDoContrato(contratoId);
  // Plano fora do padrão: o definitivo exige a autorização assinada da proprietária, que vai como anexo
  const { situacaoAutorizacao, pdfAutorizacaoValida } = await import('./autorizacaoProprietaria');
  const ctx = { ...montarContexto(entrada), aut_proprietaria: (await situacaoAutorizacao(contratoId, plano)).situacao };
  const autorizacaoPdf = await pdfAutorizacaoValida(contratoId, plano);
  const documentosOrigem = await documentosOrigemDoEmpreendimento(c.empreendimentoId);
  const documentosPartes = await documentosPartesDoContrato(contratoId);
  const credenciaisCorretor = await credenciaisAnexoDoContrato(contratoId).catch(() => []);
  const fichasCarteirinhas = await (await import('./carteirinhas')).fichasCarteirinhasDoContrato(contratoId).catch((e: any) => { console.warn('[Contrato] fichas das carteirinhas:', e?.message); return []; });
  const { pdf, sha256, gate } = await gerarContratoPdf(ctx, plano, { alvo, modelo, marca, unidade, licenca: o.licenca, documentosOrigem, documentosPartes, fichasCarteirinhas, credenciaisCorretor, autorizacaoPdf });
  const versoes: any[] = await d.select({ versao: contratoVersoes.versao }).from(contratoVersoes).where(eq(contratoVersoes.contratoId, contratoId));
  const versao = versoes.reduce((m, v) => Math.max(m, Number(v.versao)), 0) + 1;
  const chave = `contratos/${contratoId}/v${String(versao).padStart(3, '0')}-${alvo}.pdf`;
  await salvarArquivo(chave, pdf);
  await d.insert(contratoVersoes).values({ contratoId, versao, etapa: alvo === 'minuta' ? 'gerado:minuta' : 'gerado', arquivo: chave, sha256, bytes: pdf.length, criadoEm: new Date() });
  // PDF novo: as caixas de assinatura salvas eram do PDF anterior (páginas e linhas mudam) — saem; no envio o sistema
  // localiza de novo cada linha de assinatura no PDF novo
  await d.delete(assinaturaPosicoes).where(eq(assinaturaPosicoes.contratoId, contratoId));
  const dados = json<Record<string, unknown>>(c.dadosJson) ?? {};
  await d.update(contratos).set({
    status: alvo === 'minuta' ? 'minuta' : 'apto_assinatura', pdfAtual: chave, hashAtual: sha256, dadosJson: { ...dados, ctx } as any, atualizadoEm: new Date(),
  }).where(eq(contratos.id, contratoId));
  return { versao, sha256, bytes: pdf.length, faltantes: gate.faltantes };
}

export async function pdfDaVersao(contratoId: number, versao: number) {
  const d = await db();
  const [v] = await d.select().from(contratoVersoes).where(and(eq(contratoVersoes.contratoId, contratoId), eq(contratoVersoes.versao, versao))).limit(1);
  if (!v) throw new ContratoErro('NAO_ENCONTRADA', 'Versão não encontrada', 404);
  const a = await lerArquivo(v.arquivo);
  if (!a) throw new ContratoErro('ARQUIVO', 'Arquivo da versão não encontrado', 404);
  return { pdf: a.buf, nome: v.arquivo.split('/').pop()! };
}

// ─── Assinado / cancelado ────────────────────────────────────────────────────

/**
 * Contrato assinado (a punho ou fora do sistema, enquanto a assinatura eletrônica não entra): guarda o PDF assinado,
 * ativa o contrato, marca o lote como vendido e grava o plano de cobranças (previstas — a emissão no Asaas é outro passo).
 */
export async function registrarAssinado(contratoId: number, pdfAssinado: Buffer | null, usuarioId: number) {
  const d = await db();
  const c = await contratoPorId(contratoId);
  if (!['apto_assinatura', 'em_assinatura', 'assinado'].includes(c.status)) {
    throw new ContratoErro('STATUS', 'Só contrato definitivo (apto para assinatura) pode ser ativado', 409);
  }
  const plano = json<PlanoContrato>(c.simulacaoJson)!;
  const agora = new Date();
  if (pdfAssinado) {
    if (pdfAssinado.subarray(0, 5).toString('latin1') !== '%PDF-') throw new ContratoErro('PDF', 'Envie o contrato assinado em PDF', 400);
    const versoes: any[] = await d.select({ versao: contratoVersoes.versao }).from(contratoVersoes).where(eq(contratoVersoes.contratoId, contratoId));
    const versao = versoes.reduce((m, v) => Math.max(m, Number(v.versao)), 0) + 1;
    const chave = `contratos/${contratoId}/v${String(versao).padStart(3, '0')}-assinado.pdf`;
    const s = await salvarArquivo(chave, pdfAssinado);
    await d.insert(contratoVersoes).values({ contratoId, versao, etapa: 'manuscrito', arquivo: chave, sha256: s.sha256, bytes: s.bytes, criadoEm: agora });
    await d.update(contratos).set({ pdfAtual: chave, hashAtual: s.sha256 }).where(eq(contratos.id, contratoId));
  }
  if (c.loteId) {
    // Reserva vencida (o motor liberou a chácara): só ativa se ela ainda estiver livre ou com este contrato
    const [lt]: any[] = await d.select({ situacao: lotes.situacao, contratoReservaId: lotes.contratoReservaId }).from(lotes).where(eq(lotes.id, c.loteId)).limit(1);
    if (lt && Number(lt.contratoReservaId) !== Number(c.id) && lt.situacao !== 'disponivel') {
      throw new ContratoErro('LOTE_INDISPONIVEL', `A reserva da chácara ${c.loteCodigo} venceu e ela já está com outro cliente. Fale com o escritório antes de ativar.`, 409);
    }
  }
  await d.update(contratos).set({ status: 'ativo', atualizadoEm: agora }).where(eq(contratos.id, contratoId));
  // Concessão da proprietária: a chácara fica "concedida" (fora das vendas e do financeiro) e não há cobranças
  const situacao = plano.concessao ? 'concedido' : plano.modalidade === 'avista' ? 'vendido_avista' : 'vendido_parcelado';
  if (c.loteId) {
    await d.update(lotes).set({ situacao, status: statusPublicoDe(situacao), dataSituacao: agora, contratoReservaId: c.id, reservadoAte: null } as any).where(eq(lotes.id, c.loteId));
    await d.insert(loteHistorico).values({ loteId: c.loteId, de: 'reservado', para: situacao, corretorId: c.corretorUserId, usuarioId,
      detalhe: `Contrato ${c.numero} ativo`, createdAt: agora } as any);
  }
  let cobrancas = 0;
  if (!plano.concessao) {
    const { gerarCobrancasDoPlano } = await import('../financeiro/emissao');
    cobrancas = await gerarCobrancasDoPlano(contratoId, plano);
    // Emissão automática no Asaas (se ligada em Financeiro): carnê 1 já sai; o que travar vira aviso no sino
    import('../financeiro/emissaoAuto').then(m => m.aposAtivarContrato(contratoId)).catch(() => {});
  }
  // Carteirinhas do titular, do cônjuge e dos dependentes já completos saem registradas na hora
  const { emitirCarteirasAuto } = await import('./carteirinhas');
  await emitirCarteirasAuto(contratoId);
  return { cobrancas };
}

// Cancelamento: server/contratos/cancelamento.ts (só admin, com a senha de login)

/** Lista para a tela */
export async function listarContratos(filtro: { corretorUserId?: number; status?: string[] } = {}) {
  const d = await db();
  const cs: any[] = await d.select().from(contratos);
  const lista = cs.filter(c => (!filtro.corretorUserId || c.corretorUserId === filtro.corretorUserId) && (!filtro.status?.length || filtro.status.includes(c.status)));
  const ids = lista.map(c => c.id);
  const ps: any[] = ids.length ? await d.select({ contratoId: contratoPessoas.contratoId, papel: contratoPessoas.papel, nome: pessoas.nome })
    .from(contratoPessoas).innerJoin(pessoas, eq(pessoas.id, contratoPessoas.pessoaId)).where(inArray(contratoPessoas.contratoId, ids)) : [];
  const emps: any[] = await d.select({ id: empreendimentos.id, nome: empreendimentos.nome, slug: empreendimentos.slug }).from(empreendimentos);
  const us: any[] = await d.select({ id: users.id, name: users.name }).from(users);
  const { assinaturasPorContrato, resumoDoContrato } = await import('./linhaTempo');
  const assin = await assinaturasPorContrato(ids);
  return lista.sort((a, b) => b.id - a.id).map(c => {
    const plano = json<PlanoContrato>(c.simulacaoJson);
    return {
      id: c.id, numero: c.numero, status: c.status, loteCodigo: c.loteCodigo, empreendimento: emps.find(e => e.id === c.empreendimentoId)?.nome ?? '',
      comprador: ps.find(p => p.contratoId === c.id && p.papel === 'comprador')?.nome ?? '—', corretor: us.find(u => u.id === c.corretorUserId)?.name ?? '—',
      corretorUserId: c.corretorUserId, total: plano?.total_pagar ?? null, modalidade: plano?.modalidade ?? null, criadoEm: c.criadoEm,
      assinaturas: assin.get(c.id) ?? null, ...resumoDoContrato(c), viaEnviada: !!c.manifestoArquivo,
    };
  });
}

/** Natureza da concessão: acordo exige a descrição das obrigações quitadas */
export function naturezaConcessao(k: { natureza?: string | null; acordo?: string | null }): { natureza: 'liberalidade' | 'acordo'; acordo?: string } {
  if (k.natureza !== 'acordo') return { natureza: 'liberalidade' };
  const acordo = String(k.acordo ?? '').trim();
  if (acordo.length < 10) throw new ContratoErro('CONCESSAO', 'Descreva o acordo: quais obrigações a unidade quita (ex.: verbas do acordo de rescisão do contrato de trabalho)', 400);
  return { natureza: 'acordo', acordo: acordo.slice(0, 800) };
}
