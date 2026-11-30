import { beforeAll, describe, expect, it } from 'vitest';

process.env.DATABASE_DRIVER = 'sqlite';
process.env.SQLITE_PATH = ':memory:';

const { hojeBrasilia, textoResumoDiario, pendenciasDoDia } = await import('../shared/resumoDiario');
const R = await import('./resumoDiario');
const { getDb } = await import('./db');
const { sql } = await import('drizzle-orm');

// Segunda, 09/11/2026, 07h30 em Brasília (10h30 UTC)
const MANHA = Date.parse('2026-11-09T10:30:00Z');
const BASE = { dia: '2026-11-09', visitas: [], retornos: [], leads: { semResponsavel: 0, quentesSemResponsavel: 0, novosOntem: 0 }, assinaturas: [],
  dinheiro: { vencemHoje: 0, valorHoje: 0, vencidas: 0, valorVencido: 0, clientesEmAtraso: 0 }, pedidosAcesso: 0 };

describe('página da manhã: regras', () => {
  it('dia e hora de Brasília', () => {
    expect(hojeBrasilia(MANHA)).toMatchObject({ dia: '2026-11-09', ontem: '2026-11-08', hora: 7 });
    expect(hojeBrasilia(Date.parse('2026-11-09T02:00:00Z'))).toMatchObject({ dia: '2026-11-08', hora: 23 });
  });
  it('texto: o que precisa de você primeiro, depois a agenda e o dinheiro', () => {
    const txt = textoResumoDiario({ ...BASE,
      visitas: [{ hora: '09:00', nome: 'Maria Souza', detalhe: 'Portal do Bom Jardims' }],
      retornos: [{ hora: '14:30', nome: 'João', detalhe: 'ligar' }],
      leads: { semResponsavel: 3, quentesSemResponsavel: 1, novosOntem: 5 },
      assinaturas: [{ numero: 'BJ-2026-0008', lote: 'C11', faltam: ['Valma (vendedora)'] }],
      dinheiro: { vencemHoje: 2, valorHoje: 2469.02, vencidas: 1, valorVencido: 1234.51, clientesEmAtraso: 1 },
    }, 'José');
    expect(txt).toContain('segunda, 09/11/2026');
    expect(txt).toContain('Bom dia, José!');
    expect(txt.indexOf('Precisa de você')).toBeLessThan(txt.indexOf('Visitas hoje'));
    expect(txt).toContain('passar 1 lead quente para um corretor');
    expect(txt).toContain('• 09:00 Maria Souza · Portal do Bom Jardims');
    expect(txt).toContain('BJ-2026-0008 (C11): falta Valma (vendedora)');
    expect(txt).toMatch(/Vencem hoje:\* 2 parcelas, R\$\s2\.469,02/);
    expect(txt).toContain('em 1 parcela (1 cliente)');
  });
  it('dia sem nada: avisa que está tranquilo', () => {
    expect(pendenciasDoDia(BASE)).toEqual([]);
    expect(textoResumoDiario(BASE)).toContain('Dia tranquilo');
  });
});

describe('página da manhã: banco e envio', () => {
  beforeAll(async () => {
    const db: any = await getDb();
    db.run(sql`INSERT INTO users (id, openId, name, role, perfil, ativo, telefone) VALUES (1, 'a', 'José Admin', 'admin', NULL, 1, '99991811246'), (2, 's', 'Sara', 'user', 'secretario', 1, '99900000002')`);
    db.run(sql`INSERT INTO empreendimentos (id, slug, nome) VALUES (1, 'bom-jardims', 'Bom Jardims')`);
    db.run(sql`INSERT INTO leadQualifications (id, phone, nome, score, origem, createdAt, updatedAt) VALUES
      (1, '5599900000010', 'Maria Souza Lima', 'quente', 'instagram_ads', '2026-11-08 15:00:00', '2026-11-08 15:00:00'),
      (2, '5599900000011', 'João', 'frio', 'whatsapp', '2026-10-20 12:00:00', '2026-10-20 12:00:00')`);
    // 09h de hoje e 09h de amanhã (Brasília): só a de hoje entra
    const { leadVisitas } = await import('../drizzle/schema');
    await db.insert(leadVisitas).values([
      { leadId: 1, quando: new Date('2026-11-09T12:00:00Z'), status: 'confirmada', local: 'Portal' },
      { leadId: 2, quando: new Date('2026-11-10T12:00:00Z'), status: 'agendada', local: null },
    ]);
    db.run(sql`INSERT INTO contratos (id, numero, empreendimentoId, loteCodigo, corretorUserId, simulacaoJson, dadosJson, codigoVerificacao, status) VALUES
      (1, 'BJ-2026-0008', 1, 'C11', 1, '{}', '{}', 'AAAAAAAAAAAA', 'em_assinatura')`);
    db.run(sql`INSERT INTO assinaturaSignatarios (contratoId, papel, nome, cpf, ordem, status, token) VALUES
      (1, 'comprador', 'Cícero Rocha', '00000000001', 1, 'assinado', ${'a'.repeat(43)}),
      (1, 'vendedora', 'VALMA MARILDA BONJARDIM', '00000000002', 2, 'convidado', ${'b'.repeat(43)})`);
    db.run(sql`INSERT INTO cobrancas (contratoId, tipo, numero, total, vencimento, valor, status) VALUES
      (1, 'saldo', 1, 60, '2026-11-01', '1234.51', 'vencida'),
      (1, 'saldo', 2, 60, '2026-11-09', '2244.34', 'emitida'),
      (1, 'saldo', 3, 60, '2026-12-09', '2244.34', 'prevista')`);
  });

  it('junta o que é de hoje', async () => {
    const d = await R.dadosDoDia(MANHA);
    expect(d.visitas).toEqual([{ hora: '09:00', nome: 'Maria Souza', detalhe: 'Portal' }]);
    expect(d.leads.novosOntem).toBe(1);
    expect(d.assinaturas).toEqual([{ numero: 'BJ-2026-0008', lote: 'C11', faltam: ['VALMA MARILDA (vendedora)'] }]);
    expect(d.dinheiro).toMatchObject({ vencemHoje: 1, valorHoje: 2244.34, vencidas: 1, valorVencido: 1234.51, clientesEmAtraso: 1 });
  });

  it('manda só para o administrador, a partir das 7h e uma vez por dia', async () => {
    const enviados: [string, string][] = [];
    const enviar = async (tel: string, txt: string) => { enviados.push([tel, txt]); };
    expect(await R.rotinaResumoDiario(Date.parse('2026-11-09T09:00:00Z'), enviar)).toMatchObject({ enviado: false, motivo: 'fora do horário' }); // 6h
    expect((await R.rotinaResumoDiario(MANHA, enviar)).enviado).toBe(true);
    expect(enviados).toHaveLength(1);
    expect(enviados[0][0]).toBe('5599991811246');
    expect(await R.rotinaResumoDiario(MANHA + 3600_000, enviar)).toMatchObject({ enviado: false, motivo: 'já enviado' });
    expect((await R.rotinaResumoDiario(MANHA + 86_400_000, enviar)).enviado).toBe(true); // dia seguinte
  });

  it('desligado não manda', async () => {
    await R.definirResumoDiarioLigado(false, 1);
    const { limparCacheConfig } = await import('./configSistema');
    limparCacheConfig();
    expect(await R.rotinaResumoDiario(MANHA + 2 * 86_400_000, async () => {})).toMatchObject({ enviado: false, motivo: 'desligado' });
  });
});
