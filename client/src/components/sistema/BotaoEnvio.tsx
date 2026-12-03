import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, CloudUpload, FileText, Loader2 } from "lucide-react";

type Estado = "ocioso" | "arrastando" | "enviando" | "enviado" | "erro";

const espera = (ms: number) => new Promise(r => window.setTimeout(r, ms));

/**
 * Botão de envio de arquivo com arrastar e soltar. Ao receber o arquivo: a folha é sugada para dentro da bolha (do
 * ponto onde foi solta), a bolha a joga para o outro lado do botão, o verde vem preenchendo enquanto envia e
 * termina com ✓ (ou vermelho se falhou).
 * `onArquivo` devolve false (ou lança erro) quando o arquivo é recusado. `multiplo`: aceita vários e chama `onArquivos`. `compacto`: só o ícone (linhas de tabela).
 * Sem animação para quem pediu menos movimento no aparelho.
 */
export default function BotaoEnvio({ onArquivo, onArquivos, multiplo, rotulo, rotuloEnviando = "Enviando…", rotuloEnviado = "Enviado", accept, compacto, ocupado, disabled, titulo, className = "" }: {
  onArquivo?: (f: File) => Promise<boolean | void> | boolean | void;
  onArquivos?: (fs: File[]) => Promise<boolean | void> | boolean | void; multiplo?: boolean;
  rotulo: string; rotuloEnviando?: string; rotuloEnviado?: string; accept?: string; compacto?: boolean; ocupado?: boolean; disabled?: boolean; titulo?: string; className?: string;
}) {
  const [estado, setEstado] = useState<Estado>("ocioso");
  const [nome, setNome] = useState("");
  /** Folha voando: ponto de partida relativo ao centro do botão; a chave muda a cada arquivo */
  const [folha, setFolha] = useState<{ x: number; y: number; k: number } | null>(null);
  const caixa = useRef<HTMLSpanElement>(null);
  const botao = useRef<HTMLLabelElement>(null);
  const [largura, setLargura] = useState(120);
  const timer = useRef<number | undefined>(undefined);
  const calmo = useReducedMotion();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const voltar = (ms: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setEstado("ocioso"), ms); };

  const receber = async (lista: FileList | File[] | null | undefined, de?: { x: number; y: number }) => {
    const todos = Array.from(lista ?? []);
    const fs = multiplo ? todos : todos.slice(0, 1);
    const f = fs[0];
    if (!f || disabled || estado === "enviando") return;
    setNome(fs.length > 1 ? `${fs.length} arquivos` : f.name); setEstado("enviando");
    if (!calmo) {
      const r = caixa.current?.getBoundingClientRect();
      const x = de && r ? de.x - (r.left + r.width / 2) : 0;
      const y = de && r ? de.y - (r.top + r.height / 2) : -72;
      setLargura(botao.current?.offsetWidth ?? 120);
      setFolha({ x, y, k: Date.now() });
    }
    try {
      // tempo mínimo para a animação aparecer mesmo quando o envio é instantâneo
      const [ok] = await Promise.all([multiplo && onArquivos ? onArquivos(fs) : onArquivo?.(f), calmo ? null : espera(3100)]);
      setEstado(ok === false ? "erro" : "enviado");
      voltar(ok === false ? 3500 : 2800);
    } catch { setEstado("erro"); voltar(3500); }
    finally { setFolha(null); }
  };

  const atual: Estado = ocupado && estado === "ocioso" ? "enviando" : estado;
  const cor = atual === "enviado" ? "border-ok-500 bg-ok-600 text-white" : atual === "erro" ? "border-danger-500 bg-danger-600 text-white"
    : atual === "arrastando" ? "border-primary bg-primary/15 text-primary scale-105" : atual === "enviando" ? "border-primary/70 bg-background text-foreground"
    : "border-border bg-background text-foreground hover:bg-secondary";
  const Icone = atual === "enviando" ? (calmo ? Loader2 : CloudUpload) : atual === "enviado" ? Check : atual === "erro" ? AlertCircle : CloudUpload;
  const texto = atual === "enviando" ? rotuloEnviando : atual === "enviado" ? rotuloEnviado : atual === "erro" ? "Não enviado" : atual === "arrastando" ? "Solte aqui" : rotulo;
  const desativado = disabled || atual === "enviando";
  // margens vão no contêiner (para a folha mirar a bolha certa); o resto fica no botão
  const margem = className.split(/\s+/).filter(c => /^-?m[trblxy]?-/.test(c)).join(" ");
  const resto = className.split(/\s+/).filter(c => c && !/^-?m[trblxy]?-/.test(c)).join(" ");

  return (
    <span ref={caixa} className={`relative inline-flex ${margem}`}>
      {/* a folha do arquivo sendo puxada para dentro do botão */}
      <AnimatePresence>
        {folha && (
          <motion.span key={folha.k} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-20 -ml-5 -mt-5 text-primary drop-shadow-lg"
            initial={{ x: folha.x, y: folha.y, scale: 1.25, rotate: -12, opacity: 0 }}
            animate={{ x: [folha.x, folha.x * 0.4, compacto ? 0 : -(largura / 2) + 22], y: [folha.y, folha.y * 0.5 - 8, 0], scale: [1.15, 1, 0.12], rotate: [-12, 6, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 1, ease: [0.5, 0, 0.75, 0], times: [0, 0.45, 1] }}>
            <FileText className="h-10 w-10 fill-background" strokeWidth={1.6} />
          </motion.span>
        )}
      </AnimatePresence>
      <motion.label
        ref={botao}
        layout={!calmo}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        title={titulo ?? (atual === "enviado" || atual === "erro" ? `${texto}: ${nome}` : `${rotulo} (ou arraste o arquivo aqui)`)}
        onDragOver={e => { e.preventDefault(); if (!desativado && estado !== "arrastando") setEstado("arrastando"); }}
        onDragLeave={() => estado === "arrastando" && setEstado("ocioso")}
        onDrop={e => { e.preventDefault(); setEstado("ocioso"); receber(e.dataTransfer.files, { x: e.clientX, y: e.clientY }); }}
        className={`relative inline-flex cursor-pointer select-none items-center gap-1.5 overflow-hidden rounded-full border font-medium transition-[background-color,border-color,color,transform] duration-200 focus-within:ring-2 focus-within:ring-primary
          ${compacto ? "h-7 px-2 text-xs" : "h-9 px-3.5 text-xs sm:text-sm"} ${cor} ${desativado ? "pointer-events-none" : ""} ${disabled && atual !== "enviando" ? "opacity-50" : ""} ${resto}`}
      >
        {/* a bolha joga a folha para o outro lado; ao chegar, o verde vem preenchendo até o envio terminar */}
        <AnimatePresence>
          {atual === "enviando" && !calmo && folha && (
            <motion.span key={`viagem-${folha.k}`} aria-hidden className="absolute left-2 top-1/2 z-10 -mt-2.5 text-primary"
              initial={{ x: 0, opacity: 0, rotate: 0 }} animate={{ x: [0, largura - 30], y: [0, -7, 0], opacity: [0, 1, 1, 0], rotate: [0, 200, 360] }}
              transition={{ duration: 0.85, delay: 0.95, ease: "easeInOut", times: [0, 0.5, 1] }}>
              <FileText className="h-5 w-5" />
            </motion.span>
          )}
          {atual === "enviando" && !calmo && (
            <motion.span key="barra" aria-hidden className="absolute inset-y-0 left-0 bg-ok-600/80"
              initial={{ width: "0%" }} animate={{ width: "94%" }} exit={{ width: "100%", opacity: 0 }}
              transition={{ width: { duration: 2.2, ease: [0.2, 0.6, 0.3, 1], delay: 1.75 }, opacity: { duration: 0.3, delay: 0.15 } }} />
          )}
        </AnimatePresence>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={atual} className="relative inline-flex items-center gap-1.5"
            initial={calmo ? false : { opacity: 0, y: 6, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={calmo ? undefined : { opacity: 0, y: -6, scale: 0.8 }}
            transition={{ duration: 0.18 }}>
            <motion.span className="inline-flex"
              animate={calmo ? {} : atual === "enviando" ? { y: [0, -2, 0] } : atual === "enviado" ? { scale: [0.4, 1.25, 1] } : {}}
              transition={atual === "enviando" ? { duration: 0.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}>
              <Icone className={`h-4 w-4 shrink-0 ${atual === "enviando" && calmo ? "animate-spin" : ""}`} aria-hidden />
            </motion.span>
            {!compacto && <span className="whitespace-nowrap">{texto}</span>}
          </motion.span>
        </AnimatePresence>
        <span className="sr-only" role="status" aria-live="polite">{atual === "enviado" ? `${nome} enviado` : atual === "erro" ? `${nome} não enviado` : ""}</span>
        <input type="file" accept={accept} multiple={multiplo} className="sr-only" disabled={desativado} aria-label={rotulo}
          onChange={e => { const l = e.target.files; receber(l ? Array.from(l) : null); e.target.value = ""; }} />
      </motion.label>
    </span>
  );
}
