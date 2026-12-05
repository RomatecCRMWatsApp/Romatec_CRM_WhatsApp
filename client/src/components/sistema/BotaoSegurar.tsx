import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Check, Loader2, Trash2 } from "lucide-react";

type Estado = "ocioso" | "segurando" | "executando" | "feito" | "erro";

/**
 * Botão de "segurar para confirmar" (no lugar da caixinha "Tem certeza?"). A barra enche enquanto a pessoa segura;
 * soltou antes, volta e avisa "Segure para confirmar"; encheu, executa e mostra ✓. Funciona com dedo, mouse e teclado
 * (segurar Enter ou Espaço). `onConfirmar` pode devolver promessa; se lançar erro ou devolver false, fica vermelho.
 * `perigo` (padrão) usa vermelho, para excluir/cancelar; `compacto` mostra só o ícone, para linhas de tabela.
 */
export default function BotaoSegurar({ onConfirmar, rotulo, rotuloFeito = "Feito", icone, perigo = true, compacto, disabled, titulo, duracao = 900, className = "" }: {
  onConfirmar: () => Promise<unknown> | unknown;
  rotulo: string; rotuloFeito?: string; icone?: ReactNode; perigo?: boolean; compacto?: boolean; disabled?: boolean;
  /** Texto de ajuda (o que vai acontecer); vira o title e o aria-label */
  titulo?: string; duracao?: number; className?: string;
}) {
  const [estado, setEstado] = useState<Estado>("ocioso");
  const [dica, setDica] = useState(false);
  const progresso = useMotionValue(0);
  const largura = useTransform(progresso, p => `${p * 100}%`);
  const anim = useRef<ReturnType<typeof animate> | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const calmo = useReducedMotion();
  useEffect(() => () => { anim.current?.stop(); window.clearTimeout(timer.current); }, []);

  const executar = async () => {
    setEstado("executando");
    try {
      const r = await onConfirmar();
      setEstado(r === false ? "erro" : "feito");
    } catch { setEstado("erro"); }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setEstado("ocioso"); progresso.set(0); }, 1800);
  };

  const comecar = () => {
    if (disabled || estado !== "ocioso") return;
    setDica(false); setEstado("segurando");
    anim.current = animate(progresso, 1, { duration: (duracao / 1000) * (1 - progresso.get()), ease: "linear", onComplete: executar });
  };
  const soltar = () => {
    if (estado !== "segurando") return;
    anim.current?.stop();
    setEstado("ocioso"); setDica(true);
    animate(progresso, 0, { duration: calmo ? 0 : 0.25 });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDica(false), 1600);
  };

  const cor = estado === "feito" ? "border-ok-500 bg-ok-600 text-white" : estado === "erro" ? "border-danger-500 bg-danger-600 text-white"
    : perigo ? "border-danger-500/60 text-danger-300 hover:bg-danger-500/10" : "border-border text-foreground hover:bg-secondary";
  const texto = estado === "executando" ? "Aguarde…" : estado === "feito" ? rotuloFeito : estado === "erro" ? "Não deu certo" : dica ? "Segure para confirmar" : estado === "segurando" ? "Continue segurando…" : rotulo;
  const Icone = estado === "executando" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : estado === "feito" ? <Check className="h-4 w-4" aria-hidden /> : (icone ?? <Trash2 className="h-4 w-4" aria-hidden />);
  const ajuda = `${titulo ?? rotulo} — segure o botão para confirmar`;

  return (
    <motion.button type="button" disabled={disabled || estado === "executando"} title={ajuda} aria-label={compacto ? ajuda : undefined}
      onPointerDown={e => { if (e.button === 0) { (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); comecar(); } }}
      onPointerUp={soltar} onPointerCancel={soltar} onPointerLeave={soltar}
      onKeyDown={e => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); comecar(); } }}
      onKeyUp={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); soltar(); } }}
      onContextMenu={e => e.preventDefault()}
      animate={dica && !calmo ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }} transition={{ duration: 0.35 }}
      className={`relative inline-flex touch-none select-none items-center gap-1.5 overflow-hidden rounded-full border bg-background font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50
        ${compacto ? "h-7 px-2 text-xs" : "h-8 px-3 text-xs sm:text-sm"} ${cor} ${className}`}>
      {estado !== "feito" && estado !== "erro" && (
        <motion.span aria-hidden className={`absolute inset-y-0 left-0 ${perigo ? "bg-danger-500/35" : "bg-primary/30"}`} style={{ width: largura }} />
      )}
      <span className="relative inline-flex items-center gap-1.5">
        {Icone}
        {!compacto && <span className="whitespace-nowrap">{texto}</span>}
      </span>
      <span className="sr-only" role="status" aria-live="polite">{estado === "feito" ? rotuloFeito : estado === "erro" ? "Não deu certo" : dica ? "Segure para confirmar" : ""}</span>
    </motion.button>
  );
}
