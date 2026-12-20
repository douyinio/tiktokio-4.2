// Server-side Douyin lookup through tikvideo.app (adapted from milancodess/universalDownloader).
import * as cheerio from "cheerio";

export class DouyinError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

// Marks links that must be downloaded directly, not through the TikTok download worker
// (see components/startDownload.ts). The fragment is never sent to the file server.
const direct = (url: string) => `${url.split("#")[0]}#direct`;

// One call to the provider. Returns the parsed payload or throws.
async function askProvider(link: string): Promise<any> {
  const response = await fetch("https://tikvideo.app/api/ajaxSearch", {
    method: "POST",
    headers: {
      accept: "*/*",
      "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
      "x-requested-with": "XMLHttpRequest",
      referer: "https://tikvideo.app/en/download-douyin-video",
    },
    body: new URLSearchParams({ q: link, lang: "en", cftoken: "" }).toString(),
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const json: any = await response.json();
  if (json?.status !== "ok" || !json?.data) {
    throw new Error(`unexpected provider response: ${JSON.stringify(json)?.slice(0, 200)}`);
  }
  return json;
}

// v.douyin.com short link -> https://www.douyin.com/video/<id> (providers handle this form best).
async function resolveDouyinShortLink(link: string): Promise<string | null> {
  try {
    const res = await fetch(link, {
      redirect: "manual",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
      },
      signal: AbortSignal.timeout(5000),
    });
    const loc = res.headers.get("location") || res.url || "";
    const id = loc.match(/\/(?:video|note)\/(\d{8,})/)?.[1] || loc.match(/[?&]modal_id=(\d{8,})/)?.[1];
    return id ? `https://www.douyin.com/video/${id}` : null;
  } catch (error: any) {
    console.error("[douyin] short link resolve failed:", error?.message);
    return null;
  }
}

export async function fetchDouyin(url: string) {
  let payload: any;
  try {
    payload = await askProvider(url);
  } catch (firstError: any) {
    console.error("[douyin] provider failed for original link:", firstError?.message);
    // Fallback: resolve the share link ourselves and retry with the full video URL.
    const canonical = await resolveDouyinShortLink(url);
    try {
      payload = await askProvider(canonical && canonical !== url ? canonical : url);
    } catch (secondError: any) {
      console.error("[douyin] provider retry failed:", secondError?.message);
      const unreadable = /unexpected provider response/.test(`${firstError?.message} ${secondError?.message}`);
      throw new DouyinError(
        unreadable
          ? "Could not read this Douyin video. Check that the link is public."
          : "The Douyin service is not responding. Please try again later."
      );
    }
  }

  const $ = cheerio.load(payload.data);
  const links: { label: string; url: string }[] = [];
  $(".tik-right .dl-action a.tik-button-dl").each((_, el) => {
    const label = $(el).text().replace(/\s+/g, " ").trim();
    const href = $(el).attr("href") || "";
    if (/^https?:\/\//i.test(href) && !/profile/i.test(label)) links.push({ label, url: href });
  });

  const audio = links.find((l) => /mp3|audio/i.test(l.label));
  const videos = links.filter((l) => l !== audio && !/image|photo|thumbnail|cover/i.test(l.label));
  const watermarked = videos.find((l) => /watermark/i.test(l.label) && !/(no|without)[ -]?watermark/i.test(l.label));
  const clean = videos.filter((l) => l !== watermarked);
  const hd = clean.find((l) => /\bHD\b/i.test(l.label));
  const sd = clean.find((l) => l !== hd);

  if (!sd && !hd && !watermarked && !audio) {
    throw new DouyinError("No downloadable file was found for this Douyin link.", 404);
  }

  // Playable preview and thumbnail from the provider's result markup.
  // Providers commonly lazy-load these attributes, so check the usual variants.
  const toPublicUrl = (value?: string | null) => {
    if (!value) return null;
    const candidate = value.trim();
    const normalized = candidate.startsWith("//") ? `https:${candidate}` : candidate;
    return /^https?:\/\//i.test(normalized) ? normalized : null;
  };
  const preview = toPublicUrl(
    $("#vid").attr("data-src") || $("#vid").attr("src") || $("#vid source").attr("src")
  );
  const thumbnail = toPublicUrl(
    $(".tik-left .thumbnail .image-tik img").attr("src") ||
    $(".tik-left .thumbnail .image-tik img").attr("data-src") ||
    $(".tik-left .thumbnail .image-tik img").attr("data-original") ||
    $(".tik-left .thumbnail img").attr("src")
  );

  return {
    status: "success",
    result: {
      type: "video",
      author: { avatar: null, nickname: "Douyin video" },
      desc: $(".tik-left .thumbnail .content h3").text().trim() || "Douyin video",
      duration: $(".tik-left .thumbnail .content p").text().trim() || null,
      videoSD: sd ? direct(sd.url) : null,
      videoHD: hd ? direct(hd.url) : null,
      video_hd: null,
      videoWatermark: watermarked ? direct(watermarked.url) : null,
      music: audio ? direct(audio.url) : null,
      uploadDate: null,
      images: null,
      preview,
      thumbnail,
      likes: 0,
      views: 0,
      comments: 0,
      shares: 0,
      links,
    },
  };
}
