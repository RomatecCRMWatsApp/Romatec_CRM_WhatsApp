import { describe, expect, it } from 'vitest';

process.env.DATABASE_DRIVER = 'sqlite';
process.env.SQLITE_PATH = ':memory:';

const W = await import('./leads/whatsappCloud');
const C = await import('./caixaEntrada');
const { getDb } = await import('./db');

describe('Caixa de entrada › Número oficial', () => {
  it('guarda entrada e saída (código mascarado), agrupa por telefone e mostra só para admin/secretária', async () => {
    await getDb();
    await W.registrarMensagemOficial({ telefone: '5599991112222', direcao: 'out', texto: 'Seu código para assinar o contrato BJ-2026-0008 é: · 964160 · Válido por 10 minutos.', waId: 'wamid.1', status: 'enviado' });
    await W.registrarMensagemOficial({ telefone: '559991112222', direcao: 'in', texto: 'Não chegou o código', nome: 'Valma', waId: 'wamid.2' });
    await W.registrarEntradaCloud('559991112222');
    await W.atualizarStatusOficial({ messageId: 'wamid.1', status: 'lido' });
    const todos = (l: any[]) => l;
    const lista = await C.listarConversas('admin', 1, todos);
    const conv = lista.find(c => c.canal === 'oficial')!;
    expect(conv).toMatchObject({ nome: 'Valma', aguardando: true, janelaAberta: true });
    const msgs = await C.mensagensDa('oficial', conv.id, 'admin', 1, () => true);
    expect(msgs).toHaveLength(2);
    expect(msgs[0].texto).toContain('••••••');
    expect(msgs[0].texto).not.toContain('964160');
    expect(msgs[0].texto).toContain('lida');
    expect((await C.listarConversas('corretor', 2, todos)).some(c => c.canal === 'oficial')).toBe(false);
    await expect(C.mensagensDa('oficial', conv.id, 'corretor', 2, () => true)).rejects.toMatchObject({ status: 404 });
  });
});

describe('telefone do número oficial', () => {
  it('número brasileiro sem 55 aparece como +55, não como outro país', async () => {
    const { foneOficial } = await import('./caixaEntrada');
    expect(foneOficial('6384484492')).toBe('+556384484492');
    expect(foneOficial('99991811246')).toBe('+5599991811246');
    expect(foneOficial('5599991811246')).toBe('+5599991811246');
    expect(foneOficial('447974905044')).toBe('+447974905044');
  });
});
