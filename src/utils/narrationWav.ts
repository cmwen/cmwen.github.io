export const hz = 24000;
export function wav(samples: Float32Array) {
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

export async function* narrationWav(
  stream: AsyncIterable<Float32Array>,
  signal: AbortSignal
) {
  let block = new Float32Array(10 * hz);
  let used = 0;
  for await (const pcm of stream) {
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
}
