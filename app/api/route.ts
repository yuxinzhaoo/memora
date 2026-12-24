import { dispatch } from "../../apps/local/api";
export const dynamic = "force-dynamic";
export function GET(request: Request) {
  return dispatch(request);
}
export const POST = GET;
export const DELETE = GET;
