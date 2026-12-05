import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { AlertCircle, Check, ChevronRight, Loader2 } from "lucide-react";

type Estado = "ocioso" | "executando" | "feito" | "erro";
const BOLA = 40;

/**
 * "Deslize para confirmar" para ações com dinheiro (dar baixa, registrar repasse, liberar via). Arrastar a bola até o
 * fim confirma; soltar antes volta. O verde acompanha a bola. No teclado: foco na bola e Enter (ou seta para a direita
 * até o fim). `onConfirmar` pode devolver promessa; erro ou false deixa vermelho e volta.
 */
export default function DeslizarConfirmar({ onConfirmar, rotulo, rotuloFeito = "Confirmado", disabled, titulo, className = "" }: {
  onConfirmar: () => Promise<unknown> | unknown;
  rotulo: string; rotuloFeito?: string; disabled?: boolean; titulo?: string; className?: string;
}) {
  const [estado, setEstado] = useState<Estado>("ocioso");
  const [curso, setCurso] = useState(200);
  const trilho = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const x = useMotionValue(0);
  const largura = useTransform(x, v => v + BOLA);
  const textoOpaco = useTransform(x, [0, curso * 0.6], [1, 0]);
  const calmo = useReducedMotion();

  useEffect(() => {
    const medir = () => setCurso(Math.max(80, (trilho.current?.offsetWidth ?? 240) - BOLA - 8));
    medir();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(medir) : null;
    if (trilho.current && ro) ro.observe(trilho.current);
    return () => { ro?.disconnect(); window.clearTimeout(timer.current); };
  }, []);

  const voltar = () => animate(x, 0, calmo ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 35 });
  const confirmar = async () => {
    if (disabled || estado !== "ocioso") return;
    animate(x, curso, { duration: calmo ? 0 : 0.15 });
    setEstado("executando");
    try {
      const r = await onConfirmar();
      setEstado(r === false ? "erro" : "feito");
    } catch { setEstado("erro"); }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setEstado("ocioso"); voltar(); }, 2000);
  };
  const soltou = (_: unknown, info: PanInfo) => {
    if (x.get() >= curso * 0.9 || info.velocity.x > 900) confirmar(); else voltar();
  };

  const fundo = estado === "feito" ? "bg-ok-600 border-ok-500" : estado === "erro" ? "bg-danger-600 border-danger-500" : "bg-secondary/60 border-border";
  const Icone = estado === "executando" ? Loader2 : estado === "feito" ? Check : estado === "erro" ? AlertCircle : ChevronRight;

  return (
    <div ref={trilho} title={titulo ?? rotulo}
      className={`relative h-12 w-full max-w-xs select-none overflow-hidden rounded-full border ${fundo} ${disabled ? "opacity-50" : ""} ${className}`}>
      {estado === "ocioso" && <motion.div aria-hidden className="absolute inset-y-0 left-0 rounded-full bg-ok-600/70" style={{ width: largura }} />}
      <motion.span aria-hidden style={{ opacity: estado === "ocioso" ? textoOpaco : 1 }}
        className={`pointer-events-none absolute inset-0 flex items-center justify-center pl-10 pr-3 text-sm font-semibold ${estado === "ocioso" ? "text-muted-foreground" : "text-white"}`}>
        {estado === "executando" ? "Registrando…" : estado === "feito" ? rotuloFeito : estado === "erro" ? "Não deu certo" : `${rotulo} ›››`}
      </motion.span>
      <motion.button type="button" role="slider" aria-label={`${titulo ?? rotulo}: deslize para confirmar ou aperte Enter`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={estado === "ocioso" ? 0 : 100}
        disabled={disabled || estado !== "ocioso"}
        drag={disabled || estado !== "ocioso" ? false : "x"} dragConstraints={{ left: 0, right: curso }} dragElastic={0} dragMomentum={false}
        onDragEnd={soltou} style={{ x }}
        onKeyDown={e => {
          if (e.key === "Enter") { e.preventDefault(); confirmar(); }
          if (e.key === "ArrowRight") { e.preventDefault(); const v = Math.min(curso, x.get() + curso / 4); x.set(v); if (v >= curso) confirmar(); }
          if (e.key === "ArrowLeft" || e.key === "Escape") { e.preventDefault(); voltar(); }
        }}
        className="absolute left-1 top-1 z-10 flex h-10 w-10 touch-none cursor-grab items-center justify-center rounded-full bg-background text-ok-400 shadow-md active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        <Icone className={`h-5 w-5 ${estado === "executando" ? "animate-spin" : ""}`} aria-hidden />
      </motion.button>
      <span className="sr-only" role="status" aria-live="polite">{estado === "feito" ? rotuloFeito : estado === "erro" ? "Não deu certo" : ""}</span>
    </div>
  );
}
