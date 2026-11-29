import { useEffect, useState } from "react";

/**
 * Progresso da assinatura guardado no aparelho (por link): quem sai para o WhatsApp copiar o código e volta não
 * perde a leitura, o aceite nem o campo do código. No celular, o navegador (ou o navegador interno do WhatsApp)
 * costuma fechar/recarregar a página quando ela vai para o fundo — sem isto, a pessoa voltava ao começo e, ao pedir
 * outro código, anulava o que acabou de receber.
 */
const VALIDADE_CODIGO_MS = 10 * 60_000;
const chave = (escopo: string, token: string) => `assinatura:${escopo}:${token}`;

interface Salvo<T> { leu: boolean; aceite: boolean; enviado: T | null; enviadoEm: number | null }

function ler<T>(k: string): Salvo<T> | null {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; }
}

export function useProgressoAssinatura<T>(escopo: string, token: string | undefined) {
  const k = chave(escopo, token ?? "");
  const inicial = token ? ler<T>(k) : null;
  const codigoValido = !!inicial?.enviadoEm && Date.now() - inicial.enviadoEm < VALIDADE_CODIGO_MS;
  const [leu, setLeu] = useState<boolean>(!!inicial?.leu);
  const [aceite, setAceite] = useState<boolean>(!!inicial?.aceite);
  const [enviado, setEnviadoBruto] = useState<T | null>(codigoValido ? inicial!.enviado : null);
  const [enviadoEm, setEnviadoEm] = useState<number | null>(codigoValido ? inicial!.enviadoEm : null);
  const setEnviado = (v: T | null) => { setEnviadoBruto(v); setEnviadoEm(v == null ? null : Date.now()); };
  useEffect(() => {
    if (!token) return;
    try { localStorage.setItem(k, JSON.stringify({ leu, aceite, enviado, enviadoEm } satisfies Salvo<T>)); } catch { /* modo anônimo: segue só na memória */ }
  }, [k, token, leu, aceite, enviado, enviadoEm]);
  const limpar = () => { try { localStorage.removeItem(k); } catch { /* ignore */ } };
  return { leu, setLeu, aceite, setAceite, enviado, setEnviado, limpar, retomado: !!inicial && (inicial.leu || codigoValido) };
}
