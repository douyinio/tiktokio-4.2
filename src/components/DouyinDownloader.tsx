import { createSignal, Show } from "solid-js";
import DouyinResult, { type DouyinData } from "./DouyinResult";
import { extractDouyinUrl } from "../lib/douyinUrl";

export default function DouyinDownloader() {
  const [input, setInput] = createSignal("");
  const [data, setData] = createSignal<DouyinData | null>(null);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal("");

  const submit = async (e: Event) => {
    e.preventDefault();
    const link = extractDouyinUrl(input());
    if (!link) {
      setError("Please paste a valid Douyin video link.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/douyin/download/?url=${encodeURIComponent(link)}`);
      const json = await res.json();
      if (!res.ok || !json.result) throw new Error(json.error || "Could not load this video.");
      setData(json.result);
    } catch (err: any) {
      setError(err instanceof SyntaxError
        ? "The server took too long to answer. Please try again."
        : err instanceof TypeError
        ? "Network problem. Please try again."
        : (err?.message || "Could not load this video."));
    } finally {
      setLoading(false);
    }
  };

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInput(extractDouyinUrl(text) || text.trim());
        setError("");
      }
    } catch {
      setError("Clipboard access was blocked. Paste the link into the box.");
    }
  };

  return (
    <Show
      when={data()}
      fallback={
        <div class="mx-auto mt-7 w-full max-w-4xl px-4 sm:mt-8">
          <form onSubmit={submit} class="flex w-full flex-col gap-3 sm:flex-row sm:items-stretch">
            <label class="block w-full min-w-0 sm:flex-1">
              <span class="sr-only">Douyin video link</span>
              <input
                type="text"
                value={input()}
                onInput={(e) => { setInput(e.currentTarget.value); if (error()) setError(""); }}
                aria-label="Douyin video link"
                aria-invalid={!!error()}
                placeholder="Paste Douyin link or share text"
                autocomplete="url"
                autocapitalize="off"
                spellcheck={false}
                class="block box-border h-14 w-full min-w-0 rounded-lg border border-gray-200 bg-white px-4 text-base text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-200 sm:h-14"
              />
            </label>
            <button
              type="button"
              onClick={paste}
              class="h-14 w-full cursor-pointer rounded-lg bg-pink-600 px-4 text-base font-semibold text-white transition hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-300 sm:w-auto sm:min-w-28"
            >
              Paste
            </button>
            <button
              type="submit"
              disabled={loading()}
              class="flex h-14 w-full cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:min-w-40"
            >
              {loading() ? "Processing..." : "DOWNLOAD"}
            </button>
          </form>
          <Show when={error()}>
            <p role="alert" class="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-left text-sm text-red-700">{error()}</p>
          </Show>
        </div>
      }
    >
      <DouyinResult data={data()!} onReset={() => { setData(null); setInput(""); setError(""); }} />
    </Show>
  );
}
