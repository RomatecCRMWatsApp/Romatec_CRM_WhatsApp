/**
 * Organic Maps (app de mapas grátis, funciona sem internet, mapa do OpenStreetMap).
 * Link curto "ge0" (https://omaps.app/<zoom><coordenadas>/<nome>): abre direto no app quando instalado e, no navegador,
 * mostra o ponto no site do Organic Maps. Algoritmo portado de organicmaps/libs/ge0/url_generator.cpp (Apache-2.0).
 */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BITS = 30;            // kMaxCoordBits = kMaxPointBytes (10) * 3
const MAX = 2 ** BITS - 1;

/** Latitude [-90, 90] → [0, MAX] */
function latParaInt(lat: number): number {
  const x = ((lat + 90) / 180) * MAX;
  return x < 0 ? 0 : x > MAX ? MAX : Math.round(x);
}

/** Longitude normalizada em [-180, 180) */
function lon180(lon: number): number {
  if (lon >= 0) return ((lon + 180) % 360) - 180;
  const l = ((lon - 180) % 360) + 180;
  return l < 180 ? l : l - 360;
}

/** Longitude [-180, 180) → [0, MAX] */
function lonParaInt(lon: number): number {
  const x = ((lon180(lon) + 180) / 360) * (MAX + 1) + 0.5;
  return x <= 0 || x >= MAX + 1 ? 0 : Math.floor(x);
}

/** 9 caracteres com os bits de latitude e longitude intercalados (precisão de poucos metros) */
export function coordenadasGe0(lat: number, lon: number, caracteres = 9): string {
  const la = latParaInt(lat), lo = lonParaInt(lon);
  let s = '';
  for (let i = 0, desloc = BITS - 3; i < caracteres; i++, desloc -= 3) {
    const a = (la >> desloc) & 7, b = (lo >> desloc) & 7;
    s += B64[((a >> 2) & 1) << 5 | ((b >> 2) & 1) << 4 | ((a >> 1) & 1) << 3 | ((b >> 1) & 1) << 2 | (a & 1) << 1 | (b & 1)];
  }
  return s;
}

/** Nome no link: espaço vira "_" e caracteres especiais são codificados (como o app faz) */
function nomeNoLink(nome: string): string {
  const trocado = Array.from(nome).map(c => (c === ' ' ? '_' : c === '_' ? ' ' : c)).join('');
  return Array.from(new TextEncoder().encode(trocado)).map(byte => {
    const c = String.fromCharCode(byte);
    return byte < 0x20 || byte >= 0x7f || ` <>#%"!*'();:@&=+$,/?[]{}\\|^\``.includes(c)
      ? `%${byte.toString(16).toUpperCase().padStart(2, '0')}` : c;
  }).join('');
}

/** https://omaps.app/… — abre o ponto no Organic Maps (zoom 4 a 19,75) */
export function linkOrganicMaps(lat: number, lon: number, nome = '', zoom = 16): string {
  const z = zoom <= 4 ? 0 : zoom >= 19.75 ? 63 : Math.floor((zoom - 4) * 4);
  return `https://omaps.app/${B64[z]}${coordenadasGe0(lat, lon)}${nome ? `/${nomeNoLink(nome)}` : ''}`;
}

/** Páginas oficiais para instalar o app */
export const ORGANIC_MAPS_ANDROID = 'https://play.google.com/store/apps/details?id=app.organicmaps';
export const ORGANIC_MAPS_IPHONE = 'https://apps.apple.com/app/organic-maps/id1567437057';
