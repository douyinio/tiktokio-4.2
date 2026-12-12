// src/components/AdSlot.tsx
// Result-section 468x60 banner (3rd-party network).
//
// The ad snippet runs inside its own <iframe srcdoc>, so it gets a fresh document every time the
// result screen is shown. On screens narrower than 468px the banner is scaled down to fit.

import { createSignal, onCleanup, onMount } from "solid-js";

const AD_KEY = "cbb8afa5053c9c2e33d20238095f19f3";
const AD_WIDTH = 468;
const AD_HEIGHT = 60;

const AD_DOC = `<!doctype html><html><head><meta charset="utf-8">
<base target="_blank">
<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style>
</head><body>
<script>
  atOptions = {
    'key' : '${AD_KEY}',
    'format' : 'iframe',
    'height' : ${AD_HEIGHT},
    'width' : ${AD_WIDTH},
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bancadeltempoidea.org/22/${AD_KEY}"></script>
</body></html>`;

// Vignette (interstitial) ad. AdSlot only mounts once results are on screen, so loading it here
// means it can never appear before a result. Loaded once per page view.
function loadVignette() {
  if (typeof document === "undefined") return;
  if (document.querySelector('script[data-zone="12475898"]')) return;
  const s = document.createElement("script");
  s.dataset.zone = "12475898";
  s.src = "https://n6wxm.com/vignette.min.js";
  (document.body || document.documentElement).appendChild(s);
}

function AdSlot() {
  let box!: HTMLDivElement;
  const [scale, setScale] = createSignal(1);

  onMount(() => {
    loadVignette();
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width > 0) setScale(Math.min(1, width / AD_WIDTH));
    });
    observer.observe(box);
    onCleanup(() => observer.disconnect());
  });

  return (
    // Fixed-height row so the content below does not jump when the ad loads (CLS).
    <div ref={box} class="w-full overflow-hidden" style={{ height: `${AD_HEIGHT}px` }}>
      <iframe
        title="Advertisement"
        srcdoc={AD_DOC}
        width={AD_WIDTH}
        height={AD_HEIGHT}
        scrolling="no"
        frameborder="0"
        style={{
          display: "block",
          border: "0",
          "max-width": "none",
          "margin-left": `calc(50% - ${(AD_WIDTH * scale()) / 2}px)`,
          transform: `scale(${scale()})`,
          "transform-origin": "top left",
        }}
      />
    </div>
  );
}

export default AdSlot;
