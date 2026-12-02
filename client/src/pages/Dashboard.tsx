import { useMemo, useState, useEffect, lazy, Suspense, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { useRelatorio30, GraficoLeadsDia, DonutPagoOrganico, TopCampanhas, LeadsPorCanal, GaugeQualificacao, Cartao, COR } from "@/components/painel/PainelLeads";
import { CabecalhoPagina, CartaoPequeno, IndicadoresTabler } from "@/components/painel/PainelTabler";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Send, Settings, LogOut, WifiOff, TrendingUp, Building2, BarChart3, CheckCircle2, XCircle, RefreshCw, UserPlus, Flame, ChevronRight, MessageCircle, ExternalLink, Activity, Zap, Clock, Images } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { AtalhosPainel } from "@/components/painel/AtalhosPainel";
import { CabecalhoEmpreendimento } from "@/components/empreendimento/Vitrine";
import { Map as MapIcon } from "lucide-react";


const COLORS = {
  emerald: "#10b981",
  emeraldDark: "#059669",
  gold: "#f59e0b",
  red: "#ef4444",
  blue: "#3b82f6",
  purple: "#8b5cf6",
  cyan: "#06b6d4",
  pink: "#ec4899",
  muted: "#6b7280",
};

const CAMPAIGN_COLORS = [COLORS.emerald, COLORS.gold, COLORS.blue, COLORS.purple, COLORS.cyan, COLORS.pink];

/**
 * Componente de gráficos separado para isolar Recharts do DOM principal
 * e evitar o erro insertBefore durante re-renders
 */
function PerformanceCharts({ perfData }: { perfData: any }) {
  // Importar Recharts dinamicamente para evitar conflitos de DOM
  const [Recharts, setRecharts] = useState<any>(null);
  // ID único por instância para evitar conflito de IDs no SVG (bug insertBefore)
  const uid = useRef(`grad_${Math.random().toString(36).substring(2, 8)}`).current;

  useEffect(() => {
    import("recharts").then((mod) => {
      setRecharts(mod);
    });
  }, []);

  const last7Days = useMemo(() => {
    if (!perfData?.byDay) return [];
    return perfData.byDay.slice(-7).map((d: any) => ({
      ...d,
      label: new Date(d.date + "T12:00:00Z").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" }),
    }));
  }, [perfData?.byDay]);

  const last30Days = useMemo(() => {
    if (!perfData?.byDay) return [];
    return perfData.byDay.map((d: any) => ({
      ...d,
      label: new Date(d.date + "T12:00:00Z").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
    }));
  }, [perfData?.byDay]);

  const pieData = useMemo(() => {
    if (!perfData?.totals) return [];
    return [
      { name: "Enviadas", value: perfData.totals.sent, color: COLORS.emerald },
      { name: "Falhas", value: perfData.totals.failed, color: COLORS.red },
      { name: "Pendentes", value: perfData.totals.pending, color: COLORS.gold },
      { name: "Bloqueadas", value: perfData.totals.blocked, color: COLORS.muted },
    ].filter((d: any) => d.value > 0);
  }, [perfData?.totals]);

  const hourData = useMemo(() => {
    if (!perfData?.byHour) return [];
    return perfData.byHour.map((h: any) => ({
      ...h,
      label: `${String(h.hour).padStart(2, "0")}h`,
    }));
  }, [perfData?.byHour]);

  const byCampaign = perfData?.byCampaign || [];

  if (!Recharts) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-ok-500/30 border-t-ok-500 rounded-full animate-spin" />
      </div>
    );
  }

  const { ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip } = Recharts;

  const CustomTooltipContent = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "var(--c-1a1f2e)", border: "1px solid color-mix(in srgb, var(--c-10b981) 20%, transparent)", borderRadius: 8, padding: "6px 12px", boxShadow: "0 10px 25px color-mix(in srgb, var(--c-000000) 50%, transparent)" }}>
        <p style={{ fontSize: 11, color: "var(--c-9ca3af)", marginBottom: 4 }}>{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ fontSize: 13, fontWeight: 600, color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Gráficos - Linha 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="rounded-lg border border-border bg-card shadow-sm p-5">
          <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-ok-400" />
            Envios - Últimos 7 Dias
          </h3>
          <div className="h-[250px]">
            {last7Days.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={last7Days} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="label" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "#374151" }} />
                  <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "#374151" }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Bar dataKey="sent" name="Enviadas" fill={COLORS.emerald} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="failed" name="Falhas" fill={COLORS.red} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Sem dados</div>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card shadow-sm p-5">
          <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <Zap className="h-4 w-4 text-warn-400" />
            Distribuição de Status
          </h3>
          <div className="h-[250px] flex items-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }: any) => `${name}: ${value}`}
                    labelLine={{ stroke: "#6b7280" }}
                  >
                    {pieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full text-center text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Nenhum dado disponível ainda</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gráficos - Linha 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="rounded-lg border border-border bg-card shadow-sm p-5">
          <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-azul-400" />
            Evolução - Últimos 30 Dias
          </h3>
          <div className="h-[250px]">
            {last30Days.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={last30Days}>
                  <defs>
                    <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.emerald} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS.emerald} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="label" tick={{ fill: "#9ca3af", fontSize: 9 }} axisLine={{ stroke: "#374151" }} interval={4} />
                  <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "#374151" }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Area type="monotone" dataKey="sent" name="Enviadas" stroke={COLORS.emerald} fill={`url(#${uid})`} strokeWidth={2} />
                  <Line type="monotone" dataKey="failed" name="Falhas" stroke={COLORS.red} strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Sem dados</div>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card shadow-sm p-5">
          <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-roxo-400" />
            Distribuição por Hora do Dia
          </h3>
          <div className="h-[250px]">
            {hourData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="label" tick={{ fill: "#9ca3af", fontSize: 9 }} axisLine={{ stroke: "#374151" }} />
                  <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "#374151" }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Bar dataKey="count" name="Mensagens" fill={COLORS.purple} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Sem dados</div>
            )}
          </div>
        </div>
      </div>

      {/* Performance por Campanha */}
      <div className="rounded-lg border border-border bg-card shadow-sm p-5">
        <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-ok-400" />
          Performance por Campanha
        </h3>

        {byCampaign.length > 0 && (
          <div className="h-[200px] mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCampaign} layout="vertical" barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "#374151" }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "#374151" }} width={100} />
                <Tooltip content={<CustomTooltipContent />} />
                <Bar dataKey="sent" name="Enviadas" fill={COLORS.emerald} radius={[0, 4, 4, 0]} stackId="a" />
                <Bar dataKey="failed" name="Falhas" fill={COLORS.red} radius={[0, 4, 4, 0]} stackId="a" />
                <Bar dataKey="pending" name="Pendentes" fill={COLORS.gold} radius={[0, 4, 4, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {byCampaign.map((camp: any, idx: number) => (
            <div key={`camp-perf-${camp.id}`} className="p-4 rounded-xl bg-secondary/30 border border-border/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CAMPAIGN_COLORS[idx % CAMPAIGN_COLORS.length] }}
                  />
                  <h4 className="font-bold text-foreground text-sm">{camp.name}</h4>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  camp.status === "running"
                    ? "bg-ok-500/15 text-ok-400"
                    : "bg-cinza-500/15 text-muted-foreground"
                }`}>
                  {camp.status === "running" ? "ATIVA" : "PAUSADA"}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-secondary/50 mb-3 overflow-hidden">
                <div className="h-full flex">
                  <div
                    className="h-full bg-ok-500 transition"
                    style={{ width: `${camp.total > 0 ? (camp.sent / camp.total) * 100 : 0}%` }}
                  />
                  <div
                    className="h-full bg-danger-500 transition"
                    style={{ width: `${camp.total > 0 ? (camp.failed / camp.total) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center min-[420px]:grid-cols-4">
                <div>
                  <p className="text-lg font-bold text-ok-400">{camp.sent}</p>
                  <p className="text-[10px] text-muted-foreground">Enviadas</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-danger-400">{camp.failed}</p>
                  <p className="text-[10px] text-muted-foreground">Falhas</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-warn-400">{camp.pending}</p>
                  <p className="text-[10px] text-muted-foreground">Pendentes</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">{camp.successRate}%</p>
                  <p className="text-[10px] text-muted-foreground">Sucesso</p>
                </div>
              </div>

              <div className="mt-2 text-center">
                <span className="text-[10px] text-muted-foreground">
                  {camp.messagesPerHour} msgs/hora | {camp.total} contatos
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const ORIGEM_LABEL: Record<string, string> = {
  instagram_ads: "Anúncio Instagram/Facebook",
  instagram_dm: "Direct Instagram",
  instagram_bio: "Link da bio / landing",
  site: "Site",
  indicacao: "Indicação",
  whatsapp: "WhatsApp",
};

const SCORE_STYLE: Record<string, string> = {
  quente: "bg-danger-500/15 text-danger-300 border-danger-500/30",
  morno: "bg-warn-500/15 text-warn-300 border-warn-500/30",
  frio: "bg-info-500/15 text-info-300 border-info-500/30",
};

function timeAgo(date?: string | Date | null): string {
  if (!date) return "";
  const diff = Date.now() - new Date(date).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}

function isToday(date?: string | Date | null): boolean {
  if (!date) return false;
  const d = new Date(date);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

/** Status real do WhatsApp: discreto quando ok, com motivo e passos quando não */
function WhatsAppStatusPanel() {
  const [, navigate] = useLocation();
  const [force, setForce] = useState(false);
  const status = trpc.companyConfig.whatsappStatus.useQuery({ force }, { refetchInterval: 60000 });
  const testZApi = trpc.companyConfig.testZApiConnection.useMutation();

  const verificar = async () => {
    setForce(true);
    const r = await status.refetch();
    setForce(false);
    if (r.data?.state === "connected") {
      // Retoma o agendador se ele tinha sido pausado pela queda do Z-API
      const t = await testZApi.mutateAsync().catch(() => null);
      toast.success(t?.message?.includes("retomado") ? "WhatsApp conectado! Envios retomados." : "WhatsApp conectado!");
    } else if (r.data) {
      toast.error(r.data.title);
    }
  };

  const s = status.data;
  const checking = status.isFetching || testZApi.isPending;

  if (!s) {
    return (
      <div className="rounded-lg border border-border bg-card shadow-sm p-4 flex items-center gap-3 text-sm text-muted-foreground">
        <RefreshCw className="h-4 w-4 animate-spin" /> Verificando o WhatsApp…
      </div>
    );
  }

  if (s.state === "connected") {
    return (
      <div className="rounded-lg border border-border bg-card shadow-sm px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ok-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-ok-500" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ok-300">WhatsApp conectado</p>
            <p className="text-xs text-muted-foreground">Verificado {timeAgo(s.checkedAt)} · campanhas, bot e boas-vindas de leads funcionando</p>
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={verificar} disabled={checking} className="text-muted-foreground">
          <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} />
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-danger-500/40 bg-danger-950/40 p-5">
      <div className="flex flex-col md:flex-row md:items-start gap-4">
        <div className="p-2.5 rounded-lg bg-danger-500/20 self-start">
          <WifiOff className="h-6 w-6 text-danger-300" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-danger-200">{s.title}</p>
          <p className="text-sm text-danger-100/80 mt-0.5">{s.detail}</p>
          {s.steps.length > 0 && (
            <ol className="mt-3 space-y-1.5">
              {s.steps.map((step, i) => (
                <li key={i} className="flex gap-2 text-sm text-danger-50/90">
                  <span className="flex-shrink-0 h-5 w-5 rounded-full bg-danger-500/30 text-danger-100 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="text-xs text-danger-200/50 mt-3">Verificado {timeAgo(s.checkedAt)}</p>
        </div>
        <div className="flex flex-row flex-wrap md:flex-col gap-2 md:shrink-0">
          <Button size="sm" onClick={verificar} disabled={checking} className="bg-danger-600 hover:bg-danger-700 text-white">
            <RefreshCw className={`mr-1.5 h-4 w-4 ${checking ? "animate-spin" : ""}`} />
            {checking ? "Verificando..." : "Verificar agora"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate("/settings")} className="border-danger-400/40 text-danger-100 hover:bg-danger-500/20">
            <Settings className="mr-1.5 h-4 w-4" /> Configurações
          </Button>
          <Button size="sm" variant="outline" asChild className="border-danger-400/40 text-danger-100 hover:bg-danger-500/20">
            <a href="https://app.z-api.io" target="_blank" rel="noreferrer"><ExternalLink className="mr-1.5 h-4 w-4" /> Painel Z-API</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Admin: corretores com Cartão CRECI ausente/vencido ou certidão vencida/a vencer (some quando está tudo em dia) */
function CredenciaisPendentes() {
  const [, navigate] = useLocation();
  const { data } = trpc.equipe.credenciaisPendentes.useQuery(undefined, { staleTime: 5 * 60_000 });
  if (!data?.length) return null;
  return (
    <div className="rounded-xl border border-warn-500/40 bg-warn-500/10 p-4">
      <div className="mb-2 flex items-center gap-2">
        <p className="flex-1 text-sm font-semibold text-warn-200">Credenciais pendentes ({data.length})</p>
        <Button size="sm" variant="ghost" className="text-warn-200" onClick={() => navigate("/equipe")}>Equipe <ChevronRight className="ml-1 h-4 w-4" /></Button>
      </div>
      <ul className="space-y-1 text-sm">
        {data.map(p => (
          <li key={p.id} className="flex flex-wrap gap-x-2"><b className="text-foreground">{p.nome}</b><span className="text-warn-100/80">{p.pendencias.join(" · ")}</span></li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Cabeçalho do empreendimento no Painel do escritório — o mesmo dos portais do corretor e da empreendedora
 * (portal de entrada ao fundo, logo, cidade e disponíveis). Com mais de um empreendimento, abas para trocar.
 */
function CabecalhoPainel({ nomeUsuario }: { nomeUsuario: string }) {
  const [, navigate] = useLocation();
  const { data: emps } = trpc.empreendimentosAdmin.lista.useQuery(undefined, { staleTime: 60_000 });
  const lista = (emps ?? []).filter(e => e.acesso);
  const [slug, setSlug] = useState("");
  const emp = lista.find(e => e.slug === slug) ?? lista.find(e => e.slug === "bom-jardims") ?? lista[0];
  if (!emp) return null;
  return (
    <div className="space-y-2">
      {lista.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {lista.map(e => (
            <button key={e.slug} onClick={() => setSlug(e.slug)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs ${e.slug === emp.slug ? "border-[var(--rt-gold)] bg-[var(--rt-gold)]/15 text-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>{e.nome}</button>
          ))}
        </div>
      )}
      <CabecalhoEmpreendimento slug={emp.slug} nome={emp.nome} municipio={emp.municipio} uf={emp.uf} disponiveis={emp.disponiveis} nomeUsuario={nomeUsuario || undefined}
        acao={(
          <button onClick={() => navigate(`/empreendimentos/${emp.slug}`)}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--rt-gold)] px-5 py-3 text-sm font-bold text-black shadow-lg shadow-black/40 transition hover:brightness-110 active:scale-[0.98]">
            <MapIcon className="h-5 w-5" /> Mapa de vendas
          </button>
        )} />
    </div>
  );
}

export default function Dashboard() {
  // Abrir a conversa com o lead conta como atendido
  const abriuWhatsApp = trpc.crm.abriuWhatsApp.useMutation();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => window.location.href = "/",
  });

  const { data: contacts } = trpc.contacts.list.useQuery();
  const { data: properties } = trpc.properties.list.useQuery();
  const { data: campaigns } = trpc.campaigns.list.useQuery();
  const { data: config } = trpc.companyConfig.get.useQuery();
  const { data: leadsData } = trpc.leads.list.useQuery({ limit: 200 }, { refetchInterval: 60000 });
  const { data: rel } = useRelatorio30();
  const { data: perfData } = trpc.performance.getStats.useQuery(undefined, {
    refetchInterval: 30000,
  });

  // Manter dados estáveis para evitar re-render dos gráficos
  const [stablePerfData, setStablePerfData] = useState<any>(null);
  useEffect(() => {
    if (perfData) {
      setStablePerfData(perfData);
    }
  }, [perfData]);

  const activeCampaigns = campaigns?.filter((c: any) => c.status === "running").length || 0;
  const leads = leadsData?.leads ?? [];
  const leadsHoje = useMemo(() => leads.filter((l: any) => isToday(l.createdAt)).length, [leads]);
  const ultimosLeads = useMemo(
    () => [...leads].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6),
    [leads],
  );

  const totals = stablePerfData?.totals || { sent: 0, failed: 0, pending: 0, blocked: 0, successRate: 0, avgPerDay: 0, activeCampaigns: 0 };
  const hojeRaw = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const hoje = hojeRaw.charAt(0).toUpperCase() + hojeRaw.slice(1);
  const primeiroNome = (user?.name || "").split(" ")[0];

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-[1500px] mx-auto">
      {/* Cabeçalho da página no padrão Tabler: pré-título, título e ações */}
      <CabecalhoPagina
        pretitulo={`${primeiroNome ? `Olá, ${primeiroNome} · ` : ""}${hoje}`}
        titulo="Painel"
        sub={config?.companyName || "Romatec"}
        acoes={<>
          <Button size="sm" variant="outline" onClick={() => navigate("/leads/relatorio")}><BarChart3 className="mr-1.5 h-4 w-4" />Relatório</Button>
          <Button size="sm" onClick={() => navigate("/leads")}><UserPlus className="mr-1.5 h-4 w-4" />Leads</Button>
        </>}
      />

      {/* 4 indicadores com variação e mini-gráfico (primeira tela do celular) */}
      <IndicadoresTabler r={rel} leadsHoje={leadsData ? leadsHoje : undefined} />

      {/* 4 cartões pequenos com ícone em quadrado colorido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <CartaoPequeno icone={Flame} cor={COR.rosa} valor={leadsData ? leadsData.stats.quente ?? 0 : undefined} rotulo="leads quentes" apoio="prontos para o corretor" onClick={() => navigate("/leads")} />
        <CartaoPequeno icone={Users} cor={COR.azul} valor={contacts ? contacts.length : undefined} rotulo="clientes" apoio="na base de contatos" onClick={() => navigate("/contacts")} />
        <CartaoPequeno icone={Building2} cor={COR.ouro} valor={properties ? properties.length : undefined} rotulo="imóveis" apoio={`${activeCampaigns} em campanha ativa`} onClick={() => navigate("/properties")} />
        <CartaoPequeno icone={Send} cor={COR.menta} valor={stablePerfData ? totals.sent : undefined} rotulo="enviadas" apoio={`${totals.successRate}% de sucesso`} onClick={() => navigate("/campaigns")} />
      </div>

      <WhatsAppStatusPanel />

      {user?.role === "admin" && <CredenciaisPendentes />}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 min-w-0"><GraficoLeadsDia r={rel} /></div>
        <DonutPagoOrganico r={rel} />
      </div>

      <CabecalhoPainel nomeUsuario={primeiroNome} />

      <AtalhosPainel />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 min-w-0"><TopCampanhas r={rel} /></div>
        <GaugeQualificacao r={rel} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Últimos leads */}
        <Cartao
          className="xl:col-span-2"
          titulo="Últimos leads"
          acao={<button onClick={() => navigate("/leads")} className="text-xs text-primary flex items-center">Ver todos <ChevronRight className="h-3.5 w-3.5" /></button>}
        >
          {ultimosLeads.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nenhum lead ainda. Os cadastros do Instagram e das páginas aparecem aqui.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {ultimosLeads.map((l: any) => {
                const nome = l.contactName || l.nome || "Sem nome";
                const phone = String(l.phone || "").replace(/\D/g, "");
                return (
                  <li key={l.id} className="py-2.5 flex items-center gap-3">
                    <button onClick={() => navigate(`/leads/lead/${l.id}`)} className="flex flex-1 min-w-0 items-center gap-3 text-left">
                      <div className="h-9 w-9 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-bold shrink-0">{nome.charAt(0).toUpperCase()}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-foreground truncate">{nome}</p>
                          {l.score && <span className={`text-[10px] px-1.5 py-0.5 rounded border ${SCORE_STYLE[l.score] || ""}`}>{l.score}</span>}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{ORIGEM_LABEL[l.origem] || "WhatsApp"}{l.campanhaOrigem ? ` · ${l.campanhaOrigem}` : ""} · {timeAgo(l.createdAt)}</p>
                      </div>
                    </button>
                    {phone && (
                      <Button size="sm" variant="outline" asChild className="shrink-0 border-primary/30 text-primary hover:bg-primary/10">
                        <a href={`https://wa.me/${phone}`} onClick={() => abriuWhatsApp.mutate({ id: l.id })} target="_blank" rel="noreferrer" title={`Abrir conversa com ${nome} (conta como atendido)`}>
                          <MessageCircle className="h-4 w-4 md:mr-1.5" /><span className="hidden md:inline">WhatsApp</span>
                        </a>
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Cartao>
        <LeadsPorCanal r={rel} />
      </div>

        {/* Campanhas */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-ok-500/20">
                <BarChart3 className="h-5 w-5 text-ok-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Campanhas no WhatsApp</h2>
                <p className="text-xs text-muted-foreground">{activeCampaigns} ativa(s) · atualizado a cada 30 segundos</p>
              </div>
            </div>
            <Button size="sm" variant="ghost" onClick={() => navigate("/campaigns")} className="text-ok-300 hover:text-ok-200">
              Gerenciar <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="rounded-lg border border-border bg-card shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Enviadas</span>
                <Send className="h-4 w-4 text-ok-400" />
              </div>
              <p className="text-3xl font-bold text-ok-400">{totals.sent}</p>
              <p className="text-xs text-muted-foreground mt-1">com sucesso</p>
            </div>
            <div className="rounded-lg border border-border bg-card shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Taxa de sucesso</span>
                <CheckCircle2 className="h-4 w-4 text-ok-400" />
              </div>
              <p className="text-3xl font-bold text-ok-400">{totals.successRate}%</p>
              <p className="text-xs text-muted-foreground mt-1">de {totals.sent + totals.failed} tentativas</p>
            </div>
            <div className="rounded-lg border border-border bg-card shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Média por dia</span>
                <TrendingUp className="h-4 w-4 text-warn-400" />
              </div>
              <p className="text-3xl font-bold text-warn-400">{totals.avgPerDay}</p>
              <p className="text-xs text-muted-foreground mt-1">últimos 7 dias</p>
            </div>
            <div className="rounded-lg border border-border bg-card shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Falhas</span>
                <XCircle className="h-4 w-4 text-danger-400" />
              </div>
              <p className="text-3xl font-bold text-danger-400">{totals.failed}</p>
              <p className="text-xs text-muted-foreground mt-1">{totals.blocked} bloqueada(s)</p>
            </div>
          </div>

          {stablePerfData ? (
            <PerformanceCharts perfData={stablePerfData} />
          ) : (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="w-10 h-10 border-4 border-ok-500/30 border-t-ok-500 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Carregando gráficos…</p>
              </div>
            </div>
          )}
        </div>

      <div className="text-center pb-2">
        <span className="text-xs text-muted-foreground/40 select-none">Romatec CRM v{__APP_VERSION__}</span>
      </div>
    </div>
  );
}
