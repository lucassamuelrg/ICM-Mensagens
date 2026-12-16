import { createClient } from "@supabase/supabase-js";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const tables = [
  "users",
  "igrejas",
  "themes",
  "messages",
  "message_verses",
  "message_themes",
  "message_usages",
  "reports",
  "notifications",
  "message_revisions",
];

const backup = {};
for (const table of tables) {
  const { data, error } = await supabase.from(table).select("*");
  if (error) {
    console.error(table, error.message);
    process.exit(1);
  }
  backup[table] = data;
}

const day = new Date().toISOString().slice(0, 10);
const dir = path.join(process.cwd(), "backups");
await mkdir(dir, { recursive: true });
const file = path.join(dir, `${day}.json`);
await writeFile(file, JSON.stringify(backup, null, 2), "utf8");
console.log("Wrote", file);