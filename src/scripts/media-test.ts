import { connectAudioMediaSession } from "@utils/audioMediaSession";

const audio = document.querySelector("audio")!;
const status = document.querySelector<HTMLElement>("#status")!;
const logBox = document.querySelector("pre")!;
const hz = 24000;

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

function wav(samples: Float32Array) {
  const size = samples.length * 2;
  const data = new DataView(new ArrayBuffer(44 + size));
  for (const [offset, label] of [
    [0, "RIFF"],
    [8, "WAVEfmt "],
    [36, "data"],
  ] as const)
    for (let i = 0; i < label.length; i++)
      data.setUint8(offset + i, label.charCodeAt(i));
  for (const [offset, value] of [
    [4, 36 + size],
    [16, 16],
    [24, hz],
    [28, hz * 2],
    [40, size],
  ])
    data.setUint32(offset, value, true);
  for (const [offset, value] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    data.setUint16(offset, value, true);
  samples.forEach((s, i) =>
    data.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true)
  );
  return new Blob([data.buffer], { type: "audio/wav" });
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
    let block = new Float32Array(10 * hz);
    let used = 0;
    for await (const pcm of model.stream(sample.repeat(12), { signal })) {
      signal.throwIfAborted();
      for (let i = 0; i < pcm.length; ) {
        const n = Math.min(block.length - used, pcm.length - i);
        block.set(pcm.subarray(i, i + n), used);
        used += n;
        i += n;
        if (used === block.length) {
          yield wav(block);
          block = new Float32Array(30 * hz);
          used = 0;
        }
      }
    }
    if (used) yield wav(block.subarray(0, used));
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
