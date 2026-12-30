import type { Mode, Quality } from "./model";
type Hardware = Navigator & {
  deviceMemory?: number;
  connection?: { saveData: boolean };
};
export function capabilities() {
  const nav = navigator as Hardware;
  return {
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    save: !!nav.connection?.saveData,
    webgpu: "gpu" in nav,
    touch: nav.maxTouchPoints > 0,
    mouse: matchMedia("(any-pointer: fine)").matches,
    keyboard: "keyboard" in nav || matchMedia("(any-hover: hover)").matches,
    memory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
    width: innerWidth,
    height: innerHeight,
  };
}
export function choose(
  mode: Mode,
  c: ReturnType<typeof capabilities>,
  ms: number
): Quality | "html" {
  if (
    mode === "html" ||
    (mode === "auto" &&
      (c.reduced || c.save || Math.min(c.width, c.height) < 320))
  )
    return "html";
  if (mode !== "auto") return mode;
  if (ms > 44 || (c.memory ?? 4) < 2) return "html";
  const constrained = (c.cores && c.cores <= 2) || (c.memory ?? 4) <= 2;
  const handheld = (c.touch && !c.mouse && !c.keyboard) || c.width < 700;
  const limit = (handheld ? 8 : 15) + (c.webgpu ? 1 : 0);
  return !constrained && ms < limit ? "immersive" : "lite";
}
// Read one pixel to include GPU completion time. Keep the probe off the critical path.
export function probe() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return Infinity;
  const pixel = new Uint8Array(4);
  const pass = () => {
    for (let i = 0; i < 8; i++) {
      gl.clearColor(i / 8, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    }
  };
  try {
    pass();
    const start = performance.now();
    pass();
    return gl.isContextLost() ? Infinity : performance.now() - start;
  } finally {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
