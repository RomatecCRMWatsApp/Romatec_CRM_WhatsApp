import { sql } from 'drizzle-orm';
import { getDb, getDbDriver } from '../../db';

/** WhatsApp oficial: quando cada número escreveu por último (decide texto livre × modelo aprovado) */
export async function addJanelaWhatsapp(): Promise<void> {
  const db = await getDb();
  if (!db || getDbDriver() !== 'mysql') return;
  try {
    await (db as any).execute(sql`CREATE TABLE IF NOT EXISTS whatsappJanela (telefoneChave VARCHAR(12) NOT NULL PRIMARY KEY, ultimaEntradaEm TIMESTAMP NOT NULL)`);
    await (db as any).execute(sql`CREATE TABLE IF NOT EXISTS whatsappMensagens (
      id INT AUTO_INCREMENT PRIMARY KEY, chave VARCHAR(12) NOT NULL, telefone VARCHAR(20) NOT NULL, nome VARCHAR(160) NULL,
      direcao VARCHAR(3) NOT NULL, texto TEXT NOT NULL, waId VARCHAR(120) NULL, status VARCHAR(12) NULL, erro VARCHAR(300) NULL,
      autorId INT NULL, criadoEm TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_wamsg_chave (chave), INDEX idx_wamsg_waid (waId))`);
    for (const stmt of [sql`ALTER TABLE whatsappMensagens ADD COLUMN origem VARCHAR(20) NULL`, sql`ALTER TABLE whatsappMensagens ADD COLUMN referencia VARCHAR(120) NULL`]) {
      try { await (db as any).execute(stmt); } catch (e: any) { if (!/Duplicate column/.test(e?.message ?? '') && (e?.code ?? e?.cause?.code) !== 'ER_DUP_FIELDNAME') console.error('[Migration] addJanelaWhatsapp (coluna):', e?.message); }
    }
    await (db as any).execute(sql`CREATE TABLE IF NOT EXISTS whatsappPendentes (
      id INT AUTO_INCREMENT PRIMARY KEY, chave VARCHAR(12) NOT NULL, telefone VARCHAR(20) NOT NULL, origem VARCHAR(20) NOT NULL,
      tipo VARCHAR(12) NOT NULL, conteudoJson LONGTEXT NOT NULL, referencia VARCHAR(120) NULL,
      criadoEm TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, enviadoEm TIMESTAMP NULL, INDEX idx_wapend_chave (chave))`);
    console.log('[Migration] ✅ addJanelaWhatsapp (janela de 24 h e mensagens do WhatsApp oficial)');
  } catch (e: any) { console.error('[Migration] addJanelaWhatsapp:', e?.message); }
}
