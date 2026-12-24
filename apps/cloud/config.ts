export const local = process.env.NEXT_PUBLIC_MEMORA_MODE === "local";
export const url = local
  ? undefined
  : process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
export const key = local
  ? undefined
  : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const site =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";
