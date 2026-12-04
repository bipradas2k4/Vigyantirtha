/**
 * Secure Admin Provisioning Script
 * Usage (reads from .env.local or environment variables; NEVER hardcodes credentials):
 *   ADMIN_PROVISION_PASSWORD="<new-strong-password>" node scripts/provision-admin.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadDotEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const adminEmail = process.env.ADMIN_AUTH_EMAIL;
const adminUsername = (process.env.ADMIN_LOGIN_USERNAME || "bipradas").toLowerCase();
const adminPassword = process.env.ADMIN_PROVISION_PASSWORD;

if (!url || !secretKey || !adminEmail || !adminPassword) {
  console.error(
    "Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, ADMIN_AUTH_EMAIL, ADMIN_PROVISION_PASSWORD"
  );
  process.exit(1);
}

if (adminPassword.length < 12) {
  console.error("ADMIN_PROVISION_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

const supabase = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const { data: listData, error: listError } =
    await supabase.auth.admin.listUsers();
  if (listError) throw listError;

  const existing = listData.users.find(
    (u) => u.email?.toLowerCase() === adminEmail.toLowerCase()
  );

  let userId;
  if (existing) {
    const { data: updated, error: updateErr } =
      await supabase.auth.admin.updateUserById(existing.id, {
        password: adminPassword,
        email_confirm: true,
        app_metadata: { ...(existing.app_metadata || {}), role: "admin" },
      });
    if (updateErr) throw updateErr;
    userId = updated.user.id;
    console.log(`Updated existing admin auth user (${userId}).`);
  } else {
    const { data: created, error: createErr } =
      await supabase.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        app_metadata: { role: "admin" },
      });
    if (createErr) throw createErr;
    userId = created.user.id;
    console.log(`Created admin auth user (${userId}).`);
  }

  const { error: profileErr } = await supabase.from("admin_profiles").upsert({
    id: userId,
    display_name: "Bipra Das",
    username: adminUsername,
    role: "admin",
    is_active: true,
  });

  if (profileErr) throw profileErr;
  console.log(
    `Provisioned admin_profiles for Bipra Das (username: ${adminUsername}).`
  );
}

main().catch((err) => {
  console.error("Provisioning failed:", err.message || err);
  process.exit(1);
});
