import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/shared/lib/env";

import * as schema from "./schemas";

interface DbConnectionCache {
  url: string;
  sql: postgres.Sql;
}

declare global {
  var dbConnection: postgres.Sql | undefined;
  var dbConnectionCache: DbConnectionCache | undefined;
}

const databaseUrl = process.env.DATABASE_URL ?? env.DATABASE_URL;

function getOrCreateConnection(url: string): postgres.Sql {
  if (globalThis.dbConnection) {
    void globalThis.dbConnection.end({ timeout: 2 }).catch(() => undefined);
    globalThis.dbConnection = undefined;
  }

  if (globalThis.dbConnectionCache?.url === url) {
    return globalThis.dbConnectionCache.sql;
  }

  if (globalThis.dbConnectionCache) {
    void globalThis.dbConnectionCache.sql.end({ timeout: 2 }).catch(() => undefined);
  }

  const sql = postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  if (env.NODE_ENV !== "production") {
    globalThis.dbConnectionCache = { url, sql };
  }

  return sql;
}

export const conn: postgres.Sql = getOrCreateConnection(databaseUrl);

export const db: PostgresJsDatabase<typeof schema> = drizzle(conn, { schema });

export type Database = typeof db;
