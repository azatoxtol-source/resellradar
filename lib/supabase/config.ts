export type SupabaseConfigStatus = "demo" | "configured" | "invalid";

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url && !anonKey) {
    return "demo";
  }

  if (!url || !anonKey || !isValidHttpUrl(url)) {
    return "invalid";
  }

  return "configured";
}

export function getPublicAppUrl(origin?: string) {
  const currentOrigin = origin?.trim();
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const candidate = currentOrigin || configuredUrl;

  if (!candidate || !isValidHttpUrl(candidate)) {
    return null;
  }

  return candidate.replace(/\/+$/, "");
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
