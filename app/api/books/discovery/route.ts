import { recommendations } from "../../../books/catalog";
import { readDiscovery } from "../../../books/server/discovery-store";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const { updatedAt, checks } = await readDiscovery();
  const statusOnly = new URL(request.url).searchParams.has("status");
  return Response.json({ updatedAt, checks, candidates: statusOnly ? undefined : recommendations }, {headers:{"Cache-Control":"no-store"}});
}
