import { describe, expect, it } from 'vitest';
import { montarResumo, tipoDaSaida, type SaidaResumo } from './financeiro/resumoProprietaria';
import type { ParcelaComissaoGestao } from './financeiro/saldoProprietaria';

// Chácara de R$ 160 mil: comissão 5% = 8.000 (corretor 2% = 3.200, gestora 3% = 4.800); metade na entrada, 4 partes nas parcelas
const partes = (contratoId: number, lote: string, o: { corretorPago?: boolean; gestoraPaga?: boolean } = {}): ParcelaComissaoGestao[] => [
  { contratoId, empreendimentoId: 1, contrato: `BJ-${contratoId}`, lote, chave: 'entrada-1', quando: 'Entrada', valor: 4000, data: '2026-11-30', devida: true,
    recebidaEm: o.gestoraPaga ? '2026-12-01' : null, forma: null, valorEscritorio: 2400, valorCorretor: 1600, corretorDebitadoEm: o.corretorPago ? '2026-12-02' : null,
    pendente: (o.gestoraPaga ? 0 : 2400) + (o.corretorPago ? 0 : 1600) },
  ...[1, 2, 3, 4].map(n => ({ contratoId, empreendimentoId: 1, contrato: `BJ-${contratoId}`, lote, chave: `saldo-${n}`, quando: `${n}ª parcela`, valor: 1000, data: null, devida: false,
    recebidaEm: null, forma: null, valorEscritorio: 600, valorCorretor: 400, corretorDebitadoEm: null, pendente: 1000 })),
];
const saida = (id: number, descricao: string, valor: number, categoria = 'outros'): SaidaResumo => ({ id, data: '2026-12-01', descricao, categoria, valor, tipo: tipoDaSaida(descricao, categoria), ciente: true });

describe('seu dinheiro no empreendimento (portal da proprietária)', () => {
  it('classifica as saídas pela descrição do sistema', () => {
    expect(tipoDaSaida('Comissão do corretor — chácara C11 (BJ-1) · Entrada', 'comissoes')).toBe('corretor');
    expect(tipoDaSaida('Comissão do escritório — chácara C11 (BJ-1) · Entrada', 'comissoes')).toBe('gestora_venda');
    expect(tipoDaSaida('Comissão de gestão da concessão — A05 (BJ-9)', 'comissoes')).toBe('gestora_concessao');
    expect(tipoDaSaida('Topografia', 'obras')).toBe('despesa');
  });

  it('4 vendas: entrou 40 mil, saíram empréstimo, pagamento e 2 repasses ao corretor; nada à gestora', () => {
    const r = montarResumo({
      entradas: Array.from({ length: 4 }, () => ({ tipo: 'entrada', valorPago: 10000 })),
      saidas: [saida(1, 'Empréstimo à proprietária', 13000), saida(2, 'Pagamento', 12000),
        saida(3, 'Comissão do corretor — chácara C11 (BJ-1) · Entrada', 1600, 'comissoes'), saida(4, 'Comissão do corretor — chácara A05 (BJ-2) · Entrada', 1600, 'comissoes')],
      pagoPorTerceiroEmAberto: 0,
      comissoes: [...partes(1, 'C11', { corretorPago: true }), ...partes(2, 'A05', { corretorPago: true }), ...partes(3, 'B12'), ...partes(4, 'D03')],
      entradaPorContrato: new Map([1, 2, 3, 4].map(k => [k, { entrada: 10000, entradaPaga: 10000 }])),
      concessoes: [{ lote: 'E01', valor: 8000, situacao: 'recebida' }, { lote: 'E02', valor: 8000, situacao: 'a_receber' }],
    });
    expect(r.entrou).toBe(40000);
    expect(r.saiu).toBe(28200);
    expect(r.emCaixa).toBe(11800);
    expect(r.saiuCorretor).toBe(3200);
    expect(r.saiuGestoraDasVendas).toBe(0);
    expect(r.aindaVaiSair.gestoraDevida).toBe(9600);   // 4 × 2.400 da entrada
    expect(r.aindaVaiSair.corretorAPassar).toBe(3200); // B12 e D03
    expect(r.aindaVaiSair.concessoesAPagar).toBe(8000);
    expect(r.livre).toBe(11800 - 9600 - 3200 - 8000);
    expect(r.programado.total).toBe(16000);            // 4 vendas × 4 parcelas × 1.000
    expect(r.vendas).toHaveLength(4);
    const c11 = r.vendas.find(v => v.lote === 'C11')!;
    expect(c11.comissao).toBe(8000);
    expect(c11.partes.filter(p => p.naEntrada)[0]).toMatchObject({ corretorPago: true, gestoraPaga: false });
  });
});
