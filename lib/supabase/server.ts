import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

export function hasSupabaseServerEnv() {
  return getSupabaseConfigStatus() === "configured";
}

export async function createSupabaseServerClient() {
  const configStatus = getSupabaseConfigStatus();

  if (configStatus === "demo") {
    return null;
  }

  if (configStatus === "invalid") {
    throw new Error(
      "Configuration Supabase invalide : renseigne NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server components cannot always set cookies; route handlers can.
          }
        }
      }
    }
  );
}
