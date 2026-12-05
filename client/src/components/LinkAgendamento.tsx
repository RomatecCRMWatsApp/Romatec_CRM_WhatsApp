import { CalendarCheck, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import BotaoCopiar from "@/components/sistema/BotaoCopiar";
import { comRef, useCartaoVendas } from "@/lib/cartaoVendas";

/** Link de agendamento do empreendimento com a referência de quem compartilha (lead e pedido caem com essa pessoa) */
export function linkAgendamento(slug: string, ref: string | null | undefined, origem = window.location.origin) {
  return comRef(`${origem}/agendar/${slug}`, ref);
}

export default function LinkAgendamento({ slug, nome, compacto }: { slug: string; nome?: string; compacto?: boolean }) {
  const { ref } = useCartaoVendas();
  const link = linkAgendamento(slug, ref);
  const compartilhar = async () => {
    const texto = `Agende seu atendimento${nome ? ` no ${nome}` : ""}: preencha o formulário e eu confirmo o dia e o horário com você.`;
    if (navigator.share) { try { await navigator.share({ title: nome ? `Agendamento — ${nome}` : "Agendamento", text: texto, url: link }); return; } catch { /* cancelado */ } }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${texto}\n${link}`)}`, "_blank", "noopener");
  };
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compacto ? "" : "rounded-lg border border-border p-2.5"}`}>
      {!compacto && <p className="flex w-full items-center gap-1.5 text-xs text-muted-foreground"><CalendarCheck className="h-3.5 w-3.5" /> Link de agendamento (formulário que vira lead e pedido na sua agenda)</p>}
      <BotaoCopiar texto={link} rotulo="Copiar link de agendamento" titulo="Copiar o link de agendamento" />
      <Button size="sm" variant="outline" className="h-8 text-xs border-[color:var(--c-25d366)]/40 text-[color:var(--c-1fa855)] hover:text-[color:var(--c-1fa855)]" onClick={compartilhar}><Share2 className="mr-1 h-3.5 w-3.5" /> Compartilhar</Button>
    </div>
  );
}
