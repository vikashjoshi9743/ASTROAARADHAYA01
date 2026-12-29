import { Pool } from '@neondatabase/serverless';

export interface FestivalOfferRow {
  id: number;
  festival_name_en: string;
  festival_name_hi: string | null;
  title_en: string | null;
  title_hi: string | null;
  subtitle_en: string | null;
  subtitle_hi: string | null;
  image_url: string | null;
  start_date: string | Date;
  end_date: string | Date;
  placements: string | string[] | null;
  priority: number;
  is_published: boolean | number;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface AdminUserRow {
  id: number;
  email: string;
  password_hash: string;
  is_active: boolean | number;
  created_at: string | Date;
  updated_at: string | Date;
}

export interface DbQueryResult {
  insertId: number;
  affectedRows: number;
}

declare global {
  // Reuse the connection pool across warm Vercel Serverless invocations.
  // eslint-disable-next-line no-var
  var __astroAaradhyaPgPool: Pool | undefined;
}

function getConnectionString(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not configured.');
  }
  return url;
}

/**
 * Returns a singleton Neon Serverless Postgres pool.
 */
export function getDbPool(): Pool {
  if (!globalThis.__astroAaradhyaPgPool) {
    globalThis.__astroAaradhyaPgPool = new Pool({
      connectionString: getConnectionString(),
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }
  return globalThis.__astroAaradhyaPgPool;
}

export type DbParamValue = string | number | boolean | null | Date | Buffer;

/**
 * Converts MySQL-style `?` placeholders to PostgreSQL `$1, $2, ...` placeholders.
 */
function toPgPlaceholders(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

/**
 * Runs a strictly parameterized SELECT/read query.
 */
export async function queryRows<T extends unknown[]>(
  sql: string,
  params: readonly DbParamValue[] = []
): Promise<T> {
  const pool = getDbPool();
  const result = await pool.query(toPgPlaceholders(sql), params as DbParamValue[]);
  return result.rows as T;
}

/**
 * Runs a strictly parameterized INSERT/UPDATE/DELETE query.
 * For INSERTs that need `insertId`, append `RETURNING id` or use `queryRows`.
 */
export async function executeStatement(
  sql: string,
  params: readonly DbParamValue[] = []
): Promise<DbQueryResult> {
  const pool = getDbPool();
  const pgSql = toPgPlaceholders(sql);
  const result = await pool.query(pgSql, params as DbParamValue[]);
  const firstRow = result.rows?.[0] as { id?: number } | undefined;
  return {
    insertId: typeof firstRow?.id === 'number' ? firstRow.id : 0,
    affectedRows: result.rowCount ?? 0,
  };
}

/**
 * Checks database connectivity (used for health checks).
 */
export async function pingDatabase(): Promise<boolean> {
  const pool = getDbPool();
  await pool.query('SELECT 1 AS ok');
  return true;
}
