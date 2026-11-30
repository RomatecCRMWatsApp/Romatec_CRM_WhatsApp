/**
 * Configurações › Página da manhã no WhatsApp: liga/desliga, mostra a prévia de hoje e envia agora.
 * Sai sozinha todo dia, a partir das 7h (server/resumoDiario.ts).
 */
import { useState } from "react";
import { toast } from "sonner";
import { Eye, Loader2, Send } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function ResumoDiarioConfig() {
  const utils = trpc.useUtils();
  const { data: estado } = trpc.resumoDiario.estado.useQuery();
  const [verPrevia, setVerPrevia] = useState(false);
  const previa = trpc.resumoDiario.previa.useQuery(undefined, { enabled: verPrevia, staleTime: 60_000 });
  const ligar = trpc.resumoDiario.definirLigado.useMutation({
    onSuccess: (_r, v) => { utils.resumoDiario.estado.invalidate(); toast.success(v.ligado ? "Página da manhã ligada" : "Página da manhã desligada"); },
    onError: e => toast.error(e.message),
  });
  const enviar = trpc.resumoDiario.enviarAgora.useMutation({
    onSuccess: r => {
      const falhas = r.resultado.filter(x => !x.ok);
      if (falhas.length) toast.error(`Não enviou para ${falhas.map(f => `${f.nome} (${f.erro})`).join(", ")}`);
      else toast.success(`Página da manhã enviada no WhatsApp (${r.resultado.map(x => x.nome).join(", ")})`);
    },
    onError: e => toast.error(e.message),
  });

  return (
    <Card className="bg-card border-border">
      <CardHeader><CardTitle className="text-foreground">Página da manhã no WhatsApp</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Todo dia, a partir das 7h, chega no WhatsApp do administrador o que importa hoje: o que precisa de você, visitas e retornos do dia,
          leads sem corretor, contratos esperando assinatura, parcelas que vencem hoje e o que está em atraso.
        </p>
        <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
          <span className="text-sm text-foreground">Enviar todo dia às 7h</span>
          <Switch checked={estado?.ligado ?? true} disabled={!estado || ligar.isPending} onCheckedChange={v => ligar.mutate({ ligado: v })} aria-label="Enviar a página da manhã todo dia" />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setVerPrevia(v => !v)}><Eye className="mr-1.5 h-4 w-4" /> {verPrevia ? "Esconder a prévia" : "Ver a prévia"}</Button>
          <Button size="sm" className="bg-ok-600 text-white hover:bg-ok-700" disabled={enviar.isPending}
            onClick={() => { if (confirm("Enviar a página da manhã de hoje agora para o seu WhatsApp?")) enviar.mutate(); }}>
            {enviar.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Send className="mr-1.5 h-4 w-4" />} Enviar agora
          </Button>
        </div>
        {verPrevia && (
          previa.isLoading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> Montando…</p>
          : previa.error ? <p className="text-sm text-danger-300">{previa.error.message}</p>
          : previa.data && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Vai para: {previa.data.destinatarios.length ? previa.data.destinatarios.map(d => `${d.nome} (${d.telefone})`).join(", ") : "nenhum administrador com telefone cadastrado"}
              </p>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-ok-600/15 p-3 font-sans text-sm text-foreground">{previa.data.texto}</pre>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
