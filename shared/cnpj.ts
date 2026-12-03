/**
 * Consulta de CNPJ na BrasilAPI (dados públicos da Receita Federal) para preencher a ficha da empresa compradora.
 * Dígitos verificadores conferidos antes de consultar. Só preenche o que estiver vazio na ficha.
 */
const so = (v: string) => String(v ?? '').replace(/\D/g, '');

/** CNPJ com dígitos verificadores válidos */
export function cnpjValido(v: string): boolean {
  const c = so(v);
  if (c.length !== 14 || /^(\d)\1{13}$/.test(c)) return false;
  const dv = (base: string) => {
    const pesos = base.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const s = base.split('').reduce((t, n, i) => t + Number(n) * pesos[i], 0) % 11;
    return s < 2 ? 0 : 11 - s;
  };
  return dv(c.slice(0, 12)) === Number(c[12]) && dv(c.slice(0, 13)) === Number(c[13]);
}

export interface DadosCnpj {
  razaoSocial: string; nomeFantasia: string; situacao: string; ativa: boolean;
  cep: string; logradouro: string; numero: string; complemento: string; bairro: string; cidade: string; uf: string;
  telefone: string; email: string; socios: string[];
}

const INICIAL = new RegExp('(^|\\s|/|-)(\\p{L})', 'gu');
const titulo = (s: string) => String(s ?? '').toLowerCase().replace(INICIAL, (_, a, b) => a + b.toUpperCase())
  .replace(/\b(Da|De|Do|Das|Dos|E)\b/g, m => m.toLowerCase());

/**
 * A Receita guarda o telefone no formato antigo (DDD + 8 dígitos). Celular (começa com 6 a 9) ganha o 9 da frente;
 * fixo (começa com 2 a 5) fica como está.
 */
export function celularComNove(tel: string): string {
  const t = so(tel);
  if (t.length === 10 && /^[6-9]$/.test(t[2])) return `${t.slice(0, 2)}9${t.slice(2)}`;
  return t.length === 10 || t.length === 11 ? t : '';
}

/** Converte a resposta da BrasilAPI (/api/cnpj/v1/{cnpj}) para os campos da ficha */
export function dadosDaBrasilApi(j: any): DadosCnpj {
  const tipoLog = String(j?.descricao_tipo_de_logradouro ?? '').trim();
  const log = String(j?.logradouro ?? '').trim();
  const situacao = String(j?.descricao_situacao_cadastral ?? '').trim();
  const tel = so(j?.ddd_telefone_1 ?? '');
  return {
    razaoSocial: String(j?.razao_social ?? '').trim(), nomeFantasia: String(j?.nome_fantasia ?? '').trim(),
    situacao, ativa: situacao.toUpperCase() === 'ATIVA',
    cep: so(j?.cep ?? ''), logradouro: titulo([tipoLog && !log.toUpperCase().startsWith(tipoLog.toUpperCase()) ? tipoLog : '', log].filter(Boolean).join(' ')),
    numero: String(j?.numero ?? '').trim(), complemento: titulo(String(j?.complemento ?? '').trim()), bairro: titulo(j?.bairro ?? ''),
    cidade: titulo(j?.municipio ?? ''), uf: String(j?.uf ?? '').trim().toUpperCase(),
    telefone: celularComNove(tel), email: String(j?.email ?? '').trim().toLowerCase(),
    socios: Array.isArray(j?.qsa) ? j.qsa.map((s: any) => titulo(String(s?.nome_socio ?? '').trim())).filter(Boolean) : [],
  };
}

/** Consulta o CNPJ; null quando não encontrado ou a consulta falha (a ficha segue manual) */
export async function consultarCnpj(v: string, f: typeof fetch = fetch): Promise<DadosCnpj | null> {
  const c = so(v);
  if (!cnpjValido(c)) return null;
  try {
    const r = await f(`https://brasilapi.com.br/api/cnpj/v1/${c}`);
    if (!r.ok) return null;
    return dadosDaBrasilApi(await r.json());
  } catch { return null; }
}
