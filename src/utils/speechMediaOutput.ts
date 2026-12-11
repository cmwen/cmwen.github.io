const OPUS_WEBM = "audio/webm;codecs=opus";

export class SpeechMediaOutput {
  private source = new MediaSource();
  private url = URL.createObjectURL(this.source);
  private destination: MediaStreamAudioDestinationNode;
  private recorder: MediaRecorder;
  private buffer?: SourceBuffer;
  private pending: Blob[] = [];
  private appending = false;
  private recordingEnded = false;
  private disposed = false;
  private started = false;
  error?: Error;

  static supported() {
    return (
      typeof MediaSource !== "undefined" &&
      typeof MediaRecorder !== "undefined" &&
      MediaSource.isTypeSupported(OPUS_WEBM) &&
      MediaRecorder.isTypeSupported(OPUS_WEBM)
    );
  }

  constructor(
    context: AudioContext,
    output: AudioNode,
    private audio: HTMLAudioElement
  ) {
    this.destination = context.createMediaStreamDestination();
    this.recorder = new MediaRecorder(this.destination.stream, {
      mimeType: OPUS_WEBM,
    });
    output.connect(this.destination);
    this.source.addEventListener("sourceopen", this.open, { once: true });
    this.recorder.ondataavailable = ({ data }) => {
      if (!this.disposed && data.size) {
        this.pending.push(data);
        void this.pump();
      }
    };
    this.recorder.onstop = () => {
      this.recordingEnded = true;
      void this.pump();
    };
    this.recorder.onerror = this.fail;
    audio.addEventListener("error", this.fail);
    audio.src = this.url;
  }

  private fail = () => {
    if (!this.disposed) this.error = new Error("Narration media output failed");
  };

  private open = () => {
    try {
      this.buffer = this.source.addSourceBuffer(OPUS_WEBM);
      // Chrome needs a long-lived media element to request Android audio focus.
      this.source.duration = Infinity;
      this.buffer.addEventListener("updateend", this.onUpdate);
      this.buffer.addEventListener("error", this.fail);
      void this.pump();
    } catch {
      this.fail();
    }
  };

  private onUpdate = () => void this.pump();

  private async pump() {
    const buffer = this.buffer;
    if (!buffer || this.disposed || this.appending || buffer.updating) return;
    const chunk = this.pending.shift();
    try {
      if (
        buffer.buffered.length &&
        buffer.buffered.start(0) < this.audio.currentTime - 60
      ) {
        if (chunk) this.pending.unshift(chunk);
        buffer.remove(0, this.audio.currentTime - 30);
      } else if (chunk) {
        this.appending = true;
        const data = await chunk.arrayBuffer();
        if (!this.disposed) buffer.appendBuffer(data);
      } else if (this.recordingEnded && this.source.readyState === "open") {
        this.source.endOfStream();
      }
    } catch {
      this.fail();
    } finally {
      this.appending = false;
    }
  }

  start() {
    this.started = true;
    this.recorder.start(120);
    void this.resume().catch(this.fail);
  }

  async resume() {
    if (!this.started || this.disposed) return;
    if (this.recorder.state === "paused") this.recorder.resume();
    try {
      await this.audio.play();
    } catch (error) {
      if (this.disposed) return;
      if (
        this.audio.paused &&
        error instanceof DOMException &&
        error.name === "AbortError"
      )
        return;
      throw error;
    }
  }

  pause() {
    if (this.recorder.state === "recording") this.recorder.pause();
    this.audio.pause();
  }

  finish() {
    if (this.recorder.state !== "inactive") this.recorder.stop();
  }

  get ended() {
    return !this.started || this.audio.ended;
  }

  dispose() {
    this.disposed = true;
    this.source.removeEventListener("sourceopen", this.open);
    this.buffer?.removeEventListener("updateend", this.onUpdate);
    this.buffer?.removeEventListener("error", this.fail);
    this.recorder.ondataavailable = null;
    this.recorder.onstop = null;
    this.recorder.onerror = null;
    this.finish();
    this.destination.stream.getTracks().forEach(track => track.stop());
    this.audio.removeEventListener("error", this.fail);
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    URL.revokeObjectURL(this.url);
    this.pending = [];
  }
}
