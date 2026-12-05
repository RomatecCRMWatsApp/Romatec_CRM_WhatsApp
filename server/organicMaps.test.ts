import { describe, expect, it } from 'vitest';
import { coordenadasGe0, linkOrganicMaps } from '../shared/organicMaps';

describe('link do Organic Maps (ge0)', () => {
  it('bate com os vetores de teste do próprio Organic Maps', () => {
    expect(linkOrganicMaps(0, 0, 'Name', 19)).toBe('https://omaps.app/8wAAAAAAAA/Name');
    expect(linkOrganicMaps(0, 0, '', 19)).toBe('https://omaps.app/8wAAAAAAAA');
    expect(linkOrganicMaps(0, 0, 'Name', 2)).toBe('https://omaps.app/AwAAAAAAAA/Name');
    expect(`B${coordenadasGe0(45, 0)}`).toBe('Byqqqqqqqq');
    expect(`B${coordenadasGe0(45, 45)}`).toBe('Bzqqqqqqqq');
    expect(`B${coordenadasGe0(-90, 179.999999)}`).toBe('BVVVVVVVVV');
    expect(`B${coordenadasGe0(-0.000001, -0.000001)}`).toBe('BP________');
  });
  it('codifica o nome como o app (espaço vira _, acento em UTF-8)', () => {
    expect(linkOrganicMaps(-4.9287718, -47.3809935, 'Portal Bom Jardims')).toMatch(/^https:\/\/omaps\.app\/[A-Za-z0-9_-]{10}\/Portal_Bom_Jardims$/);
    expect(linkOrganicMaps(0, 0, 'Chácara C05', 19)).toBe('https://omaps.app/8wAAAAAAAA/Ch%C3%A1cara_C05');
  });
});

describe('mapa offline (KML para Organic Maps)', () => {
  it('traz contorno e pino de cada chácara, portal, rota e a chácara do comprador destacada', async () => {
    const { kmlOffline, nomeArquivoOffline } = await import('../shared/kmlBomJardims');
    const q = (x: number): [number, number][] => [[x, 0], [x + 0.001, 0], [x + 0.001, 0.001], [x, 0.001]];
    const g = { perimetro: q(0), lotes: [
      { codigo: 'C05', quadra: 'C', numero: 5, areaM2: 3000, comercializavel: true, poly: q(0) },
      { codigo: 'D04', quadra: 'D', numero: 4, areaM2: 2500, comercializavel: true, poly: q(0.002) },
    ] };
    const kml = kmlOffline(g, { rota: [[-47.5, -4.9], [-47.38, -4.93]], destaque: 'c05', portal: { lat: -4.93, lon: -47.38 } });
    expect(kml).toContain('<name>Chácara C05 (sua)</name>');
    expect(kml).toContain('<name>D04</name>');
    expect(kml).toContain('Portal de entrada');
    expect(kml).toContain('Rota: centro de Açailândia');
    expect((kml.match(/<LineString>/g) ?? []).length).toBe(4); // perímetro + rota + 2 chácaras
    expect(kml).not.toContain('<Polygon>');
    expect(nomeArquivoOffline('c05')).toBe('bom-jardims-offline-C05.kml');
  });
});
