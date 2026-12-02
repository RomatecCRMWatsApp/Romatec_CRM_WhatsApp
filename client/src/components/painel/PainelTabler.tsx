/**
 * Painel no padrão do Tabler (tabler.io): cabeçalho da página com pré-título, linha de 4 indicadores com
 * variação e mini-gráfico, linha de 4 cartões pequenos com ícone em quadrado colorido. Usa as cores do tema.
 */
import { useMemo } from "react";
import { useLocation } from "wouter";
import { Area, AreaChart, Bar, BarChart, Line, LineChart, ResponsiveContainer } from "recharts";
import { Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { Skeleton } from "@/brand";
import { COR } from "./PainelLeads";

const brl = (n?: number | null) => (n == null ? "—" : n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }));
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** Variação dos últimos 15 dias contra os 15 anteriores (série diária do relatório de 30 dias) */
export function variacao15(porDia: { leads: number }[] | undefined): number | null {
  const s = porDia ?? [];
  if (s.length < 30) return null;
  const ant = s.slice(0, 15).reduce((a, d) => a + d.leads, 0);
  const rec = s.slice(15).reduce((a, d) => a + d.leads, 0);
  if (!ant) return rec ? 100 : 0;
  return Math.round(((rec - ant) / ant) * 100);
}

/** Cabeçalho da página no padrão Tabler: pré-título pequeno, título e ações à direita */
export function CabecalhoPagina({ pretitulo, titulo, sub, acoes }: { pretitulo: string; titulo: string; sub?: string; acoes?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{pretitulo}</p>
        <h1 className="text-2xl font-semibold leading-tight text-foreground">{titulo}</h1>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
    </div>
  );
}

function Variacao({ v }: { v: number | null }) {
  if (v == null) return null;
  const Icone = v > 0 ? TrendingUp : v < 0 ? TrendingDown : Minus;
  const cor = v > 0 ? "text-ok-400" : v < 0 ? "text-danger-400" : "text-muted-foreground";
  return <span className={`inline-flex items-center gap-1 text-xs font-medium ${cor}`}>{v > 0 ? "+" : ""}{v}% <Icone className="h-3.5 w-3.5" /></span>;
}

type Mini = { tipo: "area" | "linha" | "barras"; dados: { v: number }[]; cor: string } | { tipo: "progresso"; valor: number; cor: string };

function Grafiquinho({ m }: { m: Mini }) {
  if (m.tipo === "progresso") {
    return (
      <div className="h-2 rounded-full bg-muted overflow-hidden mt-3" role="progressbar" aria-valuenow={m.valor} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, m.valor))}%`, background: m.cor }} />
      </div>
    );
  }
  return (
    <div className="h-10 -mx-3 -mb-3 sm:-mx-4 sm:-mb-4 mt-auto pt-2">
      <ResponsiveContainer width="100%" height="100%">
        {m.tipo === "barras" ? (
          <BarChart data={m.dados} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}><Bar dataKey="v" fill={m.cor} radius={[2, 2, 0, 0]} isAnimationActive={false} /></BarChart>
        ) : m.tipo === "linha" ? (
          <LineChart data={m.dados} margin={{ top: 4, right: 0, left: 0, bottom: 4 }}><Line type="monotone" dataKey="v" stroke={m.cor} strokeWidth={2} dot={false} isAnimationActive={false} /></LineChart>
        ) : (
          <AreaChart data={m.dados} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <Area type="monotone" dataKey="v" stroke={m.cor} strokeWidth={2} fill={m.cor} fillOpacity={0.16} isAnimationActive={false} />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

/** Indicador grande (os 4 de cima do Tabler): rótulo, período, valor, linha de apoio com variação e mini-gráfico */
export function Indicador({ rotulo, periodo, valor, apoio, variacao, mini, onClick }: {
  rotulo: string; periodo?: string; valor: string | number | undefined; apoio?: string; variacao?: number | null; mini?: Mini; onClick?: () => void;
}) {
  const carregando = valor === undefined;
  return (
    <button onClick={onClick} aria-busy={carregando}
      className="rounded-lg border border-border bg-card p-3 sm:p-4 text-left shadow-sm overflow-hidden flex flex-col min-w-0 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground truncate">{rotulo}</span>
        {periodo && <span className="hidden sm:inline text-[11px] text-muted-foreground shrink-0">{periodo}</span>}
      </div>
      {carregando ? <Skeleton width="50%" height={30} className="mt-2" /> : <p className="mt-1 text-2xl sm:text-3xl font-semibold text-foreground tabular-nums truncate">{valor}</p>}
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 min-h-[18px]">
        {apoio && <span className="text-xs text-muted-foreground line-clamp-2 min-w-0">{apoio}</span>}
        {!carregando && <span className="ml-auto shrink-0"><Variacao v={variacao ?? null} /></span>}
      </div>
      {mini && !carregando && <Grafiquinho m={mini} />}
    </button>
  );
}

/** Cartão pequeno do Tabler: ícone em quadrado colorido, número com rótulo e uma linha de apoio */
export function CartaoPequeno({ icone: Icone, cor, valor, rotulo, apoio, onClick }: { icone: LucideIcon; cor: string; valor: string | number | undefined; rotulo: string; apoio?: string; onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className="rounded-lg border border-border bg-card p-3 shadow-sm flex items-center gap-3 text-left min-w-0 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
      <span className="h-10 w-10 rounded-md flex items-center justify-center shrink-0" style={{ background: cor, color: "#0b1f17" }}><Icone className="h-5 w-5" /></span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground truncate">{valor === undefined ? "…" : valor} {rotulo}</span>
        {apoio && <span className="block text-xs text-muted-foreground truncate">{apoio}</span>}
      </span>
    </button>
  );
}

/** Linha dos 4 indicadores grandes, a partir do relatório de 30 dias */
export function IndicadoresTabler({ r, leadsHoje }: { r: any; leadsHoje: number | undefined }) {
  const [, navigate] = useLocation();
  const t = r?.total;
  const serie = useMemo(() => (r?.porDia ?? []).map((d: any) => ({ v: d.leads })), [r]);
  const semanas = useMemo(() => {
    const s = (r?.porDia ?? []) as { leads: number }[];
    const out: { v: number }[] = [];
    for (let i = 0; i < s.length; i += 3) out.push({ v: s.slice(i, i + 3).reduce((a, d) => a + d.leads, 0) });
    return out;
  }, [r]);
  const v15 = variacao15(r?.porDia);
  const qualif = pct(t?.completa ?? 0, t?.leads ?? 0);
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
      <Indicador rotulo="Leads" periodo="últimos 30 dias" valor={t ? t.leads : undefined} apoio={leadsHoje != null ? `${leadsHoje} hoje` : undefined}
        variacao={v15} mini={{ tipo: "area", dados: serie, cor: COR.menta }} onClick={() => navigate("/leads")} />
      <Indicador rotulo="Qualificação completa" periodo="30 dias" valor={t ? `${qualif}%` : undefined} apoio={t ? `${t.completa ?? 0} de ${t.leads ?? 0} responderam tudo` : undefined}
        mini={{ tipo: "progresso", valor: qualif, cor: COR.ouro }} onClick={() => navigate("/leads/funil")} />
      <Indicador rotulo="Leads quentes" periodo="30 dias" valor={t ? t.quentes ?? 0 : undefined} apoio={t ? `${pct(t.quentes ?? 0, t.leads ?? 0)}% dos leads · ${t.visitas ?? 0} querem visitar` : undefined}
        mini={{ tipo: "barras", dados: semanas, cor: COR.rosa }} onClick={() => navigate("/leads/funil")} />
      <Indicador rotulo="Custo por lead quente" periodo="30 dias" valor={t ? brl(t.custoPorQuente) : undefined} apoio={t ? (t.gasto ? `gasto ${brl(t.gasto)}` : "cadastre o gasto nas campanhas") : undefined}
        mini={{ tipo: "linha", dados: serie, cor: COR.azul }} onClick={() => navigate("/leads/relatorio")} />
    </div>
  );
}
