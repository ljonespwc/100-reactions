// Isolated local PostgreSQL only. Never reads hosted credentials or touches Supabase.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
const database = `reactions_lb_test_${randomBytes(5).toString("hex")}`;
const connection = ["-h", "127.0.0.1", "-p", "5432"];
execFileSync("createdb", [...connection, database]);
try {
  const migrations = readdirSync("supabase/migrations").filter(file => file.endsWith(".sql")).sort().map(file => readFileSync(`supabase/migrations/${file}`, "utf8")).join("\n");
  const sql = `begin;
    do $$ begin
      if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;
      if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
      if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role bypassrls; end if;
    end $$;
    create schema auth;
    create table auth.users(id uuid primary key,email text);
    ${migrations}
    ${readFileSync("supabase/tests/leaderboard.sql", "utf8")}
    rollback;`;
  execFileSync("psql", [...connection, "-d", database, "-v", "ON_ERROR_STOP=1", "-q"], { input: sql, stdio: ["pipe", "inherit", "inherit"] });
} finally { execFileSync("dropdb", [...connection, database]); }
