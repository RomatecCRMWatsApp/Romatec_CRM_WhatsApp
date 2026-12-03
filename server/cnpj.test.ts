import { describe, expect, it } from 'vitest';
import { celularComNove, cnpjValido, consultarCnpj, dadosDaBrasilApi } from '../shared/cnpj';

// Resposta no formato da BrasilAPI (/api/cnpj/v1) — empresa fictícia
const resposta = {
  razao_social: 'EMPRESA EXEMPLO DE TESTE LTDA', nome_fantasia: 'EXEMPLO', descricao_situacao_cadastral: 'ATIVA',
  cep: '65930000', descricao_tipo_de_logradouro: 'RUA', logradouro: 'SAO RAIMUNDO', numero: '10', complemento: 'SALA 2',
  bairro: 'CENTRO', municipio: 'ACAILANDIA', uf: 'MA', ddd_telefone_1: '9991234567', email: 'CONTATO@EXEMPLO.COM.BR',
  qsa: [{ nome_socio: 'FULANO DE TAL' }, { nome_socio: 'BELTRANA DA SILVA' }],
};

describe('consulta de CNPJ (empresa compradora)', () => {
  it('confere os dígitos verificadores', () => {
    expect(cnpjValido('11.222.333/0001-81')).toBe(true);
    expect(cnpjValido('11.222.333/0001-82')).toBe(false);
    expect(cnpjValido('00.000.000/0000-00')).toBe(false);
  });

  it('converte a resposta da Receita para a ficha', () => {
    const d = dadosDaBrasilApi(resposta);
    expect(d).toMatchObject({
      razaoSocial: 'EMPRESA EXEMPLO DE TESTE LTDA', ativa: true, cep: '65930000', logradouro: 'Rua Sao Raimundo', numero: '10',
      complemento: 'Sala 2', bairro: 'Centro', cidade: 'Acailandia', uf: 'MA', telefone: '99991234567', email: 'contato@exemplo.com.br',
      socios: ['Fulano de Tal', 'Beltrana da Silva'],
    });
  });

  it('celular de 8 dígitos da Receita ganha o 9; fixo fica como está', () => {
    expect(celularComNove('9991811246')).toBe('99991811246');
    expect(celularComNove('9935381234')).toBe('9935381234');
    expect(celularComNove('99991811246')).toBe('99991811246');
    expect(celularComNove('123')).toBe('');
  });

  it('não consulta CNPJ inválido e devolve null quando a consulta falha', async () => {
    let chamou = 0;
    const f = (async () => { chamou++; return { ok: false } as Response; }) as typeof fetch;
    expect(await consultarCnpj('11.222.333/0001-82', f)).toBeNull();
    expect(chamou).toBe(0);
    expect(await consultarCnpj('11.222.333/0001-81', f)).toBeNull();
    expect(chamou).toBe(1);
    const ok = (async () => ({ ok: true, json: async () => resposta }) as unknown as Response) as typeof fetch;
    expect((await consultarCnpj('11222333000181', ok))?.razaoSocial).toBe('EMPRESA EXEMPLO DE TESTE LTDA');
  });
});
