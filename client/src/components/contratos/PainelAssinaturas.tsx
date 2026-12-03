import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Clock, Copy, Download, Loader2, PenLine, Phone, RefreshCw, Send, Wrench } from "lucide-react";
import { maskPhone } from "@shared/masks";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { sel } from "@/components/cadastro/campos";
import { AcoesPdf } from "@/components/sistema/AcoesPdf";
import { useAuth } from "@/_core/hooks/useAuth";
import { perfilDe } from "@shared/equipe";
import { SenhaNativa } from "@/components/ui/campo-senha";

const METODOS = [["avancada", "Eletrônica avançada (link + código no WhatsApp)"], ["govbr", "gov.br (assinador.iti.br)"], ["icp_a1", "Certificado ICP-Brasil A1"]] as const;
const EVENTO: Record<string, string> = {
  enviado_para_assinatura: "Enviado para assinatura", convite_enviado: "Convite enviado", telefone_corrigido: "Número de WhatsApp corrigido", posicao_ajustada: "Posição da assinatura localizada de novo", link_aberto: "Link aberto", otp_enviado: "Código enviado",
  otp_errado: "Código incorreto", assinado: "Assinou", erro: "Erro", lembrete_d1: "Lembrete (1 dia)", lembrete_d3: "Lembrete (3 dias)", manifesto_gerado: "Manifesto gerado", conjuge_dispensado: "Assinatura do(a) cônjuge dispensada",
};

/** Aba Assinaturas da ficha: métodos por signatário, envio, acompanhamento, links e manifesto */
export default function PainelAssinaturas({ id, status, podeEnviar }: { id: number; status: string; podeEnviar: boolean }) {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  // Enquanto alguém não assinou, atualiza sozinho a cada 15 s (só com a aba visível); o botão força na hora
  const { data, isLoading, error, isFetching, dataUpdatedAt } = trpc.contratos.assinaturas.useQuery({ id }, {
    refetchInterval: (q: any) => {
      const sig = q?.state?.data?.signatarios as any[] | undefined;
      return sig && sig.length && sig.every(s => s.status === "assinado") ? false : 15_000;
    },
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
  const [metodos, setMetodos] = useState<Record<string, string>>({});
  // Dispensa da assinatura do(a) cônjuge do comprador (administrador/secretaria), com motivo
  const [motivoDispensa, setMotivoDispensa] = useState("Dispensada a pedido do(a) comprador(a), por ausência do(a) cônjuge no ato");
  useEffect(() => { if (data?.previstos) setMetodos(Object.fromEntries(data.previstos.map((p: any) => [p.papel, p.metodo]))); }, [data]);
  const recarregar = () => { utils.contratos.assinaturas.invalidate({ id }); utils.contratos.detalhe.invalidate({ id }); utils.contratos.linhaDoTempo.invalidate({ id }); };
  const { user } = useAuth();
  const admin = perfilDe(user as any) === "admin";
  const [corrigindo, setCorrigindo] = useState(false);
  // Número de WhatsApp errado: corrige no signatário e no cadastro do cliente e reenvia o convite
  const [telDe, setTelDe] = useState<number | null>(null);
  const [telNovo, setTelNovo] = useState("");
  const corrigirTel = trpc.contratos.corrigirTelefoneSignatario.useMutation({
    onSuccess: r => {
      if (r.enviado) toast.success(`Número corrigido${r.cadastro ? " (também no cadastro do cliente)" : ""} e convite reenviado`);
      else toast.error(`Número corrigido, mas o convite não saiu: ${r.erro ?? "tente Reenviar"}`);
      setTelDe(null); setTelNovo(""); recarregar();
    },
    onError: e => toast.error(e.message),
  });
  const [senha, setSenha] = useState("");
  const concluir = trpc.contratos.concluirAssinatura.useMutation({
    onSuccess: r => { r.concluido ? toast.success("Assinatura concluída: manifesto gerado e contrato ativo") : toast.error("Ainda falta assinatura de alguém"); recarregar(); },
    onError: e => toast.error(e.message),
  });
  const corrigir = trpc.contratos.corrigirPosicionamento.useMutation({
    onSuccess: r => {
      toast.success(`Posições corrigidas: ${r.caixas} assinatura(s) no lugar certo (versão ${r.versao}) e manifesto refeito`);
      setCorrigindo(false); setSenha(""); recarregar();
    },
    onError: e => toast.error(e.message),
  });
  const enviar = trpc.contratos.enviarParaAssinatura.useMutation({
    onSuccess: r => {
      const falhas = r.convites.filter((c: any) => !c.enviado);
      falhas.length ? toast.warning(`${falhas.length} convite(s) não enviados — copie o link`) : toast.success(r.boletoEntrada ? "Convites enviados por WhatsApp — a compradora recebeu também o boleto da entrada" : "Convites enviados por WhatsApp");
      if (!r.boletoEntrada && r.boletoMotivo && !/concessão/.test(r.boletoMotivo)) toast.warning(`Boleto da entrada não foi junto: ${r.boletoMotivo}`);
      recarregar();
    },
    onError: e => toast.error(e.message),
  });
  const reenviar = trpc.contratos.reenviarConvite.useMutation({ onSuccess: r => { r.enviado ? toast.success("Convite reenviado") : toast.error(r.erro ?? "Não enviado"); recarregar(); }, onError: e => toast.error(e.message) });
  const copiar = async (t: string) => { try { await navigator.clipboard.writeText(t); toast.success("Link copiado"); } catch { toast.message(t); } };

  if (isLoading) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  if (error || !data) return <p className="text-sm text-danger-400">{error?.message}</p>;

  if (!data.enviado) {
    const apto = status === "apto_assinatura";
    // Cônjuge dispensado(a): o que falta no cadastro dele(a) não trava o envio
    const pendencias: string[] = metodos.conjuge === "dispensado" ? data.pendencias.filter((x: string) => !x.startsWith("conjuge:")) : data.pendencias;
    return (
      <div className="space-y-4">
        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-1 text-sm font-semibold">Quem assina</h2>
          <p className="mb-3 text-xs text-muted-foreground">Escolha como cada um assina. As avançadas vêm primeiro; ICP-Brasil e gov.br assinam em seguida, um de cada vez.</p>
          <div className="divide-y divide-border/50">
            {data.previstos.map((p: any) => (
              <div key={p.papel} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                <div className="min-w-[220px] flex-1"><b>{p.nome || "—"}</b><span className="block text-xs text-muted-foreground">{p.papelRotulo}{p.whatsapp ? "" : " · sem WhatsApp"}</span></div>
                <select className={`${sel} sm:max-w-sm`} value={metodos[p.papel] ?? "avancada"} disabled={!podeEnviar || !apto} onChange={e => setMetodos(m => ({ ...m, [p.papel]: e.target.value }))} aria-label={`Método de ${p.papelRotulo}`}>
                  {METODOS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                  {p.papel === "conjuge" && <option value="dispensado">Dispensar a assinatura do(a) cônjuge</option>}
                </select>
                {p.papel === "conjuge" && metodos.conjuge === "dispensado" && (
                  <div className="basis-full space-y-1 rounded-lg border border-warn-500/40 bg-warn-500/10 p-2 text-xs">
                    <label className="block text-warn-200">Motivo da dispensa (vai para a linha do tempo e para o manifesto de assinaturas)
                      <input className="mt-1 h-9 w-full rounded-md border border-border bg-background px-2 text-sm text-foreground" maxLength={300} value={motivoDispensa} onChange={e => setMotivoDispensa(e.target.value)} />
                    </label>
                    <p className="text-muted-foreground">A anuência do(a) cônjuge do comprador é cautela: a outorga conjugal (Código Civil, art. 1.647) só é exigida para vender ou gravar imóvel, não para comprar. Com a dispensa, o contrato fica completo com as assinaturas dos demais.</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          {!!pendencias.length && (
            <div className="mt-3 rounded-lg border border-warn-500/40 bg-warn-500/10 p-2 text-xs text-warn-200">
              <p className="flex items-center gap-1 font-semibold"><AlertTriangle className="h-4 w-4" /> Complete antes de enviar:</p>
              <ul className="list-disc pl-5">{pendencias.map((x: string) => <li key={x}>{x}</li>)}</ul>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => navigate(`/contratos/${id}/assinaturas`)}><PenLine className="h-4 w-4" /> Posicionar assinaturas no PDF</Button>
            {podeEnviar && (
              <Button disabled={!apto || enviar.isPending || !!pendencias.length}
                onClick={() => {
                  const dispensa = metodos.conjuge === "dispensado";
                  if (dispensa && motivoDispensa.trim().length < 5) { toast.error("Informe o motivo da dispensa do(a) cônjuge"); return; }
                  const msg = dispensa ? "Enviar o contrato para assinatura SEM a assinatura do(a) cônjuge (dispensada)? O PDF fica congelado e cada signatário recebe o link pelo WhatsApp." : "Enviar o contrato para assinatura? O PDF fica congelado e cada signatário recebe o link pelo WhatsApp.";
                  if (!confirm(msg)) return;
                  const { conjuge, ...outros } = metodos;
                  enviar.mutate({ id, metodos: (dispensa ? outros : metodos) as any, ...(dispensa ? { dispensaConjuge: { motivo: motivoDispensa.trim() } } : {}) });
                }}>
                {enviar.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Enviar para assinatura
              </Button>
            )}
          </div>
          {!apto && <p className="mt-2 text-xs text-muted-foreground">O envio é liberado com o contrato definitivo gerado (status “Apto para assinatura”).</p>}
        </section>
      </div>
    );
  }

  const assinados = data.signatarios.filter((s: any) => s.status === "assinado").length;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold">Assinaturas · {assinados} de {data.signatarios.length}</h2>
            <Button size="sm" variant="outline" className="h-7 px-2 text-xs" disabled={isFetching} onClick={recarregar}
              title="Busca agora as assinaturas, os envios e a trilha de auditoria">
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} /> Atualizar
            </Button>
            {dataUpdatedAt > 0 && <span className="text-[11px] text-muted-foreground">atualizado às {new Date(dataUpdatedAt).toLocaleTimeString("pt-BR")}</span>}
          </div>
          {!data.manifesto && podeEnviar && data.signatarios.length > 0 && assinados === data.signatarios.length && (
            <Button size="sm" disabled={concluir.isPending} onClick={() => concluir.mutate({ id })}
              title="Todos assinaram, mas o fechamento do contrato (manifesto e ativação) não terminou: refaz o fechamento">
              {concluir.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Concluir assinatura
            </Button>
          )}
          {data.manifesto && <AcoesPdf compacto rotulo="Via assinada completa" url={`/api/contratos/${id}/via-assinada.pdf`} nomeArquivo={`CONTRATO-${id}-VIA-ASSINADA.pdf`} mensagem="Contrato com todas as assinaturas e o manifesto (Anexo VII)" />}
          {data.manifesto && <AcoesPdf compacto rotulo="Via para imprimir (rápida)" url={`/api/contratos/${id}/via-assinada.pdf?impressao=1`} nomeArquivo={`CONTRATO-${id}-VIA-ASSINADA-IMPRESSAO.pdf`} mensagem="Contrato assinado, versão para imprimir" />}
          {data.manifesto && admin && (
            <Button size="sm" variant="outline" onClick={() => setCorrigindo(v => !v)} aria-expanded={corrigindo}
              title="Refaz os carimbos no lugar certo a partir da versão enviada para assinatura, com os mesmos dados de cada assinatura">
              <Wrench className="h-4 w-4" /> Corrigir posicionamento
            </Button>
          )}
          {data.manifesto && <AcoesPdf compacto rotulo="Manifesto (Anexo VII)" url={`/api/contratos/${id}/manifesto.pdf`} nomeArquivo={`MANIFESTO-ASSINATURAS-${id}.pdf`} mensagem="Manifesto de evidências das assinaturas (Anexo VII)" />}
        </div>
        {admin && corrigindo && (
          <div className="mb-3 space-y-2 rounded-lg border border-warn-500/40 bg-warn-500/10 p-3 text-xs text-warn-100">
            <p><b>Correção de posicionamento.</b> O sistema volta à versão enviada para assinatura (sem carimbos), localiza de novo cada linha de assinatura e recoloca o carimbo de cada pessoa com os mesmos dados da assinatura dela (data, hora, IP e código). Ninguém assina de novo. Sai uma versão nova, o manifesto é refeito com o novo SHA-256 e a correção fica na linha do tempo.</p>
            <div className="flex flex-wrap items-center gap-2">
              <SenhaNativa autoComplete="current-password" value={senha} onChange={e => setSenha(e.target.value)} placeholder="Sua senha de administrador" aria-label="Senha do administrador"
                className="h-8 w-56 rounded-md border border-border bg-background px-2 text-sm text-foreground" />
              <Button size="sm" disabled={!senha || corrigir.isPending} onClick={() => corrigir.mutate({ id, senha })}>
                {corrigir.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wrench className="h-4 w-4" />} Corrigir agora
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { setCorrigindo(false); setSenha(""); }}>Desistir</Button>
            </div>
          </div>
        )}
        <div className="divide-y divide-border/50">
          {data.signatarios.map((s: any) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
              {s.status === "assinado" ? <CheckCircle2 className="h-5 w-5 text-ok-400" /> : <Clock className="h-5 w-5 text-muted-foreground" />}
              <div className="min-w-[200px] flex-1">
                <b>{s.nome}</b>
                <span className="block text-xs text-muted-foreground">{s.papelRotulo} · {s.metodoRotulo}</span>
                {s.status === "assinado"
                  ? <span className="text-xs text-ok-400">assinou em {new Date(s.assinadoEm).toLocaleString("pt-BR")}{s.revisaoManual ? " · conferir: certificado sem CPF" : ""}</span>
                  : <span className="text-xs text-muted-foreground">{s.status === "convidado" ? "convite enviado" : "pendente"}{s.expiraEm ? ` · link vale até ${new Date(s.expiraEm).toLocaleDateString("pt-BR")}` : ""}</span>}
              </div>
              {s.status !== "assinado" && s.link && (
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => copiar(s.link)}><Copy className="h-4 w-4" /> Link</Button>
                  <Button size="sm" variant="outline" disabled={!s.whatsapp || reenviar.isPending} onClick={() => reenviar.mutate({ id, signatarioId: s.id })}><Send className="h-4 w-4" /> Reenviar</Button>
                  <Button size="sm" variant="outline" onClick={() => { setTelDe(telDe === s.id ? null : s.id); setTelNovo(""); }}><Phone className="h-4 w-4" /> Corrigir número</Button>
                </div>
              )}
              {telDe === s.id && s.status !== "assinado" && (
                <div className="flex w-full flex-wrap items-center gap-2 rounded-lg border border-warn-500/40 bg-warn-500/10 p-2 text-xs">
                  <span>WhatsApp certo de <b>{s.nome.split(" ")[0]}</b>{s.whatsapp ? <> (atual: {maskPhone(String(s.whatsapp).replace(/^55/, ""))})</> : null}:</span>
                  <input inputMode="tel" autoFocus value={telNovo} onChange={e => setTelNovo(maskPhone(e.target.value))} placeholder="(99) 9 9123-4567" aria-label="Número de WhatsApp correto"
                    className="h-8 w-44 rounded-md border border-border bg-background px-2 text-sm text-foreground" />
                  <Button size="sm" disabled={telNovo.replace(/\D/g, "").length < 10 || corrigirTel.isPending} onClick={() => corrigirTel.mutate({ id, signatarioId: s.id, telefone: telNovo })}>
                    {corrigirTel.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Salvar e reenviar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setTelDe(null)}>Cancelar</Button>
                  <span className="basis-full text-muted-foreground">O número certo vai para o cadastro do cliente e para a lista de Clientes. O código enviado ao número errado deixa de valer e o link é renovado.</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
      <aside className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-2 text-sm font-semibold">Trilha de auditoria</h2>
        <ul className="space-y-1.5 text-xs">
          {data.eventos.map((e: any, i: number) => {
            const quem = data.signatarios.find((s: any) => s.id === e.signatarioId);
            return (
              <li key={i} className="flex justify-between gap-2">
                <span>{EVENTO[e.evento] ?? e.evento}{quem ? ` · ${quem.nome.split(" ")[0]}` : ""}
                  {e.evento === "erro" && e.detalhe?.msg ? <span className="block text-danger-400">{String(e.detalhe.etapa ?? "")}: {String(e.detalhe.msg)}</span> : null}</span>
                <span className="shrink-0 text-muted-foreground">{new Date(e.criadoEm).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
