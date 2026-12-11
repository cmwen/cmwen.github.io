import { connectAudioMediaSession } from "./audioMediaSession";
import { narrationWav } from "./narrationWav";

// Keep the same media element across segments so Android can control playback.
export async function playBuffered(
  audio: HTMLAudioElement,
  stream: AsyncIterable<Float32Array>,
  metadata: MediaMetadataInit,
  signal: AbortSignal,
  onStop: () => void,
  onState: (state: "paused" | "playing" | "loading") => void
) {
  const session = connectAudioMediaSession(audio, metadata, onStop);
  const queue: Blob[] = [];
  let current = "";
  let finished = false;
  let wake = () => {};
  const events = new AbortController();
  const options = { signal: events.signal };
  try {
    await new Promise<void>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), options);
      function next() {
        URL.revokeObjectURL(current);
        current = "";
        wake();
        const blob = queue.shift();
        if (!blob) {
          if (finished) resolve();
          else onState("loading");
          return;
        }
        current = URL.createObjectURL(blob);
        audio.src = current;
        void audio.play().catch(error => {
          if (
            error.name === "NotAllowedError" ||
            (error.name === "AbortError" && audio.paused)
          )
            onState("paused");
          else reject(error);
        });
      }
      audio.addEventListener("ended", next, options);
      audio.addEventListener("error", () => reject(audio.error), options);
      audio.addEventListener("playing", () => onState("playing"), options);
      audio.addEventListener(
        "pause",
        () => {
          if (audio.paused && !audio.ended) onState("paused");
        },
        options
      );
      async function produce() {
        for await (const blob of narrationWav(stream, signal)) {
          if (events.signal.aborted) return;
          queue.push(blob);
          if (!current) next();
          // Four 30-second segments ahead of the playing segment.
          if (queue.length >= 4)
            await new Promise<void>(resume => {
              wake = resume;
            });
          if (events.signal.aborted) return;
        }
        finished = true;
        if (!current) resolve();
      }
      void produce().catch(reject);
    });
  } finally {
    events.abort();
    wake();
    session.disconnect();
    audio.removeAttribute("src");
    audio.load();
    URL.revokeObjectURL(current);
  }
}
