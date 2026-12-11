import type { SoundTouchNode } from "@soundtouchjs/audio-worklet";
import processorUrl from "@soundtouchjs/audio-worklet/processor?url";
import { SpeechMediaOutput } from "./speechMediaOutput";

const limiterCurve = Float32Array.from({ length: 1025 }, (_, index) => {
  const sample = index / 512 - 1;
  const peak = Math.abs(sample);
  if (peak <= 0.7) return sample;
  // Keep ordinary speech unchanged after gain and taper loud peaks to ±0.85.
  const excess = (peak - 0.7) / 0.3;
  return Math.sign(sample) * (0.7 + 0.15 * excess * (2 - excess));
});

/** One continuous audio graph; PCM frames never restart a media player. */
export class StreamingSpeech {
  readonly context = new AudioContext();
  readonly output = this.context.createGain();
  private limiter = this.context.createWaveShaper();
  private media?: SpeechMediaOutput;
  private input = this.context.createGain();
  private correction: SoundTouchNode | null = null;
  private nodeClass: typeof SoundTouchNode | null = null;
  private queue: {
    buffer: AudioBuffer;
    offset: number;
    start: number;
    source: AudioBufferSourceNode;
  }[] = [];
  private rate = 1;
  private tail = 0;
  private stopped = false;
  private started = false;
  private pending: Float32Array[] = [];
  private pendingSeconds = 0;
  private error: Error | null = null;
  paused = false;

  constructor(
    private sampleRate: number,
    element?: HTMLAudioElement
  ) {
    this.input.connect(this.output);
    this.output.gain.value = 1.6;
    this.limiter.curve = limiterCurve;
    this.limiter.oversample = "2x";
    this.output.connect(this.limiter);
    if (element && SpeechMediaOutput.supported()) {
      this.media = new SpeechMediaOutput(this.context, this.limiter, element);
    } else {
      this.limiter.connect(this.context.destination);
    }
  }

  get usesMediaElement() {
    return Boolean(this.media);
  }

  async resume() {
    this.paused = false;
    await this.context.resume();
    if (this.paused || this.stopped) return;
    const playback = this.media?.resume();
    if (!this.nodeClass) {
      const { SoundTouchNode } = await import("@soundtouchjs/audio-worklet");
      if (this.stopped) return;
      await SoundTouchNode.register(this.context, processorUrl);
      if (this.stopped) return;
      this.nodeClass = SoundTouchNode;
      this.route();
    }
    await playback;
  }

  pause() {
    if (this.paused || this.stopped) return;
    this.paused = true;
    this.media?.pause();
    void this.context.suspend();
  }

  private route() {
    this.input.disconnect();
    if (this.correction) {
      this.correction.disconnect();
      this.correction.port.close();
      this.correction = null;
    }
    // No time-stretch processing or extra latency at normal reading speed.
    if (this.rate === 1 || !this.nodeClass) this.input.connect(this.output);
    else {
      this.correction = new this.nodeClass({ context: this.context });
      this.correction.playbackRate.value = this.rate;
      this.correction.onprocessorerror = () => {
        this.error = new Error("Pitch correction failed");
      };
      this.input.connect(this.correction);
      this.correction.connect(this.output);
    }
  }

  get bufferedSeconds() {
    return (
      Math.max(0, this.tail - this.context.currentTime) +
      this.pendingSeconds / this.rate
    );
  }

  setRate(rate: number) {
    if (rate === this.rate) return;
    const now = this.context.currentTime;
    const remaining = this.queue
      .map(item => ({
        buffer: item.buffer,
        offset: item.offset + Math.max(0, now - item.start) * this.rate,
      }))
      .filter(item => item.offset < item.buffer.duration);
    for (const item of this.queue) {
      item.source.onended = null;
      item.source.stop();
      item.source.disconnect();
    }
    this.queue = [];
    this.tail = now;
    this.rate = rate;
    this.route();
    for (const item of remaining) this.schedule(item.buffer, item.offset);
  }

  private schedule(buffer: AudioBuffer, offset = 0) {
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = this.rate;
    source.connect(this.input);
    const start = Math.max(this.tail, this.context.currentTime + 0.02);
    const item = { buffer, offset, start, source };
    this.queue.push(item);
    source.onended = () => {
      source.disconnect();
      this.queue = this.queue.filter(entry => entry !== item);
    };
    source.start(start, offset);
    this.tail = start + (buffer.duration - offset) / this.rate;
  }

  append(pcm: Float32Array) {
    if (this.stopped) return;
    this.pending.push(pcm);
    this.pendingSeconds += pcm.length / this.sampleRate;
    // Start with a cushion; keep scheduling subsequent frames on the audio clock.
    if (this.started || this.pendingSeconds >= 3) this.flush();
  }

  flush() {
    if (!this.pending.length || this.stopped) return;
    if (!this.started) this.media?.start();
    this.started = true;
    const length = this.pending.reduce((sum, pcm) => sum + pcm.length, 0);
    const buffer = this.context.createBuffer(1, length, this.sampleRate);
    const data = buffer.getChannelData(0);
    let offset = 0;
    for (const pcm of this.pending) {
      data.set(pcm, offset);
      offset += pcm.length;
    }
    this.pending = [];
    this.pendingSeconds = 0;
    this.schedule(buffer);
  }

  async waitForRoom() {
    while (!this.stopped && this.bufferedSeconds > 10) {
      this.checkError();
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    this.checkError();
  }

  private checkError() {
    if (this.error) throw this.error;
    if (this.media?.error) throw this.media.error;
  }

  async finish() {
    this.flush();
    // Feed silence through the worklet to drain its final processing window.
    if (!this.stopped && (this.rate !== 1 || this.media))
      this.schedule(
        this.context.createBuffer(1, this.sampleRate / 2, this.sampleRate)
      );
    while (!this.stopped && this.queue.length) {
      this.checkError();
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (this.stopped || !this.media) return;
    this.media.finish();
    while (!this.stopped && !this.media.ended) {
      this.checkError();
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  stop() {
    this.stopped = true;
    for (const item of this.queue) {
      item.source.onended = null;
      item.source.stop();
      item.source.disconnect();
    }
    this.queue = [];
    this.pending = [];
    this.correction?.port.close();
    this.correction?.disconnect();
    this.input.disconnect();
    this.output.disconnect();
    this.limiter.disconnect();
    this.media?.dispose();
    void this.context.close();
  }
}
