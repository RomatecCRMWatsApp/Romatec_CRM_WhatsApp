import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, CloudUpload, Loader2 } from "lucide-react";

type Estado = "ocioso" | "arrastando" | "enviando" | "enviado" | "erro";

/**
 * Botão de envio de arquivo com arrastar e soltar e retorno visual claro: enviando (girando), enviado (verde com ✓)
 * ou não enviado (vermelho). `onArquivo` devolve false (ou lança erro) quando o arquivo é recusado.
 * `compacto`: só o ícone (para linhas de tabela). Sem animação para quem pediu menos movimento no aparelho.
 */
export default function BotaoEnvio({ onArquivo, rotulo, rotuloEnviando = "Enviando…", rotuloEnviado = "Enviado", accept, compacto, ocupado, disabled, titulo, className = "" }: {
  onArquivo: (f: File) => Promise<boolean | void> | boolean | void;
  rotulo: string; rotuloEnviando?: string; rotuloEnviado?: string; accept?: string; compacto?: boolean; ocupado?: boolean; disabled?: boolean; titulo?: string; className?: string;
}) {
  const [estado, setEstado] = useState<Estado>("ocioso");
  const [nome, setNome] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const calmo = useReducedMotion();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const voltar = (ms: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setEstado("ocioso"), ms); };

  const receber = async (f?: File | null) => {
    if (!f || disabled || estado === "enviando") return;
    setNome(f.name); setEstado("enviando");
    try {
      const ok = await onArquivo(f);
      setEstado(ok === false ? "erro" : "enviado");
      voltar(ok === false ? 3500 : 2800);
    } catch { setEstado("erro"); voltar(3500); }
  };

  const atual: Estado = ocupado && estado === "ocioso" ? "enviando" : estado;
  const cor = atual === "enviado" ? "border-ok-500 bg-ok-600 text-white" : atual === "erro" ? "border-danger-500 bg-danger-600 text-white"
    : atual === "arrastando" ? "border-primary bg-primary/15 text-primary" : "border-border bg-background text-foreground hover:bg-secondary";
  const Icone = atual === "enviando" ? Loader2 : atual === "enviado" ? Check : atual === "erro" ? AlertCircle : CloudUpload;
  const texto = atual === "enviando" ? rotuloEnviando : atual === "enviado" ? rotuloEnviado : atual === "erro" ? "Não enviado" : atual === "arrastando" ? "Solte aqui" : rotulo;
  const desativado = disabled || atual === "enviando";

  return (
    <motion.label
      layout={!calmo}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      title={titulo ?? (atual === "enviado" || atual === "erro" ? `${texto}: ${nome}` : `${rotulo} (ou arraste o arquivo aqui)`)}
      onDragOver={e => { e.preventDefault(); if (!desativado && estado !== "arrastando") setEstado("arrastando"); }}
      onDragLeave={() => estado === "arrastando" && setEstado("ocioso")}
      onDrop={e => { e.preventDefault(); setEstado("ocioso"); receber(e.dataTransfer.files?.[0]); }}
      className={`relative inline-flex cursor-pointer select-none items-center gap-1.5 overflow-hidden rounded-full border font-medium transition-colors duration-200 focus-within:ring-2 focus-within:ring-primary
        ${compacto ? "h-7 px-2 text-xs" : "h-9 px-3.5 text-xs sm:text-sm"} ${cor} ${desativado ? "pointer-events-none" : ""} ${disabled ? "opacity-50" : ""} ${className}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={atual} className="inline-flex items-center gap-1.5"
          initial={calmo ? false : { opacity: 0, y: 6, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={calmo ? undefined : { opacity: 0, y: -6, scale: 0.8 }}
          transition={{ duration: 0.18 }}>
          <Icone className={`h-4 w-4 shrink-0 ${atual === "enviando" ? "animate-spin" : ""}`} aria-hidden />
          {!compacto && <span className="whitespace-nowrap">{texto}</span>}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" role="status" aria-live="polite">{atual === "enviado" ? `${nome} enviado` : atual === "erro" ? `${nome} não enviado` : ""}</span>
      <input ref={input} type="file" accept={accept} className="sr-only" disabled={desativado} aria-label={rotulo}
        onChange={e => { receber(e.target.files?.[0]); e.target.value = ""; }} />
    </motion.label>
  );
}
