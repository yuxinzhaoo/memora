import { dispatch } from "../../apps/local/api";
export const dynamic = "force-dynamic";
export function GET(request: Request) {
  return dispatch(request, true);
}
export const POST = GET;
