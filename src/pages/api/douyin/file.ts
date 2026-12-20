// GET /api/douyin/file/?url=<provider file url>&type=.mp4|.mp3
// Streams a Douyin file through our own domain so it is saved as "tiktokio.cam_douyin.<ext>"
// instead of the provider's filename. The body is streamed (never buffered in memory).
// If anything goes wrong upstream we redirect to the original link, so the download still works.
import type { APIRoute } from "astro";

export const prerender = false;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

// Block non-https, localhost, private ranges and raw IPs (SSRF protection).
function isPublicHttps(u: URL): boolean {
  if (u.protocol !== "https:") return false;
  const h = u.hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(":")) return false; // IPv4 / IPv6 literals
  return h.includes(".");
}

export const GET: APIRoute = async ({ url }) => {
  const raw = (url.searchParams.get("url") || "").trim().replace(/#direct$/, "");
  const wantsAudio = (url.searchParams.get("type") || "").toLowerCase() === ".mp3";

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return json({ status: "error", error: "Invalid url" }, 400);
  }
  if (!isPublicHttps(target)) return json({ status: "error", error: "URL not allowed" }, 400);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000); // limits time-to-first-byte only
  try {
    // Follow redirects manually so every hop is checked.
    let current = target;
    let upstream: Response | null = null;
    for (let hop = 0; hop < 4; hop++) {
      upstream = await fetch(current.toString(), {
        headers: { "User-Agent": UA, Accept: "*/*" },
        redirect: "manual",
        signal: ctrl.signal,
      });
      const loc = upstream.headers.get("location");
      if (upstream.status >= 300 && upstream.status < 400 && loc) {
        const next = new URL(loc, current);
        if (!isPublicHttps(next)) throw new Error("redirect to disallowed host");
        current = next;
        continue;
      }
      break;
    }
    clearTimeout(timer);

    if (!upstream || !upstream.ok || !upstream.body) throw new Error(`upstream ${upstream?.status}`);

    const type = (upstream.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (type.includes("text/html") || type.includes("json")) throw new Error(`unexpected content-type ${type}`);

    const ext = wantsAudio || type === "audio/mpeg" ? ".mp3" : ".mp4";
    // Optional readable name from the page, always forced to start with tiktokio.cam_
    const rawTitle = (url.searchParams.get("title") || "").replace(/\.[a-z0-9]{2,4}$/i, "");
    const safe = rawTitle.replace(/[^\w.\-]+/g, "_").replace(/^tiktokio\.cam_?/i, "").slice(0, 80);
    const filename = `tiktokio.cam_${safe || "douyin"}${ext}`;
    const headers: Record<string, string> = {
      "Content-Type": ext === ".mp3" ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };
    const len = upstream.headers.get("content-length");
    if (len) headers["Content-Length"] = len;

    headers["X-Proxy"] = "tiktokio";
    return new Response(upstream.body, { status: 200, headers });
  } catch (err: any) {
    clearTimeout(timer);
    console.error("[douyin/file] proxy failed, redirecting to original:", err?.message);
    // Graceful fallback: let the browser download straight from the provider.
    return new Response(null, {
      status: 302,
      headers: { Location: target.toString(), "Cache-Control": "no-store", "X-Proxy-Fallback": String(err?.message || "error").slice(0, 100) },
    });
  }
};
