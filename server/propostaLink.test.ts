import { describe, expect, it } from 'vitest';
import express from 'express';
import { caminhoPaginaProposta, tituloProposta } from '../shared/condicoesLancamento';

describe('link da proposta com prévia no WhatsApp', () => {
  it('nomes das propostas', () => {
    expect(tituloProposta('padrao')).toBe('Proposta Entrada 30%');
    expect(tituloProposta('A')).toBe('Proposta A — Plano 13º');
    expect(tituloProposta('B')).toBe('Proposta B — Prazo longo');
    expect(tituloProposta('C')).toBe('Proposta C — Entrada parcelada');
  });

  it('troca só a porta de entrada e mantém a assinatura', () => {
    const pdf = '/api/simulador/proposta.pdf?slug=bom-jardims&lote=C11&entrada=1&prazo=120&condicao=A&_u=1&_e=9&_s=abc';
    expect(caminhoPaginaProposta(pdf)).toBe('/proposta?slug=bom-jardims&lote=C11&entrada=1&prazo=120&condicao=A&_u=1&_e=9&_s=abc');
    expect(caminhoPaginaProposta('/api/condicoes/bom-jardims.pdf?_s=x')).toBe('/api/condicoes/bom-jardims.pdf?_s=x');
  });

  it('página: imagem e nome da proposta na prévia, e leva ao PDF assinado', async () => {
    const { registrarRotasFinanceiro } = await import('./financeiro/rotas');
    const app = express();
    registrarRotasFinanceiro(app);
    const srv = app.listen(0);
    try {
      const porta = (srv.address() as any).port;
      const html = await (await fetch(`http://127.0.0.1:${porta}/proposta?slug=bom-jardims&lote=c11&entrada=1&prazo=120&condicao=B&_u=1&_e=9&_s=abc`)).text();
      expect(html).toContain('<meta property="og:title" content="Proposta B — Prazo longo · Chácara C11 — Bom Jardims">');
      expect(html).toContain('/bom-jardims/og-proposta-b.jpg');
      expect(html).toContain('url=/api/simulador/proposta.pdf?slug=bom-jardims&amp;lote=c11&amp;entrada=1&amp;prazo=120&amp;condicao=B&amp;_u=1&amp;_e=9&amp;_s=abc');
      const xss = await (await fetch(`http://127.0.0.1:${porta}/proposta?lote=%22%3E%3Cscript%3E&condicao=Z`)).text();
      expect(xss).not.toContain('<script>');
      expect(xss).toContain('Proposta Entrada 30%');
    } finally { srv.close(); }
  });
});
