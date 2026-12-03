import { CheckCircle2, Info } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { brl } from "@shared/simulador";

/**
 * Portal da proprietária — "Seu dinheiro no empreendimento":
 * A) extrato em cascata: o que entrou, cada saída, o que está em caixa; o que ainda vai sair e o que é livre;
 * B) para onde vai cada entrada e cada parcela (comissão de 5%: metade na entrada, metade da 1ª à 4ª parcela), venda a venda.
 */
const COR = { seu: "#5fd3b4", corretor: "#5aa9e6", gestora: "#C9A84C", parcela: "#e8b4c1" };
const dataBr = (d: string) => d.slice(0, 10).split("-").reverse().join("/");

function Linha({ rotulo, valor, sinal, sub, forte }: { rotulo: React.ReactNode; valor: number; sinal?: "+" | "-"; sub?: string; forte?: boolean }) {
  const cor = sinal === "+" ? "text-ok-300" : sinal === "-" && valor > 0 ? "text-danger-300" : "";
  return (
    <div className={`flex items-baseline justify-between gap-3 py-2 ${forte ? "" : "border-b border-dashed border-border/70"}`}>
      <span className="min-w-0">
        <span className={forte ? "font-semibold" : ""}>{rotulo}</span>
        {sub && <span className="block text-xs text-muted-foreground">{sub}</span>}
      </span>
      <span className={`shrink-0 font-bold tabular-nums ${cor}`}>{sinal && valor > 0 ? `${sinal} ` : ""}{brl(valor)}</span>
    </div>
  );
}

function Total({ rotulo, valor, destaque }: { rotulo: string; valor: number; destaque?: "ok" | "neg" }) {
  const cor = valor < 0 ? "text-danger-300" : destaque === "ok" ? "text-ok-300" : "text-foreground";
  return (
    <div className="mt-1 flex items-baseline justify-between gap-3 border-t-2 border-[var(--rt-gold)] pt-2">
      <span className="font-semibold">{rotulo}</span>
      <span className={`text-2xl font-extrabold tabular-nums sm:text-3xl ${cor}`}>{valor < 0 ? `− ${brl(-valor)}` : brl(valor)}</span>
    </div>
  );
}

function Chip({ ok, sim, nao }: { ok: boolean; sim: string; nao: string }) {
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${ok ? "bg-ok-500/15 text-ok-300" : "bg-warn-500/15 text-warn-300"}`}>{ok ? sim : nao}</span>;
}

export default function ResumoDinheiroEmpreendedora() {
  const { data: r, isLoading } = trpc.empreendedor.resumoDinheiro.useQuery(undefined, { refetchInterval: 120_000 });
  if (isLoading) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  if (!r) return <p className="text-sm text-muted-foreground">Sem dados financeiros ainda.</p>;

  const corretores = r.saidas.filter(s => s.tipo === "corretor");
  const outras = r.saidas.filter(s => s.tipo === "despesa" || s.tipo === "devolucao_emprestimo");
  const v = r.aindaVaiSair;
  // Exemplo da regra com a primeira venda que tem entrada (valores reais dela)
  const ex = r.vendas.find(x => x.entrada > 0 && x.partes.some(p => p.naEntrada));
  const exEntrada = ex ? ex.partes.filter(p => p.naEntrada) : [];
  const exParcelas = ex ? ex.partes.filter(p => !p.naEntrada) : [];
  const comEntrada = ex ? exEntrada.reduce((t, p) => t + p.valor, 0) : 0;
  const corEntrada = ex ? exEntrada.reduce((t, p) => t + p.corretor, 0) : 0;
  const gesEntrada = ex ? exEntrada.reduce((t, p) => t + p.gestora, 0) : 0;
  const fica = ex ? Math.max(0, ex.entrada - comEntrada) : 0;
  const pct = (x: number) => (ex && ex.entrada ? `${Math.max(0, (x / ex.entrada) * 100)}%` : "0%");

  return (
    <section className="space-y-3">
      {/* A — extrato em cascata */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-1 font-semibold">O que aconteceu até hoje</h3>
          <Linha rotulo="Entrou" sinal="+" valor={r.entrou} sub={`Entradas ${brl(r.recebidoEntradas)}${r.recebidoParcelas ? ` + parcelas ${brl(r.recebidoParcelas)}` : ""}`} />
          {outras.map(s => (
            <Linha key={`${s.tipo}-${s.id}-${s.data}`} sinal="-" valor={s.valor} rotulo={`Saiu · ${s.descricao}`} sub={`${dataBr(s.data)} · ${s.categoria}${s.ciente ? " · você deu ciência" : ""}`} />
          ))}
          <Linha sinal="-" valor={r.saiuCorretor} rotulo="Saiu · comissão do corretor (2%)" sub={corretores.length ? `${corretores.length} repasse(s) ao corretor` : "nenhum repasse ainda"} />
          <Linha sinal="-" valor={r.saiuGestora} rotulo="Saiu · transferido à gestora (Romatec)" sub={r.saiuGestora ? "comissão de gestão já paga" : "nenhuma transferência"} />
          <Total rotulo="Em caixa agora" valor={r.emCaixa} />
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-1 font-semibold">O que ainda vai sair do caixa</h3>
            <Linha sinal="-" valor={v.gestoraDevida} rotulo="Comissão da gestora já devida" sub="parte dela (3%) das parcelas que os clientes já pagaram" />
            <Linha sinal="-" valor={v.corretorAPassar} rotulo="Comissão do corretor a repassar" sub="parte dele (2%) das parcelas que os clientes já pagaram" />
            {v.concessoesAPagar > 0 && <Linha sinal="-" valor={v.concessoesAPagar} rotulo="Comissão das concessões a pagar" sub="5% das chácaras concedidas" />}
            {v.pagoPorTerceiroEmAberto > 0 && <Linha sinal="-" valor={v.pagoPorTerceiroEmAberto} rotulo="A devolver a quem pagou despesas" sub="empréstimos para despesas do empreendimento" />}
            <Total rotulo="Livre para você" valor={r.livre} destaque="ok" />
            {r.livre < 0 && <p className="mt-1 text-xs text-muted-foreground">O que ainda vai sair passa do que está em caixa: a diferença é coberta com as próximas parcelas recebidas.</p>}
          </div>
          <div className={`flex gap-2 rounded-xl border p-3 text-sm ${r.saiuGestoraDasVendas === 0 ? "border-ok-500/40 bg-ok-500/10" : "border-border bg-card"}`}>
            {r.saiuGestoraDasVendas === 0 ? <CheckCircle2 className="h-5 w-5 shrink-0 text-ok-300" /> : <Info className="h-5 w-5 shrink-0 text-primary" />}
            <p>{r.saiuGestoraDasVendas === 0
              ? "Nenhum valor das entradas foi transferido para a gestora até agora. As saídas listadas acima são só os lançamentos registrados no sistema."
              : `Da comissão das vendas, a gestora já recebeu ${brl(r.saiuGestoraDasVendas)}. Cada pagamento está nas saídas listadas.`}</p>
          </div>
          {r.programado.total > 0 && (
            <p className="rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
              Ainda vai sair das próximas parcelas: <b className="text-foreground">{brl(r.programado.total)}</b> de comissão (corretor {brl(r.programado.corretor)} · gestora {brl(r.programado.gestora)}), à medida que os compradores pagarem.
            </p>
          )}
        </div>
      </div>

      {/* B — para onde vai cada entrada */}
      {ex && (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-semibold">Para onde vai cada entrada</h3>
            <p className="text-xs text-muted-foreground">Exemplo real: chácara {ex.lote}. A comissão é 5% do preço ({brl(ex.comissao)}): 2% do corretor e 3% da gestora. Metade sai da entrada e a outra metade das 4 primeiras parcelas.</p>
            <p className="mt-3 text-sm font-semibold">Na entrada de {brl(ex.entrada)}</p>
            <div className="my-2 flex h-7 overflow-hidden rounded-lg text-[11px] font-bold text-[#0b1f17]" role="img" aria-label={`Fica com você ${brl(fica)}, corretor ${brl(corEntrada)}, gestora ${brl(gesEntrada)}`}>
              <span className="flex items-center justify-center" style={{ width: pct(fica), background: COR.seu }}>{brl(fica)}</span>
              {corEntrada > 0 && <span className="flex items-center justify-center" style={{ width: pct(corEntrada), background: COR.corretor }} />}
              {gesEntrada > 0 && <span className="flex items-center justify-center" style={{ width: pct(gesEntrada), background: COR.gestora }} />}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: COR.seu }} />fica com você {brl(fica)}</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: COR.corretor }} />corretor {brl(corEntrada)}</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: COR.gestora }} />gestora {brl(gesEntrada)}</span>
            </div>
            {exParcelas.length > 0 && (
              <>
                <p className="mt-4 text-sm font-semibold">Nas parcelas</p>
                <p className="text-xs text-muted-foreground">Da 1ª à {exParcelas.length}ª parcela sai {brl(exParcelas[0].valor)} de comissão em cada (corretor {brl(exParcelas[0].corretor)} · gestora {brl(exParcelas[0].gestora)}). Da {exParcelas.length + 1}ª em diante, a parcela é toda sua.</p>
                <div className="mt-2 flex gap-1">
                  {exParcelas.map((p, i) => <span key={i} className="flex h-6 flex-1 items-center justify-center rounded text-[11px] font-bold text-[#0b1f17]" style={{ background: COR.parcela }}>{i + 1}ª</span>)}
                  <span className="flex h-6 flex-[2] items-center justify-center rounded text-[11px] font-bold text-[#0b1f17]" style={{ background: COR.seu }}>{exParcelas.length + 1}ª em diante: sua</span>
                </div>
              </>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-2 font-semibold">Venda a venda</h3>
            <ul className="space-y-2">
              {r.vendas.map(x => {
                const ent = x.partes.filter(p => p.naEntrada), par = x.partes.filter(p => !p.naEntrada);
                const entPago = ent.length > 0 && ent.every(p => p.clientePagou);
                return (
                  <li key={x.contratoId} className="rounded-lg border border-border/70 p-3 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <b>Chácara {x.lote}</b>
                      <span className="text-xs text-muted-foreground">entrada {brl(x.entrada)} · comissão {brl(x.comissao)}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-muted-foreground">Na entrada:</span>
                      {!entPago ? <span className="text-muted-foreground">cliente ainda não pagou</span> : <>
                        <Chip ok={ent.every(p => p.corretorPago)} sim="corretor pago" nao="corretor a repassar" />
                        <Chip ok={ent.every(p => p.gestoraPaga)} sim="gestora paga" nao="gestora: devida" />
                      </>}
                    </div>
                    {par.length > 0 && <p className="mt-1 text-xs text-muted-foreground">Nas parcelas: {par.filter(p => p.clientePagou).length} de {par.length} com comissão já descontada ({brl(par[0].valor)} cada)</p>}
                  </li>
                );
              })}
            </ul>
            {r.concessoes.length > 0 && (
              <div className="mt-3 border-t border-border pt-2 text-sm">
                <p className="mb-1 font-semibold">Concessões ({r.concessoes.length})</p>
                <ul className="space-y-1">
                  {r.concessoes.map((c, i) => (
                    <li key={i} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span>Chácara {c.lote} · comissão de 5% {brl(c.valor)}</span>
                      <Chip ok={c.situacao === "recebida"} sim="paga à gestora" nao="em aberto" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
