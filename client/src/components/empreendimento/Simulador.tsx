import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import MapaTematico from "@/components/empreendimento/MapaTematico";
import { AlternadorMapa, Mapa3DEmpreendimento } from "./Mapa3DEmpreendimento";
import EnviarWhatsAppModal from "@/components/EnviarWhatsAppModal";
import { exibirTelefoneBR } from "@shared/telefone";
import { brl, vencimento, type SeloLote } from "@shared/simulador";
import { CONDICOES, ROTULO_CONDICAO, tituloProposta, ROTULO_LINHA, cronograma, divisaoComissaoLancamento, planosDaCondicao, prazosDaCondicao, textoCondicao, type CondicaoPagamento, type PlanoCondicao } from "@shared/condicoesLancamento";
import type { LotePainel } from "@/components/empreendimento/PainelLote";
import { Calculator, Download, FileText, Link2, Send, X } from "lucide-react";
import { CODIGO_LOTE } from "@shared/lotes";
import { AcoesPdf } from "@/components/sistema/AcoesPdf";
import { copiarTexto } from "@/components/sistema/BotaoCopiar";

const m2 = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cel = (v: unknown) => { const s = v == null ? "" : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const num = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const SELO: Record<SeloLote, { rotulo: string; classe: string }> = {
  disponivel: { rotulo: "Disponível", classe: "bg-ok-500/15 text-ok-300 border-ok-500/40" },
  negociacao: { rotulo: "Reservado / em negociação", classe: "bg-warn-500/15 text-warn-300 border-warn-500/40" },
  vendido: { rotulo: "Vendido — sem proposta", classe: "bg-danger-500/20 text-danger-300 border-danger-500/50" },
  nao_comercializavel: { rotulo: "Não comercializável", classe: "bg-grafite-500/20 text-grafite-300 border-grafite-500/40" },
};

type Lote = LotePainel & { poligono: [number, number][] | null };

const hojeIso = () => new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);
const dataBr = (iso: string) => iso.split("-").reverse().join("/");

/**
 * Evolução mês a mês (entrada + Tabela Price) com os vencimentos a partir da data da venda (1º pagamento),
 * rolagem até a última parcela e exportação CSV.
 */
function Evolucao({ slug, codigo, entrada, prazo, onFechar }: { slug: string; codigo: string; entrada: number; prazo: number; onFechar: () => void }) {
  const { data, isLoading, error } = trpc.simulador.evolucao.useQuery({ slug, lote: codigo, entrada, prazo });
  const [dataVenda, setDataVenda] = useState(hojeIso);
  const valida = /^\d{4}-\d{2}-\d{2}$/.test(dataVenda);
  const venc = (mes: number) => (valida ? dataBr(vencimento(dataVenda, mes)) : "—");
  const rolagem = useRef<HTMLDivElement>(null);
  const ir = (onde: "inicio" | "fim") => rolagem.current?.scrollTo({ top: onde === "inicio" ? 0 : rolagem.current.scrollHeight, behavior: "smooth" });
  const exportar = () => {
    if (!data) return;
    const cab = ["Mês", "Vencimento", "Tipo", "Nº", "Parcela", "Juros", "Amortização", "Saldo devedor"];
    const linhas = data.linhas.map(l => [l.mes, venc(l.mes), l.tipo === "entrada" ? "Entrada" : "Saldo", l.numero, num(l.parcela), num(l.juros), num(l.amortizacao), num(l.saldoDevedor)]);
    const csv = "﻿" + [cab, ...linhas].map(r => r.map(cel).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `simulacao-${codigo}-${entrada}x-${prazo}m.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-4" onClick={e => { if (e.target === e.currentTarget) onFechar(); }}>
      <div role="dialog" aria-modal="true" className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-4">
          <p className="flex-1 min-w-[220px] font-semibold">Evolução — chácara {codigo}, entrada {entrada === 1 ? "à vista" : `${entrada}x`}, saldo {prazo}x</p>
          <Button size="sm" variant="outline" disabled={!data} onClick={exportar}><Download className="mr-1.5 h-4 w-4" /> CSV</Button>
          <button onClick={onFechar} aria-label="Fechar" className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex flex-wrap items-end gap-3 border-b border-border px-4 py-3 text-sm">
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">Data da venda (1º pagamento)</span>
            <input type="date" value={dataVenda} onChange={e => setDataVenda(e.target.value)} className="h-9 rounded-md border border-border bg-secondary px-2 text-sm" />
          </label>
          <p className="flex-1 min-w-[200px] text-xs text-muted-foreground">
            {entrada === 1 ? "Entrada à vista na data da venda" : `Entrada em ${entrada} parcelas mensais a partir da data da venda`}; saldo em {prazo} parcelas a partir do mês seguinte.
            {data ? ` Última parcela: ${venc(data.linhas[data.linhas.length - 1].mes)}.` : ""}
          </p>
          {data && data.linhas.length > 12 && (
            <div className="flex gap-1.5">
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => ir("inicio")}>Início</Button>
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => ir("fim")}>Última parcela</Button>
            </div>
          )}
        </div>
        {/* min-h-0: sem isso o flex não deixa a tabela rolar e as últimas linhas ficam cortadas */}
        <div ref={rolagem} className="min-h-0 flex-1 overflow-y-auto overflow-x-auto [scrollbar-gutter:stable]">
          {isLoading && <p className="p-4 text-sm text-muted-foreground">Calculando…</p>}
          {error && <p className="p-4 text-sm text-danger-400">{error.message}</p>}
          {data && (
            <table className="w-full text-xs tabular-nums">
              <thead className="sticky top-0 z-10 bg-secondary"><tr className="border-b border-border text-muted-foreground">
                {["Mês", "Vencimento", "Tipo", "Nº", "Parcela", "Juros", "Amortização", "Saldo devedor"].map(h => <th key={h} className="px-2 py-2 text-right font-medium first:text-left">{h}</th>)}
              </tr></thead>
              <tbody>
                {data.linhas.map((l, k) => (
                  <tr key={k} className={`border-b border-border/40 ${l.tipo === "entrada" ? "bg-secondary/30" : ""}`}>
                    <td className="px-2 py-1">{l.mes}</td>
                    <td className="px-2 py-1 text-right font-mono">{venc(l.mes)}</td>
                    <td className="px-2 py-1 text-right">{l.tipo === "entrada" ? "Entrada" : "Saldo"}</td>
                    <td className="px-2 py-1 text-right">{l.numero}</td>
                    <td className="px-2 py-1 text-right">{num(l.parcela)}</td>
                    <td className="px-2 py-1 text-right">{num(l.juros)}</td>
                    <td className="px-2 py-1 text-right">{num(l.amortizacao)}</td>
                    <td className="px-2 py-1 text-right">{num(l.saldoDevedor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

/** Cronograma dos planos de lançamento (A, B, C): mesma planilha da evolução, calculada aqui com shared/condicoesLancamento */
function CronogramaPlano({ codigo, plano, onFechar }: { codigo: string; plano: PlanoCondicao; onFechar: () => void }) {
  const linhas = useMemo(() => cronograma(plano), [plano]);
  const [dataVenda, setDataVenda] = useState(hojeIso);
  const valida = /^\d{4}-\d{2}-\d{2}$/.test(dataVenda);
  const venc = (mes: number) => (valida ? dataBr(vencimento(dataVenda, mes)) : "—");
  const exportar = () => {
    const cab = ["Mês", "Vencimento", "Tipo", "Nº", "Valor", "Juros", "Amortização", "Saldo devedor"];
    const ls = linhas.map(l => [l.mes, venc(l.mes), ROTULO_LINHA[l.tipo], `${l.numero}/${l.total}`, num(l.parcela), num(l.juros), num(l.amortizacao), num(l.saldoDevedor)]);
    const csv = "\ufeff" + [[`${ROTULO_CONDICAO[plano.condicao].titulo} — chácara ${codigo} — ${textoCondicao(plano)}`], cab, ...ls].map(r => r.map(cel).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `simulacao-${codigo}-plano-${plano.condicao}-${plano.prazo}m.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const cor = (t: string) => (t === "entrada" ? "bg-secondary/30" : t === "reforco" ? "bg-warn-500/10" : t === "complemento" ? "bg-info-500/10" : "");
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-4" onClick={e => { if (e.target === e.currentTarget) onFechar(); }}>
      <div role="dialog" aria-modal="true" className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-4">
          <p className="flex-1 min-w-[220px] font-semibold">Cronograma — chácara {codigo} · {ROTULO_CONDICAO[plano.condicao].titulo} · {plano.prazo}x</p>
          <Button size="sm" variant="outline" onClick={exportar}><Download className="mr-1.5 h-4 w-4" /> CSV</Button>
          <button onClick={onFechar} aria-label="Fechar" className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex flex-wrap items-end gap-3 border-b border-border px-4 py-3 text-sm">
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">Data da venda (entrada)</span>
            <input type="date" value={dataVenda} onChange={e => setDataVenda(e.target.value)} className="h-9 rounded-md border border-border bg-secondary px-2 text-sm" />
          </label>
          <p className="flex-1 min-w-[200px] text-xs text-muted-foreground">{textoCondicao(plano)}. Total a pagar {brl(plano.totalPago)}. Última parcela: {venc(linhas[linhas.length - 1].mes)}.</p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-auto [scrollbar-gutter:stable]">
          <table className="w-full text-xs tabular-nums">
            <thead className="sticky top-0 z-10 bg-secondary"><tr className="border-b border-border text-muted-foreground">
              {["Mês", "Vencimento", "Tipo", "Nº", "Valor", "Juros", "Amortização", "Saldo devedor"].map(h => <th key={h} className="px-2 py-2 text-right font-medium first:text-left">{h}</th>)}
            </tr></thead>
            <tbody>
              {linhas.map((l, k) => (
                <tr key={k} className={`border-b border-border/40 ${cor(l.tipo)}`}>
                  <td className="px-2 py-1">{l.mes}</td>
                  <td className="px-2 py-1 text-right font-mono">{venc(l.mes)}</td>
                  <td className="px-2 py-1 text-right">{ROTULO_LINHA[l.tipo]}</td>
                  <td className="px-2 py-1 text-right">{l.numero}/{l.total}</td>
                  <td className="px-2 py-1 text-right">{num(l.parcela)}</td>
                  <td className="px-2 py-1 text-right">{num(l.juros)}</td>
                  <td className="px-2 py-1 text-right">{num(l.amortizacao)}</td>
                  <td className="px-2 py-1 text-right">{num(l.saldoDevedor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/** Vincular a simulação a um lead do CRM (grava a simulação e leva o lead para "Proposta") */
function VincularLead({ salvando, onFechar, onVincular }: { salvando: boolean; onFechar: () => void; onVincular: (leadId: number) => void }) {
  const [busca, setBusca] = useState("");
  const { data: achados } = trpc.empreendimentosAdmin.buscarLeads.useQuery({ q: busca }, { enabled: busca.trim().length >= 2 });
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 p-4" onClick={e => { if (e.target === e.currentTarget) onFechar(); }}>
      <div role="dialog" aria-modal="true" className="w-full max-w-md space-y-2 rounded-2xl border border-border bg-card p-5">
        <p className="font-semibold">Vincular ao lead</p>
        <p className="text-xs text-muted-foreground">A simulação fica gravada no lead e ele vai para a etapa <b>Proposta</b> do funil (nunca volta etapa).</p>
        <input autoFocus value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar lead por nome ou telefone" className="h-9 w-full rounded-md border border-border bg-secondary px-2 text-sm" />
        <div className="max-h-60 divide-y divide-border overflow-auto rounded-md border border-border">
          {(achados ?? []).length === 0 && <p className="p-2 text-xs text-muted-foreground">{busca.trim().length >= 2 ? "Nenhum lead encontrado." : "Digite ao menos 2 letras ou dígitos."}</p>}
          {(achados ?? []).map(a => (
            <button key={a.id} disabled={salvando} onClick={() => onVincular(a.id)} className="block w-full px-2 py-1.5 text-left text-sm hover:bg-secondary/50">
              {a.nome || "Sem nome"} <span className="text-xs text-muted-foreground">· {a.phone}</span>
            </button>
          ))}
        </div>
        <div className="flex justify-end"><Button size="sm" variant="outline" onClick={onFechar}>Cancelar</Button></div>
      </div>
    </div>
  );
}

/** Aba Empreendimento › Simulador: preço do lote, entrada, planos do saldo, proposta e comissão */
/**
 * Todas as condições (chácara padrão do empreendimento): PDF com à vista, entrada de 30% (à vista ou parcelada, todos os
 * prazos) e Planos A, B e C, para o corretor mandar ao cliente antes da proposta exclusiva da chácara escolhida.
 */
function TodasAsCondicoes({ slug }: { slug: string }) {
  const { data } = trpc.condicoes.link.useQuery({ slug }, { staleTime: 10 * 60_000, retry: false });
  const [fone, setFone] = useState("");
  const texto = data ? `Olá! Seguem todas as condições de pagamento do ${data.nome} (chácara padrão), para você comparar com calma:\n${data.url}\n\nQuando escolher a chácara, eu te mando a proposta exclusiva dela.` : "";
  const whatsapp = () => {
    const d = fone.replace(/\D/g, "");
    const numero = d ? (d.length <= 11 ? `55${d}` : d) : "";
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  };
  const compartilhar = async () => {
    if (!data) return;
    try {
      if (navigator.share) { await navigator.share({ title: `Condições — ${data.nome}`, text: texto.split("\n")[0], url: data.url }); return; }
      if (await copiarTexto(texto)) toast.success("Mensagem com o link copiada");
    } catch { /* cancelado */ }
  };
  return (
    <div className="space-y-2 rounded-xl border border-primary/40 bg-primary/5 p-4">
      <div>
        <p className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-primary" /> Todas as condições — chácara padrão</p>
        <p className="text-xs text-muted-foreground">À vista, entrada de 30% (à vista ou parcelada, todos os prazos) e Planos A, B e C, num PDF só. Mande ao cliente primeiro; quando ele escolher a chácara, faça a proposta exclusiva abaixo.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <AcoesPdf compacto rotulo="PDF: baixar, enviar, link" url={`/api/condicoes/${slug}.pdf`} nomeArquivo={`CONDICOES-DE-PAGAMENTO-${slug.toUpperCase()}.pdf`} mensagem="Condições de pagamento — Condomínio de Chácaras Bom Jardims" />
        <input value={fone} onChange={e => setFone(e.target.value)} inputMode="tel" placeholder="WhatsApp do cliente" className="h-9 min-w-[180px] flex-1 rounded-md border border-border bg-background px-2 text-sm" />
        <Button size="sm" disabled={!data} onClick={whatsapp} className="bg-emerald-500 text-black hover:bg-emerald-400"><Send className="mr-1 h-4 w-4" /> Enviar no WhatsApp</Button>
        <Button size="sm" variant="outline" disabled={!data} onClick={compartilhar}><Link2 className="mr-1 h-4 w-4" /> Compartilhar</Button>
      </div>
    </div>
  );
}

export default function Simulador({ slug, lotes, ruas, perimetro, destinoSugerido }: {
  slug: string; lotes: Lote[]; ruas: any[]; perimetro?: [number, number][] | null; destinoSugerido?: string;
}) {
  const vendaveis = useMemo(() => lotes.filter(l => l.situacao !== "bloqueado").map(l => l.codigo).sort(), [lotes]);
  const [digitado, setDigitado] = useState("");
  const [codigo, setCodigo] = useState("");
  const [entrada, setEntrada] = useState(1);
  const [prazo, setPrazo] = useState(120);
  /** Forma de pagamento a que o cliente vai aderir: entrada 30% (padrão) ou planos de lançamento A, B, C */
  const [condicao, setCondicao] = useState<CondicaoPagamento>("padrao");
  const [modal, setModal] = useState<"evolucao" | "whatsapp" | "lead" | null>(null);

  const escolher = (c: string) => { const v = c.trim().toUpperCase(); setDigitado(v); if (CODIGO_LOTE.test(v)) setCodigo(v); };
  // Planos A, B e C: entrada única no ato — a comissão do quadro sai 100% no ato (como no contrato)
  const { data, error, isFetching } = trpc.simulador.simular.useQuery(
    { slug, lote: codigo, entrada: condicao === "padrao" ? entrada : 1 },
    { enabled: !!codigo, retry: false, placeholderData: prev => (prev && prev.lote.codigo === codigo ? prev : undefined) },
  );
  useEffect(() => {
    if (!data) return;
    const ps = prazosDaCondicao(condicao, data.condicoes);
    if (!ps.includes(prazo)) setPrazo(ps.includes(120) ? 120 : ps[ps.length - 1]);
  }, [data, prazo, condicao]);

  const salvar = trpc.simulador.salvar.useMutation({
    onSuccess: r => { toast.success(`Simulação vinculada ao lead${r.etapa === "proposta" ? " — lead em Proposta" : ""}`); setModal(null); },
    onError: e => toast.error(e.message),
  });
  const envio = trpc.simulador.enviarWhatsApp.useMutation({
    onSuccess: r => { toast.success(`Simulação enviada para ${exibirTelefoneBR(r.telefone)}`); setModal(null); },
    onError: e => toast.error(e.message),
  });

  const sel = lotes.find(l => l.codigo === codigo)?.id ?? null;
  const sim = data?.simulacao;
  const planosCond = useMemo(() => (sim && data && condicao !== "padrao" ? planosDaCondicao(sim.preco, condicao, data.condicoes) : []), [sim, data, condicao]);
  const planoCond = condicao === "padrao" ? null : planosCond.find(p => p.prazo === prazo) ?? null;
  const plano = condicao === "padrao" ? sim?.planos.find(p => p.prazo === prazo) : planoCond ?? undefined;
  const vendido = data?.lote.selo === "vendido";
  const urlProposta = `/api/simulador/proposta.pdf?slug=${encodeURIComponent(slug)}&lote=${encodeURIComponent(codigo)}&entrada=${condicao === "padrao" ? entrada : 1}&prazo=${prazo}&condicao=${condicao}`;
  const proposta = () => window.open(`/empreendimentos/${slug}/proposta?lote=${codigo}&entrada=${condicao === "padrao" ? entrada : 1}&prazo=${prazo}&condicao=${condicao}`, "_blank");

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_420px]">
      <div className="space-y-3">
        <TodasAsCondicoes slug={slug} />
        <div className="flex flex-wrap items-end gap-2 rounded-xl border border-border bg-card p-4">
          <label className="space-y-1 text-sm">
            <span className="block text-xs text-muted-foreground">Chácara (nº ou clique no mapa)</span>
            <input list="simulador-lotes" value={digitado} onChange={e => escolher(e.target.value)} placeholder="A01" maxLength={4}
              className="h-9 w-32 rounded-md border border-border bg-secondary px-2 text-sm" />
            <datalist id="simulador-lotes">{vendaveis.map(c => <option key={c} value={c} />)}</datalist>
          </label>
          {data && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold">Chácara {data.lote.codigo}</span>
              <span className="text-muted-foreground">{m2(data.lote.areaM2)} m²</span>
              <span className="font-semibold">{brl(data.simulacao.preco)}</span>
              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${SELO[data.lote.selo].classe}`}>{SELO[data.lote.selo].rotulo}</span>
            </div>
          )}
          {error && codigo && <p className="basis-full text-sm text-danger-400">{error.message}</p>}
        </div>
        <AlternadorMapa dois={<MapaTematico slug={slug} lotes={lotes} ruas={ruas} perimetro={perimetro} selecionado={sel}
          onSelecionar={id => { const l = lotes.find(x => x.id === id); if (l) escolher(l.codigo); }} compacto />}
          tres={() => <Mapa3DEmpreendimento slug={slug} lotes={lotes as any} perimetro={perimetro} selecionadoId={sel}
            onSelecionar={id => { const l = lotes.find(x => x.id === id); if (l) escolher(l.codigo); }} altura="min(60vh, 520px)" />} />
      </div>

      <div className="space-y-3">
        {!codigo && <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground"><Calculator className="mr-1 inline h-4 w-4" /> Escolha a chácara pelo número ou clicando no mapa.</p>}
        {sim && data && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ok-500/50 bg-ok-500/10 p-4">
              <div>
                <p className="text-xs font-semibold text-ok-400">À vista (total)</p>
                <p className="text-lg font-bold tabular-nums">À vista {brl(sim.avistaTotal.valor)} <span className="text-sm font-semibold text-ok-400">— economize {brl(sim.avistaTotal.desconto)}</span></p>
                <p className="text-[11px] text-muted-foreground">Preço cheio {brl(sim.preco)} pago de uma só vez, sem entrada nem parcelas.</p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-primary/40 bg-card p-4">
              <p className="text-sm font-semibold">Forma de pagamento <span className="font-normal text-muted-foreground">— a condição a que o cliente vai aderir</span></p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {CONDICOES.map(k => (
                  <button key={k} onClick={() => { setCondicao(k); setPrazo(k === "B" ? 180 : 120); }}
                    className={`rounded-lg border px-2 py-2 text-left text-xs ${condicao === k ? "border-primary bg-primary/15 text-foreground" : "border-border hover:bg-secondary/50"}`}>
                    <b className="block text-sm">{ROTULO_CONDICAO[k].curto}</b>
                    {k === "padrao" ? `${Math.round(data.condicoes.entradaPct * 100)}% = ${brl(sim.entrada30)}` : "entrada R$ 10 mil"}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">{ROTULO_CONDICAO[condicao].resumo}</p>
            </div>

            {condicao !== "padrao" && (
              <div className="space-y-2 rounded-xl border border-border bg-card p-4">
                <p className="text-sm font-semibold">{ROTULO_CONDICAO[condicao].titulo} · entrada {brl(planosCond[0]?.entradaAto ?? 10000)} no ato</p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {planosCond.map(p => (
                    <button key={p.prazo} onClick={() => setPrazo(p.prazo)}
                      className={`rounded-lg border p-2.5 text-left ${prazo === p.prazo ? "border-primary bg-primary/10" : "border-border hover:bg-secondary/40"}`}>
                      <p className="text-xs text-muted-foreground">{p.prazo} parcelas fixas de</p>
                      <p className="text-lg font-bold tabular-nums">{brl(p.parcela)}</p>
                      <p className="text-[11px] leading-snug text-muted-foreground">
                        {p.reforco && <>+ {p.reforco.qtd} reforço{p.reforco.qtd > 1 ? "s" : ""} anua{p.reforco.qtd > 1 ? "is" : "l"} de <b className="text-foreground">{brl(p.reforco.valor)}</b><br /></>}
                        {p.complemento && <>+ resto da entrada {p.complemento.qtd}× {brl(p.complemento.parcela)} sem juros (mensal inicial <b className="text-foreground">{brl(p.mensalInicial)}</b>)<br /></>}
                        Juros {brl(p.juros)} · Total pago <b className="text-foreground">{brl(p.totalPago)}</b>
                      </p>
                    </button>
                  ))}
                </div>
                {planoCond && <p className="rounded-lg bg-secondary/40 p-2 text-xs"><b>Escolhida:</b> {textoCondicao(planoCond)}</p>}
                <p className="text-[11px] text-muted-foreground">{data.textoJuros} · preço da chácara {brl(sim.preco)} (o mesmo da tabela)</p>
              </div>
            )}

            {condicao === "padrao" && (<>
            <div className={`space-y-2 rounded-xl border border-border bg-card p-4 ${isFetching ? "opacity-80" : ""}`}>
              <p className="text-sm font-semibold">Entrada ({Math.round(data.condicoes.entradaPct * 100)}% = {brl(sim.entrada30)})</p>
              <div className="flex flex-wrap gap-1.5">
                {data.opcoesEntrada.map(o => (
                  <button key={o.parcelas} onClick={() => setEntrada(o.parcelas)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs ${entrada === o.parcelas ? "border-primary bg-primary/15 text-foreground" : "border-border hover:bg-secondary/50"}`}>
                    {o.parcelas === 1 ? <>Entrada à vista <b>{brl(o.total)}</b> <span className="text-ok-400">(economize {brl(o.desconto)})</span></> : <>{o.parcelas}x de <b>{brl(o.valorParcela)}</b></>}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Entrada escolhida: <b className="text-foreground">{entrada === 1 ? `à vista ${brl(sim.entradaAvista)}` : `${entrada}x — total ${brl(sim.entrada30)}`}</b> · Saldo ({Math.round((1 - data.condicoes.entradaPct) * 100)}%): <b className="text-foreground">{brl(sim.saldo)}</b></p>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold">Saldo em parcelas fixas</p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {sim.planos.map(p => (
                  <button key={p.prazo} onClick={() => setPrazo(p.prazo)}
                    className={`rounded-lg border p-2.5 text-left ${prazo === p.prazo ? "border-primary bg-primary/10" : "border-border hover:bg-secondary/40"}`}>
                    <p className="text-xs text-muted-foreground">{p.prazo} parcelas fixas de</p>
                    <p className="text-lg font-bold tabular-nums">{brl(p.parcela)}</p>
                    <p className="text-[11px] leading-snug text-muted-foreground">Saldo {brl(p.totalSaldo)} · juros {brl(p.juros)}<br />Total pago <b className="text-foreground">{brl(p.totalPago)}</b></p>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">{data.textoJuros} · preço da chácara {brl(sim.preco)}</p>
            </div>
            </>)}

            {vendido && <p className="rounded-xl border border-danger-500/50 bg-danger-500/10 p-3 text-sm text-danger-300">Chácara vendida: simulação só para consulta, sem proposta, envio ou vínculo.</p>}
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="outline" onClick={() => setModal("evolucao")}>{condicao === "padrao" ? "Ver evolução" : "Ver cronograma"}</Button>
              {!vendido && plano && (
                <AcoesPdf compacto rotulo="Proposta PDF" url={urlProposta}
                  nomeArquivo={`PROPOSTA-${codigo}-${condicao === "padrao" ? "ENTRADA-30" : `PLANO-${condicao}`}-${prazo}X.pdf`}
                  mensagem={`${tituloProposta(condicao)} — Chácara ${codigo}, Condomínio de Chácaras Bom Jardims`} />
              )}
              <Button size="sm" variant="outline" disabled={vendido || !plano} className="border-[color:var(--c-25d366)]/40 text-[color:var(--c-1fa855)] hover:text-[color:var(--c-1fa855)]" onClick={() => setModal("whatsapp")}><Send className="mr-1 h-4 w-4" /> Enviar no WhatsApp</Button>
              <Button size="sm" variant="outline" disabled={vendido || !plano} onClick={() => setModal("lead")}><Link2 className="mr-1 h-4 w-4" /> Vincular ao lead</Button>
            </div>

            {data.comissao && (
              <div className="space-y-1.5 rounded-xl border border-border bg-card p-4 text-sm">
                <p className="font-semibold">Comissão (só administrador)</p>
                {([["Com corretor", data.comissao.comCorretor], ["Venda direta Romatec", data.comissao.vendaDireta]] as const).map(([rotulo, k]) => (
                  <div key={rotulo} className="rounded-lg border border-border p-2 text-xs">
                    <p className="font-semibold">{rotulo}: {brl(k.total)} ({(data.condicoes.comissaoTotalPct * 100).toLocaleString("pt-BR")}% do preço de tabela)</p>
                    <p>Corretor {brl(k.corretor)} · Romatec {brl(k.romatec)}</p>
                    <p className="text-muted-foreground">
                      {condicao !== "padrao" ? (d => <>Plano {condicao}: 50% no ato ({brl(d.ato.total)} — corretor {brl(d.ato.corretor)}, Romatec {brl(d.ato.romatec)}) + 4× {brl(d.parcelas[0].total)} da 1ª à 4ª parcela do saldo (corretor {brl(d.parcelas[0].corretor)}, Romatec {brl(d.parcelas[0].romatec)} cada)</>)(divisaoComissaoLancamento(k.total, k.corretor))
                        : entrada === 1 ? <>Sinal à vista: 100% no ato ({brl(k.no1oPagamento.total)})</>
                        : <>1º pagamento do sinal: {brl(k.no1oPagamento.total)} (corretor {brl(k.no1oPagamento.corretor)}, Romatec {brl(k.no1oPagamento.romatec)}), 2º pagamento: {brl(k.no2oPagamento.total)} (corretor {brl(k.no2oPagamento.corretor)}, Romatec {brl(k.no2oPagamento.romatec)})</>}
                    </p>
                  </div>
                ))}
                {data.comissaoAvistaTotal && (
                  <div className="rounded-lg border border-ok-500/40 p-2 text-xs">
                    <p className="font-semibold">À vista total ({brl(sim.avistaTotal.valor)}): {brl(data.comissaoAvistaTotal.comCorretor.total)} com corretor · {brl(data.comissaoAvistaTotal.vendaDireta.total)} venda direta</p>
                    <p>Corretor {brl(data.comissaoAvistaTotal.comCorretor.corretor)} · Romatec {brl(data.comissaoAvistaTotal.comCorretor.romatec)}</p>
                    <p className="text-muted-foreground">100% no ato, sobre o valor à vista (não parcela).</p>
                  </div>
                )}
              </div>
            )}
            {data.minhaComissao && (
              <div className="space-y-1 rounded-xl border border-border bg-card p-4 text-sm">
                <p className="font-semibold">Sua comissão nesta venda: {brl(data.minhaComissao.valor)} <span className="text-xs font-normal text-muted-foreground">({(data.minhaComissao.pct * 100).toLocaleString("pt-BR")}% do preço)</span></p>
                {condicao === "padrao" ? <>
                  {data.minhaComissao.pagamentos.map(p => <p key={p.quando} className="text-xs">{p.quando}: <b>{brl(p.valor)}</b></p>)}
                  <p className="text-[11px] text-muted-foreground">{data.minhaComissao.regra}</p>
                </> : (d => <>
                  <p className="text-xs">No ato (entrada de R$ 10 mil): <b>{brl(d.ato.corretor)}</b></p>
                  <p className="text-xs">1ª a 4ª parcela do saldo: <b>4× {brl(d.parcelas[0].corretor)}</b></p>
                  <p className="text-[11px] text-muted-foreground">Planos A, B e C: 50% no ato e o restante em 4 partes iguais, à medida que o cliente paga as 4 primeiras parcelas.</p>
                </>)(divisaoComissaoLancamento(data.minhaComissao.valor, data.minhaComissao.valor))}
                {data.minhaComissaoAvistaTotal && (
                  <p className="border-t border-border pt-1.5 text-xs">Se fechar à vista total ({brl(sim.avistaTotal.valor)}): <b>{brl(data.minhaComissaoAvistaTotal.valor)}</b>, 100% no ato.</p>
                )}
              </div>
            )}
            <p className="text-[11px] leading-snug text-muted-foreground">{data.avisoLegal}</p>
          </>
        )}
      </div>

      {modal === "evolucao" && codigo && condicao === "padrao" && <Evolucao slug={slug} codigo={codigo} entrada={entrada} prazo={prazo} onFechar={() => setModal(null)} />}
      {modal === "evolucao" && codigo && planoCond && <CronogramaPlano codigo={codigo} plano={planoCond} onFechar={() => setModal(null)} />}
      {modal === "whatsapp" && (
        <EnviarWhatsAppModal
          titulo={`Enviar a simulação da chácara ${codigo}`}
          descricao={planoCond ? `${ROTULO_CONDICAO[condicao].titulo}: ${textoCondicao(planoCond)} — só para o número que você digitar.` : `Preço, entrada ${entrada === 1 ? "à vista" : `em ${entrada}x`} e saldo em ${prazo}x fixas — só para o número que você digitar.`}
          sugestao={destinoSugerido}
          enviando={envio.isPending}
          onFechar={() => setModal(null)}
          onEnviar={destino => envio.mutate({ slug, lote: codigo, entrada, prazo, telefone: destino, condicao })}
        />
      )}
      {modal === "lead" && <VincularLead salvando={salvar.isPending} onFechar={() => setModal(null)} onVincular={leadId => salvar.mutate({ slug, lote: codigo, entrada, prazo, leadId, condicao })} />}
    </div>
  );
}
