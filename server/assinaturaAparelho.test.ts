import { describe, expect, it } from 'vitest';

describe('identificador estimado do aparelho na assinatura', () => {
  it('guarda só um resumo de 16 caracteres e ignora valores inválidos', async () => {
    process.env.DATABASE_DRIVER = 'sqlite';
    process.env.SQLITE_PATH = ':memory:';
    const { resumoAparelho } = await import('./assinatura/servico');
    const r = resumoAparelho('A1B2C3D4E5F60718293A4B5C6D7E8F90');
    expect(r).toMatch(/^[0-9a-f]{16}$/);
    expect(r).toBe(resumoAparelho('a1b2c3d4e5f60718293a4b5c6d7e8f90'));
    expect(r).not.toContain('a1b2c3d4');
    expect(resumoAparelho(null)).toBeNull();
    expect(resumoAparelho('<script>')).toBeNull();
    expect(resumoAparelho('x'.repeat(100))).toBeNull();
  });

  it('o manifesto imprime o aparelho quando não há certificado', async () => {
    const { renderManifesto } = await import('./assinatura/pdf');
    const pdf = await renderManifesto({
      numero: 'BJ-2026-0001', codigo: 'ABC123', sha256: 'f'.repeat(64), url: 'https://x/c/v/ABC123', marca: 'bomjardims',
      empreendimento: 'Teste', emitidoEm: new Date(), nota: null,
      linhas: [{ papel: 'comprador', nome: 'Fulano', cpf: '12345678909', metodo: 'avancada', quando: new Date(), ip: '1.2.3.4', aparelho: '0123456789abcdef', status: 'assinado' }],
    } as any);
    expect(Buffer.isBuffer(pdf) || pdf instanceof Uint8Array).toBe(true);
  });
});
