import type { Diagram, SiteRenderer, Position } from "./model";
import { labels } from "./labels";

export function mount(
  host: HTMLElement,
  select: (key: string) => void,
  fail: () => void
): SiteRenderer {
  const canvas = document.createElement("canvas");
  host.append(canvas);
  const ctx = canvas.getContext("2d")!;
  let view: Diagram;
  let pins: ReturnType<typeof labels>;
  let center: Position = [0, 0, 0];
  let hits: { x: number; y: number; r: number; key: string }[] = [];
  let angle = 0,
    scale = 1,
    panX = 0,
    panY = 0;
  function draw() {
    if (!view || document.hidden) return;
    try {
      const w = host.clientWidth,
        h = host.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      if (
        canvas.width !== Math.floor(w * ratio) ||
        canvas.height !== Math.floor(h * ratio)
      ) {
        canvas.width = w * ratio;
        canvas.height = h * ratio;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      hits = [];
      const unit = Math.min(w / 15, h / 11) * scale;
      const project = ([x, y, z]: Position) => {
        x -= center[0];
        y -= center[1];
        z -= center[2];
        const a = angle + (view.graph ? 0 : Math.atan(0.5));
        return [
          w / 2 + panX + (x * Math.cos(a) - z * Math.sin(a)) * unit,
          h / 2 +
            panY +
            (view.graph
              ? -y + 0.2 * (z * Math.cos(a) + x * Math.sin(a))
              : 0.58 * (z * Math.cos(a) + x * Math.sin(a)) - y) *
              unit,
        ];
      };
      const points = new Map(
        view.markers.map(n => [n.key, project(n.position)])
      );
      view.markers.forEach((n, i) => {
        const [x, y] = points.get(n.key)!;
        const targets = view.graph
          ? view.edges
              .filter(([a]) => a === n.key)
              .map(([, b]) => points.get(b)!)
          : [view.focus ? points.get(view.focus)! : project([0, 0, 0])];
        ctx.strokeStyle = n.color + "77";
        for (const [u, v] of targets) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(u, v);
          ctx.stroke();
        }
        pins[i](x, y + (n.room ? unit * 0.95 : 22), n.key !== view.focus);
      });
      view.markers.forEach(n => {
        const [x, y] = points.get(n.key)!;
        hits.push({ x, y, r: n.room ? unit : 16, key: n.key });
        ctx.save();
        ctx.translate(x, y);
        ctx.shadowColor = n.color;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = n.color;
        ctx.fillStyle = "#142339";
        if (n.room) {
          ctx.scale(unit, unit);
          ctx.lineWidth = 0.025;
          for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            ctx.moveTo(-1.6, 0);
            ctx.lineTo(0, 0.84);
            ctx.lineTo(1.6, 0);
            ctx.lineTo(0, -0.84);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.translate(0, -0.16);
          }
          ctx.fillStyle = n.color;
          ctx.scale(0.03, 0.03);
          ctx.font = "bold 21px monospace";
          ctx.textAlign = "center";
          ctx.fillText(
            {
              about: "MW",
              featured: "★",
              recent: "///",
              portfolio: "</>",
              mcp: "{ }",
            }[n.room],
            0,
            6
          );
        } else {
          ctx.fillStyle = n.color;
          ctx.beginPath();
          ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    } catch {
      fail();
    }
  }
  const observer = new ResizeObserver(draw);
  observer.observe(host);
  document.addEventListener("visibilitychange", draw);
  let moved = 0;
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    moved = 0;
  };
  canvas.onclick = e => {
    const hit = hits.find(
      p => Math.hypot(e.offsetX - p.x, e.offsetY - p.y) < p.r
    );
    if (hit && moved < 6) select(hit.key);
  };
  canvas.onpointermove = e => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      moved += Math.hypot(e.movementX, e.movementY);
      panX += e.movementX;
      panY += e.movementY;
      draw();
    }
  };
  canvas.onwheel = e => {
    e.preventDefault();
    zoom(e.deltaY > 0 ? 0.9 : 1.1);
  };
  function zoom(delta: number) {
    scale = Math.max(0.65, Math.min(3, scale * delta));
    draw();
  }
  return {
    updateContent(value) {
      view = value;
      pins = labels(host, value.markers, select);
    },
    navigate(key) {
      angle = panX = panY = 0;
      scale = 1;
      const focus = view.markers.find(n => n.key === key);
      center = focus ? [...focus.position] : [0, 0, 0];
      if (focus) {
        scale = 1.85;
        if (focus.room) center[1] -= 1.4;
      }
      draw();
    },
    control(action) {
      if (action === "reset") this.navigate(view.focus);
      if (action === "left" || action === "right")
        angle += action === "left" ? -0.32 : 0.32;
      zoom(action === "in" ? 1.2 : action === "out" ? 1 / 1.2 : 1);
    },
    dispose() {
      observer.disconnect();
      document.removeEventListener("visibilitychange", draw);
    },
  };
}
