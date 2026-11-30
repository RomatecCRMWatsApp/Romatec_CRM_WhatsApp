/**
 * Identificador estimado do aparelho (FingerprintJS 5, licença MIT), usado só como evidência na trilha da assinatura.
 * Roda no navegador, sem enviar nada a terceiros (monitoring: false). Nunca bloqueia: em qualquer falha devolve null.
 */
let cache: Promise<string | null> | null = null;

export function aparelhoEstimado(): Promise<string | null> {
  if (!cache) {
    cache = (async () => {
      try {
        const FP = await import("@fingerprintjs/fingerprintjs");
        const agente = await FP.load({ monitoring: false });
        const r = await agente.get();
        return /^[0-9a-f]{8,64}$/i.test(r.visitorId) ? r.visitorId.toLowerCase() : null;
      } catch { return null; }
    })();
  }
  return cache;
}
