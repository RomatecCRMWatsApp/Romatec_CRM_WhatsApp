import { describe, expect, it } from 'vitest';
import { distanciaMetros, formatarDistancia, menorDistancia, type Pt } from '../shared/medidaMapa';

// 1 grau de latitude ≈ 111.195 m; perto de Açailândia (lat -4,9)
const lat0 = -4.9, lon0 = -47.5;
const m2lat = (m: number) => m / 111_195;
const m2lon = (m: number) => m / (111_195 * Math.cos((lat0 * Math.PI) / 180));

describe('medidas no mapa', () => {
  it('distância entre dois pontos', () => {
    expect(distanciaMetros([lon0, lat0], [lon0, lat0 + m2lat(100)])).toBeCloseTo(100, 0);
    expect(distanciaMetros([lon0, lat0], [lon0 + m2lon(250), lat0])).toBeCloseTo(250, 0);
  });

  it('chácara 50×50 m e rio reto a 120 m da divisa leste: mede da divisa, não do centro', () => {
    const ch: Pt[] = [[lon0, lat0], [lon0 + m2lon(50), lat0], [lon0 + m2lon(50), lat0 + m2lat(50)], [lon0, lat0 + m2lat(50)]];
    const rio: Pt[] = [[lon0 + m2lon(170), lat0 - m2lat(300)], [lon0 + m2lon(170), lat0 + m2lat(300)]];
    const r = menorDistancia(ch, rio)!;
    expect(r.metros).toBeCloseTo(120, 0);
    expect(r.de[0]).toBeCloseTo(lon0 + m2lon(50), 6);
  });

  it('rio cruzando a chácara dá zero', () => {
    const ch: Pt[] = [[lon0, lat0], [lon0 + m2lon(50), lat0], [lon0 + m2lon(50), lat0 + m2lat(50)], [lon0, lat0 + m2lat(50)]];
    expect(menorDistancia(ch, [[lon0 - m2lon(10), lat0 + m2lat(25)], [lon0 + m2lon(60), lat0 + m2lat(25)]])!.metros).toBe(0);
  });

  it('formata em m e km', () => {
    expect(formatarDistancia(87.4)).toBe('87 m');
    expect(formatarDistancia(1240)).toBe('1,24 km');
  });
});
