import { useEffect } from "react";
import { useCartaoDoLink } from "@/lib/cartaoVendas";
import { Instagram, MessageCircle } from "lucide-react";
import { CARTAO_PADRAO, INSTAGRAM_PADRAO, linkInstagram, type CartaoVendas } from "@shared/cartaoVendas";

/**
 * Identidade e conteúdo comuns das páginas públicas do Bom Jardims (/bom-jardims e /bom-jardims/chacara/:codigo).
 * Regras do pacote (README §0): sem preço, CRECI e os dois contatos com o mesmo destaque.
 */

export const C = { verde: "#0C3320", dourado: "#C9A84C", destaque: "#F2C04B", creme: "#F3EEDF", texto: "#23352A", suave: "#5C6B5F" };
export const SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
export const SANS = "Lato, 'Segoe UI', Arial, sans-serif";

export const CONTATOS = [
  { papel: "Corretor · CRECI/MA F-4.705", nome: "José Romário", telefone: "(99) 9 9181-1246", whatsapp: "5599991811246" },
  { papel: "Empreendimento", nome: "Bom Jardims", telefone: "(99) 9 9181-1246", whatsapp: "5599991811246" },
];

/** Fotos e vídeo do empreendimento (não há galeria por chácara) */
export const GALERIA = [
  { src: "/bom-jardims/portal-noite.webp", alt: "Portal de entrada à noite (perspectiva ilustrativa)" },
  { src: "/bom-jardims/portal-frontal.webp", alt: "Portal de entrada — vista frontal (perspectiva ilustrativa)" },
  { src: "/bom-jardims/stand-perspectiva.webp", alt: "Stand de vendas e administração na entrada do condomínio (perspectiva ilustrativa)" },
  { src: "/bom-jardims/stand-aerea.webp", alt: "Stand de vendas e administração — vista aérea (perspectiva ilustrativa)" },
];
export const VIDEO = { src: "/bom-jardims/video.mp4", poster: "/bom-jardims/video-poster.webp" };

/**
 * Projeto arquitetônico (pranchas PA-01 rev. V2 Portal/Guarita — sem ala esquerda, ao lado do stand — e PA-02 Administração/Stand,
 * na área de entrada, junto ao portal):
 * fachada e planta baixa, já com o título da prancha na imagem. Mostrados inteiros (sem corte).
 */
export const PROJETO = [
  { src: "/bom-jardims/projeto-portal-fachada.webp", alt: "Fachada frontal — portal de entrada na Rua Walter e Maria (esquina com a Rua Cedro), ao lado do stand de vendas (projeto PA-01 rev. V2)", w: 1600, h: 911, pdf: "/bom-jardims/projeto-portal-v2.pdf" },
  { src: "/bom-jardims/projeto-portal-planta.webp", alt: "Planta baixa — portal, guarita e portão de pedestres, do limite da fazenda ao canto do stand (projeto PA-01 rev. V2)", w: 1600, h: 1289, pdf: "/bom-jardims/projeto-portal-v2.pdf" },
  { src: "/bom-jardims/projeto-portal-implantacao.webp", alt: "Implantação — portal, área administrativa e stand de vendas na entrada (projeto V2)", w: 1600, h: 1068, pdf: "/bom-jardims/projeto-portal-v2.pdf" },
  { src: "/bom-jardims/projeto-stand-fachada.webp", alt: "Fachada frontal — administração e stand de vendas (projeto PA-02)", w: 1600, h: 549 },
  { src: "/bom-jardims/projeto-stand-planta.webp", alt: "Planta baixa — administração e stand de vendas na área de entrada (projeto PA-02)", w: 1600, h: 1590 },
  { src: "/bom-jardims/projeto-stand-implantacao.webp", alt: "Planta de implantação — área administrativa e stand de vendas na entrada, junto ao portal (4.125 m², projeto V2)", w: 1600, h: 1132, pdf: "/bom-jardims/projeto-stand-implantacao.pdf" },
];

/** Bloco "Projeto — portal e stand de vendas": imagens inteiras, cada uma abre em tamanho grande */
export function GaleriaProjeto() {
  return (
    <div style={{ marginTop: 28 }}>
      <h3 style={{ fontFamily: SERIF, color: C.verde, fontSize: 22, margin: "0 0 4px" }}>Projeto — portal de entrada e stand de vendas</h3>
      <p style={{ color: C.suave, margin: "0 0 14px", fontSize: 14 }}>Fachadas e plantas baixas do projeto arquitetônico. Toque para ampliar.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 12, alignItems: "center" }}>
        {PROJETO.map(p => (
          <a key={p.src} href={(p as { pdf?: string }).pdf ?? p.src} target="_blank" rel="noopener noreferrer" title={p.alt}
            style={{ display: "block", borderRadius: 14, overflow: "hidden", background: "var(--c-ffffff)", border: "1px solid var(--c-e2d9bf)" }}>
            <img src={p.src} alt={p.alt} loading="lazy" width={p.w} height={p.h}
              style={{ width: "100%", height: "auto", maxHeight: 460, objectFit: "contain", display: "block" }} />
          </a>
        ))}
      </div>
    </div>
  );
}

export function waLink(numero: string, codigo?: string) {
  const msg = codigo
    ? `Olá! Tenho interesse na chácara ${codigo} do Condomínio de Chácaras Bom Jardims.`
    : "Olá! Tenho interesse no Condomínio de Chácaras Bom Jardims.";
  return `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
}

export function useBrandFonts() {
  useEffect(() => {
    const id = "bomjardims-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=Playfair+Display:wght@600;700&display=swap";
    document.head.appendChild(link);
  }, []);
}

/**
 * Contatos da página: quem compartilhou o link (?c=…) aparece no lugar do corretor padrão — com CRECI
 * quando tiver; o contato do empreendimento continua.
 */
export function useContatos() {
  const cartao = useCartaoDoLink();
  // Sem corretor parceiro: só o José (o "Empreendimento" usa o mesmo número)
  if (!cartao?.whatsapp) return [CONTATOS[0]];
  const papel = cartao.creci ? `${cartao.papel} · ${cartao.creci}` : cartao.papel;
  return [{ papel, nome: cartao.nome, telefone: cartao.telefones[0] ?? "", whatsapp: cartao.whatsapp }, CONTATOS[1]];
}

/** Instagram de quem compartilhou o link (?c=…); sem ele, o institucional @avalieimob */
export function useInstagram(): string {
  return useCartaoDoLink()?.instagram || INSTAGRAM_PADRAO;
}

/** "Siga no Instagram @…" — abre o perfil (link limpo) em nova aba */
export function BotaoInstagram({ usuario, claro }: { usuario: string; claro?: boolean }) {
  return (
    <a href={linkInstagram(usuario)} target="_blank" rel="noopener noreferrer" aria-label={`Siga no Instagram @${usuario}`}
      style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 12, fontWeight: 700, textDecoration: "none",
        ...(claro ? { border: "1px solid color-mix(in srgb, var(--c-f3eedf) 40%, transparent)", color: "var(--c-ffffff)" } : { background: "linear-gradient(45deg,var(--c-f58529),var(--c-dd2a7b) 55%,var(--c-8134af))", color: "var(--c-ffffff)" }) }}>
      <Instagram size={20} /> Siga no Instagram @{usuario}
    </a>
  );
}

export function ContatosBotoes({ codigo }: { codigo?: string }) {
  const contatos = useContatos();
  const instagram = useInstagram();
  return (
    <>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
      {contatos.map(c => (
        <a key={c.whatsapp} href={waLink(c.whatsapp, codigo)} target="_blank" rel="noopener noreferrer"
          style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 14, background: "var(--c-1f8a4c)", color: "var(--c-ffffff)", textDecoration: "none" }}>
          <MessageCircle size={26} />
          <span style={{ lineHeight: 1.25 }}>
            <span style={{ display: "block", fontSize: 12, opacity: 0.9 }}>{c.papel}</span>
            <span style={{ display: "block", fontWeight: 700 }}>{c.nome} · {c.telefone}</span>
          </span>
        </a>
      ))}
    </div>
    <div style={{ marginTop: 12 }}><BotaoInstagram usuario={instagram} /></div>
    </>
  );
}

/** Corretor de quem compartilhou o link (?c=…); sem link de corretor, o padrão (José Romário) */
export function useCorretorDoLink(): CartaoVendas & { doLink: boolean } {
  const c = useCartaoDoLink();
  return c?.whatsapp ? { ...c, doLink: true } : { ...CARTAO_PADRAO, doLink: false };
}

/** "Corretor(a) Fulano · CRECI/MA 8.662" */
export const rotuloCorretor = (c: CartaoVendas) => [`${c.papel} ${c.nome}`, c.creci].filter(Boolean).join(" · ");
