import "server-only";
import { getDb } from "@/lib/db";

/**
 * Site accounts (visitors who sign up on the public site) live in their own acct_* tables, separate
 * from the admin's Leads and Lead Engine data. The tables are created the first time an account
 * feature is used, so nothing changes in a database until someone signs up or logs in.
 */
const BOOTSTRAP = `
CREATE TABLE IF NOT EXISTS acct_users (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  password_hash text NOT NULL,
  plan text NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'active',
  marketing_opt_in boolean NOT NULL DEFAULT false,
  admin_note text,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS acct_sessions (
  token_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES acct_users(id) ON DELETE CASCADE,
  user_agent text,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS acct_sessions_user_idx ON acct_sessions (user_id);
CREATE TABLE IF NOT EXISTS acct_favorites (
  user_id text NOT NULL REFERENCES acct_users(id) ON DELETE CASCADE,
  item_type text NOT NULL,
  item_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_type, item_id)
);
CREATE TABLE IF NOT EXISTS acct_password_resets (
  token_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES acct_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
`;

type Client = { unsafe?: (sql: string, params?: unknown[]) => Promise<unknown[]>; query?: (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }>; exec?: (sql: string) => Promise<unknown> };
const g = globalThis as unknown as { __acctClient?: Promise<Client> };

function client(): Promise<Client> {
  g.__acctClient ??= (async () => {
    const db = (await getDb()) as unknown as { $client: Client };
    const c = db.$client;
    if (c.unsafe) await c.unsafe(BOOTSTRAP);
    else await c.exec!(BOOTSTRAP);
    return c;
  })().catch((e) => {
    g.__acctClient = undefined;
    throw e;
  });
  return g.__acctClient;
}

/** Parameterised SQL → rows, on Postgres (postgres.js) or local PGlite. */
export async function q<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const c = await client();
  if (c.unsafe) return (await c.unsafe(sql, params as never[])) as T[];
  return (await c.query!(sql, params)).rows as T[];
}

export async function one<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
