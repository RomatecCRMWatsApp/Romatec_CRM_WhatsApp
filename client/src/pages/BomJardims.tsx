import { useEffect, useRef, useState } from "react";
import { MessageCircle, MapPin, Droplets, Trees, ShieldCheck, Route, FileCheck2, Handshake, Navigation, Play, Globe2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { readUtm } from "@/components/LeadForm";
import { origemDaVisita } from "@/lib/origemVisita";
import { AGENDAR_BOM_JARDIMS, FAQ_BOM_JARDIMS, IMAGENS_BOM_JARDIMS, SOBRE_BOM_JARDIMS, TITULO_BOM_JARDIMS } from "@shared/bomJardimsSeo";
import LoteMap, { formatArea, STATUS_LABEL, type LoteInfo } from "@/components/bom-jardims/LoteMap";
import BotaoTour360 from "@/components/bom-jardims/BotaoTour360";
import { lazy, Suspense } from "react";
import { webglDisponivel } from "@/components/bom-jardims/Mapa3D";
const Mapa3D = lazy(() => import("@/components/bom-jardims/Mapa3D"));
import { C, SERIF, SANS, GALERIA, VIDEO, waLink, useBrandFonts, ContatosBotoes, GaleriaProjeto, useContatos, useInstagram, BotaoInstagram, useCorretorDoLink, rotuloCorretor } from "@/components/bom-jardims/marca";
import { codigoChacaraValido, rotaAteEntrada } from "@shared/chacaraLink";
import { EVENTOS } from "@shared/rastreamento";
import { registrarEvento } from "@/lib/rastreamento";
import { refDaSessao } from "@/lib/cartaoVendas";

/**
 * Landing do Condomínio de Chácaras Bom Jardims — /bom-jardims
 * Regras do pacote (README §0): NÃO mostrar preço, CRECI e os dois contatos
 * com o mesmo destaque, 84 chácaras, sem promessas de escritura/valorização.
 */

const CONSENT_TEXT =
  "Autorizo a Romatec Consultoria Total e o Condomínio de Chácaras Bom Jardims a usar meus dados para contato por WhatsApp, telefone e e-mail sobre este empreendimento, nos termos da Lei n.º 13.709/2018. Posso cancelar a qualquer momento.";


const DIFERENCIAIS = [
  { icon: ShieldCheck, titulo: "Portal com guarita", texto: "Portal em troncos e tábuas na entrada (Rua Walter e Maria, esquina com a Rua Cedro), ao lado do stand de vendas, com guarita, portão automatizado e controle de acesso." },
  { icon: Trees, titulo: "Área de vivência e reserva preservada", texto: "Reserva de mata nativa ao longo do córrego, com trilha ecológica e pontos de banho. Cada chácara terá um espaço de uso exclusivo de 10 metros lineares à margem do córrego, com tenda e churrasqueira; nele o comprador pode fazer, por conta própria, deck ou bangalô de madeira de até 16 m², com aprovação da administração. Flora e fauna preservadas." },
  { icon: Droplets, titulo: "Água encanada", texto: "Poço artesiano do condomínio com bombeamento automático para reservatório elevado de 10.000 litros, e ponto de água na frente de cada chácara, com medição individual." },
  { icon: Route, titulo: "Ruas internas de 12 m", texto: "8 ruas internas de 12 m, em piçarra, com sarjeta e meio-fio." },
  { icon: FileCheck2, titulo: "Documentação técnica", texto: "Georreferenciamento, certificação e licenças em andamento. O corretor informa a situação atualizada de cada documento." },
  { icon: Handshake, titulo: "Pagamento direto", texto: "Financiamento direto com o empreendimento, sem banco. Condições apresentadas pelo corretor no atendimento." },
];

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 3) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid #CFC6AD", background: "#fff",
  color: C.texto, fontSize: 16, fontFamily: SANS, boxSizing: "border-box",
};
const labelStyle: React.CSSProperties = { display: "block", fontSize: 14, fontWeight: 700, color: C.verde, marginBottom: 6 };

function Opcoes<T extends string>({ name, value, onChange, options }: {
  name: string; value?: T; onChange: (v: T) => void; options: { v: T; label: string }[];
}) {
  return (
    <div role="radiogroup" aria-label={name} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map(o => {
        const on = value === o.v;
        return (
          <button key={o.v} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.v)}
            style={{
              padding: "9px 14px", borderRadius: 999, fontSize: 14, fontFamily: SANS, cursor: "pointer",
              border: `1.5px solid ${on ? C.verde : "var(--c-cfc6ad)"}`, background: on ? C.verde : "var(--c-ffffff)", color: on ? "var(--c-ffffff)" : C.texto,
            }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Formulario({ loteCodigo, onClearLote, lotes }: { loteCodigo?: string; onClearLote: () => void; lotes: LoteInfo[] }) {
  const corretor = useCorretorDoLink();
  const [f, setF] = useState({ nome: "", phone: "", email: "", cidade: "" });
  const [finalidade, setFinalidade] = useState<"morar" | "lazer" | "investimento">();
  const [prazo, setPrazo] = useState<"imediato" | "3m" | "12m" | "pesquisando">();
  const [pagamento, setPagamento] = useState<"avista" | "parcelado">();
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const lote = lotes.find(l => l.codigo === loteCodigo);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) { setStatus("error"); setError("Marque a autorização de contato para continuar."); return; }
    setStatus("sending"); setError("");
    try {
      const res = await fetch("/api/public/lead/bom-jardims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f, finalidade, prazo, pagamento, loteCodigo: lote?.status === "disponivel" ? loteCodigo : undefined,
          consent, utm: readUtm(), origemVisita: origemDaVisita(), website, ref: refDaSessao(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Não foi possível enviar.");
      setStatus("done");
      registrarEvento(EVENTOS.agendamento, { formulario: "mapa_de_vendas", empreendimento: "bom-jardims", chacara: loteCodigo ?? null }, "agendamento");
    } catch (err: any) {
      setStatus("error"); setError(err?.message || "Não foi possível enviar. Fale pelo WhatsApp.");
    }
  };

  if (status === "done") {
    return (
      <div style={{ padding: 28, borderRadius: 20, background: "var(--c-ffffff)", textAlign: "center", border: `2px solid ${C.dourado}` }}>
        <p style={{ fontSize: 40, margin: 0 }}></p>
        <h3 style={{ fontFamily: SERIF, color: C.verde, fontSize: 24, margin: "8px 0" }}>Cadastro recebido!</h3>
        <p style={{ color: C.texto, margin: 0 }}>Em instantes você recebe uma mensagem no WhatsApp. {corretor.nome}{corretor.creci ? ` (${corretor.creci})` : ""} vai falar com você.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ padding: "24px 20px", borderRadius: 20, background: "var(--c-ffffff)", border: `1px solid var(--c-e2d9bf)`, display: "grid", gap: 16 }}>
      {lote && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 12, background: "var(--c-f7f1dd)", border: `1px solid ${C.dourado}` }}>
          <span style={{ color: C.verde }}>
            Chácara <b>{lote.codigo}</b> · {formatArea(lote.areaM2)}
            {lote.status !== "disponivel" && <> · <b>{STATUS_LABEL[lote.status]}</b> (escolha uma disponível)</>}
          </span>
          <button type="button" onClick={onClearLote} style={{ border: "none", background: "transparent", color: C.suave, cursor: "pointer", fontSize: 13, textDecoration: "underline" }}>remover</button>
        </div>
      )}
      <div>
        <label style={labelStyle} htmlFor="bj-nome">Nome *</label>
        <input id="bj-nome" required maxLength={120} autoComplete="name" value={f.nome} onChange={e => setF({ ...f, nome: e.target.value })} style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle} htmlFor="bj-phone">WhatsApp *</label>
        <input id="bj-phone" required inputMode="tel" autoComplete="tel" placeholder="(99) 9 9999-9999" value={f.phone}
          onChange={e => setF({ ...f, phone: maskPhone(e.target.value) })} style={inputStyle} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        <div>
          <label style={labelStyle} htmlFor="bj-email">E-mail</label>
          <input id="bj-email" type="email" maxLength={160} autoComplete="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="bj-cidade">Cidade onde mora</label>
          <input id="bj-cidade" maxLength={80} autoComplete="address-level2" value={f.cidade} onChange={e => setF({ ...f, cidade: e.target.value })} style={inputStyle} />
        </div>
      </div>
      <div>
        <span style={labelStyle}>Você procura a chácara para:</span>
        <Opcoes name="Finalidade" value={finalidade} onChange={setFinalidade}
          options={[{ v: "morar", label: "Morar" }, { v: "lazer", label: "Lazer de fim de semana" }, { v: "investimento", label: "Investimento" }]} />
      </div>
      <div>
        <span style={labelStyle}>Quando pretende comprar?</span>
        <Opcoes name="Prazo" value={prazo} onChange={setPrazo}
          options={[{ v: "imediato", label: "Imediato" }, { v: "3m", label: "Até 3 meses" }, { v: "12m", label: "Até 12 meses" }, { v: "pesquisando", label: "Só pesquisando" }]} />
      </div>
      <div>
        <span style={labelStyle}>Forma de pagamento pretendida:</span>
        <Opcoes name="Pagamento" value={pagamento} onChange={setPagamento}
          options={[{ v: "avista", label: "À vista" }, { v: "parcelado", label: "Parcelado direto" }]} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website}
        onChange={e => setWebsite(e.target.value)} style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: C.texto, cursor: "pointer", lineHeight: 1.45 }}>
        <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18, accentColor: C.verde, flexShrink: 0 }} />
        <span>{CONSENT_TEXT}</span>
      </label>
      {status === "error" && <p role="alert" style={{ color: "var(--c-b3261e)", margin: 0 }}>{error}</p>}
      <button type="submit" disabled={status === "sending"}
        style={{ padding: "16px", borderRadius: 14, border: "none", background: C.dourado, color: C.verde, fontWeight: 700, fontSize: 17, fontFamily: SANS, cursor: "pointer", opacity: status === "sending" ? 0.6 : 1 }}>
        {status === "sending" ? "Enviando…" : "Quero receber o mapa de vendas"}
      </button>
    </form>
  );
}

/** Mapa 3D (girar, inclinar) ou planta 2D; sem WebGL, só a planta */
function AlternarMapa({ render }: { render: (tres: boolean) => React.ReactNode }) {
  const [tres, setTres] = useState(() => typeof window !== "undefined" && webglDisponivel());
  const pode3d = typeof window !== "undefined" && webglDisponivel();
  const aba = (ativo: boolean): React.CSSProperties => ({ padding: "8px 16px", borderRadius: 999, border: `1px solid ${C.verde}`, background: ativo ? C.verde : "#fff", color: ativo ? "#fff" : C.verde, fontWeight: 700, cursor: "pointer" });
  return (
    <div>
      {pode3d && (
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <button type="button" style={aba(tres)} onClick={() => setTres(true)}>Mapa 3D</button>
          <button type="button" style={aba(!tres)} onClick={() => setTres(false)}>Planta</button>
        </div>
      )}
      {render(tres && pode3d)}
    </div>
  );
}

export default function BomJardims() {
  useBrandFonts();
  const corretor = useCorretorDoLink();
  const contatos = useContatos();
  const instagram = useInstagram();
  const { data: emp, isFetched } = trpc.empreendimentos.publicBySlug.useQuery({ slug: "bom-jardims" });
  const [fallbackLotes, setFallbackLotes] = useState<LoteInfo[]>([]);
  // ?chacara=C05 (vindo do link da chácara): já chega com ela escolhida no formulário
  const [selected, setSelected] = useState<string | undefined>(() => {
    const c = new URLSearchParams(window.location.search).get("chacara")?.toUpperCase();
    return codigoChacaraValido(c) ? c : undefined;
  });
  const formRef = useRef<HTMLElement>(null);
  useEffect(() => {
    // Link de campanha com #cadastro (ex.: collab no Instagram) abre direto no formulário, com ou sem chácara escolhida
    if (window.location.hash === "#cadastro") setTimeout(() => formRef.current?.scrollIntoView({ block: "start" }), 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Sem a API (fora do ar), usa a geometria pública e avisa que a situação não foi confirmada
  const semSituacao = isFetched && !emp;
  const lotes = (emp?.lotes ?? (semSituacao ? fallbackLotes : [])) as LoteInfo[];
  const disponiveis = emp?.resumo.disponivel;

  useEffect(() => {
    document.title = TITULO_BOM_JARDIMS;
  }, []);

  const goForm = () => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const selLote = lotes.find(l => l.codigo === selected);

  const section: React.CSSProperties = { maxWidth: 1080, margin: "0 auto", padding: "56px 16px" };
  const h2: React.CSSProperties = { fontFamily: SERIF, color: C.verde, fontSize: "clamp(26px, 5vw, 36px)", margin: "0 0 8px", lineHeight: 1.15 };

  return (
    <div style={{ background: C.creme, color: C.texto, fontFamily: SANS, minHeight: "100vh" }}>
      {/* 1. Hero */}
      <header style={{ position: "relative", minHeight: "88vh", display: "flex", alignItems: "flex-end", overflow: "hidden", background: C.verde }}>
        <img src={IMAGENS_BOM_JARDIMS[0].src} srcSet={IMAGENS_BOM_JARDIMS[0].srcset} sizes="100vw" alt={IMAGENS_BOM_JARDIMS[0].alt} width={IMAGENS_BOM_JARDIMS[0].w} height={IMAGENS_BOM_JARDIMS[0].h}
          fetchPriority="high" decoding="async"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, color-mix(in srgb, var(--c-0c3320) 15%, transparent) 0%, color-mix(in srgb, var(--c-0c3320) 55%, transparent) 45%, color-mix(in srgb, var(--c-0c3320) 95%, transparent) 100%)" }} />
        <div style={{ position: "relative", maxWidth: 1080, margin: "0 auto", padding: "32px 16px 40px", width: "100%", boxSizing: "border-box" }}>
          <img src="/bom-jardims/logo-520.webp" alt="Logotipo do Condomínio de Chácaras Bom Jardims" width={520} height={293} decoding="async" style={{ width: "min(260px, 60vw)", height: "auto", display: "block", marginBottom: 16 }} />
          <span style={{ display: "inline-block", padding: "6px 12px", borderRadius: 999, background: C.dourado, color: C.verde, fontWeight: 700, fontSize: 13, letterSpacing: 0.5 }}>
            PRÉ-LANÇAMENTO · AÇAILÂNDIA/MA
          </span>
          {/* H1 com o que as pessoas buscam (condomínio de chácaras / chácaras à venda em Açailândia) + o slogan */}
          <h1 style={{ margin: "14px 0 10px", maxWidth: 760 }}>
            <span style={{ display: "block", fontFamily: SERIF, color: "var(--c-ffffff)", fontSize: "clamp(34px, 7vw, 60px)", lineHeight: 1.05 }}>Seu pedaço de natureza em Açailândia</span>
            <span style={{ display: "block", fontFamily: SANS, color: C.destaque, fontSize: "clamp(16px, 2.8vw, 22px)", fontWeight: 700, lineHeight: 1.3, marginTop: 10 }}>
              Condomínio de Chácaras Bom Jardims · chácaras à venda em Açailândia/MA
            </span>
          </h1>
          <p style={{ color: "var(--c-f3eedf)", fontSize: "clamp(16px, 2.6vw, 20px)", margin: "0 0 24px", maxWidth: 640 }}>
            Condomínio fechado de chácaras a partir de 3.025 m², com portal, água encanada e área de vivência às margens do córrego.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href={AGENDAR_BOM_JARDIMS} style={{ padding: "15px 22px", borderRadius: 14, background: C.dourado, color: C.verde, fontWeight: 700, fontSize: 16, textDecoration: "none", fontFamily: SANS }}>
              Agendar visita
            </a>
            <button onClick={goForm} style={{ padding: "15px 22px", borderRadius: 14, border: "1.5px solid var(--c-ffffff)", background: "transparent", color: "var(--c-ffffff)", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: SANS }}>
              Receber o mapa de vendas
            </button>
            <a href="#mapa" style={{ padding: "15px 22px", borderRadius: 14, border: "1.5px solid var(--c-ffffff)", color: "var(--c-ffffff)", fontWeight: 700, fontSize: 16, textDecoration: "none" }}>
              Ver as chácaras no mapa
            </a>
          </div>
          <p style={{ color: "var(--c-d9d3bf)", fontSize: 13, marginTop: 18 }}>{rotuloCorretor(corretor)}</p>
        </div>
      </header>

      {/* 2. Números */}
      <section style={{ background: C.verde }}>
        <div style={{ ...section, padding: "28px 16px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 16, textAlign: "center" }}>
          {[["82", "chácaras à venda"], ["3.025 m²", "a partir de"], ["12 m", "ruas internas"], ["41 ha", "de área total"]].map(([n, l]) => (
            <div key={l}>
              <p style={{ fontFamily: SERIF, color: C.destaque, fontSize: "clamp(28px, 6vw, 40px)", margin: 0, fontWeight: 700 }}>{n}</p>
              <p style={{ color: C.creme, margin: 0, fontSize: 14 }}>{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Diferenciais */}
      <section style={section}>
        <h2 style={h2}>Perto da cidade, longe da correria</h2>
        <p style={{ color: C.suave, margin: "0 0 28px", maxWidth: 720 }}>
          Na Estrada do Piquiá dos Baianos, altura do km 15 da BR-222. Espaço de sobra para viver do seu jeito.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {DIFERENCIAIS.map(({ icon: Icon, titulo, texto }) => (
            <div key={titulo} style={{ padding: 20, borderRadius: 18, background: "var(--c-ffffff)", border: "1px solid var(--c-e2d9bf)" }}>
              <Icon size={28} color={C.dourado} />
              <h3 style={{ fontFamily: SERIF, color: C.verde, fontSize: 20, margin: "10px 0 6px" }}>{titulo}</h3>
              <p style={{ margin: 0, lineHeight: 1.5 }}>{texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Mapa de vendas */}
      <section id="mapa" style={{ ...section, paddingTop: 0 }}>
        <h2 style={h2}>Escolha a sua chácara no mapa</h2>
        <p style={{ color: C.suave, margin: "0 0 20px" }}>
          Toque numa chácara para ver a área e a situação.
          {disponiveis !== undefined && <> Hoje são <b style={{ color: C.verde }}>{disponiveis} chácaras disponíveis</b>.</>}
        </p>
        <AlternarMapa render={tres => tres
          ? <Suspense fallback={<p>Carregando o mapa 3D…</p>}><Mapa3D lotes={lotes} selected={selected} onSelect={c => { setSelected(c); if (c) registrarEvento(EVENTOS.mapa, { empreendimento: "bom-jardims", chacara: c }); }} /></Suspense>
          : <LoteMap lotes={lotes} selected={selected} onSelect={c => { setSelected(c); if (c) registrarEvento(EVENTOS.mapa, { empreendimento: "bom-jardims", chacara: c }); }} onMapLoaded={setFallbackLotes} />} />
        {semSituacao && (
          <p style={{ fontSize: 13, color: "var(--c-8a5a00)", marginTop: 8 }}>Não foi possível confirmar a situação das chácaras agora. Fale com o corretor para confirmar a disponibilidade.</p>
        )}
        {selLote?.status === "disponivel" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
            <button onClick={goForm} style={{ padding: "13px 18px", borderRadius: 12, border: "none", background: C.verde, color: "var(--c-ffffff)", fontWeight: 700, cursor: "pointer", fontFamily: SANS }}>
              Tenho interesse na {selLote.codigo}
            </button>
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
          <a href="/bom-jardims.kml" download style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 16px", borderRadius: 12, border: `1.5px solid ${C.verde}`, color: C.verde, fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
            <Globe2 size={17} /> Baixar KML do empreendimento (Google Earth)
          </a>
          <a href="/bom-jardims/mapa-offline.kml" download style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 16px", borderRadius: 12, border: `1.5px solid ${C.verde}`, color: C.verde, fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
            <Globe2 size={17} /> Mapa offline para o celular (Organic Maps)
          </a>
          {selLote && selLote.status !== "nao_comercializavel" && (
            <a href={`/bom-jardims/chacara/${selLote.codigo}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 16px", borderRadius: 12, background: C.dourado, color: C.verde, fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
              <MapPin size={17} /> Localização exata da {selLote.codigo}
            </a>
          )}
        </div>
        <p style={{ fontSize: 12, color: C.suave, marginTop: 12 }}>
          Mapa ilustrativo a partir do levantamento georreferenciado (SIRGAS 2000). A02 é área técnica (poço e reservatório); a administração e o stand de vendas ficam na entrada, junto ao portal (Rua Walter e Maria × Rua Cedro), fora do condomínio.
          O KML traz a poligonal do empreendimento e todas as chácaras demarcadas — abre no Google Earth e em apps de mapas e GIS.
          O mapa offline traz também a rota e o portal, para usar no app Organic Maps sem sinal de celular.
        </p>
      </section>

      {/* 5. Galeria */}
      <section style={{ ...section, paddingTop: 0 }}>
        <h2 style={h2}>Chegar em casa já é um passeio</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12, marginTop: 20 }}>
          <figure style={{ margin: 0, gridRow: "span 2", borderRadius: 18, overflow: "hidden", background: "var(--c-000000)", position: "relative" }}>
            <video src={VIDEO.src} poster={VIDEO.poster} controls playsInline preload="none"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", maxHeight: 640 }} />
            <figcaption style={{ position: "absolute", top: 10, left: 10, display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, background: "color-mix(in srgb, var(--c-0c3320) 80%, transparent)", color: "var(--c-ffffff)", fontSize: 12 }}>
              <Play size={12} /> Vídeo
            </figcaption>
          </figure>
          {GALERIA.map(g => (
            <figure key={g.src} style={{ margin: 0, borderRadius: 18, overflow: "hidden", background: "var(--c-ddd5bd)" }}>
              <img src={g.src} alt={g.alt} loading="lazy" decoding="async" width={1200} height={676} style={{ width: "100%", height: "100%", aspectRatio: "16 / 10", objectFit: "cover", display: "block" }} />
            </figure>
          ))}
        </div>
        <p style={{ fontSize: 12, color: C.suave, marginTop: 10 }}>Imagens em perspectiva, de caráter ilustrativo.</p>
        <div style={{ marginTop: 14 }}><BotaoTour360 /></div>
        <GaleriaProjeto />
      </section>

      {/* Sobre (texto para quem busca — o mesmo vai no HTML inicial: shared/bomJardimsSeo.ts) */}
      <section style={{ ...section, paddingTop: 0 }}>
        <h2 style={h2}>Sobre o Condomínio de Chácaras Bom Jardims</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, marginTop: 20 }}>
          {SOBRE_BOM_JARDIMS.map(b => (
            <article key={b.titulo} style={{ padding: 20, borderRadius: 18, background: "var(--c-ffffff)", border: "1px solid var(--c-e2d9bf)" }}>
              <h3 style={{ fontFamily: SERIF, color: C.verde, fontSize: 20, margin: "0 0 8px" }}>{b.titulo}</h3>
              {b.paragrafos.map(p => <p key={p} style={{ margin: "0 0 10px", lineHeight: 1.6 }}>{p}</p>)}
            </article>
          ))}
        </div>
      </section>

      {/* Perguntas frequentes (também vão para o Google como FAQ — server/seo.ts) */}
      <section style={{ ...section, paddingTop: 0 }}>
        <h2 style={h2}>Perguntas frequentes sobre as Chácaras Bom Jardims</h2>
        <div style={{ display: "grid", gap: 10 }}>
          {FAQ_BOM_JARDIMS.map(f => (
            <details key={f.pergunta} style={{ padding: "14px 18px", borderRadius: 14, background: "var(--c-ffffff)", border: "1px solid var(--c-e2d9bf)" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, color: C.verde }}>{f.pergunta}</summary>
              <p style={{ margin: "10px 0 0", lineHeight: 1.55 }}>{f.resposta}</p>
            </details>
          ))}
        </div>
        <a href={AGENDAR_BOM_JARDIMS} style={{ display: "inline-block", marginTop: 20, padding: "15px 22px", borderRadius: 14, background: C.verde, color: "var(--c-ffffff)", fontWeight: 700, fontSize: 16, textDecoration: "none" }}>
          Agendar visita ao Bom Jardims
        </a>
      </section>

      {/* 6. Localização */}
      <section style={{ ...section, paddingTop: 0 }}>
        <h2 style={h2}>Localização</h2>
        <div style={{ padding: 20, borderRadius: 18, background: "var(--c-ffffff)", border: "1px solid var(--c-e2d9bf)", display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", maxWidth: 640 }}>
            <MapPin size={26} color={C.dourado} style={{ flexShrink: 0 }} />
            <p style={{ margin: 0, lineHeight: 1.5 }}>
              <b style={{ color: C.verde }}>Estrada do Piquiá dos Baianos, altura do km 15 da BR-222</b><br />
              Açailândia/MA · a área tem 41,1 ha, com a área de vivência às margens do córrego.
            </p>
          </div>
          <a href={rotaAteEntrada()} target="_blank" rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 18px", borderRadius: 12, background: C.verde, color: "var(--c-ffffff)", fontWeight: 700, textDecoration: "none" }}>
            <Navigation size={18} /> Como chegar ao portal
          </a>
        </div>
      </section>

      {/* 7. Formulário */}
      <section ref={formRef} id="cadastro" style={{ background: C.verde }}>
        <div style={{ ...section, maxWidth: 720 }}>
          <h2 style={{ ...h2, color: "var(--c-ffffff)" }}>Receba o mapa pelo WhatsApp</h2>
          <p style={{ color: C.creme, margin: "0 0 24px" }}>
            Estamos em pré-lançamento. Deixe seu contato e receba o mapa das chácaras pelo WhatsApp, com as informações do condomínio.
          </p>
          <Formulario loteCodigo={selected} onClearLote={() => setSelected(undefined)} lotes={lotes} />
          <p style={{ color: C.creme, margin: "24px 0 12px", fontWeight: 700 }}>Prefere conversar agora?</p>
          <ContatosBotoes codigo={selLote?.status === "disponivel" ? selLote.codigo : undefined} />
        </div>
      </section>

      {/* 8. Rodapé */}
      <footer style={{ background: "var(--c-08261a)", color: C.creme }}>
        <div style={{ ...section, padding: "32px 16px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
          {contatos.map(c => (
            <div key={c.whatsapp}>
              <p style={{ margin: 0, fontSize: 13, color: C.dourado, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{c.papel}</p>
              <p style={{ margin: "4px 0 0", fontFamily: SERIF, fontSize: 20 }}>{c.nome}</p>
              <a href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer" style={{ color: "var(--c-ffffff)", fontSize: 18, fontWeight: 700, textDecoration: "none" }}>{c.telefone}</a>
            </div>
          ))}
          <div style={{ fontSize: 13, lineHeight: 1.6, color: "var(--c-bfc9b9)" }}>
            <p style={{ margin: 0 }}>Romatec Consultoria Total · CRECI J-1234 · CNPJ 17.261.987/0001-09</p>
            <p style={{ margin: 0 }}>Rua São Raimundo, n.º 10, Centro, Açailândia/MA</p>
            <p style={{ margin: 0 }}>José Romário Pinto Bezerra — Corretor CRECI/MA F-4.705</p>
            <div style={{ marginTop: 12 }}><BotaoInstagram usuario={instagram} claro /></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
