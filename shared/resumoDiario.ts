/**
 * Página da manhã: todo dia, a partir das 7h (Brasília), um resumo do que importa HOJE para o administrador.
 * Regras puras: o dia de referência e o texto do WhatsApp (o mesmo texto aparece na prévia em Configurações).
 */

export interface ItemHora { hora: string; nome: string; detalhe?: string | null }
export interface AssinaturaPendente { numero: string; lote: string | null; faltam: string[] }
export interface DadosResumoDiario {
  dia: string; // AAAA-MM-DD (Brasília)
  visitas: ItemHora[];
  retornos: ItemHora[];
  leads: { semResponsavel: number; quentesSemResponsavel: number; novosOntem: number };
  assinaturas: AssinaturaPendente[];
  dinheiro: { vencemHoje: number; valorHoje: number; vencidas: number; valorVencido: number; clientesEmAtraso: number };
  pedidosAcesso: number;
}

const DIA = 86_400_000;
const isoDia = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Dia e hora de Brasília (UTC-3) */
export function hojeBrasilia(agora = Date.now()) {
  const br = agora - 3 * 3600_000;
  return { dia: isoDia(br), ontem: isoDia(br - DIA), hora: new Date(br).getUTCHours(), diaSemana: new Date(br).getUTCDay() };
}

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

/** O que precisa de você hoje (para o topo e para saber se o dia está "tranquilo") */
export function pendenciasDoDia(d: DadosResumoDiario): string[] {
  const p: string[] = [];
  if (d.leads.quentesSemResponsavel) p.push(`passar ${plural(d.leads.quentesSemResponsavel, 'lead quente', 'leads quentes')} para um corretor`);
  else if (d.leads.semResponsavel) p.push(`distribuir ${plural(d.leads.semResponsavel, 'lead', 'leads')} sem corretor`);
  if (d.assinaturas.length) p.push(`cobrar ${plural(d.assinaturas.length, 'assinatura de contrato', 'assinaturas de contratos')}`);
  if (d.dinheiro.vencidas) p.push(`ver ${plural(d.dinheiro.clientesEmAtraso, 'cliente em atraso', 'clientes em atraso')}`);
  if (d.pedidosAcesso) p.push(`aprovar ${plural(d.pedidosAcesso, 'pedido de acesso', 'pedidos de acesso')}`);
  return p;
}

export function textoResumoDiario(d: DadosResumoDiario, nome = 'José'): string {
  const l: string[] = [];
  const [a, m, dd] = d.dia.split('-');
  const ds = new Date(`${d.dia}T12:00:00Z`).getUTCDay();
  l.push(`☀️ *Página da manhã · Romatec CRM*`);
  l.push(`${SEMANA[ds]}, ${dd}/${m}/${a}`);
  l.push('');
  l.push(`Bom dia, ${nome}!`);
  const pend = pendenciasDoDia(d);
  if (pend.length) { l.push(''); l.push(`🎯 *Precisa de você:*`); pend.forEach(x => l.push(`• ${x}`)); }
  l.push('');
  if (d.visitas.length) {
    l.push(`🚗 *Visitas hoje (${d.visitas.length}):*`);
    d.visitas.slice(0, 8).forEach(v => l.push(`• ${v.hora} ${v.nome}${v.detalhe ? ` · ${v.detalhe}` : ''}`));
    if (d.visitas.length > 8) l.push(`• … e mais ${d.visitas.length - 8}`);
  } else l.push(`🚗 *Visitas hoje:* nenhuma`);
  if (d.retornos.length) {
    l.push(`📞 *Retornos marcados (${d.retornos.length}):*`);
    d.retornos.slice(0, 8).forEach(v => l.push(`• ${v.hora} ${v.nome}${v.detalhe ? ` · ${v.detalhe}` : ''}`));
    if (d.retornos.length > 8) l.push(`• … e mais ${d.retornos.length - 8}`);
  }
  l.push(`👥 *Leads:* ${plural(d.leads.novosOntem, 'novo ontem', 'novos ontem')}${d.leads.semResponsavel ? ` · ${plural(d.leads.semResponsavel, 'aguardando', 'aguardando')} corretor` : ''}${d.leads.quentesSemResponsavel ? ` (${plural(d.leads.quentesSemResponsavel, 'quente', 'quentes')})` : ''}`);
  if (d.assinaturas.length) {
    l.push(`✍️ *Contratos esperando assinatura:*`);
    d.assinaturas.slice(0, 6).forEach(x => l.push(`• ${x.numero}${x.lote ? ` (${x.lote})` : ''}: falta ${x.faltam.join(', ')}`));
    if (d.assinaturas.length > 6) l.push(`• … e mais ${d.assinaturas.length - 6}`);
  }
  if (d.dinheiro.vencemHoje) l.push(`💰 *Vencem hoje:* ${plural(d.dinheiro.vencemHoje, 'parcela', 'parcelas')}, ${brl(d.dinheiro.valorHoje)}`);
  if (d.dinheiro.vencidas) l.push(`🔴 *Em atraso:* ${brl(d.dinheiro.valorVencido)} em ${plural(d.dinheiro.vencidas, 'parcela', 'parcelas')} (${plural(d.dinheiro.clientesEmAtraso, 'cliente', 'clientes')})`);
  if (!pend.length && !d.visitas.length && !d.retornos.length) { l.push(''); l.push('Dia tranquilo: nada urgente no sistema. 🙌'); }
  l.push('');
  l.push('Detalhes no CRM: romateccrm.com');
  return l.join('\n');
}
