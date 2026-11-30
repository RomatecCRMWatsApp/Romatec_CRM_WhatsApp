import { describe, expect, it } from 'vitest';

process.env.DATABASE_DRIVER = 'sqlite';
process.env.SQLITE_PATH = ':memory:';

const G = await import('./integracoes/whatsappGateway');
const W = await import('./leads/whatsappCloud');
const { getDb } = await import('./db');

describe('ponte do WhatsApp oficial (AvalieImob e ZAYRA)', () => {
  const env = { AVALIEIMOB_INTEGRACAO_SECRET: 'seg-avalie', ZAYRA_INTEGRACAO_SECRET: '' } as any;
  it('confere origem, horário e assinatura', () => {
    const ts = String(Math.floor(Date.now() / 1000));
    const corpo = '{"telefone":"99991112222","texto":"oi"}';
    expect(G.autenticar({ origem: 'avalieimob', ts, sig: G.assinar('seg-avalie', ts, corpo) }, corpo, Date.now(), env)).toBe('avalieimob');
    expect(() => G.autenticar({ origem: 'avalieimob', ts, sig: G.assinar('outro', ts, corpo) }, corpo, Date.now(), env)).toThrow('Assinatura inválida');
    expect(() => G.autenticar({ origem: 'avalieimob', ts: String(Number(ts) - 1000), sig: G.assinar('seg-avalie', String(Number(ts) - 1000), corpo) }, corpo, Date.now(), env)).toThrow('janela');
    expect(() => G.autenticar({ origem: 'zayra', ts, sig: 'x' }, corpo, Date.now(), env)).toThrow('ZAYRA_INTEGRACAO_SECRET');
    expect(() => G.autenticar({ origem: 'outro', ts, sig: 'x' }, corpo, Date.now(), env)).toThrow('Origem desconhecida');
  });

  it('cada sistema vê os próprios envios e as respostas, não os envios do outro', async () => {
    await getDb();
    await W.registrarMensagemOficial({ telefone: '99991112222', direcao: 'out', texto: 'Seu PTAM está pronto', origem: 'avalieimob', referencia: 'PTAM-12', waId: 'w1', status: 'enviado' });
    await W.registrarMensagemOficial({ telefone: '99991112222', direcao: 'out', texto: 'Aviso do PA', origem: 'zayra', waId: 'w2', status: 'enviado' });
    await W.registrarMensagemOficial({ telefone: '559991112222', direcao: 'in', texto: 'Obrigado!', nome: 'Cliente' });
    const av = await G.mensagensDaOrigem('avalieimob');
    expect(av.map(m => m.texto)).toEqual(['Obrigado!', 'Seu PTAM está pronto']);
    expect(av[1].referencia).toBe('PTAM-12');
    const za = await G.mensagensDaOrigem('zayra');
    expect(za.map(m => m.texto)).toEqual(['Obrigado!', 'Aviso do PA']);
  });
});

describe('sistema da conversa no número oficial', () => {
  it('cliente da ZAYRA ou do AvalieImob não cai no robô de leads; quem é lead ou escreveu primeiro fica no CRM', async () => {
    const db: any = await getDb();
    const { sql } = await import('drizzle-orm');
    await W.registrarMensagemOficial({ telefone: '6384484492', direcao: 'out', texto: 'Recebemos o seu pagamento', origem: 'zayra', waId: 'z1', status: 'enviado' });
    expect(await G.sistemaDaConversa('556384484492')).toBe('zayra');
    expect(await G.foraDoRoboDoCrm('556384484492')).toEqual({ fora: true, sistema: 'zayra' });
    // Já é lead do CRM: segue no robô
    db.run(sql`INSERT INTO leadQualifications (phone, nome, createdAt, updatedAt) VALUES ('5563984484492', 'Manoel', '2026-11-01 12:00:00', '2026-11-01 12:00:00')`);
    expect((await G.foraDoRoboDoCrm('556384484492')).fora).toBe(false);
    // Ninguém mandou nada antes: é do CRM
    expect(await G.foraDoRoboDoCrm('5511988887777')).toEqual({ fora: false, sistema: 'crm' });
    // O CRM falou por último: volta a ser do CRM
    await W.registrarMensagemOficial({ telefone: '99991112222', direcao: 'out', texto: 'Olá!', origem: 'crm', waId: 'c1', status: 'enviado' });
    expect(await G.sistemaDaConversa('99991112222')).toBe('crm');
  });
});
