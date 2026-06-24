import { isAuthSessionMissingError } from "@supabase/supabase-js";

export function isUnauthenticatedError(error: unknown) {
  if (!error) {
    return false;
  }

  if (isAuthSessionMissingError(error)) {
    return true;
  }

  const code =
    typeof error === "object" && error && "code" in error
      ? String(error.code)
      : "";
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error && "message" in error
        ? String(error.message)
        : "";

  return (
    code === "refresh_token_not_found" ||
    message.includes("Invalid Refresh Token") ||
    message.includes("Refresh Token Not Found")
  );
}
