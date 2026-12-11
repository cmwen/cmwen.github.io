import { hz, wav, narrationWav } from "@utils/narrationWav";
import { connectAudioMediaSession } from "@utils/audioMediaSession";

const audio = document.querySelector("audio")!;
const status = document.querySelector<HTMLElement>("#status")!;
const logBox = document.querySelector("pre")!;

function log(message: string) {
  logBox.textContent = [
    new Date().toISOString().slice(11, 23) + " " + message,
    ...(logBox.textContent || "").split("\n").slice(0, 149),
  ].join("\n");
}
log(navigator.userAgent);
log(
  `standalone=${matchMedia("(display-mode: standalone)").matches} mediaSession=${!!navigator.mediaSession}`
);
document.addEventListener("visibilitychange", () =>
  log(document.visibilityState)
);
for (const event of [
  "playing",
  "pause",
  "waiting",
  "stalled",
  "ended",
  "error",
]) {
  audio.addEventListener(event, () =>
    log(
      `${event} at ${audio.currentTime.toFixed(2)}s · session ${navigator.mediaSession?.playbackState} ${audio.error?.message ?? ""}`
    )
  );
}

async function* speech(signal: AbortSignal) {
  const { PhononTTS } = await import("phonon-tts");
  signal.throwIfAborted();
  const model = await PhononTTS.load({
    lang: "en",
    device: "cpu",
    onProgress: p => {
      if (!signal.aborted)
        status.textContent =
          "Loading " + p.file + " · " + (p.loaded / 1048576).toFixed(1) + " MB";
    },
  });
  try {
    signal.throwIfAborted();
    status.textContent = "Buffering speech…";
    const sample =
      "This is a test of buffered narration. You can put your phone to sleep and listen for a change in the sound. Try pausing and resuming from the lock screen. ";
    yield* narrationWav(model.stream(sample.repeat(12), { signal }), signal);
  } finally {
    model.dispose();
  }
}

async function* tones(count: number) {
  for (let i = 0; i < count; i++) {
    const frequency = 330 + i * 55;
    yield wav(
      Float32Array.from(
        { length: 30 * hz },
        (_, j) =>
          0.08 *
          Math.sin((2 * Math.PI * frequency * j) / hz) *
          Math.sin((Math.PI * j) / hz) ** 2
      )
    );
  }
}

let cancel = () => {};
function start(mode: string) {
  cancel();
  log("Starting " + mode);
  status.textContent = "Preparing " + mode + "…";
  const controller = new AbortController();
  const { signal } = controller;
  const queue: Blob[] = [];
  let current = "";
  let finished = false;
  let segment = 0;
  let wake = () => {};
  const session = connectAudioMediaSession(audio, {
    title: mode,
    artist: "Min’s Blog",
  });
  cancel = () => {
    controller.abort();
    wake();
    session.disconnect();
    audio.removeAttribute("src");
    audio.load();
    URL.revokeObjectURL(current);
    cancel = () => {};
  };
  function report(message: string) {
    status.textContent = message;
    log(message);
  }
  function next() {
    URL.revokeObjectURL(current);
    current = "";
    const blob = queue.shift();
    wake();
    if (blob) current = URL.createObjectURL(blob);
    else if (mode === "Recording" && !segment)
      current = "/learning-ai-era-reactive-proactive-notebooklm.wav";
    else {
      if (finished) {
        cancel();
        report("Finished");
      } else report("Waiting for the next segment…");
      return;
    }
    report(mode + " · segment " + ++segment);
    audio.src = current;
    void audio.play().catch(error => {
      if (!signal.aborted) report(error + " · Tap play to retry.");
    });
  }
  audio.addEventListener("ended", next, { signal });
  audio.addEventListener(
    "error",
    () => {
      cancel();
      report("Audio failed. See log.");
    },
    { signal }
  );
  if (mode === "Recording") {
    finished = true;
    next();
    return;
  }
  async function generate() {
    const stream =
      mode === "Speech" ? speech(signal) : tones(mode === "Queue" ? 6 : 1);
    for await (const blob of stream) {
      if (signal.aborted) return;
      queue.push(blob);
      if (!current) next();
      log("Queued segments " + queue.length);
      if (queue.length >= 4)
        await new Promise<void>(resolve => {
          wake = resolve;
        });
    }
    finished = true;
    if (!current && !signal.aborted) next();
  }
  void generate().catch(error => {
    if (!signal.aborted) {
      cancel();
      report(String(error));
    }
  });
}
document
  .querySelectorAll<HTMLButtonElement>("#tests button")
  .forEach(button => (button.onclick = () => start(button.value)));
document.querySelector("#stop")!.addEventListener("click", () => {
  cancel();
  status.textContent = "Stopped";
  log("Stopped");
});
window.addEventListener("pagehide", () => cancel());
document.querySelector("#copy")!.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(logBox.textContent ?? "");
    log("Copied");
  } catch {
    log("Select the log to copy manually.");
  }
});
