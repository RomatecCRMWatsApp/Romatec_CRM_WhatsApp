import { sql } from 'drizzle-orm';
import { getDb, getDbDriver } from '../../db';

/** WhatsApp oficial: quando cada número escreveu por último (decide texto livre × modelo aprovado) */
export async function addJanelaWhatsapp(): Promise<void> {
  const db = await getDb();
  if (!db || getDbDriver() !== 'mysql') return;
  try {
    await (db as any).execute(sql`CREATE TABLE IF NOT EXISTS whatsappJanela (telefoneChave VARCHAR(12) NOT NULL PRIMARY KEY, ultimaEntradaEm TIMESTAMP NOT NULL)`);
    console.log('[Migration] ✅ addJanelaWhatsapp (janela de 24 h do WhatsApp oficial)');
  } catch (e: any) { console.error('[Migration] addJanelaWhatsapp:', e?.message); }
}
