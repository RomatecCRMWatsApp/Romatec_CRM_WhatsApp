import { describe, expect, it } from 'vitest';
import { ehDiaUtil, feriadoEm, feriadosDoAno, pascoa, proximoDiaUtil, somarDiasUteis } from '../shared/feriados';
import { calcularEncargos } from './financeiro/encargos';
import { situacaoEscritorio } from '../shared/escritorio';

describe('feriados fixos e móveis', () => {
  it('Páscoa e móveis de 2026 e 2027', () => {
    expect(pascoa(2026)).toBe('2026-04-05');
    expect(pascoa(2027)).toBe('2027-03-28');
    const f26 = feriadosDoAno(2026).filter(f => f.movel).map(f => f.data);
    expect(f26).toEqual(['2026-02-16', '2026-02-17', '2026-04-03', '2026-06-04']);
    expect(feriadoEm('2027-02-09')).toBe('Carnaval (terça-feira)');
    expect(feriadoEm('2027-03-26')).toBe('Sexta-feira Santa');
    expect(feriadoEm('2027-05-27')).toBe('Corpus Christi');
    expect(feriadoEm('2026-12-25')).toBe('Natal');
    expect(feriadoEm('2026-12-24')).toBeNull();
  });

  it('dia útil e soma de dias úteis pulam fim de semana e feriado móvel', () => {
    expect(ehDiaUtil('2026-02-16')).toBe(false); // segunda de Carnaval
    expect(ehDiaUtil('2026-02-18')).toBe(true);  // Quarta de Cinzas
    // sexta 13/02/2026 + 1 dia útil = quarta 18/02 (pula fim de semana e Carnaval)
    expect(somarDiasUteis('2026-02-13', 1)).toBe('2026-02-18');
    expect(proximoDiaUtil('2026-04-03')).toBe('2026-04-06'); // Sexta-feira Santa → segunda
  });

  it('vencimento em feriado: pagar no dia útil seguinte não gera multa; depois disso, sim', () => {
    expect(calcularEncargos(1000, '2026-04-03', '2026-04-06').encargos).toBe(0);
    expect(calcularEncargos(1000, '2026-02-15', '2026-02-18').encargos).toBe(0); // domingo + Carnaval
    const atrasado = calcularEncargos(1000, '2026-04-03', '2026-04-07');
    expect(atrasado.multa).toBe(20);
    expect(atrasado.dias).toBe(4);
  });

  it('escritório em feriado móvel: só com agendamento', () => {
    const sextaSanta10h = Date.parse('2026-04-03T13:00:00Z'); // 10h em Açailândia
    expect(situacaoEscritorio(sextaSanta10h)).toEqual({ tipo: 'agendamento', motivo: 'feriado' });
  });
});
