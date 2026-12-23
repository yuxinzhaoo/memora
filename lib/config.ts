export const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
export const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const site =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";
