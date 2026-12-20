import { For, Show } from "solid-js";
import { openDirectLink } from "./directLink";
import { startDownload } from "./startDownload";
import AdSlot from "./AdSlot";

export interface DouyinData {
  desc: string;
  duration: string | null;
  thumbnail: string | null;
  preview: string | null;
  videoSD: string | null;
  videoHD: string | null;
  links: { label: string; url: string }[];
}

const getFormat = (label: string) =>
  /mp3|audio/i.test(label) ? "MP3 AUDIO" : "MP4 VIDEO";

const getQuality = (label: string) => {
  const match = label.match(
    /\b(4k|2k|2160p|1440p|1080p|720p|540p|480p|460p|360p|hd|sd)\b/i
  );

  if (!match) {
    return /mp3|audio/i.test(label) ? "AUDIO" : "VIDEO";
  }

  const value = match[1].toUpperCase();
  return value === "HD"
    ? "HIGH QUALITY"
    : value === "SD"
      ? "STANDARD"
      : value;
};

export default function DouyinResult(props: {
  data: DouyinData;
  onReset: () => void;
}) {
  const download = (url: string, label: string) => {
    // Preserve the existing direct-link and download flow.
    openDirectLink();
    const isAudio = /mp3|audio/i.test(label);
    const ext = isAudio ? ".mp3" : ".mp4";
    // Same-origin proxy: the file is saved as tiktokio.cam_douyin.<ext>, not under the provider's name.
    const proxied = `/api/douyin/file/?url=${encodeURIComponent(url.replace(/#direct$/, ""))}&type=${ext}`;
    startDownload(proxied, `tiktokio.cam_douyin${ext}`);
  };

  const links = () => (props.data.links || []).filter((link) => !!link.url);

  // Prefer the preview URL returned from the Douyin result page.
  // Fall back to the available downloadable video URL when needed.
  const playablePreview = () =>
    props.data.preview ||
    (props.data.videoHD || props.data.videoSD || "").replace(/#direct$/, "") ||
    null;

  return (
    <section
      class="mx-auto mt-7 w-full max-w-4xl px-3 text-left text-slate-800 sm:mt-8 sm:px-4"
      aria-label="Douyin download results"
    >
      <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Ready notice */}
        <div class="border-b border-slate-200 px-4 py-4 sm:px-6">
          <div class="flex items-center gap-2 text-blue-600">
            <svg
              aria-hidden="true"
              class="h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M6 3a2 2 0 0 0-2 2v16l8-4 8 4V5a2 2 0 0 0-2-2H6z" />
            </svg>
            <p class="text-sm font-semibold sm:text-base">
              Your video is ready to download
            </p>
          </div>

          {/* Video player and title/details: side by side on desktop, stacked on mobile */}
          <div class="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-6">
            <Show when={playablePreview()}>
              <div class="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-black">
                <video
                  class="block aspect-video max-h-[420px] w-full bg-black object-contain"
                  controls
                  playsinline
                  preload="metadata"
                  poster={props.data.thumbnail || undefined}
                  src={playablePreview()!}
                  aria-label="Preview of the Douyin video"
                >
                  Your browser does not support embedded video playback.
                </video>
              </div>
            </Show>

            <div class="min-w-0">
              <h2 class="break-words text-base font-semibold leading-snug text-slate-800 sm:text-lg">
                {props.data.desc || "Douyin video"}
              </h2>

              <Show when={props.data.duration}>
                <p class="mt-2 text-xs text-slate-500">
                  Duration: {props.data.duration}
                </p>
              </Show>

              <p class="mt-2 text-xs text-slate-500">
                Source: Douyin
              </p>
            </div>
          </div>
        </div>

        {/* Download options */}
        <div class="divide-y divide-slate-100 px-3 sm:px-5">
          <Show
            when={links().length > 0}
            fallback={
              <p class="py-6 text-sm text-slate-600">
                No downloadable formats were returned for this video.
              </p>
            }
          >
            <For each={links()}>
              {(link, index) => (
                <>
                  <div class="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-3 sm:grid-cols-[44px_minmax(0,1fr)_auto] sm:gap-4 sm:py-4">
                    {/* Video thumbnail or MP3 audio icon */}
                    <div class="row-span-2 flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-blue-50 text-blue-600 sm:row-span-1 sm:h-11 sm:w-11">
                      <Show
                        when={/mp3|audio/i.test(link.label)}
                        fallback={
                          <Show
                            when={props.data.thumbnail}
                            fallback={
                              <svg
                                aria-hidden="true"
                                class="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <path d="M8 5.8c0-.8.9-1.3 1.6-.9l9.1 5.2a1 1 0 0 1 0 1.8l-9.1 5.2c-.7.4-1.6-.1-1.6-.9V5.8z" />
                              </svg>
                            }
                          >
                            <div class="relative h-full w-full">
                              <img
                                src={props.data.thumbnail!}
                                alt="Douyin video thumbnail"
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                                class="h-full w-full object-cover"
                              />
                              <span class="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
                                <svg
                                  aria-hidden="true"
                                  class="h-5 w-5 drop-shadow"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                >
                                  <path d="M8 5.8c0-.8.9-1.3 1.6-.9l9.1 5.2a1 1 0 0 1 0 1.8l-9.1 5.2c-.7.4-1.6-.1-1.6-.9V5.8z" />
                                </svg>
                              </span>
                            </div>
                          </Show>
                        }
                      >
                        <svg
                          aria-hidden="true"
                          class="h-6 w-6"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.8"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <path d="M9 18V5l12-2v13" />
                          <circle cx="6" cy="18" r="3" />
                          <circle cx="18" cy="16" r="3" />
                        </svg>
                      </Show>
                    </div>

                    <div class="min-w-0 self-end sm:self-center">
                      <p class="truncate text-sm font-medium text-slate-800 sm:text-base">
                        {props.data.desc || "Douyin video"}
                      </p>

                      <div class="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wide text-slate-500 sm:text-xs">
                        <span>{getFormat(link.label)}</span>
                        <span
                          aria-hidden="true"
                          class="h-1 w-1 rounded-full bg-slate-300"
                        />
                        <span class="rounded bg-slate-600 px-1.5 py-0.5 text-white">
                          {getQuality(link.label)}
                        </span>
                        <Show when={links().length > 1}>
                          <span class="text-slate-400">
                            OPTION {index() + 1}
                          </span>
                        </Show>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => download(link.url, link.label)}
                      class="col-start-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 sm:col-start-3 sm:h-11 sm:w-36 sm:text-base"
                    >
                      <svg
                        aria-hidden="true"
                        class="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <path d="m7 10 5 5 5-5M12 15V3" />
                      </svg>
                      Download
                    </button>
                  </div>

                  {/* Advertisement slot after the first download option */}
                  <Show when={index() === 0}>
                    <div
                      class="flex w-full justify-center overflow-hidden py-2"
                      aria-label="Advertisement banner"
                    >
                      <AdSlot />
                    </div>
                  </Show>
                </>
              )}
            </For>
          </Show>
        </div>

        {/* Footer actions */}
        <div class="flex flex-col gap-3 border-t border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <p class="text-xs text-slate-500">
            Choose the video or audio format you want to save.
          </p>

          <button
            type="button"
            onClick={props.onReset}
            class="h-10 w-full rounded-md bg-slate-800 px-5 text-sm font-medium text-white transition hover:bg-slate-900 sm:w-auto"
          >
            Download more videos
          </button>
        </div>
      </div>
    </section>
  );
}
