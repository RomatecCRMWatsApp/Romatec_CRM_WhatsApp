/**
 * Encargos de parcela em atraso — CPCV, Cláusula 7ª: correção pelo IPCA pro rata die + multa de 2% +
 * juros de mora de 1% ao mês pro rata die, tudo sobre o valor da parcela (corrigido). Usado só na 2ª via:
 * na emissão normal o Asaas aplica multa/juros nativos (fine 2 / interest 1) para quem paga o boleto original.
 */
import { r2 } from '../../shared/simulador';

export const MULTA_PCT = 0.02;
export const JUROS_MES_PCT = 0.01;
/** Acima disso a 2ª via é bloqueada: vai para negociação (spec) */
export const DIAS_MAX_SEGUNDA_VIA = 59;

/** Fração → "2%" para os textos impressos (mesma regra do cálculo e do Asaas) */
export const pctTexto = (fracao: number) => `${Number((fracao * 100).toFixed(4)).toLocaleString('pt-BR')}%`;
export const MULTA_TEXTO = pctTexto(MULTA_PCT);
export const JUROS_MES_TEXTO = pctTexto(JUROS_MES_PCT);
/** Fração → percentual do Asaas: fine.value e interest.value são em %, não em fração (0,02 → 2) */
export const pctAsaas = (fracao: number) => Math.round(fracao * 10000) / 100;

/** "AAAA-MM" → variação mensal do IPCA em % (0,44 = 0,44%) */
export type IndicesIpca = Map<string, number> | Record<string, number>;

export interface Encargos {
  dias: number;
  valor: number;
  fatorIpca: number;
  correcao: number;
  corrigido: number;
  multa: number;
  juros: number;
  /** encargos = correção + multa + juros */
  encargos: number;
  total: number;
  /** true quando não havia nenhum índice: só multa + juros */
  semIpca: boolean;
}

import { proximoDiaUtil } from '../../shared/feriados';
const DIA = 86_400_000;
const utc = (iso: string) => { const [a, m, d] = iso.slice(0, 10).split('-').map(Number); return Date.UTC(a, m - 1, d); };
export const diasEntre = (de: string, ate: string) => Math.round((utc(ate) - utc(de)) / DIA);
const isoDe = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Índice do mês; faltando (IBGE ainda não publicou), vale o último publicado antes dele */
function indiceDoMes(indices: Map<string, number>, comp: string, ordenadas: string[]): number | null {
  if (indices.has(comp)) return indices.get(comp)!;
  const anterior = ordenadas.filter(c => c < comp).pop();
  return anterior ? indices.get(anterior)! : null;
}

/** Fator de correção pelo IPCA pro rata die entre o vencimento (inclusive) e o pagamento (exclusive) */
export function fatorIpca(vencimento: string, pagamento: string, indicesIn: IndicesIpca): { fator: number; semIpca: boolean } {
  const indices = indicesIn instanceof Map ? indicesIn : new Map(Object.entries(indicesIn));
  if (!indices.size) return { fator: 1, semIpca: true };
  const ordenadas = Array.from(indices.keys()).sort();
  let fator = 1;
  for (let t = utc(vencimento); t < utc(pagamento); t += DIA) {
    const d = new Date(t);
    const comp = isoDe(t).slice(0, 7);
    const v = indiceDoMes(indices, comp, ordenadas);
    if (v == null) continue;
    const diasNoMes = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    fator *= Math.pow(1 + v / 100, 1 / diasNoMes);
  }
  return { fator, semIpca: false };
}

export function calcularEncargos(valor: number, vencimento: string, pagamento: string, indices: IndicesIpca = new Map()): Encargos {
  const dias = diasEntre(vencimento, pagamento);
  // Vencimento em fim de semana ou feriado: pagar no dia útil seguinte não é atraso
  if (dias <= 0 || pagamento.slice(0, 10) <= proximoDiaUtil(vencimento)) {
    return { dias: Math.max(dias, 0), valor, fatorIpca: 1, correcao: 0, corrigido: valor, multa: 0, juros: 0, encargos: 0, total: valor, semIpca: false };
  }
  const { fator, semIpca } = fatorIpca(vencimento, pagamento, indices);
  const corrigido = r2(valor * fator);
  const multa = r2(corrigido * MULTA_PCT);
  const juros = r2((corrigido * JUROS_MES_PCT * dias) / 30);
  const total = r2(corrigido + multa + juros);
  return { dias, valor, fatorIpca: fator, correcao: r2(corrigido - valor), corrigido, multa, juros, encargos: r2(total - valor), total, semIpca };
}

/** Dia útil e soma de dias úteis: feriados fixos e móveis (Carnaval, Sexta-feira Santa, Corpus Christi) — fonte única */
export { ehDiaUtil as diaUtil, somarDiasUteis } from '../../shared/feriados';
