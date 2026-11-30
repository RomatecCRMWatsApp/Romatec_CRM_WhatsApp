import { describe, expect, it } from 'vitest';
import { criarLimiteGlobal, frameAncestors, ipReal, LIMITE_MIN, precisaCorpoGrande, cabecalhosSeguranca, jsonComLimite, ehRotaPonteEnvio } from './_core/protecoes';
import express from 'express';
import http from 'node:http';

const req = (url: string, headers: Record<string, string> = {}) => ({ url, headers, socket: { remoteAddress: '10.0.0.1' }, protocol: 'http' } as any);
function res() {
  const h: Record<string, string> = {};
  const r: any = { statusCode: 200, corpo: null, setHeader: (k: string, v: string) => { h[k] = v; }, status(c: number) { r.statusCode = c; return r; }, json(b: any) { r.corpo = b; return r; } };
  return { r, h };
}

describe('proteções gerais', () => {
  it('corpo grande só para o CRM logado (tRPC ou cookie de sessão)', () => {
    expect(precisaCorpoGrande(req('/api/trpc/contratos.criar'))).toBe(true);
    expect(precisaCorpoGrande(req('/api/qualquer', { cookie: 'app_session_id=x' }))).toBe(true);
    expect(precisaCorpoGrande(req('/api/public/lead'))).toBe(false);
    expect(precisaCorpoGrande(req('/api/webhook/asaas'))).toBe(false);
  });

  it('ponte do WhatsApp oficial aceita PDF grande sem sessão (antes: 413 acima de 1 MB)', async () => {
    expect(ehRotaPonteEnvio(req('/api/integracoes/whatsapp-oficial/enviar'))).toBe(true);
    expect(ehRotaPonteEnvio(req('/api/integracoes/whatsapp-oficial/mensagens'))).toBe(false);
    const app = express();
    app.use(...jsonComLimite(() => undefined));
    app.post('*', (r, s) => { s.json({ tam: JSON.stringify(r.body).length }); });
    const srv = app.listen(0); const porta = (srv.address() as any).port;
    const post = (url: string, corpo: string) => new Promise<number>((ok) => {
      const q = http.request({ port: porta, path: url, method: 'POST', headers: { 'Content-Type': 'application/json' } }, (r) => { r.resume(); r.on('end', () => ok(r.statusCode ?? 0)); });
      q.end(corpo);
    });
    const grande = JSON.stringify({ arquivoBase64: 'A'.repeat(20 * 1024 * 1024) });
    try {
      expect(await post('/api/integracoes/whatsapp-oficial/enviar', grande)).toBe(200);
      expect(await post('/api/public/lead', grande)).toBe(413);
    } finally { srv.close(); }
  });

  it('IP real é o último do X-Forwarded-For', () => {
    expect(ipReal(req('/', { 'x-forwarded-for': '1.1.1.1, 200.0.0.9' }))).toBe('200.0.0.9');
    expect(ipReal(req('/'))).toBe('10.0.0.1');
  });

  it('limite por IP: sem sessão para em 180/min, webhooks e páginas não contam, a janela renova', () => {
    let t = 1_000_000;
    const lim = criarLimiteGlobal(() => t);
    const chamar = (r: any) => { const { r: s } = res(); let passou = false; lim(r, s, () => { passou = true; }); return { passou, s }; };
    const pub = () => req('/api/public/lead', { 'x-forwarded-for': '9.9.9.9' });
    for (let i = 0; i < LIMITE_MIN.semSessao; i++) expect(chamar(pub()).passou).toBe(true);
    const bloqueada = chamar(pub());
    expect(bloqueada.passou).toBe(false);
    expect(bloqueada.s.statusCode).toBe(429);
    // Outro IP, webhook e página do site seguem livres
    expect(chamar(req('/api/public/lead', { 'x-forwarded-for': '8.8.8.8' })).passou).toBe(true);
    expect(chamar(req('/api/webhook/asaas', { 'x-forwarded-for': '9.9.9.9' })).passou).toBe(true);
    expect(chamar(req('/bom-jardims', { 'x-forwarded-for': '9.9.9.9' })).passou).toBe(true);
    // Com sessão o limite é maior (contado à parte)
    expect(chamar(req('/api/trpc/x', { 'x-forwarded-for': '9.9.9.9', cookie: 'app_session_id=a' })).passou).toBe(true);
    t += 60_000;
    expect(chamar(pub()).passou).toBe(true);
  });

  it('cabeçalhos de segurança; HSTS só em HTTPS; iframe só nos domínios da Romatec', () => {
    const { r, h } = res();
    cabecalhosSeguranca(req('/', { 'x-forwarded-proto': 'https' }), r, () => {});
    expect(h['X-Content-Type-Options']).toBe('nosniff');
    expect(h['Strict-Transport-Security']).toContain('max-age=');
    expect(h['Content-Security-Policy']).toBe(`frame-ancestors ${frameAncestors()}`);
    const { r: r2, h: h2 } = res();
    cabecalhosSeguranca(req('/'), r2, () => {});
    expect(h2['Strict-Transport-Security']).toBeUndefined();
    expect(frameAncestors({ FRAME_ANCESTORS_EXTRA: 'https://parceiro.com.br' } as any)).toContain('https://parceiro.com.br');
  });
});

describe('Permissions-Policy da sala de vídeo', () => {
  it('libera câmera, microfone e tela para o iframe do 8x8 e mantém o resto restrito', async () => {
    const { PERMISSIONS_POLICY } = await import('./_core/protecoes');
    expect(PERMISSIONS_POLICY).toContain('camera=(self "https://8x8.vc")');
    expect(PERMISSIONS_POLICY).toContain('microphone=(self "https://8x8.vc")');
    expect(PERMISSIONS_POLICY).toContain('display-capture=(self "https://8x8.vc")');
    expect(PERMISSIONS_POLICY).toContain('geolocation=(self)');
    expect(PERMISSIONS_POLICY).toContain('payment=()');
  });
});
