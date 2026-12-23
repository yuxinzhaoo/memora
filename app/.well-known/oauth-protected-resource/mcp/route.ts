import { site, url } from "../../../../lib/config";
export function GET() {
  if (!url) return new Response(null, { status: 503 });
  return Response.json({
    resource: site + "/mcp",
    authorization_servers: [url + "/auth/v1"],
    bearer_methods_supported: ["header"],
  });
}
