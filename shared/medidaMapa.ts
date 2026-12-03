/**
 * Medidas no mapa (coordenadas [longitude, latitude] em graus, SIRGAS/WGS84).
 * Distâncias em linha reta sobre o terreno, em metros — usadas na régua do mapa 3D e na distância chácara × rio.
 */
export type Pt = [number, number];

const R = 6_371_008.8; // raio médio da Terra (m)
const rad = (g: number) => (g * Math.PI) / 180;

/** Distância entre dois pontos (haversine), em metros */
export function distanciaMetros(a: Pt, b: Pt): number {
  const dLat = rad(b[1] - a[1]), dLon = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Converte para metros num plano local (precisão de centímetros na escala de um loteamento) */
function plano(origem: Pt) {
  const kx = R * Math.cos(rad(origem[1])) * (Math.PI / 180), ky = R * (Math.PI / 180);
  return {
    ida: (p: Pt): [number, number] => [(p[0] - origem[0]) * kx, (p[1] - origem[1]) * ky],
    volta: (q: [number, number]): Pt => [origem[0] + q[0] / kx, origem[1] + q[1] / ky],
  };
}

/** Ponto mais próximo de p no segmento a-b (no plano em metros) */
function noSegmento(p: [number, number], a: [number, number], b: [number, number]): [number, number] {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return [a[0] + t * dx, a[1] + t * dy];
}

function cruzam(a: [number, number], b: [number, number], c: [number, number], d: [number, number]): [number, number] | null {
  const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  if (!den) return null;
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den;
  const u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])] : null;
}

/**
 * Menor distância entre a divisa de um polígono (chácara) e uma linha (rio), com os dois pontos que a definem.
 * Se a linha cruza a chácara, a distância é 0.
 */
export function menorDistancia(poligono: Pt[], linha: Pt[]): { metros: number; de: Pt; ate: Pt } | null {
  if (poligono.length < 2 || linha.length < 2) return null;
  const pr = plano(poligono[0]);
  const P = poligono.map(pr.ida), L = linha.map(pr.ida);
  if (P.length > 2 && (P[0][0] !== P[P.length - 1][0] || P[0][1] !== P[P.length - 1][1])) P.push(P[0]);
  let melhor = { d: Infinity, de: P[0], ate: L[0] };
  const testar = (de: [number, number], ate: [number, number]) => {
    const d = Math.hypot(de[0] - ate[0], de[1] - ate[1]);
    if (d < melhor.d) melhor = { d, de, ate };
  };
  for (let i = 0; i + 1 < P.length; i++) {
    for (let j = 0; j + 1 < L.length; j++) {
      const x = cruzam(P[i], P[i + 1], L[j], L[j + 1]);
      if (x) testar(x, x);
      testar(P[i], noSegmento(P[i], L[j], L[j + 1]));
      testar(P[i + 1], noSegmento(P[i + 1], L[j], L[j + 1]));
      testar(noSegmento(L[j], P[i], P[i + 1]), L[j]);
      testar(noSegmento(L[j + 1], P[i], P[i + 1]), L[j + 1]);
    }
  }
  const de = pr.volta(melhor.de), ate = pr.volta(melhor.ate);
  return { metros: melhor.d < 0.005 ? 0 : distanciaMetros(de, ate), de, ate };
}

/** "87 m", "1,24 km" */
export function formatarDistancia(m: number): string {
  if (m < 1000) return `${Math.round(m).toLocaleString("pt-BR")} m`;
  return `${(m / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
}
