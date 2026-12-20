// src/pages/api/tik.json.ts
import type { APIRoute } from "astro";

export const prerender = false;

import TikTok from "@tobyg74/tiktok-api-dl";
import { fetchDouyin, DouyinError } from "../../lib/douyin";
import { extractDouyinUrl } from "../../lib/douyinUrl";

async function resolveShortUrl(url: string): Promise<string> {
  try {
    console.log("Resolving short URL:", url);
    
    const response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Mobile/15E148 Safari/604.1',
      },
      signal: AbortSignal.timeout(4000)
    });
    
    const resolvedUrl = response.url;
    console.log("Resolved to:", resolvedUrl);
    return resolvedUrl;
  } catch (error: any) {
    console.log("URL resolution failed:", error.message);
    return url;
  }
}

// Normalise a scraped image URL (decode &amp;, add protocol, force https)
function cleanImageUrl(value: any): string | null {
  const v = Array.isArray(value) ? value.find((x) => typeof x === "string" && x) : value;
  if (!v || typeof v !== "string") return null;
  let u = v.trim().replace(/&amp;/g, "&");
  if (u.startsWith("data:")) return u;
  if (u.startsWith("//")) u = "https:" + u;
  if (u.startsWith("http://")) u = "https://" + u.slice(7);
  return /^https:\/\//.test(u) ? u : null;
}

// Helper function to safely extract stats from multiple possible paths
function extractStats(result: any) {
  console.log("=== EXTRACTING STATS ===");
  console.log("Full result object keys:", Object.keys(result));
  
  const stats = {
    likes: result.statistics?.diggCount 
      || result.stats?.diggCount 
      || result.diggCount
      || result.statistics?.likeCount 
      || result.stats?.likeCount
      || 0,
      
    views: result.statistics?.playCount 
      || result.stats?.playCount 
      || result.playCount
      || result.statistics?.viewCount
      || result.stats?.viewCount
      || 0,
      
    comments: result.statistics?.commentCount 
      || result.stats?.commentCount 
      || result.commentCount
      || 0,
      
    shares: result.statistics?.shareCount 
      || result.stats?.shareCount 
      || result.shareCount
      || 0,
      
    collects: result.statistics?.collectCount
      || result.stats?.collectCount
      || result.collectCount
      || 0
  };
  
  console.log("Extracted stats:", stats);
  console.log("======================");
  
  return stats;
}

function transformLibraryResponse(libraryData: any) {
  const result = libraryData.result;
  if (!result) return null;

  console.log("=== TRANSFORMING LIBRARY RESPONSE ===");
  console.log("Full author object:", JSON.stringify(result.author, null, 2));

  const thumbnail = result.cover?.[0] 
    || result.originCover?.[0] 
    || result.video?.cover?.[0] 
    || result.video?.originCover?.[0]
    || result.dynamicCover?.[0] 
    || result.video?.dynamicCover?.[0]
    || null;

  const stats = extractStats(result);

  // Reject response if views are suspiciously low
  if (stats.views === 0 || stats.views < 100) {
    console.log("⚠️ Library returned suspiciously low views. Throwing to trigger fallback.");
    throw new Error("Invalid views count from library");
  }

  // Extract avatar with comprehensive fallback options
  let avatar = null;
  
  // Try different avatar properties
  if (result.author?.avatarLarger) {
    avatar = Array.isArray(result.author.avatarLarger) 
      ? result.author.avatarLarger[0] 
      : result.author.avatarLarger;
  }
  
  if (!avatar && result.author?.avatarMedium) {
    avatar = Array.isArray(result.author.avatarMedium) 
      ? result.author.avatarMedium[0] 
      : result.author.avatarMedium;
  }
  
  if (!avatar && result.author?.avatarThumb) {
    avatar = Array.isArray(result.author.avatarThumb) 
      ? result.author.avatarThumb[0] 
      : result.author.avatarThumb;
  }
  
  if (!avatar && result.author?.avatar) {
    avatar = Array.isArray(result.author.avatar) 
      ? result.author.avatar[0] 
      : result.author.avatar;
  }

  console.log("Avatar extraction result:", {
    avatarLarger: result.author?.avatarLarger,
    avatarMedium: result.author?.avatarMedium,
    avatarThumb: result.author?.avatarThumb,
    avatar: result.author?.avatar,
    finalAvatar: avatar
  });

  return {
    status: "success",
    result: {
      type: result.type || (result.images ? "image" : "video"),
      author: {
        avatar: cleanImageUrl(avatar),
        nickname: result.author?.nickname || result.author?.username || result.author?.uniqueId || "Unknown Author"
      },
      desc: result.desc || result.title || "No description available",
      videoSD: result.video?.downloadAddr?.[0] || result.video?.playAddr?.[0] || null,
      videoHD: result.video?.downloadAddr?.[1] || result.video?.downloadAddr?.[0] || result.video?.playAddr?.[1] || result.video?.playAddr?.[0] || null,
      video_hd: result.video?.downloadAddr?.[0] || result.video?.playAddr?.[0] || null,
      videoWatermark: result.video?.playAddr?.[0] || result.video?.wmplay || null,
      music: result.music?.playUrl?.[0] || result.music?.play || null,
      uploadDate: result.createTime ? new Date(result.createTime * 1000).toISOString() : null,
      images: result.images || null,
      thumbnail: thumbnail,
      likes: stats.likes,
      views: stats.views,
      comments: stats.comments,
      shares: stats.shares
    }
  };
}

// Hard time limit for any provider (the library ignores AbortSignal, so we race it).
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer)) as Promise<T>;
}

// One library version, with its own time limit. No retry delay.
async function tryLibraryVersion(url: string, version: "v1" | "v2" | "v3") {
  const result: any = await withTimeout(
    TikTok.Downloader(url, { version, showOriginalResponse: false }) as Promise<any>,
    7000,
    `library ${version}`
  );
  if (result?.status === "success" && result.result) {
    const transformed = transformLibraryResponse(result);
    if (transformed && transformed.result) return transformed;
  }
  throw new Error(result?.message || `Library ${version} returned no valid data`);
}

async function fallbackToExternalServices(url: string) {
  const services = [
    {
      name: 'TikWM',
      url: `https://www.tikwm.com/api/?url=${encodeURIComponent(url.trim())}`,
      transform: (data: any) => {
        console.log("=== TIKWM FULL RESPONSE ===");
        console.log(JSON.stringify(data, null, 2));
        
        const likes = data.data?.digg_count || 0;
        const views = data.data?.play_count || 0;
        const comments = data.data?.comment_count || 0;
        const shares = data.data?.share_count || 0;
        
        console.log("TikWM extracted stats:", { likes, views, comments, shares });
        
        // Extract avatar with multiple fallback options
        const avatar = data.data?.author?.avatar
          || data.data?.author?.avatar_thumb?.url_list?.[0]
          || data.data?.author?.avatar_larger?.url_list?.[0]
          || data.data?.author?.avatar_medium?.url_list?.[0]
          || data.data?.author?.avatar
          || null;

        console.log("TikWM avatar extraction:", {
          raw: data.data?.author?.avatar,
          avatar_thumb: data.data?.author?.avatar_thumb,
          avatar_larger: data.data?.author?.avatar_larger,
          finalAvatar: avatar
        });
        
        return {
          status: "success",
          result: {
            type: data.data?.images ? "image" : "video",
            author: {
              avatar: cleanImageUrl(avatar)
                || (data.data?.author?.avatar ? cleanImageUrl("https://www.tikwm.com" + data.data.author.avatar) : null),
              nickname: data.data?.author?.unique_id || data.data?.author?.nickname || "Unknown Author"
            },
            desc: data.data?.title || "No description available",
            videoSD: data.data?.play || null,
            videoHD: data.data?.hdplay || data.data?.play || null,
            video_hd: data.data?.hdplay || null,
            videoWatermark: data.data?.wmplay || null,
            music: data.data?.music || null,
            uploadDate: data.data?.create_time ? new Date(data.data.create_time * 1000).toISOString() : null,
            images: data.data?.images || null,
            thumbnail: data.data?.cover || data.data?.origin_cover || data.data?.dynamic_cover || null,
            likes: likes,
            views: views,
            comments: comments,
            shares: shares
          }
        };
      }
    }
  ];

  for (const service of services) {
    try {
      console.log(`\n=== Trying fallback service: ${service.name} ===`);
      
      const response = await fetch(service.url, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Mobile/15E148 Safari/604.1',
        },
        signal: AbortSignal.timeout(7000)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      
      if (service.name === 'TikWM' && data.code === 0 && data.data) {
        console.log(`✅ ${service.name} succeeded`);
        return service.transform(data);
      }
      
    } catch (error: any) {
      console.log(`❌ ${service.name} fallback failed:`, error.message);
    }
  }

  throw new Error("All fallback services failed");
}

// Tiny in-memory cache (per warm serverless instance). Download links expire, so keep it short.
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX = 200;
const cache = new Map<string, { at: number; data: any }>();
function cacheGet(key: string) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.data;
}
function cacheSet(key: string, data: any) {
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: Date.now(), data });
}

export const GET: APIRoute = async ({ request, url: requestUrl }) => {
  // Add CORS headers
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  // Handle OPTIONS request for CORS
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers
    });
  }

  try {
    console.log("\n" + "=".repeat(50));
    console.log("=== NEW TIKTOK API REQUEST ===");
    console.log("=".repeat(50));
    console.log("Request URL:", requestUrl.href);
    console.log("Request method:", request.method);
    
    const url = requestUrl.searchParams.get("url");
    console.log("URL parameter:", url);
    
    if (!url) {
      return new Response(JSON.stringify({
        error: "URL parameter is required",
        status: "error"
      }), {
        status: 400,
        headers
      });
    }
    
    // Douyin has its own provider; same response shape as TikTok.
    const douyinUrl = extractDouyinUrl(url);
    if (douyinUrl) {
      try {
        return new Response(JSON.stringify(await fetchDouyin(douyinUrl)), {
          status: 200,
          headers: { ...headers, "Cache-Control": "no-store" }
        });
      } catch (douyinError: any) {
        const known = douyinError instanceof DouyinError;
        if (!known) console.error("[douyin] unexpected error:", douyinError);
        return new Response(JSON.stringify({
          error: known ? douyinError.message : "Unable to fetch the Douyin video.",
          status: "error"
        }), {
          status: known ? douyinError.status : 500,
          headers: { ...headers, "Cache-Control": "no-store" }
        });
      }
    }

    if (!url.includes("tiktok.com") && !url.includes("douyin")) {
      return new Response(JSON.stringify({
        error: "Invalid URL. Please provide a valid TikTok URL.",
        status: "error"
      }), {
        status: 400,
        headers
      });
    }
    
    let processedUrl = url;
    if (url.includes('/t/') || url.includes('vm.tiktok.com')) {
      processedUrl = await resolveShortUrl(url);
    }
    
    console.log("Processing URL:", processedUrl);

    // Normalise the URL: drop tracking params (?is_from_webapp=1&sender_device=pc...) so
    // the same video always hits the same cache entry and providers get a clean link.
    if (!processedUrl.includes("/t/") && !processedUrl.includes("vm.tiktok.com")) {
      processedUrl = processedUrl.split("?")[0].split("#")[0];
    }

    // Serve repeat requests instantly from a small in-memory cache.
    const cached = cacheGet(processedUrl);
    let data: any = cached;

    if (!data) {
      // Run all providers AT THE SAME TIME; first valid answer wins.
      // (Before: v3 -> v2 -> v1 -> TikWM one after another, each with no timeout.)
      try {
        data = await Promise.any([
          fallbackToExternalServices(processedUrl),
          tryLibraryVersion(processedUrl, "v3"),
          tryLibraryVersion(processedUrl, "v2"),
          tryLibraryVersion(processedUrl, "v1"),
        ]);
      } catch (allErrors: any) {
        const msgs = (allErrors?.errors || []).map((e: any) => e?.message).join(" | ");
        console.log("❌ All providers failed:", msgs);
        throw new Error("Both library and fallback services failed to return valid data");
      }
      if (data?.result) cacheSet(processedUrl, data);
    }

    if (!data || !data.result) {
      throw new Error("No data returned from any service");
    }
    
    const hasVideo = data.result.videoSD || data.result.videoHD || data.result.video_hd || data.result.videoWatermark;
    const hasAudio = data.result.music;
    const hasImages = data.result.images;
    
    if (!hasVideo && !hasAudio && !hasImages) {
      return new Response(JSON.stringify({
        error: "This video appears to be private, deleted, or not available for download.",
        status: "error"
      }), {
        status: 404,
        headers
      });
    }
    
    console.log("\n" + "=".repeat(50));
    console.log("=== FINAL RESPONSE DATA ===");
    console.log("Stats being returned:", {
      likes: data.result.likes,
      views: data.result.views,
      comments: data.result.comments,
      shares: data.result.shares
    });
    console.log("=".repeat(50) + "\n");
    
    return new Response(JSON.stringify(data), {
      status: 200,
      headers
    });
    
  } catch (error: any) {
    console.error("\n" + "=".repeat(50));
    console.error("=== FINAL ERROR ===");
    console.error("Error:", error.message || error);
    console.error("Stack:", error.stack);
    console.error("=".repeat(50) + "\n");
    
    let errorMessage = "Unable to fetch TikTok video data.";
    let statusCode = 500;
    
    if (error.message?.includes("403")) {
      errorMessage = "TikTok is blocking requests. Try again later.";
      statusCode = 403;
    } else if (error.message?.includes("404") || error.message?.includes("private") || error.message?.includes("deleted")) {
      errorMessage = "Video not found or is private.";
      statusCode = 404;
    } else if (error.message?.includes("timeout")) {
      errorMessage = "Request timed out. Service may be busy.";
      statusCode = 408;
    }
    
    return new Response(JSON.stringify({
      error: errorMessage,
      status: "error",
      details: error.message,
      timestamp: new Date().toISOString()
    }), {
      status: statusCode,
      headers
    });
  }
};

// Add POST handler for compatibility
export const POST: APIRoute = GET;
