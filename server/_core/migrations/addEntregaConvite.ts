import { sql } from 'drizzle-orm';
import { getDb, getDbDriver } from '../../db';

/** Status de entrega do convite do Recrutamento (WhatsApp oficial) */
const COLUNAS = [
  { nome: 'conviteMsgId', stmt: sql`ALTER TABLE recrutamentos ADD COLUMN conviteMsgId VARCHAR(120) NULL` },
  { nome: 'conviteEntrega', stmt: sql`ALTER TABLE recrutamentos ADD COLUMN conviteEntrega VARCHAR(12) NULL` },
  { nome: 'conviteErro', stmt: sql`ALTER TABLE recrutamentos ADD COLUMN conviteErro VARCHAR(300) NULL` },
];

export async function addEntregaConvite(): Promise<void> {
  const db = await getDb();
  if (!db || getDbDriver() !== 'mysql') return;
  for (const { nome, stmt } of COLUNAS) {
    try { await (db as any).execute(stmt); }
    catch (e: any) {
      const code = e?.code ?? e?.cause?.code ?? '';
      if (code !== 'ER_DUP_FIELDNAME' && !/Duplicate column/.test(e?.message ?? '')) console.error(`[Migration] addEntregaConvite (${nome}):`, e?.message);
    }
  }
  try { await (db as any).execute(sql`CREATE INDEX idx_recrutamento_convite_msg ON recrutamentos (conviteMsgId)`); }
  catch (e: any) { if (!/Duplicate key name/.test(e?.message ?? '')) console.error('[Migration] addEntregaConvite (índice):', e?.message); }
  console.log('[Migration] ✅ addEntregaConvite (entrega do convite do Recrutamento)');
}
