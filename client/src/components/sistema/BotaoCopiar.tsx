import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, Copy } from "lucide-react";

/** Copia texto para a área de transferência, com reserva para navegadores sem a API (HTTP, WebView antigo) */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(texto); return true; }
  } catch { /* cai na reserva */ }
  try {
    const t = document.createElement("textarea");
    t.value = texto; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(t);
    return ok;
  } catch { return false; }
}

type Estado = "ocioso" | "copiado" | "erro";

/**
 * Botão de copiar com animação: o ícone vira ✓, uma onda de cor atravessa o botão e o texto passa a "Copiado".
 * `texto` pode ser uma função (gera o texto na hora, até assíncrona); `aoCopiar` roda depois de copiar.
 * `compacto`: só o ícone. `variante="solido"` para o botão principal da tela.
 */
export default function BotaoCopiar({ texto, rotulo = "Copiar", rotuloCopiado = "Copiado", aoCopiar, compacto, variante = "contorno", disabled, titulo, className = "" }: {
  texto: string | (() => string | Promise<string>);
  rotulo?: string; rotuloCopiado?: string; aoCopiar?: () => void; compacto?: boolean; variante?: "contorno" | "solido";
  disabled?: boolean; titulo?: string; className?: string;
}) {
  const [estado, setEstado] = useState<Estado>("ocioso");
  const [onda, setOnda] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const calmo = useReducedMotion();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copiar = async () => {
    const t = typeof texto === "function" ? await texto() : texto;
    const ok = !!t && await copiarTexto(t);
    setEstado(ok ? "copiado" : "erro"); setOnda(n => n + 1);
    if (ok) aoCopiar?.();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setEstado("ocioso"), 2000);
  };

  const cor = estado === "copiado" ? "border-ok-500 bg-ok-600 text-white" : estado === "erro" ? "border-danger-500 bg-danger-600 text-white"
    : variante === "solido" ? "border-primary bg-primary text-primary-foreground hover:opacity-90" : "border-border bg-background text-foreground hover:bg-secondary";
  const Icone = estado === "copiado" ? Check : estado === "erro" ? AlertCircle : Copy;
  const rot = estado === "copiado" ? rotuloCopiado : estado === "erro" ? "Não copiou" : rotulo;

  return (
    <button type="button" onClick={copiar} disabled={disabled} title={titulo ?? rotulo} aria-label={compacto ? (titulo ?? rotulo) : undefined}
      className={`relative inline-flex select-none items-center gap-1.5 overflow-hidden rounded-full border font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50
        ${compacto ? "h-7 px-2 text-xs" : "h-8 px-3 text-xs sm:text-sm"} ${cor} ${className}`}>
      <AnimatePresence>
        {estado === "copiado" && !calmo && (
          <motion.span key={onda} aria-hidden className="pointer-events-none absolute inset-0 rounded-full bg-white/35"
            initial={{ clipPath: "circle(0% at 15% 50%)", opacity: 1 }} animate={{ clipPath: "circle(140% at 15% 50%)", opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }} />
        )}
      </AnimatePresence>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={estado} className="relative inline-flex items-center gap-1.5"
          initial={calmo ? false : { opacity: 0, scale: 0.6, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={calmo ? undefined : { opacity: 0, scale: 0.6 }} transition={{ type: "spring", stiffness: 500, damping: 28 }}>
          <Icone className="h-4 w-4 shrink-0" aria-hidden />
          {!compacto && <span className="whitespace-nowrap">{rot}</span>}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" role="status" aria-live="polite">{estado === "copiado" ? rotuloCopiado : estado === "erro" ? "Não copiou" : ""}</span>
    </button>
  );
}
