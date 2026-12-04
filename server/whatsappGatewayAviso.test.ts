// v1.230.4 — aviso da mídia pendente cabe no modelo aprovado (corpo até 1.024 caracteres)
import { describe, it, expect } from 'vitest';
import { avisoPendente } from './integracoes/whatsappGateway';

const DOSSIE = `Olá, Edielma! Aqui é a Zayra, da Romatec Consultoria Total. 🌱\n\nA demarcação do seu lote *LT-32* foi concluída e os pagamentos estão quitados. ✅ Segue o seu *dossiê digital* em PDF, com:\n${'• item da lista do dossiê com bastante texto para ocupar espaço;\n'.repeat(14)}Obrigada pela confiança! 🙏`;

describe('aviso de mídia esperando a janela de 24 h', () => {
  it('legenda longa do dossiê: vai só a saudação e o pedido para responder, bem abaixo do limite', () => {
    expect(DOSSIE.length).toBeGreaterThan(900);
    const a = avisoPendente('documento', 'DOSSIE-LT-32-EDIELMA-MARIA-RODRIGUES-SOUSA.pdf', DOSSIE);
    expect(a).toBe('Olá, Edielma! Aqui é a Zayra, da Romatec Consultoria Total. 🌱 Temos o documento DOSSIE-LT-32-EDIELMA-MARIA-RODRIGUES-SOUSA.pdf para você. Responda esta mensagem (pode ser um "ok") para receber.');
    expect(a.length).toBeLessThan(400);
  });
  it('sem legenda, áudio e imagem', () => {
    expect(avisoPendente('audio')).toBe('Temos um áudio para você. Responda esta mensagem (pode ser um "ok") para receber.');
    expect(avisoPendente('imagem', undefined, '\n\nOi, Ana!\nresto')).toMatch(/^Oi, Ana! Temos uma imagem/);
  });
  it('primeira linha enorme é cortada', () => {
    expect(avisoPendente('documento', 'x.pdf', 'a'.repeat(500)).length).toBeLessThan(300);
  });
});
