/**
 * CalmaraHealth — Safe Space API (Vercel serverless function)
 * -------------------------------------------------------------
 * Anonymous venting, named replies, poster-chosen lifetimes.
 *
 * VENTS ARE ANONYMOUS
 *   - POST accepts only { text, mood, expiresIn } (+ honeypot).
 *   - Stored row: { id, text, mood, likes, expires_at, created_at,
 *     poster_token_hash }. The raw poster token is returned ONCE to
 *     the posting browser; only its SHA-256 hash is stored. It lets
 *     the poster reply later as “Original poster” without ever
 *     revealing who they are. The API never reads IPs, user agents,
 *     cookies, or referrers — there is no sender data to leak.
 *
 * REPLIES ARE NOT ANONYMOUS
 *   - { action:'reply', ventId, text, authorName, posterToken? }
 *   - Non-OP replies REQUIRE a first name/nickname (2–30 chars) so the
 *     venting person can recognise and talk back to them in-thread.
 *   - A reply whose posterToken matches the vent's hash is stored as
 *     is_op=true with author_name=NULL (“Original poster”).
 *   - Stored row: { id, vent_id, author_name, is_op, text, created_at }.
 *
 * LIFETIMES
 *   - expiresIn: '24h' | '1week' | '1month' | 'forever' (default).
 *   - GET only returns vents that are forever or not yet expired.
 *   - Expired vents + their replies are pruned on writes.
 *
 * Storage: Postgres already attached to this Vercel project
 * (DATABASE_URL_POOLED / DATABASE_URL auto-injected). Tables are
 * created/migrated automatically on first use. No secrets in repo.
 *
 * Endpoints:
 *   GET    /api/safe-space                          -> { posts: [...with replies] }
 *   POST   /api/safe-space  {text,mood,expiresIn}   -> { ok, post, posterToken }
 *   POST   /api/safe-space  {action:'reply',...}    -> { ok, reply }
 *   POST   /api/safe-space  {action:'like'|'unlike', id}
 *   DELETE /api/safe-space?id=...                   -> delete vent (admin)
 *   DELETE /api/safe-space?replyId=...              -> delete reply (admin)
 *        (both require header x-admin-key === ADMIN_KEY env var)
 */

import { createHash, randomUUID } from 'node:crypto';
import pg from 'pg';

const MAXLEN = 800;
const REPLY_MAXLEN = 600;
const MOODS = ['overwhelmed', 'anxious', 'sad', 'angry', 'tired', 'lonely', 'hopeful', 'just-venting'];
const DURATIONS = {
  '24h': 24 * 60 * 60 * 1000,
  '1week': 7 * 24 * 60 * 60 * 1000,
  '1month': 30 * 24 * 60 * 60 * 1000,
  forever: null,
};

let pool = null;
let schemaPromise = null;

function getPool() {
  const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || '';
  if (!connectionString) return null;
  if (!pool) pool = new pg.Pool({ connectionString, max: 1 });
  return pool;
}

function sha256(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

function ensureSchema(client) {
  if (!schemaPromise) {
    schemaPromise = client
      .query(
        `CREATE TABLE IF NOT EXISTS safe_space_vents (
           id TEXT PRIMARY KEY,
           text TEXT NOT NULL,
           mood TEXT NOT NULL DEFAULT 'just-venting',
           likes INTEGER NOT NULL DEFAULT 0,
           poster_token_hash TEXT,
           expires_at TIMESTAMPTZ,
           created_at TIMESTAMPTZ NOT NULL DEFAULT now()
         );
         ALTER TABLE safe_space_vents ADD COLUMN IF NOT EXISTS poster_token_hash TEXT;
         ALTER TABLE safe_space_vents ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
         CREATE TABLE IF NOT EXISTS safe_space_replies (
           id TEXT PRIMARY KEY,
           vent_id TEXT NOT NULL,
           author_name TEXT,
           is_op BOOLEAN NOT NULL DEFAULT false,
           text TEXT NOT NULL,
           created_at TIMESTAMPTZ NOT NULL DEFAULT now()
         );
         CREATE INDEX IF NOT EXISTS safe_space_replies_vent_idx
           ON safe_space_replies (vent_id, created_at);`
      )
      .then(() => undefined)
      .catch((err) => {
        schemaPromise = null;
        throw err;
      });
  }
  return schemaPromise;
}

async function pruneExpired(client) {
  try {
    await client.query(
      `DELETE FROM safe_space_replies
       WHERE vent_id IN (
         SELECT id FROM safe_space_vents
         WHERE expires_at IS NOT NULL AND expires_at <= now()
       )`
    );
    await client.query(
      `DELETE FROM safe_space_vents
       WHERE expires_at IS NOT NULL AND expires_at <= now()`
    );
  } catch {
    // Pruning is housekeeping only — never fail a real request over it.
  }
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

function parseBody(req) {
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  return body && typeof body === 'object' ? body : {};
}

function rowToPost(row, repliesByVent) {
  return {
    id: String(row.id),
    text: String(row.text).slice(0, MAXLEN),
    mood: MOODS.includes(row.mood) ? row.mood : 'just-venting',
    likes: Number.isFinite(Number(row.likes)) ? Number(row.likes) : 0,
    createdAt: Number(row.created_at_ms),
    expiresAt: row.expires_at_ms ? Number(row.expires_at_ms) : null,
    replies: repliesByVent.get(String(row.id)) ?? [],
  };
}

function rowToReply(row) {
  return {
    id: String(row.id),
    ventId: String(row.vent_id),
    authorName: row.is_op ? null : row.author_name ? String(row.author_name) : null,
    isOp: !!row.is_op,
    text: String(row.text).slice(0, REPLY_MAXLEN),
    createdAt: Number(row.created_at_ms),
  };
}

function cleanName(raw) {
  return String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 30);
}

export default async function handler(req, res) {
  const db = getPool();

  if (req.method === 'GET' || req.method === 'HEAD') {
    if (!db) return send(res, 200, { posts: [], storage: 'not-configured' });
    const client = await db.connect();
    try {
      await ensureSchema(client);
      const { rows: ventRows } = await client.query(
        `SELECT id, text, mood, likes,
                floor(extract(epoch from created_at) * 1000)::bigint AS created_at_ms,
                floor(extract(epoch from expires_at) * 1000)::bigint AS expires_at_ms
         FROM safe_space_vents
         WHERE expires_at IS NULL OR expires_at > now()
         ORDER BY created_at DESC
         LIMIT 50`
      );

      const repliesByVent = new Map();
      if (ventRows.length) {
        const ids = ventRows.map((r) => String(r.id));
        const { rows: replyRows } = await client.query(
          `SELECT id, vent_id, author_name, is_op, text,
                  floor(extract(epoch from created_at) * 1000)::bigint AS created_at_ms
           FROM safe_space_replies
           WHERE vent_id = ANY($1::text[])
           ORDER BY created_at ASC`,
          [ids]
        );
        for (const row of replyRows) {
          const reply = rowToReply(row);
          const list = repliesByVent.get(reply.ventId) ?? [];
          list.push(reply);
          repliesByVent.set(reply.ventId, list);
        }
      }

      return send(res, 200, {
        posts: ventRows.map((row) => rowToPost(row, repliesByVent)),
        storage: 'live',
      });
    } catch {
      return send(res, 200, { posts: [], storage: 'not-configured' });
    } finally {
      client.release();
    }
  }

  if (req.method === 'POST') {
    const body = parseBody(req);

    // Honeypot: bots fill the invisible "website" field. Drop silently.
    if (body.website) return send(res, 200, { ok: true });

    if (!db) return send(res, 503, { ok: false, error: 'storage_not_configured' });

    const client = await db.connect();
    try {
      await ensureSchema(client);
      await pruneExpired(client);

      // --- Anonymous reactions -------------------------------------------------
      if (body.action === 'like' || body.action === 'unlike') {
        const id = String(body.id || '');
        if (!id) return send(res, 400, { ok: false, error: 'missing_id' });
        const delta = body.action === 'like' ? 1 : -1;
        const { rowCount } = await client.query(
          `UPDATE safe_space_vents
           SET likes = GREATEST(likes + $1, 0)
           WHERE id = $2 AND (expires_at IS NULL OR expires_at > now())`,
          [delta, id]
        );
        return send(res, 200, { ok: true, updated: rowCount });
      }

      // --- Replies (named, or OP via poster token) ------------------------------
      if (body.action === 'reply') {
        const ventId = String(body.ventId || '');
        const text = String(body.text || '').trim().slice(0, REPLY_MAXLEN);
        if (!ventId) return send(res, 400, { ok: false, error: 'missing_vent_id' });
        if (text.length < 2) return send(res, 400, { ok: false, error: 'too_short' });

        const { rows } = await client.query(
          `SELECT id, poster_token_hash FROM safe_space_vents
           WHERE id = $1 AND (expires_at IS NULL OR expires_at > now())`,
          [ventId]
        );
        if (!rows.length) return send(res, 404, { ok: false, error: 'vent_not_found' });

        const presentedHash = body.posterToken ? sha256(body.posterToken) : '';
        const isOp = !!(
          presentedHash &&
          rows[0].poster_token_hash &&
          presentedHash === rows[0].poster_token_hash
        );

        let authorName = null;
        if (!isOp) {
          authorName = cleanName(body.authorName);
          if (authorName.length < 2) {
            return send(res, 400, { ok: false, error: 'name_required' });
          }
        }

        const reply = {
          id: randomUUID(),
          ventId,
          authorName,
          isOp,
          text,
          createdAt: Date.now(),
        };
        await client.query(
          `INSERT INTO safe_space_replies (id, vent_id, author_name, is_op, text)
           VALUES ($1, $2, $3, $4, $5)`,
          [reply.id, reply.ventId, reply.authorName, reply.isOp, reply.text]
        );
        return send(res, 201, { ok: true, reply });
      }

      // --- New anonymous vent ---------------------------------------------------
      const text = String(body.text || '').trim().slice(0, MAXLEN);
      if (text.length < 3) return send(res, 400, { ok: false, error: 'too_short' });
      const mood = MOODS.includes(body.mood) ? body.mood : 'just-venting';
      const durationKey = Object.prototype.hasOwnProperty.call(DURATIONS, body.expiresIn)
        ? body.expiresIn
        : 'forever';
      const durationMs = DURATIONS[durationKey];
      const expiresAt = durationMs ? new Date(Date.now() + durationMs) : null;

      // Only the HASH of the poster token is stored. The raw token is
      // returned once (this POST response only) so the posting browser
      // can later reply as "Original poster". It maps to no identity.
      const posterToken = randomUUID();
      const vent = {
        id: randomUUID(),
        text,
        mood,
        likes: 0,
        createdAt: Date.now(),
        expiresAt: expiresAt ? expiresAt.getTime() : null,
        replies: [],
      };
      await client.query(
        `INSERT INTO safe_space_vents (id, text, mood, likes, poster_token_hash, expires_at)
         VALUES ($1, $2, $3, 0, $4, $5)`,
        [vent.id, vent.text, vent.mood, sha256(posterToken), expiresAt]
      );

      // Safety cap: keep at most the 500 newest vents (with their replies).
      try {
        await client.query(
          `DELETE FROM safe_space_replies
           WHERE vent_id IN (
             SELECT id FROM safe_space_vents
             WHERE id NOT IN (
               SELECT id FROM safe_space_vents ORDER BY created_at DESC LIMIT 500
             )
           )`
        );
        await client.query(
          `DELETE FROM safe_space_vents
           WHERE id NOT IN (
             SELECT id FROM safe_space_vents ORDER BY created_at DESC LIMIT 500
           )`
        );
      } catch {
        // Best-effort housekeeping only.
      }

      return send(res, 201, { ok: true, post: vent, posterToken });
    } catch {
      return send(res, 503, { ok: false, error: 'storage_error' });
    } finally {
      client.release();
    }
  }

  if (req.method === 'DELETE') {
    const adminKey = process.env.ADMIN_KEY || '';
    if (!adminKey || req.headers['x-admin-key'] !== adminKey) {
      return send(res, 403, { ok: false, error: 'forbidden' });
    }
    if (!db) return send(res, 503, { ok: false, error: 'storage_not_configured' });
    const params = new URL(req.url, 'http://localhost').searchParams;
    const client = await db.connect();
    try {
      await ensureSchema(client);
      const replyId = params.get('replyId') || '';
      if (replyId) {
        const { rowCount } = await client.query(
          'DELETE FROM safe_space_replies WHERE id = $1',
          [replyId]
        );
        return send(res, 200, { ok: true, removed: rowCount });
      }
      const id = params.get('id') || '';
      if (!id) return send(res, 400, { ok: false, error: 'missing_id' });
      await client.query('DELETE FROM safe_space_replies WHERE vent_id = $1', [id]);
      const { rowCount } = await client.query('DELETE FROM safe_space_vents WHERE id = $1', [id]);
      return send(res, 200, { ok: true, removed: rowCount });
    } catch {
      return send(res, 500, { ok: false, error: 'delete_failed' });
    } finally {
      client.release();
    }
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return send(res, 405, { ok: false, error: 'method_not_allowed' });
}
