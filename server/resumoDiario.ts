/**
 * Página da manhã no WhatsApp do administrador: todo dia, a partir das 7h (Brasília), com o que importa HOJE
 * (visitas, retornos, leads sem corretor, contratos esperando assinatura, parcelas do dia e em atraso).
 * Liga/desliga, prévia e "enviar agora" em Configurações. O envio fica registrado em configSistema
 * (resumo_diario_ultimo = dia), então reiniciar o servidor não manda de novo. Sai pelo número oficial (zapiClient).
 */
import { and, eq, gte, inArray, isNull, lt, ne } from "drizzle-orm";
import { getDb } from "./db";
import { assinaturaSignatarios, cobrancas, contratos, leadQualifications, leadRetornos, leadVisitas, solicitacaoAcesso, users } from "../drizzle/schema";
import { perfilDe } from "../shared/equipe";
import { hojeBrasilia, textoResumoDiario, type DadosResumoDiario, type ItemHora } from "../shared/resumoDiario";

const CHAVE_LIGADO = "resumo_diario_ligado";
const CHAVE_ULTIMO = "resumo_diario_ultimo";
const HORA_ENVIO = 7;

const inicioDia = (dia: string) => new Date(`${dia}T00:00:00-03:00`);
const horaBr = (d: Date) => d.toLocaleTimeString("pt-BR", { timeZone: "America/Fortaleza", hour: "2-digit", minute: "2-digit" });
const primeiroNome = (n: string) => String(n || "").trim().split(/\s+/).slice(0, 2).join(" ");
const PAPEL: Record<string, string> = { vendedora: "vendedora", titular: "titular", comprador: "comprador", conjuge: "cônjuge", comprador2: "comprador 2", intermediadora: "Romatec", corretor_parceiro: "corretor parceiro", testemunha1: "testemunha", testemunha2: "testemunha" };

/** Junta o que importa no dia `dia` (Brasília) */
export async function dadosDoDia(agora = Date.now()): Promise<DadosResumoDiario> {
  const db: any = await getDb();
  if (!db) throw new Error("Banco indisponível");
  const { dia, ontem } = hojeBrasilia(agora);
  const de = inicioDia(dia), ate = new Date(de.getTime() + 86_400_000), deOntem = inicioDia(ontem);
  const caiu = (nome: string) => (e: any) => { console.warn(`[Página da manhã] ${nome}:`, e?.message); return [] as any[]; };

  const [visitas, retornos, semResp, novosOntem, emAssinatura, abertas, pedidos] = await Promise.all([
    db.select({ quando: leadVisitas.quando, leadId: leadVisitas.leadId, local: leadVisitas.local, status: leadVisitas.status }).from(leadVisitas)
      .where(and(inArray(leadVisitas.status, ["agendada", "confirmada"]), gte(leadVisitas.quando, de), lt(leadVisitas.quando, ate))).catch(caiu("visitas")),
    db.select({ quando: leadRetornos.quando, leadId: leadRetornos.leadId, tipo: leadRetornos.tipo }).from(leadRetornos)
      .where(and(eq(leadRetornos.status, "pendente"), gte(leadRetornos.quando, de), lt(leadRetornos.quando, ate))).catch(caiu("retornos")),
    db.select({ id: leadQualifications.id, stage: leadQualifications.stage, score: leadQualifications.score, discardReason: leadQualifications.discardReason }).from(leadQualifications)
      .where(isNull(leadQualifications.responsavelId)).catch(caiu("sem responsável")),
    db.select({ id: leadQualifications.id }).from(leadQualifications)
      .where(and(gte(leadQualifications.createdAt, deOntem), lt(leadQualifications.createdAt, de))).catch(caiu("novos ontem")),
    db.select({ id: contratos.id, numero: contratos.numero, lote: contratos.loteCodigo }).from(contratos)
      .where(eq(contratos.status, "em_assinatura")).catch(caiu("em assinatura")),
    db.select({ contratoId: cobrancas.contratoId, valor: cobrancas.valor, vencimento: cobrancas.vencimento }).from(cobrancas)
      .where(and(inArray(cobrancas.status, ["prevista", "emitida", "vencida"]), ne(cobrancas.tipo, "comissao"))).catch(caiu("cobranças")),
    db.select({ id: solicitacaoAcesso.id }).from(solicitacaoAcesso).where(eq(solicitacaoAcesso.status, "PENDENTE")).catch(caiu("pedidos")),
  ]);

  // Nomes dos leads das visitas e retornos
  const ids = Array.from(new Set([...visitas, ...retornos].map((x: any) => Number(x.leadId)).filter(Boolean)));
  const nomes = new Map<number, string>();
  if (ids.length) {
    const ls: any[] = await db.select({ id: leadQualifications.id, nome: leadQualifications.nome, phone: leadQualifications.phone })
      .from(leadQualifications).where(inArray(leadQualifications.id, ids)).catch(caiu("nomes"));
    ls.forEach(l => nomes.set(Number(l.id), primeiroNome(l.nome) || String(l.phone ?? "cliente")));
  }
  const item = (x: any, detalhe: string | null): ItemHora => ({ hora: horaBr(new Date(x.quando)), nome: nomes.get(Number(x.leadId)) ?? "cliente", detalhe });
  const porHora = (a: ItemHora, b: ItemHora) => a.hora.localeCompare(b.hora);

  // Quem falta assinar em cada contrato
  const assinaturas: DadosResumoDiario["assinaturas"] = [];
  if (emAssinatura.length) {
    const sigs: any[] = await db.select({ contratoId: assinaturaSignatarios.contratoId, nome: assinaturaSignatarios.nome, papel: assinaturaSignatarios.papel, status: assinaturaSignatarios.status })
      .from(assinaturaSignatarios).where(inArray(assinaturaSignatarios.contratoId, emAssinatura.map((c: any) => Number(c.id)))).catch(caiu("signatários"));
    for (const c of emAssinatura as any[]) {
      const faltam = sigs.filter(s => Number(s.contratoId) === Number(c.id) && s.status !== "assinado" && s.status !== "recusado")
        .map(s => s.papel === "intermediadora" ? "você (Romatec)" : `${primeiroNome(s.nome)} (${PAPEL[s.papel] ?? s.papel})`);
      if (faltam.length) assinaturas.push({ numero: String(c.numero), lote: c.lote ?? null, faltam });
    }
  }

  const { leadInativo } = await import("./leads/inativo");
  const ativos = (semResp as any[]).filter(l => !leadInativo(l));
  const venc = (v: any) => String(v.vencimento ?? "").slice(0, 10);
  const hoje = (abertas as any[]).filter(x => venc(x) === dia);
  const vencidas = (abertas as any[]).filter(x => venc(x) && venc(x) < dia);
  const soma = (xs: any[]) => Math.round(xs.reduce((s, x) => s + Number(x.valor ?? 0), 0) * 100) / 100;

  return {
    dia,
    visitas: (visitas as any[]).map(v => item(v, v.local ? String(v.local).slice(0, 60) : v.status === "confirmada" ? "confirmada" : null)).sort(porHora),
    retornos: (retornos as any[]).map(r => item(r, r.tipo === "visita_busca" ? "buscar para visita" : "ligar")).sort(porHora),
    leads: { semResponsavel: ativos.length, quentesSemResponsavel: ativos.filter(l => l.score === "quente").length, novosOntem: (novosOntem as any[]).length },
    assinaturas,
    dinheiro: { vencemHoje: hoje.length, valorHoje: soma(hoje), vencidas: vencidas.length, valorVencido: soma(vencidas), clientesEmAtraso: new Set(vencidas.map(x => x.contratoId)).size },
    pedidosAcesso: (pedidos as any[]).length,
  };
}

/** Administradores ativos com telefone (quem recebe) */
async function destinatarios(): Promise<{ id: number; nome: string; telefone: string }[]> {
  const db: any = await getDb();
  if (!db) return [];
  const us: any[] = await db.select({ id: users.id, name: users.name, telefone: users.telefone, perfil: users.perfil, role: users.role, ativo: users.ativo }).from(users);
  return us.filter(u => perfilDe(u) === "admin" && !(u.ativo === false || u.ativo === 0))
    .map(u => ({ id: Number(u.id), nome: String(u.name || "").split(/\s+/)[0] || "José", telefone: String(u.telefone || "").replace(/\D/g, "") }))
    .filter(u => u.telefone.length >= 10);
}
const comDdi = (t: string) => (t.startsWith("55") && t.length >= 12 ? t : `55${t}`);

export async function previaResumoDiario(agora = Date.now()) {
  const dados = await dadosDoDia(agora);
  const quem = await destinatarios();
  return { texto: textoResumoDiario(dados, quem[0]?.nome), dados, destinatarios: quem.map(q => ({ nome: q.nome, telefone: q.telefone })) };
}

export async function enviarResumoDiario(agora = Date.now(), enviar?: (tel: string, texto: string) => Promise<unknown>) {
  const dados = await dadosDoDia(agora);
  const quem = await destinatarios();
  if (!quem.length) throw new Error("Nenhum administrador com telefone cadastrado para receber a página da manhã");
  const envia = enviar ?? (async (tel: string, texto: string) => (await import("./leads/zapiClient")).enviarTexto(tel, texto));
  const resultado: { nome: string; ok: boolean; erro?: string }[] = [];
  for (const q of quem) {
    try { await envia(comDdi(q.telefone), textoResumoDiario(dados, q.nome)); resultado.push({ nome: q.nome, ok: true }); }
    catch (e: any) { resultado.push({ nome: q.nome, ok: false, erro: e?.message ?? "falha no envio" }); }
  }
  return { dia: dados.dia, resultado };
}

export async function resumoDiarioLigado(): Promise<boolean> {
  const { lerConfig } = await import("./configSistema");
  return (await lerConfig(CHAVE_LIGADO)) !== "0";
}

export async function definirResumoDiarioLigado(ligado: boolean, usuarioId: number) {
  const { gravarConfig } = await import("./configSistema");
  await gravarConfig(CHAVE_LIGADO, ligado ? "1" : "0", usuarioId);
}

/** Todo dia, a partir das 7h de Brasília, uma vez por dia (registrado no banco) */
export async function rotinaResumoDiario(agora = Date.now(), enviar?: (tel: string, texto: string) => Promise<unknown>) {
  const { dia, hora } = hojeBrasilia(agora);
  if (hora < HORA_ENVIO) return { enviado: false, motivo: "fora do horário" };
  if (!(await resumoDiarioLigado())) return { enviado: false, motivo: "desligado" };
  const { lerConfig, gravarConfig } = await import("./configSistema");
  if ((await lerConfig(CHAVE_ULTIMO)) === dia) return { enviado: false, motivo: "já enviado" };
  // Marca antes de enviar: se dois servidores rodarem juntos, só um manda
  await gravarConfig(CHAVE_ULTIMO, dia, null);
  const r = await enviarResumoDiario(agora, enviar);
  console.log(`[Página da manhã] ${r.dia}:`, r.resultado.map(x => `${x.nome} ${x.ok ? "ok" : x.erro}`).join(", "));
  return { enviado: true, ...r };
}

let iniciado = false;
export function iniciarResumoDiario() {
  if (iniciado) return;
  iniciado = true;
  const tick = () => rotinaResumoDiario().catch(e => console.warn("[Página da manhã]", e?.message));
  setInterval(tick, 15 * 60_000).unref?.();
  setTimeout(tick, 120_000).unref?.();
}
