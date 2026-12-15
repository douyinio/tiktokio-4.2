// src/components/ResultAd.tsx
// Monetisation action that runs on a real user download click.
//
// IMPORTANT: call engageAdsOnDownload() synchronously inside the click handler
// (before any await). Browsers block window.open() that is not tied to a real gesture.
//
// On every *real* download click this does (at most once per gesture):
//   1. openDirectLink()        → direct-link ad in a new tab
//   2. clickBannerAd()         → one synthetic click inside the 468×60 AdSlot iframe
//   3. clickVignetteDownload() → one synthetic click on a real vignette CTA only

import { openDirectLink } from "./directLink";

// Prevent re-entrancy / cascade when a synthetic click hits another download button
let locked = false;
const LOCK_MS = 1500; // ignore further calls for 1.5 s after a real engagement

function fireClick(el: HTMLElement) {
  try {
    el.dispatchEvent(
      new MouseEvent("click", {
        view: window,
        bubbles: true,
        cancelable: true,
        buttons: 1,
      })
    );
  } catch {
    try {
      el.click();
    } catch {
      /* ignore */
    }
  }
}

/**
 * Click the first interactive element inside the result-section banner iframe.
 * The iframe uses srcdoc → same-origin.
 */
function clickBannerAd() {
  if (typeof document === "undefined") return;

  const iframes = document.querySelectorAll<HTMLIFrameElement>(
    'iframe[title="Advertisement"]'
  );

  for (const iframe of iframes) {
    try {
      const doc = iframe.contentDocument;
      if (!doc) continue;

      const target =
        doc.querySelector<HTMLElement>("a[href], button, [onclick]") ||
        doc.querySelector<HTMLElement>("img");

      if (target) {
        fireClick(target);
        return;
      }
    } catch {
      /* ignore */
    }
  }
}

/**
 * Click ONLY a real vignette / interstitial CTA.
 * Never touches the site's own download buttons.
 */
function clickVignetteDownload() {
  if (typeof document === "undefined") return;

  // Short, clear CTA labels typical of interstitial ads
  const CTA_RE = /^(download|get\s*(the\s*)?app|install|continue|open|play now|start|claim|go|tap here)$/i;

  // Elements that belong to OUR UI – never click these
  function isSiteUI(el: HTMLElement): boolean {
    if (el.classList.contains("download-button")) return true;
    if (el.closest(".download-button")) return true;
    if (el.closest("[class*='Result'], [class*='result'], [id*='result']")) {
      // still allow if it looks like a real overlay (very high z)
      const z = parseInt(getComputedStyle(el).zIndex || "0", 10) || 0;
      if (z < 5000) return true;
    }
    // Long texts are our buttons ("Download HD (No Watermark)" etc.)
    const text = (el.textContent || "").trim();
    if (text.length > 22) return true;
    if (/watermark|profile picture|audio only|another video|photo \d/i.test(text)) {
      return true;
    }
    return false;
  }

  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>(
      "a, button, [role='button'], div[onclick], span[onclick]"
    )
  );

  let best: HTMLElement | null = null;
  let bestScore = -1;

  for (const el of candidates) {
    if (isSiteUI(el)) continue;

    const text = (
      el.textContent ||
      el.getAttribute("aria-label") ||
      el.getAttribute("title") ||
      ""
    )
      .trim()
      .replace(/\s+/g, " ");

    if (!text || text.length > 20) continue;
    if (!CTA_RE.test(text)) continue;

    const style = window.getComputedStyle(el);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.opacity === "0" ||
      style.pointerEvents === "none"
    ) {
      continue;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 20) continue;
    if (
      rect.bottom < 0 ||
      rect.top > innerHeight ||
      rect.right < 0 ||
      rect.left > innerWidth
    ) {
      continue;
    }

    const z = parseInt(style.zIndex || "0", 10) || 0;
    const pos = style.position;
    const isOverlay =
      z >= 2000 ||
      pos === "fixed" ||
      (pos === "absolute" && z >= 100);

    if (!isOverlay) continue; // only real overlays

    let score = z + Math.min(rect.width, 300);
    if (/download/i.test(text)) score += 500;

    if (score > bestScore) {
      bestScore = score;
      best = el;
    }
  }

  // Fallback: only containers that look like the known vignette
  if (!best) {
    const root = document.querySelector(
      '[data-zone="12475898"], [class*="vignette" i], [id*="vignette" i]'
    );
    if (root) {
      const btn = root.querySelector<HTMLElement>(
        "a, button, [role='button'], [onclick]"
      );
      if (btn && !isSiteUI(btn)) best = btn;
    }
  }

  if (best) {
    fireClick(best);
  }
}

/**
 * Main entry – call synchronously on every real download button click.
 * Protected against re-entrancy so synthetic clicks cannot loop.
 */
export function engageAdsOnDownload() {
  if (typeof document === "undefined") return;
  if (locked) return; // already ran for this gesture

  locked = true;
  setTimeout(() => {
    locked = false;
  }, LOCK_MS);

  // 1. Direct link (primary)
  openDirectLink();

  // 2. Banner (one click)
  clickBannerAd();

  // 3. Vignette CTA only (strict, one click)
  clickVignetteDownload();
}

export default { engageAdsOnDownload };
