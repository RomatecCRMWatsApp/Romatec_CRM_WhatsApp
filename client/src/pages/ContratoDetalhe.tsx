import { useState } from "react";
import { NaturezaConcessao } from "@/components/contratos/NaturezaConcessao";
import { ComissaoBeneficiario } from "@/components/contratos/ComissaoBeneficiario";
import { AutorizacaoProprietaria } from "@/components/contratos/AutorizacaoProprietaria";
import { ROTULO_CONDICAO, type CondicaoPagamento } from "@shared/condicoesLancamento";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { AlertTriangle, Ban, CheckCircle2, Copy, Download, FileSignature, FileText, Loader2, Pencil, Receipt, RefreshCw, Send, ShieldAlert, Trash2, Upload, XCircle } from "lucide-react";
import { EditarContrato, ExcluirContrato, LiberarVendaAntesRegistro } from "@/components/contratos/EditarContrato";
import { trpc } from "@/lib/trpc";
import { perfilDe } from "@shared/equipe";
import { useAuth } from "@/_core/hooks/useAuth";
import PageHeader from "@/components/PageHeader";
import CompensarPagamento from "@/components/contratos/CompensarPagamento";
import { Button } from "@/components/ui/button";
import { copiarTexto } from "@/components/sistema/BotaoCopiar";
import BotaoSegurar from "@/components/sistema/BotaoSegurar";
import { AcoesPdf } from "@/components/sistema/AcoesPdf";
import { LinhaDoTempo } from "@/components/contratos/LinhaDoTempo";
import { VencimentosCarne } from "@/components/contratos/VencimentosCarne";
import { sel } from "@/components/cadastro/campos";
import { brl } from "@shared/simulador";
import { maskPhone } from "@shared/masks";
import { SeloStatus } from "./Contratos";
import PainelAssinaturas from "@/components/contratos/PainelAssinaturas";
import ConfirmarCancelamento from "@/components/contratos/ConfirmarCancelamento";
import CarteirinhasContrato from "@/components/contratos/Carteirinhas";
import { AnexosContrato } from "@/components/contratos/Anexos";
import RenegociacaoContrato from "@/components/contratos/Renegociacao";
import RegistroCartorio from "@/components/contratos/RegistroCartorio";
import SimuladorCbsIbs from "@/components/contratos/SimuladorCbsIbs";

const br = (iso?: string | null) => (iso ? String(iso).slice(0, 10).split("-").reverse().join("/") : "—");
const ROTULO_TIPO: Record<string, string> = { entrada: "Entrada", saldo: "Saldo", avista: "À vista", antecipacao: "Antecipação", renegociacao: "Renegociação", reforco: "Reforço anual", complemento: "Compl. entrada", comissao: "Comissão" };
const STATUS_COB: Record<string, [string, string]> = {
  prevista: ["Prevista", "text-muted-foreground"], emitida: ["Emitida", "text-info-400"], vencida: ["Vencida", "text-danger-400"],
  paga: ["Paga", "text-ok-400"], cancelada: ["Cancelada", "text-muted-foreground line-through"], estornada: ["Estornada", "text-warn-400"],
};
/** Rótulos dos campos que faltam (tags do modelo) — o que não estiver aqui aparece como a própria tag */
const ROTULO_CAMPO: Record<string, string> = {
  pag_recebedor_configurado: "Conta de recebimento (Asaas) do empreendimento",
  emp_matricula_empreendimento: "Matrícula do empreendimento", emp_registro_parcelamento: "Registro do parcelamento", emp_registro_data: "Data do registro",
  emp_aprovacao_numero: "Nº da aprovação municipal", emp_aprovacao_data: "Data da aprovação", emp_lei_municipal: "Lei municipal",
  emp_li_numero: "Nº da Licença de Instalação", emp_li_data: "Data da LI", emp_obras_termo_final: "Termo final das obras", emp_associacao_registro: "Registro da associação",
  emp_trt_rt: "TRT do responsável técnico", rom_creci_pj: "CRECI PJ da Romatec", corr_creci: "CRECI do corretor", corr_creci_validade: "Validade da carteira CRECI",
  corr_certidao_codigo: "Nº da certidão de regularidade", comp_endereco: "Endereço do comprador", conj_nome: "Nome do cônjuge", conj_cpf: "CPF do cônjuge",
  conj_regime_bens: "Regime de bens", plano_saldo_venc1: "1º vencimento do saldo",
};

/** Abre um PDF/arquivo do servidor numa aba nova (rotas com login de sessão) */
const abrir = (url: string) => window.open(url, "_blank", "noopener");

async function postPdf(url: string): Promise<void> {
  const r = await fetch(url, { method: "POST", credentials: "include" });
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error(j.mensagem || j.erro || `Falha (${r.status})`);
  }
  const blob = await r.blob();
  window.open(URL.createObjectURL(blob), "_blank", "noopener");
}

function Linha({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return <p className="flex justify-between gap-3 border-b border-border/50 py-1 text-sm"><span className="text-muted-foreground">{rotulo}</span><b className="text-right">{valor}</b></p>;
}

export default function ContratoDetalhe() {
  const { id: idStr } = useParams<{ id: string }>();
  const id = Number(idStr);
  const [, navigate] = useLocation();
  const [aba, setAba] = useState<"contrato" | "assinaturas" | "financeiro">("contrato");
  const [bloco, setBloco] = useState<string>("1");
  const [ocupado, setOcupado] = useState<string | null>(null);
  type Modal = { tipo: "contrato" } | { tipo: "solicitar" } | { tipo: "recusar"; solicitacaoId: number } | { tipo: "cobranca"; id: number; rotulo: string } | { tipo: "recibo"; id: number; numero: string };
  const [modal, setModal] = useState<Modal | null>(null);
  // ?editar=1 (botão Editar da lista): já abre a edição
  const [editando, setEditando] = useState(() => new URLSearchParams(window.location.search).get("editar") === "1");
  const [excluindo, setExcluindo] = useState(false);
  const [liberandoPlanta, setLiberandoPlanta] = useState(false);
  const utils = trpc.useUtils();
  const { data: d, isLoading, error, refetch: refetchDetalhe } = trpc.contratos.detalhe.useQuery({ id }, { enabled: id > 0 });
  const [verificando, setVerificando] = useState(false);
  const verificarDeNovo = async () => {
    setVerificando(true);
    try {
      const r = await refetchDetalhe();
      const g: any = (r.data as any)?.gate;
      if (g?.definitivo && !(g.definitivo.bloqueios?.length || g.definitivo.faltantes?.length)) toast.success("Tudo certo: o definitivo está liberado");
      else toast.info("Conferido de novo — ainda há pendência (veja a lista)");
    } catch { toast.error("Não foi possível conferir agora"); } finally { setVerificando(false); }
  };
  const recarregar = () => utils.contratos.detalhe.invalidate({ id });
  const gerar = trpc.contratos.gerar.useMutation({
    onSuccess: (r, v) => { toast.success(`${v.alvo === "minuta" ? "Minuta" : "Definitivo"} gerado (versão ${r.versao})`); recarregar(); abrir(`/api/contratos/${id}/versoes/${r.versao}.pdf`); },
    onError: e => toast.error(e.message),
  });
  const assinado = trpc.contratos.registrarAssinado.useMutation({ onSuccess: r => { toast.success(`Contrato ativo — ${r.cobrancas} parcelas no plano de cobrança`); recarregar(); }, onError: e => toast.error(e.message) });
  const fechar = () => { setModal(null); recarregar(); };
  const cancelar = trpc.contratos.cancelar.useMutation({
    onSuccess: r => {
      toast.success(r.jaCancelado ? "Contrato já estava cancelado" : `Contrato cancelado${r.loteLiberado ? " · chácara liberada" : ""}${r.cobrancasCanceladas ? ` · ${r.cobrancasCanceladas} cobrança(s) futura(s) cancelada(s)` : ""}`);
      if (r.falhasAsaas) toast.error(`${r.falhasAsaas} cobrança(s) não foram canceladas no Asaas — tente de novo pela aba Financeiro`);
      fechar();
    },
    onError: e => toast.error(e.message),
  });
  const solicitar = trpc.contratos.solicitarCancelamento.useMutation({ onSuccess: () => { toast.success("Pedido enviado ao administrador"); fechar(); }, onError: e => toast.error(e.message) });
  const recusar = trpc.contratos.recusarSolicitacao.useMutation({ onSuccess: () => { toast.success("Pedido recusado"); fechar(); }, onError: e => toast.error(e.message) });
  const cancelarCob = trpc.contratos.cancelarCobranca.useMutation({ onSuccess: () => { toast.success("Cobrança cancelada"); fechar(); }, onError: e => toast.error(e.message) });
  const cancelarRec = trpc.contratos.cancelarRecibo.useMutation({ onSuccess: () => { toast.success("Recibo cancelado"); fechar(); }, onError: e => toast.error(e.message) });
  const emitir = trpc.contratos.emitirCarne.useMutation({ onSuccess: r => { toast.success(`${r.emitidas} cobranças emitidas no Asaas`); recarregar(); }, onError: e => toast.error(e.message) });
  const entradaNoAto = trpc.contratos.entradaNoAto.useMutation({
    onSuccess: r => { toast.success(r.paga ? "Entrada marcada como paga no ato: não vira boleto" : "Entrada volta a ser emitida no Asaas"); recarregar(); },
    onError: e => toast.error(e.message),
  });
  const link = trpc.contratos.linkComprador.useMutation({
    onSuccess: async r => { if (await copiarTexto(r.url)) toast.success("Link copiado (vale 7 dias)"); else toast.message(r.url); },
    onError: e => toast.error(e.message),
  });

  if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Carregando…</p>;
  if (error || !d) return <p className="p-6 text-sm text-danger-400">{error?.message ?? "Contrato não encontrado"}</p>;
  const c = d.contrato, p = d.plano as any, f = d.financeiro;
  const gate = d.gate as any;
  const definitivoOk = gate?.definitivo?.ok;
  const encerrado = ["ativo", "quitado", "distratado", "cancelado", "assinado"].includes(c.status);
  const pendentes = d.solicitacoes.filter(x => x.status === "pendente");
  const pedidoAberto = pendentes.length > 0;

  const enviarAssinado = () => {
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = "application/pdf";
    inp.onchange = async () => {
      const arq = inp.files?.[0];
      if (!arq) return;
      if (arq.size > 20 * 1024 * 1024) { toast.error("PDF acima de 20 MB"); return; }
      const b64 = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(arq); });
      if (confirm(`Ativar o contrato ${c.numero} com o PDF assinado "${arq.name}"? A chácara passa a vendida e o plano de cobrança é gravado.`)) assinado.mutate({ id, pdfBase64: b64 });
    };
    inp.click();
  };
  const acao = async (chave: string, f: () => Promise<void>) => { setOcupado(chave); try { await f(); } catch (e: any) { toast.error(e.message); } finally { setOcupado(null); } };

  return (
    <div>
      <PageHeader icone={FileSignature} titulo={`Contrato ${c.numero}`} voltar={{ rotulo: "Contratos", onClick: () => navigate("/contratos") }}
        acoes={<div className="flex flex-wrap items-start gap-2">
          {["assinado", "ativo", "quitado"].includes(c.status) && (
            <AcoesPdf compacto rotulo="Via assinada (cliente e arquivo)" url={`/api/contratos/${id}/via-assinada.pdf`} nomeArquivo={`CONTRATO-${c.numero}-VIA-ASSINADA.pdf`}
              mensagem={`Contrato ${c.numero} (Chácara ${c.loteCodigo}) — via assinada, com o manifesto das assinaturas`} />
          )}
          {["assinado", "ativo", "quitado"].includes(c.status) && (
            <AcoesPdf compacto rotulo="Via para imprimir (rápida)" url={`/api/contratos/${id}/via-assinada.pdf?impressao=1`} nomeArquivo={`CONTRATO-${c.numero}-VIA-ASSINADA-IMPRESSAO.pdf`}
              mensagem={`Contrato ${c.numero} — via assinada para imprimir`} />
          )}
          {(d.comprador as any)?.id && <Button size="sm" variant="outline" onClick={() => navigate(`/clientes/comprador/${(d.comprador as any).id}`)}>Ficha do cliente</Button>}
        </div>}
        subtitulo={<span className="inline-flex flex-wrap items-center gap-2"><SeloStatus status={c.status} /> {c.empreendimento} · Chácara {c.loteCodigo} · {d.comprador?.nome ?? "—"}</span>} />
      <div className="mx-auto max-w-[1400px] space-y-4 px-4 pb-10 md:px-6">
        <div className="flex gap-2 border-b border-border">
          {(["contrato", "assinaturas", "financeiro"] as const).map(a => (
            <button key={a} onClick={() => setAba(a)} className={`-mb-px border-b-2 px-3 py-2 text-sm ${aba === a ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {a === "contrato" ? "Contrato" : a === "assinaturas" ? "Assinaturas" : "Financeiro"}
            </button>
          ))}
        </div>

        {d.pode.cancelar && p?.modalidade === "financiado" && !p?.concessao && <AutorizacaoProprietaria contratoId={id} />}
        {p?.concessao && <ConcessaoComissao contratoId={id} concessao={p.concessao} valorRef={Number(p.preco_avista ?? 0)} cancelado={["cancelado", "distratado"].includes(c.status)} assinado={["assinado", "ativo", "quitado"].includes(c.status)} />}
        {d.cancelamento && (
          <p className="rounded-lg border border-danger-500/40 bg-danger-500/10 p-3 text-sm text-danger-200">
            Contrato cancelado em {new Date(d.cancelamento.em as any).toLocaleString("pt-BR")} pelo administrador. Motivo: {d.cancelamento.motivo}. O histórico e as versões continuam guardados.
          </p>
        )}
        {pendentes.map(x => (
          <div key={x.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-warn-500/40 bg-warn-500/10 p-3 text-sm text-warn-100">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <span className="flex-1"><b>Pedido de cancelamento</b> de {x.solicitante} em {new Date(x.criadoEm as any).toLocaleString("pt-BR")} — motivo: {x.motivo}</span>
            {d.pode.cancelar ? <>
              <Button size="sm" variant="destructive" onClick={() => setModal({ tipo: "contrato" })}>Cancelar com minha senha</Button>
              <Button size="sm" variant="outline" onClick={() => setModal({ tipo: "recusar", solicitacaoId: x.id })}>Recusar</Button>
            </> : <span className="text-xs">Aguardando o administrador</span>}
          </div>
        ))}

        {aba === "contrato" && (
          <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Plano, observações e linha do tempo</h2>
                <LinhaDoTempo contratoId={id} comResumo />
              </section>
              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Documento</h2>
                {/* Por que o "Gerar definitivo" está travado: as pendências, aqui mesmo (no celular a lista ao lado fica no fim) */}
                {d.pode.definitivo && !encerrado && gate?.definitivo && !definitivoOk && (
                  <div className="mb-2 space-y-1 rounded-md border border-danger-500/30 bg-danger-500/5 p-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-danger-300">"Gerar definitivo" travado até resolver:</p>
                      <Button size="sm" variant="outline" disabled={verificando} onClick={verificarDeNovo} title="Corrigiu o cadastro em outra tela? Confere de novo sem recarregar a página">
                        {verificando ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <RefreshCw className="mr-1 h-3 w-3" />} Verificar de novo
                      </Button>
                    </div>
                    {(gate.definitivo.bloqueios ?? []).map((b: string) => <p key={b} className="text-danger-300">• {b}</p>)}
                    {(gate.definitivo.faltantes ?? []).map((x: string) => <p key={x} className="text-muted-foreground">• Falta: {ROTULO_CAMPO[x] ?? x}</p>)}
                  </div>
                )}
                {gate?.erro && <p className="mb-2 text-xs text-danger-400">Não foi possível conferir as pendências: {gate.erro}</p>}
                {(d as any).registro && !(d as any).registro.registrado && (
                  <p className={`mb-2 rounded-md p-2 text-xs ${(d as any).registro.vendaAntesLiberada ? "bg-primary/10 text-primary" : "bg-warn-400/10 text-warn-300"}`}>
                    {(d as any).registro.vendaAntesLiberada
                      ? `Venda na planta liberada (parcelamento ainda não registrado${(d as any).registro.protocolo ? `, protocolo ${(d as any).registro.protocolo}` : ""}${(d as any).registro.prazoDias ? `, prazo ${(d as any).registro.prazoDias} dias` : ""}): o definitivo sai com a Cláusula 2.2 de venda antes do registro.`
                      : "Parcelamento ainda não registrado: o definitivo fica travado até o administrador liberar a venda antes do registro (botão abaixo)."}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" disabled={encerrado || gerar.isPending} onClick={() => gerar.mutate({ id, alvo: "minuta" })}>
                    {gerar.isPending && gerar.variables?.alvo === "minuta" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} Gerar minuta
                  </Button>
                  {d.pode.definitivo && (
                    <Button disabled={encerrado || !definitivoOk || gerar.isPending} onClick={() => gerar.mutate({ id, alvo: "definitivo" })}
                      title={definitivoOk ? "" : "Bloqueado — veja a lista ao lado"}>
                      {gerar.isPending && gerar.variables?.alvo === "definitivo" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSignature className="h-4 w-4" />} Gerar definitivo
                    </Button>
                  )}
                  {/* Parcelamento ainda não registrado: o administrador libera a venda na planta para gerar o definitivo */}
                  {d.pode.cancelar && !encerrado && (d as any).registro && !(d as any).registro.registrado && !(d as any).registro.vendaAntesLiberada && (
                    <Button variant="outline" className="border-warn-400 text-warn-300" onClick={() => setLiberandoPlanta(true)}>Liberar venda antes do registro</Button>
                  )}
                  {d.pode.definitivo && ["apto_assinatura", "em_assinatura", "assinado"].includes(c.status) && (
                    <Button variant="outline" disabled={assinado.isPending} onClick={enviarAssinado}><Upload className="h-4 w-4" /> Registrar contrato assinado</Button>
                  )}
                  {d.pode.cancelar && (
                    <AcoesPdf compacto rotulo="Comissão Romatec (interno)" url={`/api/contratos/${id}/comissao-romatec.pdf`} nomeArquivo={`COMISSAO-ROMATEC-${c.numero}.pdf`} mensagem={`Comissão Romatec — contrato ${c.numero}`} />
                  )}
                  {/* Só o administrador (o servidor confere o perfil e a senha) */}
                  {d.pode.cancelar && !["cancelado", "distratado"].includes(c.status) && (
                    <Button variant="outline" onClick={() => setEditando(true)}><Pencil className="h-4 w-4" /> Editar contrato</Button>
                  )}
                </div>
                {/* Ações de perigo afastadas da principal (Fitts): ficam recolhidas no fim */}
                {(d.pode.cancelar || d.pode.solicitarCancelamento) && (
                  <details className="mt-3 rounded-lg border border-danger-500/30 p-2">
                    <summary className="min-h-11 cursor-pointer select-none px-1 py-2 text-sm text-danger-400">Cancelar ou excluir este contrato</summary>
                    <div className="mt-2 flex flex-wrap gap-2">
                  {d.pode.cancelar && !["cancelado", "distratado"].includes(c.status) && (
                    <Button variant="outline" className="text-danger-400" onClick={() => setModal({ tipo: "contrato" })}><XCircle className="h-4 w-4" /> Cancelar contrato</Button>
                  )}
                  {d.pode.cancelar && (
                    <Button variant="outline" className="text-danger-400" onClick={() => setExcluindo(true)}><Trash2 className="h-4 w-4" /> Excluir contrato</Button>
                  )}
                  {d.pode.solicitarCancelamento && (
                    <Button variant="outline" className="text-danger-400" disabled={pedidoAberto} onClick={() => setModal({ tipo: "solicitar" })}
                      title={pedidoAberto ? "Já existe um pedido aguardando o administrador" : ""}>
                      <Ban className="h-4 w-4" /> Solicitar cancelamento do contrato
                    </Button>
                  )}
                    </div>
                  </details>
                )}
                <p className="mt-2 text-xs text-muted-foreground">A geração leva alguns segundos (contrato + 6 anexos). Cada geração vira uma versão nova; nenhuma é sobrescrita.</p>
              </section>
              {d.financeiro && <RegistroCartorio contratoId={id} statusContrato={c.status} />}

              <CarteirinhasContrato id={id} status={c.status} dependentes={d.dependentes}
                podeEditar={d.pode.definitivo || d.pode.solicitarCancelamento || d.pode.cancelar} onMudou={recarregar} />

              <AnexosContrato contratoId={id} casado={!!d.conjuge} dependentes={d.dependentes.map((x: any) => ({ id: x.id, nome: x.nome }))} />

              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Versões</h2>
                {!d.versoes.length && <p className="text-sm text-muted-foreground">Nenhuma versão gerada ainda.</p>}
                <div className="divide-y divide-border/50">
                  {d.versoes.map(v => (
                    <div key={v.versao} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                      <b>v{v.versao}</b>
                      <span className="text-muted-foreground">{v.etapa === "gerado:minuta" ? "Minuta" : v.etapa === "manuscrito" ? "Assinado (PDF enviado)" : v.etapa === "gerado" ? "Definitivo" : v.etapa}</span>
                      <span className="text-xs text-muted-foreground">{new Date(v.criadoEm as any).toLocaleString("pt-BR")} · {(v.bytes / 1024 / 1024).toFixed(1)} MB</span>
                      <span className="hidden font-mono text-[10px] text-muted-foreground md:inline" title="SHA-256">{v.sha256.slice(0, 16)}…</span>
                      <div className="ml-auto"><AcoesPdf compacto url={`/api/contratos/${id}/versoes/${v.versao}.pdf`} nomeArquivo={`CONTRATO-${c.numero}-v${v.versao}.pdf`} mensagem={`Contrato ${c.numero} (chácara ${c.loteCodigo}) — versão ${v.versao}`} /></div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-2">
                {[["Comprador", d.comprador], ["Cônjuge", d.conjuge]].filter(([, x]) => x).map(([t, x]: any) => (
                  <div key={t} className="rounded-xl border border-border bg-card p-4">
                    <h2 className="mb-2 text-sm font-semibold">{t}</h2>
                    <Linha rotulo="Nome" valor={x.nome} />
                    {x.tipo === "PJ"
                      ? <Linha rotulo="CNPJ" valor={String(x.cpfCnpj).replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")} />
                      : <Linha rotulo="CPF" valor={String(x.cpfCnpj).replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")} />}
                    {x.tipo === "PJ" && (x.socios ?? []).map((s: any, i: number) => (
                      <Linha key={s.cpfCnpj ?? i} rotulo={`Sócio ${i + 1}`} valor={`${s.nome} — CPF ${String(s.cpfCnpj).replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}`} />
                    ))}
                    {x.telefone1 && <Linha rotulo="Telefone" valor={maskPhone(String(x.telefone1))} />}
                    {x.email && <Linha rotulo="E-mail" valor={x.email} />}
                    {x.cidade && <Linha rotulo="Cidade" valor={`${x.cidade}/${x.uf ?? ""}`} />}
                  </div>
                ))}
              </section>
            </div>

            <aside className="space-y-4">
              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Plano</h2>
                <Linha rotulo="Preço de tabela" valor={brl(p.preco_tabela)} />
                {p.modalidade === "avista" ? <Linha rotulo="À vista" valor={`${brl(p.total_pagar)} em ${br(p.avista_vencimento)}`} /> : <>
                  {p.condicao && p.condicao !== "padrao" && <Linha rotulo="Condição" valor={ROTULO_CONDICAO[p.condicao as CondicaoPagamento]?.titulo ?? p.condicao} />}
                  <Linha rotulo="Entrada" valor={`${p.entrada_qtd}× ${brl(p.entrada_parcela)}`} />
                  {p.entrada_venc1 ? <Linha rotulo="Vencimento da entrada" valor={br(p.entrada_venc1)} /> : null}
                  {p.complemento_qtd ? <Linha rotulo="Resto da entrada" valor={`${p.complemento_qtd}× ${brl(p.complemento_parcela)} sem juros${p.complemento_modo === "sequencial" ? " · antes do financiamento" : p.complemento_modo === "unificado" ? " · boleto único com a parcela" : ""}`} /> : null}
                  <Linha rotulo="Saldo" valor={`${p.saldo_qtd}× ${brl(p.saldo_parcela)}`} />
                  {p.reforco_qtd ? <Linha rotulo="Reforço anual" valor={`${p.reforco_qtd}× ${brl(p.reforco_valor)}`} /> : null}
                  <Linha rotulo="1º do saldo" valor={br(p.saldo_venc1)} />
                  <Linha rotulo="Total a pagar" valor={brl(p.total_pagar)} />
                </>}
                <Linha rotulo="Código de verificação" valor={<span className="font-mono text-xs">{c.codigoVerificacao}</span>} />
              </section>
              {d.pode.cancelar && <SimuladorCbsIbs contratoId={id} valorSugerido={Number(p?.modalidade === "avista" ? p?.preco_avista ?? p?.total_pagar : p?.preco_tabela) || null} />}
              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Para o contrato definitivo</h2>
                {gate?.erro && <p className="text-xs text-danger-400">{gate.erro}</p>}
                {gate?.definitivo && (definitivoOk
                  ? <p className="flex items-center gap-2 text-sm text-ok-400"><CheckCircle2 className="h-4 w-4" /> Tudo pronto para o definitivo</p>
                  : <div className="space-y-2 text-xs">
                    {gate.definitivo.bloqueios.map((b: string) => <p key={b} className="flex gap-2 text-danger-300"><AlertTriangle className="h-4 w-4 shrink-0" />{b}</p>)}
                    {d.pode.cancelar && gate.definitivo.bloqueios.some((b: string) => b.startsWith("Parcelamento não registrado")) && (
                      <Button size="sm" variant="outline" onClick={() => setLiberandoPlanta(true)}>Liberar venda antes do registro (venda na planta)</Button>
                    )}
                    {!!gate.definitivo.faltantes.length && <>
                      <p className="text-muted-foreground">Campos a preencher ({gate.definitivo.faltantes.length}):</p>
                      <ul className="list-disc pl-5 text-muted-foreground">{gate.definitivo.faltantes.map((x: string) => <li key={x}>{ROTULO_CAMPO[x] ?? x}</li>)}</ul>
                    </>}
                  </div>)}
              </section>
            </aside>
          </div>
        )}

        {aba === "assinaturas" && <PainelAssinaturas id={id} status={c.status} podeEnviar={d.pode.definitivo} />}

        {aba === "financeiro" && (
          !f ? <p className="text-sm text-muted-foreground">O financeiro do contrato é com o administrador e a secretaria.</p> : (
            <div className="space-y-4">
              {!f.asaasConfigurado && (
                <p className="rounded-lg border border-warn-500/40 bg-warn-500/10 p-3 text-sm text-warn-200">
                  Cobrança desligada: a chave do Asaas deste empreendimento ainda não foi configurada. Nada é emitido, cobrado nem enviado ao cliente.
                </p>
              )}
              {!f.cobrancas.length && (
                <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                  O plano de cobranças é gravado quando o contrato fica ativo (assinado). Status atual: {c.status}.
                  {f.emissaoAuto ? " Com a emissão automática ligada, o carnê 1 (entrada e primeiras parcelas) sai no Asaas na hora da assinatura." : ""}
                </p>
              )}
              {d.pode.cobranca && (() => {
                // A entrada (1ª parcela do plano) ainda sem boleto: dá para marcar que foi paga no ato
                const primeira = [...f.cobrancas].sort((a: any, b: any) => String(a.vencimento).localeCompare(String(b.vencimento)))[0];
                const travada = !!primeira && primeira.status !== "prevista";
                return (
                  <section className="rounded-xl border border-border bg-card p-4 text-sm">
                    <label className={`flex items-start gap-3 ${travada ? "opacity-60" : "cursor-pointer"}`}>
                      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--rt-gold)]" checked={f.entradaPagaNoAto} disabled={travada || entradaNoAto.isPending}
                        onChange={e => entradaNoAto.mutate({ id, paga: e.target.checked })} />
                      <span>
                        <b>Entrada paga no ato da assinatura</b> (dinheiro, Pix direto ou maquininha): a entrada não vira boleto no Asaas.
                        <span className="block text-xs text-muted-foreground">
                          {travada ? "A entrada já foi emitida ou paga; para mudar, cancele a cobrança dela." : "Depois, registre o pagamento da entrada na lista de parcelas (pagamento manual), para sair o recibo."}
                        </span>
                      </span>
                    </label>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Emissão automática no Asaas: <b className={f.emissaoAuto ? "text-ok-400" : ""}>{f.emissaoAuto ? "ligada" : "desligada"}</b>
                      {f.emissaoAuto ? " (carnê 1 na assinatura e o próximo 45 dias antes)" : " — ligue em Financeiro › Cobrança automática, ou use o botão Emitir no Asaas"}.
                    </p>
                  </section>
                );
              })()}
              {d.pode.cobranca && !!f.cobrancas.length && ["ativo", "assinado"].includes(c.status) && (
                <VencimentosCarne contratoId={id} diaAtual={(c as any).diaVencimento ?? null} onAplicado={recarregar} />
              )}
              <section className="flex flex-wrap items-end gap-2 rounded-xl border border-border bg-card p-4">
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">Carnê
                  <select className={`${sel} w-56`} value={bloco} onChange={e => setBloco(e.target.value)}>
                    {Array.from({ length: f.blocos }, (_, i) => <option key={i} value={String(i + 1)}>Carnê {i + 1} de {f.blocos} (12 parcelas)</option>)}
                    <option value="completo">Carnê completo (todas as parcelas)</option>
                  </select>
                </label>
                {f.cobrancas.length > 0 && <AcoesPdf compacto rotulo="Carnê" url={`/api/financeiro/contratos/${id}/carne-v2.pdf?bloco=${bloco}`} nomeArquivo={`CARNE-${c.numero}-${bloco}.pdf`} mensagem={`Carnê de pagamento — contrato ${c.numero}, chácara ${c.loteCodigo}`} />}
                {f.cobrancas.length > 0 && <AcoesPdf compacto rotulo="Carnê p/ imprimir (livreto)" url={`/api/financeiro/contratos/${id}/carne-livreto.pdf?bloco=${bloco}`} nomeArquivo={`CARNE-LIVRETO-${c.numero}-${bloco}.pdf`} mensagem={`Carnê para imprimir — contrato ${c.numero}`} />}
                {d.pode.cobranca && c.status === "ativo" && bloco !== "completo" && (
                  <BotaoSegurar perigo={false} icone={<Send className="h-4 w-4" />} rotulo="Emitir no Asaas" rotuloFeito="Emitido" disabled={!f.asaasConfigurado || emitir.isPending}
                    titulo={f.asaasConfigurado ? `Emitir no Asaas as cobranças do carnê ${bloco}? O cliente passa a poder pagar por elas.` : "Asaas não configurado"}
                    onConfirmar={() => emitir.mutateAsync({ id, bloco: Number(bloco) }).then(() => true, () => false)} />
                )}
                <Button variant="outline" disabled={!f.cobrancas.length || link.isPending} onClick={() => link.mutate({ id, bloco: bloco === "completo" ? "completo" : Number(bloco) })}><Copy className="h-4 w-4" /> Link do carnê p/ o comprador</Button>
                <Button variant="outline" onClick={() => abrir(`/api/financeiro/contratos/${id}/plano.xlsx`)}><Download className="h-4 w-4" /> Plano completo (XLSX)</Button>
              </section>

              {!!f.cobrancas.length && ["ativo", "assinado"].includes(c.status) && (
                <RenegociacaoContrato contratoId={id} cobrancas={f.cobrancas} taxaContrato={Number(p?.taxa_am ?? 0)} admin={!!d.pode.cancelar} />
              )}

              {!!f.cobrancas.length && (
                <section className="overflow-x-auto rounded-xl border border-border bg-card">
                  <table className="w-full min-w-[820px] text-sm">
                    <thead className="bg-secondary/40 text-left text-xs text-muted-foreground">
                      <tr><th className="p-2">Parcela</th><th className="p-2">Vencimento</th><th className="p-2 text-right">Valor</th><th className="p-2">Situação</th><th className="p-2">Pagamento</th><th className="p-2 text-right">Ações</th></tr>
                    </thead>
                    <tbody>
                      {f.cobrancas.map((x: any) => {
                        const [rot, cor] = STATUS_COB[x.status] ?? [x.status, ""];
                        return (
                          <tr key={x.id} className="border-t border-border/50">
                            <td className="p-2">{ROTULO_TIPO[x.tipo] ?? x.tipo} {x.numero}/{x.total}{x.forma === "cartao" && <span className="ml-1 rounded bg-azul-500/15 px-1.5 py-0.5 text-[10px] text-azul-300">cartão</span>}</td>
                            <td className="p-2">{br(x.vencimento)}{x.valorOriginal != null && <span className="ml-1 text-[10px] text-warn-400">2ª via</span>}</td>
                            <td className="p-2 text-right">{brl(x.valor)}</td>
                            <td className={`p-2 ${cor}`}>
                              {rot}{x.acoes.vencida && ` · ${x.acoes.atraso} dias`}
                              {x.acoes.negociacao && <span className="ml-2 rounded bg-danger-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-danger-300">Negociação</span>}
                            </td>
                            <td className="p-2 text-xs">{x.pagoEm ? `${br(x.pagoEm)} · ${brl(x.valorPago ?? x.valor)}` : "—"}{x.reciboNumero && <span className="block text-muted-foreground">{x.reciboNumero}{x.reciboCancelado && <b className="ml-1 text-danger-400">CANCELADO</b>}{x.reciboErro ? <span title={x.reciboErro}> · ⚠️ WhatsApp: ver</span> : x.reciboEnviado ? " · ✅ avisado no WhatsApp" : ""}</span>}</td>
                            <td className="p-2">
                              <div className="flex justify-end gap-1">
                                {x.acoes.cartao && x.linkCartao && (
                                  <Button size="sm" variant="outline" asChild title="Link de pagamento no cartão de crédito (Asaas) — envie ao comprador">
                                    <a href={x.linkCartao} target="_blank" rel="noopener noreferrer">Pagar no cartão</a>
                                  </Button>
                                )}
                                {x.acoes.boleto && <AcoesPdf compacto rotulo="Boleto" url={`/api/financeiro/cobrancas/${x.id}/boleto-a4.pdf`} nomeArquivo={`BOLETO-${c.numero}-${x.numero}-${x.total}.pdf`} mensagem={`Boleto ${x.numero}/${x.total} — contrato ${c.numero}, chácara ${c.loteCodigo}`} />}
                                {x.acoes.segundaVia && d.pode.cobranca && (
                                  <Button size="sm" variant="outline" disabled={ocupado === `2v${x.id}`} onClick={() => acao(`2v${x.id}`, async () => { await postPdf(`/api/financeiro/cobrancas/${x.id}/segunda-via`); recarregar(); })}>
                                    {ocupado === `2v${x.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : null} 2ª via
                                  </Button>
                                )}
                                {x.acoes.recibo && x.reciboId && <AcoesPdf compacto rotulo="Recibo" url={`/api/financeiro/recibos/${x.reciboId}.pdf`} nomeArquivo={`RECIBO-${x.reciboNumero ?? x.reciboId}.pdf`} mensagem={`Recibo de pagamento — parcela ${x.numero}/${x.total}, contrato ${c.numero}`} />}
                                {d.pode.cancelar && ["prevista", "emitida", "vencida"].includes(x.status) && (
                                  <Button size="sm" variant="ghost" className="text-danger-400" title="Cancelar esta cobrança (só administrador, com senha)"
                                    onClick={() => setModal({ tipo: "cobranca", id: x.id, rotulo: `${ROTULO_TIPO[x.tipo] ?? x.tipo} ${x.numero}/${x.total}` })}><XCircle className="h-3 w-3" /></Button>
                                )}
                                {d.pode.cancelar && x.reciboId && !x.reciboCancelado && (
                                  <Button size="sm" variant="ghost" className="text-danger-400" title="Cancelar o recibo (só administrador, com senha)"
                                    onClick={() => setModal({ tipo: "recibo", id: x.reciboId, numero: x.reciboNumero })}><Ban className="h-3 w-3" /></Button>
                                )}
                                {x.status === "paga" && d.pode.cobranca && <CompensarPagamento origem={x} cobrancas={f.cobrancas} onFeito={recarregar} />}
                                {x.acoes.recibo && x.reciboId && d.pode.cobranca && (
                                  <Button size="sm" variant="ghost" title="Reenviar a confirmação e o recibo no WhatsApp" disabled={ocupado === `rr${x.id}`}
                                    onClick={() => acao(`rr${x.id}`, async () => {
                                      const r = await fetch(`/api/financeiro/recibos/${x.reciboId}/reenviar`, { method: "POST", credentials: "include" }).then(r => r.json());
                                      r.enviado ? toast.success("Confirmação e recibo reenviados no WhatsApp") : toast.error(r.erro ?? "Não enviado");
                                      recarregar();
                                    })}><RefreshCw className="h-3 w-3" /></Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </section>
              )}

              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Declarações anuais de quitação (Lei 12.007/2009)</h2>
                {!f.declaracoes.length && <p className="text-sm text-muted-foreground">Emitidas automaticamente no 2º dia útil de maio, referentes ao ano anterior.</p>}
                <div className="flex flex-wrap gap-2">
                  {f.declaracoes.sort((a: any, b: any) => b.ano - a.ano).map((x: any) => x.status === "emitida"
                    ? <AcoesPdf key={x.ano} compacto rotulo={`${x.ano}${x.valorTotal != null ? ` · ${brl(x.valorTotal)}` : ""}`} url={`/api/financeiro/contratos/${id}/declaracao/${x.ano}.pdf`} nomeArquivo={`DECLARACAO-QUITACAO-${x.ano}-${c.numero}.pdf`} mensagem={`Declaração anual de quitação ${x.ano} — contrato ${c.numero}`} />
                    : <span key={x.ano} className="rounded-lg border border-danger-500/40 px-2 py-1 text-xs text-danger-300">{x.ano}: {x.motivo ?? "retida — débito em aberto"}</span>)}
                </div>
              </section>
            </div>
          )
        )}
      </div>

      {d.pode.cancelar && <EditarContrato aberto={editando} onFechar={() => setEditando(false)} onSalvo={recarregar} contrato={c as any} comprador={d.comprador} conjuge={d.conjuge} plano={d.plano} />}
      {d.pode.cancelar && <LiberarVendaAntesRegistro aberto={liberandoPlanta} onFechar={() => setLiberandoPlanta(false)} onFeito={recarregar} contratoId={id} />}
      {d.pode.cancelar && <ExcluirContrato aberto={excluindo} onFechar={() => setExcluindo(false)} onExcluido={() => { setExcluindo(false); navigate("/contratos"); }} contrato={c as any} />}
      <ConfirmarCancelamento aberto={modal?.tipo === "contrato"} onFechar={() => setModal(null)} comSenha pendente={cancelar.isPending}
        titulo={`Cancelar o contrato ${c.numero}`} rotuloBotao="Cancelar contrato" motivoInicial={pendentes[0]?.motivo ?? ""}
        descricao={<>
          <p>O contrato fica <b>cancelado</b> (não é apagado), a <b>Chácara {c.loteCodigo}</b> volta a ficar disponível e as <b>cobranças futuras não pagas</b> são canceladas{f?.asaasConfigurado ? " no Asaas" : ""}.</p>
          {["ativo", "quitado"].includes(c.status) && <p className="mt-2 text-warn-300">Contrato ativo: parcelas já pagas e vencidas ficam registradas para o acerto do distrato (Lei 6.766, art. 32-A).</p>}
        </>}
        onConfirmar={(motivo, senha) => cancelar.mutate({ id, motivo, senha })} />
      <ConfirmarCancelamento aberto={modal?.tipo === "solicitar"} onFechar={() => setModal(null)} comSenha={false} pendente={solicitar.isPending}
        titulo="Solicitar cancelamento do contrato" rotuloBotao="Enviar pedido"
        descricao={<p>O pedido vai para o administrador (sininho e celular) com o nº do contrato, o comprador e o motivo. Só ele pode cancelar.</p>}
        onConfirmar={motivo => solicitar.mutate({ id, motivo })} />
      <ConfirmarCancelamento aberto={modal?.tipo === "recusar"} onFechar={() => setModal(null)} comSenha pendente={recusar.isPending}
        titulo="Recusar o pedido de cancelamento" rotuloBotao="Recusar pedido"
        descricao={<p>O contrato continua valendo. Escreva a resposta para quem pediu.</p>}
        onConfirmar={(resposta, senha) => { if (modal?.tipo === "recusar") recusar.mutate({ solicitacaoId: modal.solicitacaoId, resposta, senha }); }} />
      <ConfirmarCancelamento aberto={modal?.tipo === "cobranca"} onFechar={() => setModal(null)} comSenha pendente={cancelarCob.isPending}
        titulo={`Cancelar a cobrança ${modal?.tipo === "cobranca" ? modal.rotulo : ""}`} rotuloBotao="Cancelar cobrança"
        descricao={<p>A cobrança é cancelada{f?.asaasConfigurado ? " no Asaas" : ""} e deixa de valer para o cliente. Parcela paga não se cancela.</p>}
        onConfirmar={(motivo, senha) => { if (modal?.tipo === "cobranca") cancelarCob.mutate({ cobrancaId: modal.id, motivo, senha }); }} />
      <ConfirmarCancelamento aberto={modal?.tipo === "recibo"} onFechar={() => setModal(null)} comSenha pendente={cancelarRec.isPending}
        titulo={`Cancelar o recibo ${modal?.tipo === "recibo" ? modal.numero : ""}`} rotuloBotao="Cancelar recibo"
        descricao={<p>O recibo não é apagado: a verificação pública passa a mostrar "cancelado" e a ação fica na auditoria.</p>}
        onConfirmar={(motivo, senha) => { if (modal?.tipo === "recibo") cancelarRec.mutate({ reciboId: modal.id, motivo, senha }); }} />
    </div>
  );
}

/** Contrato de concessão da proprietária: comissão de gestão a receber, com vencimento editável (só o administrador) */
function ConcessaoComissao({ contratoId, concessao, valorRef, cancelado, assinado }: { contratoId: number; concessao: any; valorRef: number; cancelado: boolean; assinado: boolean }) {
  const { user } = useAuth();
  const admin = perfilDe(user as any) === "admin";
  const utils = trpc.useUtils();
  const [venc, setVenc] = useState<string>(concessao.comissaoVencimento ?? "");
  const [forma, setForma] = useState<string>(concessao.comissaoPrazo ?? "");
  const [natureza, setNatureza] = useState<"liberalidade" | "acordo">(concessao.natureza === "acordo" ? "acordo" : "liberalidade");
  const [acordo, setAcordo] = useState<string>(concessao.acordo ?? "");
  const salvarNatureza = trpc.contratos.concessaoDados.useMutation({
    onSuccess: () => { toast.success("Natureza da concessão salva. Gere o contrato de novo para o termo e a declaração saírem atualizados."); utils.contratos.detalhe.invalidate({ id: contratoId }); },
    onError: e => toast.error(e.message),
  });
  const salvar = trpc.contratos.concessaoVencimento.useMutation({
    onSuccess: r => {
      toast.success(r.assinado ? "Vencimento atualizado no Financeiro (o termo assinado não muda)" : "Vencimento atualizado. Gere o contrato de novo para o termo sair com a nova data.");
      utils.contratos.detalhe.invalidate({ id: contratoId }); utils.comissoes.concessoes.invalidate();
    },
    onError: e => toast.error(e.message),
  });
  return (
    <div className="space-y-2 rounded-lg border border-info-500/40 bg-info-500/5 p-3 text-sm">
      <p className="font-semibold">Concessão da proprietária — sem venda, sem boleto</p>
      <p className="text-xs text-muted-foreground">
        Valor de referência {brl(valorRef)} · comissão de gestão {brl(Number(concessao.comissaoValor ?? 0))}, paga {concessao.comissaoPagador === "beneficiario" ? "pelo beneficiário (proposta assinada)" : "pela proprietária à gestora"}
        {concessao.comissaoVencimento ? ` até ${String(concessao.comissaoVencimento).split("-").reverse().join("/")}` : ""}.
      </p>
      {admin && !cancelado && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs text-muted-foreground">Vencimento da comissão
            <input type="date" value={venc} onChange={e => setVenc(e.target.value)} className="mt-1 block h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground" />
          </label>
          <label className="min-w-[200px] flex-1 text-xs text-muted-foreground">Forma / observação
            <input value={forma} maxLength={200} onChange={e => setForma(e.target.value)} placeholder="Ex.: Pix em 2 vezes" className="mt-1 block h-9 w-full rounded-md border border-border bg-background px-2 text-sm text-foreground" />
          </label>
          <Button size="sm" disabled={!/^\d{4}-\d{2}-\d{2}$/.test(venc) || salvar.isPending} onClick={() => salvar.mutate({ id: contratoId, vencimento: venc, forma })}>Salvar prazo</Button>
        </div>
      )}
      {admin && assinado && <p className="text-[11px] text-muted-foreground">Contrato já assinado: a nova data vale no Financeiro; o termo assinado continua com a data original.</p>}
      {admin && <ComissaoBeneficiario contratoId={contratoId} comissaoValor={Number(concessao.comissaoValor ?? 0)} cancelado={cancelado} />}
      <div className="space-y-2 border-t border-info-500/30 pt-2">
        <p className="text-xs font-semibold">Natureza da concessão e declaração do beneficiário</p>
        <NaturezaConcessao natureza={natureza} acordo={acordo} onNatureza={setNatureza} onAcordo={setAcordo} desabilitado={!admin || cancelado || assinado} />
        {admin && !cancelado && !assinado && (
          <Button size="sm" variant="outline" disabled={salvarNatureza.isPending || (natureza === "acordo" && acordo.trim().length < 10)}
            onClick={() => salvarNatureza.mutate({ id: contratoId, natureza, acordo: natureza === "acordo" ? acordo : "" })}>Salvar natureza</Button>
        )}
      </div>
    </div>
  );
}
