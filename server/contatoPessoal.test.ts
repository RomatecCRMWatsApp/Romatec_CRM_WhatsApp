import { describe, expect, it } from 'vitest';

describe('contato novo sem link de campanha', () => {
  it('só vira lead no número oficial (ou com a chave de volta ligada)', async () => {
    process.env.DATABASE_DRIVER = 'sqlite';
    process.env.SQLITE_PATH = ':memory:';
    const { contatoPessoalViraLead } = await import('./leads/inbound');
    expect(contatoPessoalViraLead(true, {} as any)).toBe(true);
    expect(contatoPessoalViraLead(false, {} as any)).toBe(false);
    expect(contatoPessoalViraLead(false, { WHATSAPP_PESSOAL_VIRA_LEAD: '1' } as any)).toBe(true);
  });
});
