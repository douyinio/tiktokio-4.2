// src/components/MobileBanner.tsx
// Mobile-only BidVertiser 468x60 banner, shown between the URL input and the DOWNLOAD button.
// The script writes the ad with document.write, so it runs inside its own <iframe srcdoc>.
// On desktop (768px and up) nothing is rendered, so the ad script is never loaded there.

import { createSignal, onCleanup, onMount, Show } from "solid-js";

const AD_WIDTH = 468;
const AD_HEIGHT = 60;

const AD_DOC = `<!doctype html><html><head><meta charset="utf-8">
<base target="_blank">
<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style>
</head><body>
<!-- Begin BidVertiser code -->
<script data-cfasync="false" src="https://bdv.bidvertiser.com/BidVertiser.dbm?pid=458467&bid=2109497" type="text/javascript"></script>
<!-- End BidVertiser code -->
</body></html>`;

function Banner() {
  let box!: HTMLDivElement;
  const [scale, setScale] = createSignal(1);

  onMount(() => {
    // Shrink the 468px banner to fit narrower phone screens.
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width > 0) setScale(Math.min(1, width / AD_WIDTH));
    });
    observer.observe(box);
    onCleanup(() => observer.disconnect());
  });

  return (
    <div ref={box} class="w-full overflow-hidden" style={{ height: `${AD_HEIGHT * scale()}px` }}>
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

function MobileBanner() {
  const [isMobile, setIsMobile] = createSignal(false);

  // onMount runs only in the browser, so server rendering is safe.
  onMount(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    onCleanup(() => query.removeEventListener("change", update));
  });

  return (
    <Show when={isMobile()}>
      <Banner />
    </Show>
  );
}

export default MobileBanner;
