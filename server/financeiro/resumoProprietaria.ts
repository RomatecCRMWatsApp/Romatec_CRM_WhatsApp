/**
 * "Seu dinheiro no empreendimento" (portal da proprietária): o extrato em cascata (o que entrou, cada saída e o que está
 * em caixa; o que ainda vai sair e o que é livre) e, por venda, para onde vai a entrada e as parcelas (comissão de 5%:
 * metade na entrada, metade da 1ª à 4ª parcela). Tudo dos lançamentos reais: cobranças pagas, despesas pagas e as partes
 * da comissão de gestão.
 */
import { and, eq, inArray } from 'drizzle-orm';
import { getDb } from '../db';
import { cobrancas, contratos } from '../../drizzle/schema';
import type { ParcelaComissaoGestao } from './saldoProprietaria';

const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;
const soma = <T>(l: T[], f: (x: T) => number) => r2(l.reduce((t, x) => t + (Number(f(x)) || 0), 0));

export type TipoSaida = 'corretor' | 'gestora_venda' | 'gestora_concessao' | 'devolucao_emprestimo' | 'despesa';
export interface SaidaResumo { id: number; data: string; descricao: string; categoria: string; valor: number; tipo: TipoSaida; ciente: boolean }

/** Classifica a despesa paga pela descrição que o próprio sistema grava nas saídas de comissão */
export function tipoDaSaida(descricao: string, categoria: string): TipoSaida {
  if (categoria === 'devolucao_terceiro') return 'devolucao_emprestimo';
  if (/^Comiss[aã]o do corretor/i.test(descricao)) return 'corretor';
  if (/^Comiss[aã]o do escrit[oó]rio/i.test(descricao)) return 'gestora_venda';
  if (/^Comiss[aã]o de gest[aã]o da concess[aã]o/i.test(descricao)) return 'gestora_concessao';
  return 'despesa';
}

export interface VendaResumo {
  contratoId: number; contrato: string; lote: string;
  /** Valor da entrada (soma das cobranças de entrada ou à vista) e quanto o comprador já pagou dela */
  entrada: number; entradaPaga: number;
  /** Comissão total da venda (5%) e a divisão */
  comissao: number; corretor: number; gestora: number;
  /** Partes da comissão: da entrada e das parcelas, com a situação de cada lado */
  partes: { quando: string; naEntrada: boolean; valor: number; corretor: number; gestora: number; clientePagou: boolean; corretorPago: boolean; gestoraPaga: boolean }[];
}

/** Monta o resumo a partir dos dados já carregados (pura, testável) */
export function montarResumo(o: {
  entradas: { tipo: string; valorPago: number }[];
  saidas: SaidaResumo[];
  pagoPorTerceiroEmAberto: number;
  comissoes: ParcelaComissaoGestao[];
  entradaPorContrato: Map<number, { entrada: number; entradaPaga: number }>;
  concessoes: { lote: string; valor: number; situacao: string }[];
}) {
  const recebidoEntradas = soma(o.entradas.filter(x => x.tipo === 'entrada' || x.tipo === 'avista'), x => x.valorPago);
  const recebidoParcelas = soma(o.entradas.filter(x => x.tipo !== 'entrada' && x.tipo !== 'avista'), x => x.valorPago);
  const entrou = r2(recebidoEntradas + recebidoParcelas);
  const porTipo = (t: TipoSaida) => soma(o.saidas.filter(s => s.tipo === t), s => s.valor);
  const saiu = soma(o.saidas, s => s.valor);
  const emCaixa = r2(entrou - saiu);
  const devidas = o.comissoes.filter(c => c.devida);
  const gestoraDevida = soma(devidas.filter(c => !c.recebidaEm), c => c.valorEscritorio);
  const corretorAPassar = soma(devidas.filter(c => !c.corretorDebitadoEm), c => c.valorCorretor);
  const concessoesAPagar = soma(o.concessoes.filter(c => c.situacao !== 'recebida'), c => c.valor);
  const aindaVaiSair = r2(gestoraDevida + corretorAPassar + concessoesAPagar + o.pagoPorTerceiroEmAberto);
  const programadas = o.comissoes.filter(c => !c.devida);

  const vendas = new Map<number, VendaResumo>();
  for (const c of o.comissoes) {
    const e = o.entradaPorContrato.get(c.contratoId) ?? { entrada: 0, entradaPaga: 0 };
    const v = vendas.get(c.contratoId) ?? { contratoId: c.contratoId, contrato: c.contrato, lote: c.lote, entrada: e.entrada, entradaPaga: e.entradaPaga, comissao: 0, corretor: 0, gestora: 0, partes: [] };
    v.comissao = r2(v.comissao + c.valor); v.corretor = r2(v.corretor + c.valorCorretor); v.gestora = r2(v.gestora + c.valorEscritorio);
    v.partes.push({
      quando: c.quando, naEntrada: /^(entrada|avista)/.test(c.chave), valor: c.valor, corretor: c.valorCorretor, gestora: c.valorEscritorio,
      clientePagou: c.devida, corretorPago: c.valorCorretor === 0 || !!c.corretorDebitadoEm, gestoraPaga: c.valorEscritorio === 0 || !!c.recebidaEm,
    });
    vendas.set(c.contratoId, v);
  }

  return {
    entrou, recebidoEntradas, recebidoParcelas,
    saidas: o.saidas.slice().sort((a, b) => a.data.localeCompare(b.data)),
    saiu, saiuCorretor: porTipo('corretor'), saiuGestora: r2(porTipo('gestora_venda') + porTipo('gestora_concessao')),
    saiuGestoraDasVendas: porTipo('gestora_venda'), saiuEmprestimos: porTipo('devolucao_emprestimo'), saiuDespesas: porTipo('despesa'),
    emCaixa,
    aindaVaiSair: { gestoraDevida, corretorAPassar, concessoesAPagar, pagoPorTerceiroEmAberto: o.pagoPorTerceiroEmAberto, total: aindaVaiSair },
    livre: r2(emCaixa - aindaVaiSair),
    programado: { total: soma(programadas, c => c.valor), corretor: soma(programadas, c => c.valorCorretor), gestora: soma(programadas, c => c.valorEscritorio) },
    vendas: Array.from(vendas.values()).sort((a, b) => a.lote.localeCompare(b.lote)),
    concessoes: o.concessoes,
  };
}

export async function resumoDinheiroProprietaria(empreendimentoId: number, hoje: string) {
  const d: any = await getDb();
  if (!d) return null;
  const cs: any[] = await d.select({ id: contratos.id }).from(contratos).where(eq(contratos.empreendimentoId, empreendimentoId));
  const ids = cs.map(c => Number(c.id));
  const cobs: any[] = ids.length ? await d.select({ contratoId: cobrancas.contratoId, tipo: cobrancas.tipo, valor: cobrancas.valor, valorPago: cobrancas.valorPago, status: cobrancas.status })
    .from(cobrancas).where(and(inArray(cobrancas.contratoId, ids))) : [];
  const pagas = cobs.filter(x => x.status === 'paga');
  const entradaPorContrato = new Map<number, { entrada: number; entradaPaga: number }>();
  for (const x of cobs.filter(y => y.tipo === 'entrada' || y.tipo === 'avista')) {
    const k = Number(x.contratoId);
    const e = entradaPorContrato.get(k) ?? { entrada: 0, entradaPaga: 0 };
    e.entrada = r2(e.entrada + Number(x.valor));
    if (x.status === 'paga') e.entradaPaga = r2(e.entradaPaga + Number(x.valorPago ?? x.valor));
    entradaPorContrato.set(k, e);
  }
  const { listarDespesas } = await import('./despesas');
  const desp = await listarDespesas({ de: '2000-01-01', ate: '2100-12-31', empreendimentoId, situacao: 'todas' }, hoje);
  const ciente = (x: any) => x.ciencia?.status === 'ciente';
  const saidas: SaidaResumo[] = [
    ...desp.linhas.filter(x => x.status === 'paga' && x.pagoEm && x.origemRecurso !== 'terceiro').map(x => ({
      id: x.id, data: String(x.pagoEm).slice(0, 10), descricao: x.descricao, categoria: x.rotuloCategoria, valor: Number(x.valorPago ?? x.valor), tipo: tipoDaSaida(x.descricao, x.categoria), ciente: ciente(x),
    })),
    // Despesa paga por terceiro (empréstimo) só sai do caixa quando é devolvida
    ...desp.linhas.filter(x => x.status === 'paga' && x.origemRecurso === 'terceiro' && x.reembolsadoEm).map(x => ({
      id: x.id, data: String(x.reembolsadoEm).slice(0, 10), descricao: `Devolução a ${x.terceiroNome || 'terceiro'} — ${x.descricao}`, categoria: 'Devolução de empréstimo',
      valor: Number(x.reembolsoValor ?? x.valorPago ?? x.valor), tipo: 'devolucao_emprestimo' as TipoSaida, ciente: ciente(x),
    })),
  ];
  const pagoPorTerceiroEmAberto = soma(desp.linhas.filter(x => x.status === 'paga' && x.origemRecurso === 'terceiro' && !x.reembolsadoEm), x => Number(x.valorPago ?? x.valor));
  const { comissoesDeGestao } = await import('./saldoProprietaria');
  const { concessoesDaProprietaria } = await import('./comissoesConcessao');
  const [comissoes, conc] = await Promise.all([comissoesDeGestao(empreendimentoId, hoje), concessoesDaProprietaria(empreendimentoId)]);
  return montarResumo({
    entradas: pagas.map(x => ({ tipo: String(x.tipo), valorPago: Number(x.valorPago ?? x.valor) })),
    saidas, pagoPorTerceiroEmAberto, comissoes, entradaPorContrato,
    concessoes: conc.itens.map((c: any) => ({ lote: String(c.lote), valor: Number(c.valor), situacao: String(c.situacao) })),
  });
}
