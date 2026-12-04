import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerSupabaseConfig } from "@/lib/env";

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Trusted server-only Supabase client using SUPABASE_SECRET_KEY.
 * NEVER import this module in Client Components or expose it to the browser.
 */
export function getSupabaseAdminClient(): SupabaseClient {
  if (cachedAdminClient) {
    return cachedAdminClient;
  }
  const { url, secretKey } = getServerSupabaseConfig();
  cachedAdminClient = createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return cachedAdminClient;
}
