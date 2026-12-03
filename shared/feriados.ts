/**
 * Feriados e dias úteis (bancários) — fonte única para vencimentos, encargos, prazos de repasse e o horário do escritório.
 * Fixos nacionais + móveis calculados pela Páscoa: Carnaval (segunda e terça), Sexta-feira Santa e Corpus Christi,
 * dias em que os bancos não abrem. Datas "AAAA-MM-DD".
 */

/** Feriados nacionais de data fixa (MM-DD) */
export const FERIADOS_FIXOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];

const isoUTC = (t: number) => new Date(t).toISOString().slice(0, 10);
const DIA = 86_400_000;

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano) */
export function pascoa(ano: number): string {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export interface Feriado { data: string; nome: string; movel: boolean }

const cache = new Map<number, Feriado[]>();
/** Feriados (fixos e móveis) do ano, em ordem */
export function feriadosDoAno(ano: number): Feriado[] {
  const pronto = cache.get(ano);
  if (pronto) return pronto;
  const nomes: Record<string, string> = {
    '01-01': 'Confraternização Universal', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência do Brasil',
    '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Dia da Consciência Negra', '12-25': 'Natal',
  };
  const p = Date.parse(`${pascoa(ano)}T00:00:00Z`);
  const moveis: Feriado[] = [
    { data: isoUTC(p - 48 * DIA), nome: 'Carnaval (segunda-feira)', movel: true },
    { data: isoUTC(p - 47 * DIA), nome: 'Carnaval (terça-feira)', movel: true },
    { data: isoUTC(p - 2 * DIA), nome: 'Sexta-feira Santa', movel: true },
    { data: isoUTC(p + 60 * DIA), nome: 'Corpus Christi', movel: true },
  ];
  const lista = [...FERIADOS_FIXOS.map(mmdd => ({ data: `${ano}-${mmdd}`, nome: nomes[mmdd], movel: false })), ...moveis].sort((x, y) => x.data.localeCompare(y.data));
  cache.set(ano, lista);
  return lista;
}

/** Nome do feriado na data, ou null */
export function feriadoEm(iso: string): string | null {
  const d = iso.slice(0, 10);
  return feriadosDoAno(Number(d.slice(0, 4))).find(f => f.data === d)?.nome ?? null;
}

/** Dia útil: segunda a sexta e não feriado */
export function ehDiaUtil(iso: string): boolean {
  const w = new Date(`${iso.slice(0, 10)}T12:00:00Z`).getUTCDay();
  return w !== 0 && w !== 6 && !feriadoEm(iso);
}

/** Data + n dias úteis */
export function somarDiasUteis(iso: string, n: number): string {
  let t = Date.parse(`${iso.slice(0, 10)}T12:00:00Z`), faltam = n;
  while (faltam > 0) {
    t += DIA;
    if (ehDiaUtil(isoUTC(t))) faltam--;
  }
  return isoUTC(t);
}

/** A própria data, se for dia útil; senão o próximo dia útil (vencimento em fim de semana ou feriado se paga no dia útil seguinte) */
export function proximoDiaUtil(iso: string): string {
  let d = iso.slice(0, 10);
  while (!ehDiaUtil(d)) d = isoUTC(Date.parse(`${d}T12:00:00Z`) + DIA);
  return d;
}
