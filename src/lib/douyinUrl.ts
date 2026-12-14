// Finds a Douyin link inside pasted text (Douyin's "share" copies a whole Chinese caption).
// Safe to import from both browser and server code.
const HOSTS = ["douyin.com", "www.douyin.com", "v.douyin.com", "iesdouyin.com", "www.iesdouyin.com"];

export function extractDouyinUrl(text: string): string | null {
  // Only ASCII URL characters, so Chinese text glued to the link is not captured.
  const matches = (text || "").match(/(?<![\w.\-\/])(?:https?:\/\/)?(?:[\w-]+\.)?(?:ies)?douyin\.com\/[\w\-./?=&%#@]*/gi) || [];
  for (const match of matches) {
    try {
      const u = new URL(/^https?:/i.test(match) ? match : `https://${match}`);
      if (!HOSTS.includes(u.hostname.toLowerCase())) continue;
      // Feed/profile links carry the video id in ?modal_id=
      const modalId = u.searchParams.get("modal_id");
      if (modalId && /^\d+$/.test(modalId)) return `https://www.douyin.com/video/${modalId}`;
      u.protocol = "https:";
      return u.toString();
    } catch {
      // not a URL, try the next match
    }
  }
  return null;
}
