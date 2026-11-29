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
