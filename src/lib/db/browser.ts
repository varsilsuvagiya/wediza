"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Browser client (anon key). Used only on admin pages; RLS restricts everything to the admin. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
