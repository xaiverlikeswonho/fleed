import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";

type MusicPayload = {
  handle: string;
  provider: string;
  title: string;
  artist: string;
  coverUrl: string;
  sourceUrl: string;
  isPlaying: boolean;
  updatedAt?: Date;
};
type MusicRow = RowDataPacket & MusicPayload;

let pool: Pool | null = null;
let initialized = false;

function getPool() {
  if (!pool && process.env.MUSIC_DATABASE_URL) {
    pool = mysql.createPool({
      uri: process.env.MUSIC_DATABASE_URL,
      connectionLimit: 5,
      maxIdle: 2,
      idleTimeout: 240_000,
      enableKeepAlive: true,
    });
  }
  return pool;
}

export async function ensureMusicTables() {
  if (initialized) return true;
  const connectionPool = getPool();
  if (!connectionPool) return false;
  await connectionPool.query(`
    CREATE TABLE IF NOT EXISTS music_profiles (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      handle VARCHAR(80) NOT NULL UNIQUE,
      provider VARCHAR(32) NOT NULL DEFAULT 'manual',
      title VARCHAR(255) NOT NULL DEFAULT '',
      artist VARCHAR(255) NOT NULL DEFAULT '',
      cover_url TEXT NULL,
      source_url TEXT NULL,
      is_playing BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  initialized = true;
  return true;
}

export async function getMusicProfile(handle: string): Promise<MusicRow | null> {
  const connectionPool = getPool();
  if (!connectionPool) return null;
  await ensureMusicTables();
  const [rows] = await connectionPool.query<MusicRow[]>(
    "SELECT handle, provider, title, artist, cover_url AS coverUrl, source_url AS sourceUrl, is_playing AS isPlaying, updated_at AS updatedAt FROM music_profiles WHERE handle = ? LIMIT 1",
    [handle],
  );
  const row = rows[0];
  return row ? { ...row, isPlaying: Boolean(row.isPlaying) } : null;
}

export async function saveMusicProfile(handle: string, input: Partial<MusicPayload>) {
  const connectionPool = getPool();
  if (!connectionPool) return null;
  await ensureMusicTables();
  await connectionPool.execute(
    `INSERT INTO music_profiles (handle, provider, title, artist, cover_url, source_url, is_playing)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE provider = VALUES(provider), title = VALUES(title), artist = VALUES(artist), cover_url = VALUES(cover_url), source_url = VALUES(source_url), is_playing = VALUES(is_playing)`,
    [handle, input.provider ?? "manual", input.title ?? "", input.artist ?? "", input.coverUrl ?? "", input.sourceUrl ?? "", input.isPlaying ?? true],
  );
  return getMusicProfile(handle);
}

export async function closeMusicDb() {
  if (pool) await pool.end();
  pool = null;
  initialized = false;
}
