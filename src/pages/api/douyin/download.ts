// GET /api/douyin/download/?url=<Douyin link or share text>
import type { APIRoute } from "astro";
import { fetchDouyin, DouyinError } from "../../../lib/douyin";
import { extractDouyinUrl } from "../../../lib/douyinUrl";

export const prerender = false;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export const GET: APIRoute = async ({ url }) => {
  const link = extractDouyinUrl(url.searchParams.get("url") || "");
  if (!link) return json({ status: "error", error: "Please enter a valid Douyin video link." }, 400);

  try {
    return json(await fetchDouyin(link), 200);
  } catch (error: any) {
    if (error instanceof DouyinError) return json({ status: "error", error: error.message }, error.status);
    console.error("[douyin] unexpected error:", error);
    return json({ status: "error", error: "Unable to fetch the Douyin video." }, 500);
  }
};
