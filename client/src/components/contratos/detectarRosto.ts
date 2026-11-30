/**
 * Detecção de rosto no próprio navegador (MediaPipe Face Detector, Apache-2.0), para enquadrar a foto da carteirinha.
 * Só acha ONDE está o rosto: não reconhece quem é, não gera biometria e a foto não sai do aparelho.
 * Modelo e WASM são servidos pelo próprio CRM (nada de CDN). Em qualquer falha devolve null e o enquadramento fica manual.
 */
import loaderUrl from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import binaryUrl from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";

export interface Rosto { x: number; y: number; w: number; h: number }

let detector: Promise<any | null> | null = null;

function carregar() {
  if (!detector) {
    detector = (async () => {
      try {
        const { FaceDetector } = await import("@mediapipe/tasks-vision");
        return await FaceDetector.createFromOptions({ wasmLoaderPath: loaderUrl, wasmBinaryPath: binaryUrl }, {
          baseOptions: { modelAssetPath: "/modelos/blaze_face_short_range.tflite", delegate: "CPU" },
          runningMode: "IMAGE", minDetectionConfidence: 0.5,
        });
      } catch (e: any) {
        console.warn("[Carteirinha] detector de rosto indisponível:", e?.message ?? e);
        detector = null;
        return null;
      }
    })();
  }
  return detector;
}

/** Maior rosto da imagem já girada (giro em graus, múltiplo de 90), em pixels dessa imagem girada */
export async function detectarRosto(img: HTMLImageElement, giro: number): Promise<Rosto | null> {
  const d = await carregar();
  if (!d) return null;
  try {
    // Reduz para no máximo 640 px (rápido no celular) e aplica o giro
    const deitado = giro % 180 !== 0;
    const lw = deitado ? img.naturalHeight : img.naturalWidth, lh = deitado ? img.naturalWidth : img.naturalHeight;
    const k = Math.min(1, 640 / Math.max(lw, lh));
    const cv = document.createElement("canvas");
    cv.width = Math.round(lw * k); cv.height = Math.round(lh * k);
    const ctx = cv.getContext("2d")!;
    ctx.translate(cv.width / 2, cv.height / 2);
    ctx.rotate((giro * Math.PI) / 180);
    ctx.drawImage(img, (-img.naturalWidth * k) / 2, (-img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    const r = d.detect(cv);
    const caixas = (r?.detections ?? []).map((x: any) => x.boundingBox).filter(Boolean);
    if (!caixas.length) return null;
    const b = caixas.reduce((m: any, x: any) => (x.width * x.height > m.width * m.height ? x : m));
    return { x: b.originX / k, y: b.originY / k, w: b.width / k, h: b.height / k };
  } catch (e: any) {
    console.warn("[Carteirinha] falha ao detectar rosto:", e?.message ?? e);
    return null;
  }
}

/**
 * Zoom e deslocamento para o rosto caber na guia oval da moldura (largura qw × altura qh).
 * lados = tamanho da imagem girada; cobre = escala que cobre a moldura no zoom 1.
 */
export function enquadrarNoOval(r: Rosto, lados: [number, number], cobre: number, qw: number, qh: number) {
  // A guia ocupa 52% da altura a partir de 12% do topo; a caixa do detector vai da testa ao queixo
  const alvoAltura = qh * 0.52 * 0.62;
  const zoom = Math.min(4, Math.max(0.5, alvoAltura / (r.h * cobre)));
  const escala = cobre * zoom;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  const alvoY = qh * (0.12 + 0.26) + qh * 0.03; // um pouco abaixo do centro do oval (o cabelo fica acima da caixa)
  return {
    zoom,
    pos: { x: -(cx - lados[0] / 2) * escala, y: alvoY - qh / 2 - (cy - lados[1] / 2) * escala },
  };
}
