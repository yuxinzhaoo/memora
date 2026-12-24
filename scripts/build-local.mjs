import { build } from "esbuild";
import { cpSync, mkdtempSync, renameSync, existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
await build({
  entryPoints: ["apps/local/main.ts"],
  bundle: true,
  platform: "node",
  target: "node22",
  format: "cjs",
  outfile: "dist/memora.cjs",
  legalComments: "eof",
});
if (!process.argv.includes("--stdio")) {
  execFileSync(
    process.execPath,
    ["node_modules/next/dist/bin/next", "build", "--webpack"],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        MEMORA_MODE: "local",
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
        NEXT_PUBLIC_SITE_URL: "",
      },
    },
  );
  const stage = mkdtempSync("dist/.stage-");
  cpSync(".next-local/standalone", stage, {
    recursive: true,
    filter: (p) => !/(^|\/)\.env($|\.)/.test(p),
  });
  cpSync(".next-local/static", stage + "/.next-local/static", {
    recursive: true,
  });
  cpSync("public", stage + "/public", { recursive: true });
  if (existsSync("dist/web")) rmSync("dist/web", { recursive: true });
  renameSync(stage, "dist/web");
}
