import { useEffect, useRef, useState } from "react";
import { Loader2, Minus, Plus, RotateCw, ScanFace } from "lucide-react";
import { detectarRosto, enquadrarNoOval } from "./detectarRosto";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Moldura da foto na carteirinha: 3×4 (19 × 25 mm), cantos levemente arredondados */
const QW = 240, QH = 320;
/** Arquivo enviado: 600 × 800 (o servidor guarda nesse tamanho) */
const SAIDA_W = 600, SAIDA_H = 800;

/**
 * Enquadrar a foto antes de enviar: arrasta para posicionar o rosto, aproxima/afasta e gira.
 * O que aparece dentro da moldura é exatamente o que sai na carteirinha e no contrato.
 */
export default function EnquadrarFoto({ arquivo, nome, onCancelar, onConfirmar }: {
  arquivo: File | null; nome: string; onCancelar: () => void; onConfirmar: (foto: Blob) => void;
}) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [giro, setGiro] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const arrasto = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const toques = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinca = useRef<{ dist: number; zoom: number } | null>(null);
  // Enquadramento automático: acha o rosto e encaixa no oval; se a pessoa já mexeu, não sobrescreve
  const [auto, setAuto] = useState<"procurando" | "ok" | "sem_rosto" | null>(null);
  const mexeu = useRef(false);

  useEffect(() => {
    if (!arquivo) { setImg(null); return; }
    const url = URL.createObjectURL(arquivo);
    const i = new Image();
    i.onload = () => { mexeu.current = false; setImg(i); setZoom(1); setGiro(0); setPos({ x: 0, y: 0 }); };
    i.src = url;
    return () => URL.revokeObjectURL(url);
  }, [arquivo]);

  // Tamanho da imagem (já girada) para cobrir a moldura no zoom 1
  const lados = img ? (giro % 180 === 0 ? [img.naturalWidth, img.naturalHeight] : [img.naturalHeight, img.naturalWidth]) : [1, 1];
  const cobre = Math.max(QW / lados[0], QH / lados[1]);
  const escala = cobre * zoom;
  const dw = lados[0] * escala, dh = lados[1] * escala;
  // Arraste livre (o vazio é coberto pela própria foto desfocada); só não deixa a foto sair inteira da moldura
  const limitar = (p: { x: number; y: number }, z = zoom) => {
    const e = cobre * z, mx = (lados[0] * e + QW) / 2 - 40, my = (lados[1] * e + QH) / 2 - 40;
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) };
  };
  const mudarZoom = (z: number) => { mexeu.current = true; const nz = Math.min(4, Math.max(0.5, z)); setZoom(nz); setPos(p => limitar(p, nz)); };

  const centralizar = async (manual = false) => {
    if (!img) return;
    setAuto("procurando");
    const r = await detectarRosto(img, giro);
    if (!r) { setAuto("sem_rosto"); return; }
    if (mexeu.current && !manual) { setAuto(null); return; }
    const l = giro % 180 === 0 ? [img.naturalWidth, img.naturalHeight] : [img.naturalHeight, img.naturalWidth];
    const c = Math.max(QW / l[0], QH / l[1]);
    const e = enquadrarNoOval(r, [l[0], l[1]], c, QW, QH);
    setZoom(e.zoom); setPos(limitar(e.pos, e.zoom)); setAuto("ok");
  };
  useEffect(() => { if (img) void centralizar(); }, [img, giro]); // eslint-disable-line react-hooks/exhaustive-deps

  const desce = (e: React.PointerEvent) => {
    mexeu.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    toques.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (toques.current.size === 2) {
      const [a, b] = Array.from(toques.current.values());
      pinca.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
      arrasto.current = null;
    } else arrasto.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
  };
  const move = (e: React.PointerEvent) => {
    if (!toques.current.has(e.pointerId)) return;
    toques.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinca.current && toques.current.size === 2) {
      const [a, b] = Array.from(toques.current.values());
      mudarZoom(pinca.current.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / pinca.current.dist));
      return;
    }
    const a = arrasto.current;
    if (a) setPos(limitar({ x: a.px + e.clientX - a.x, y: a.py + e.clientY - a.y }));
  };
  const sobe = (e: React.PointerEvent) => {
    toques.current.delete(e.pointerId);
    if (toques.current.size < 2) pinca.current = null;
    if (!toques.current.size) arrasto.current = null;
  };

  const confirmar = () => {
    if (!img) return;
    const k = SAIDA_W / QW;
    const cv = document.createElement("canvas");
    cv.width = SAIDA_W; cv.height = SAIDA_H;
    const ctx = cv.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, SAIDA_W, SAIDA_H);
    // Fundo: a própria foto ampliada e desfocada (cobre o vazio quando o rosto é deslocado ou a foto é afastada)
    ctx.save();
    ctx.translate(SAIDA_W / 2, SAIDA_H / 2);
    ctx.rotate((giro * Math.PI) / 180);
    ctx.filter = "blur(24px) brightness(0.85)";
    const fw = img.naturalWidth * cobre * k * 1.15, fh = img.naturalHeight * cobre * k * 1.15;
    ctx.drawImage(img, -fw / 2, -fh / 2, fw, fh);
    ctx.restore();
    ctx.filter = "none";
    ctx.translate(SAIDA_W / 2 + pos.x * k, SAIDA_H / 2 + pos.y * k);
    ctx.rotate((giro * Math.PI) / 180);
    const w = img.naturalWidth * escala * k, h = img.naturalHeight * escala * k;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    cv.toBlob(b => b && onConfirmar(b), "image/jpeg", 0.9);
  };

  return (
    <Dialog open={!!arquivo} onOpenChange={o => { if (!o) onCancelar(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Enquadrar a foto — {nome}</DialogTitle></DialogHeader>
        <p className="text-xs text-muted-foreground">Arraste a foto para encaixar o rosto na guia, aproxime ou afaste (barra ou dois dedos) e gire se precisar. Sai assim na carteirinha e no contrato.</p>
        <div className="mx-auto overflow-hidden rounded-lg border-2 border-[var(--rt-gold)] bg-black/40 touch-none select-none"
          style={{ width: QW, height: QH, position: "relative", cursor: "grab" }}
          onPointerDown={desce} onPointerMove={move} onPointerUp={sobe} onPointerCancel={sobe}
          onWheel={e => mudarZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))}>
          {img && (
            <img src={img.src} alt="" draggable={false} aria-hidden
              style={{
                position: "absolute", left: "50%", top: "50%", maxWidth: "none", filter: "blur(10px) brightness(0.85)",
                width: img.naturalWidth * cobre * 1.15, height: img.naturalHeight * cobre * 1.15,
                transform: `translate(-50%, -50%) rotate(${giro}deg)`,
              }} />
          )}
          {img && (
            <img src={img.src} alt="" draggable={false}
              style={{
                position: "absolute", left: "50%", top: "50%", maxWidth: "none",
                width: img.naturalWidth * escala, height: img.naturalHeight * escala,
                transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px) rotate(${giro}deg)`,
              }} />
          )}
          {/* Guia do rosto */}
          <div className="pointer-events-none absolute left-1/2 top-[12%] h-[52%] w-[56%] -translate-x-1/2 rounded-[50%] border border-dashed border-white/60" />
        </div>
        <div className="flex items-center justify-center gap-2">
          <Button size="icon" variant="outline" className="h-9 w-9" onClick={() => mudarZoom(zoom / 1.15)} aria-label="Afastar"><Minus className="h-4 w-4" /></Button>
          <input type="range" min={0.5} max={4} step={0.01} value={zoom} onChange={e => mudarZoom(Number(e.target.value))} className="w-32 accent-[var(--rt-gold)]" aria-label="Aproximar" />
          <Button size="icon" variant="outline" className="h-9 w-9" onClick={() => mudarZoom(zoom * 1.15)} aria-label="Aproximar"><Plus className="h-4 w-4" /></Button>
          <Button size="icon" variant="outline" className="h-9 w-9" onClick={() => { mexeu.current = false; setGiro(g => (g + 90) % 360); setPos({ x: 0, y: 0 }); setZoom(1); }} aria-label="Girar"><RotateCw className="h-4 w-4" /></Button>
        </div>
        <div className="flex min-h-5 flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
          {auto === "procurando" && <span className="inline-flex items-center gap-1"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Procurando o rosto…</span>}
          {auto === "ok" && <span>Rosto centralizado automaticamente. Ajuste se quiser.</span>}
          {auto === "sem_rosto" && <span>Não achei um rosto nesta foto. Ajuste à mão ou use outra foto.</span>}
          {img && auto !== "procurando" && (
            <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => void centralizar(true)}>
              <ScanFace className="h-3.5 w-3.5" /> Centralizar rosto
            </Button>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancelar}>Cancelar</Button>
          <Button onClick={confirmar} disabled={!img}>Usar esta foto</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
