import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { labels } from "./labels";
import { build } from "./lab";
import type { Diagram, SiteRenderer } from "./model";

function release(root: T.Object3D) {
  const maps = new Set<T.Texture>();
  root.traverse(obj => {
    if (obj instanceof T.Sprite) {
      if (obj.material.map) maps.add(obj.material.map);
      obj.material.dispose();
    }
    if (
      obj instanceof T.Mesh ||
      obj instanceof T.Line ||
      obj instanceof T.Points
    ) {
      obj.geometry.dispose();
      const materials: T.Material[] = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      materials.forEach(m => {
        if (m instanceof T.MeshBasicMaterial && m.map) maps.add(m.map);
        m.dispose();
      });
      if (obj instanceof T.InstancedMesh) obj.dispose();
    }
  });
  maps.forEach(texture => texture.dispose());
  root.removeFromParent();
}
export function mount(
  host: HTMLElement,
  select: (key: string) => void,
  fail: () => void
): SiteRenderer {
  const gl = new T.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = gl.domElement;
  host.append(canvas);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.minZoom = 0.65;
  controls.maxZoom = 5;
  const sun = new T.DirectionalLight("#fff6e4", 2.15);
  sun.position.set(5, 11, 6);
  Object.assign(sun.shadow.camera, {
    left: -10,
    right: 10,
    top: 10,
    bottom: -10,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.025;
  scene.add(sun, new T.HemisphereLight("#e4f4ff", "#b2bfff", 1.68));
  let model: T.Group, view: Diagram, pins: ReturnType<typeof labels>;
  let frame = 0,
    low = false,
    previous = 0,
    slow = 0,
    dead = false;
  let flight:
    | {
        time: number;
        from: T.Vector3;
        to: T.Vector3;
        zoom: number;
        end: number;
      }
    | undefined;
  const events = new AbortController();
  const { signal } = events;
  let requestedAt = 0;
  function request() {
    if (!dead && !document.hidden && !frame) {
      requestedAt = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  function resize() {
    const w = host.clientWidth || 1,
      h = host.clientHeight || 1;
    const unit = Math.min(w / 16.6, h / 12.7);
    camera.left = -w / 2 / unit;
    camera.right = -camera.left;
    camera.top = h / 2 / unit;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    gl.setPixelRatio(
      Math.min(devicePixelRatio, low ? 0.8 : 1.65, Math.sqrt(2800000 / (w * h)))
    );
    gl.setSize(w, h, false);
    request();
  }
  function rebuild() {
    if (model) release(model);
    gl.shadowMap.enabled = sun.castShadow = !low && !view.graph;
    model = build(view, low);
    scene.add(model);
  }
  function draw(time: number) {
    frame = 0;
    if (!view || document.hidden || dead) return;
    const dt = time - previous;
    if (dt < (low ? 30 : 14)) {
      request();
      return;
    }
    const busy = previous > 0 && (flight || requestedAt - previous < 50);
    previous = time;
    try {
      if (busy && dt > (low ? 85 : 55)) slow += dt > 135 ? 3 : 1;
      else slow = Math.max(0, slow - 1);
      if (slow >= 8) {
        if (low) {
          fail();
          return;
        }
        slow = 0;
        low = true;
        resize();
        rebuild();
        host.dataset.performance = "reduced";
      }
      if (flight) {
        const f = Math.min(1, Math.max(0, (time - flight.time) / 540));
        const ease = f * f * (3 - 2 * f);
        const target = flight.from.clone().lerp(flight.to, ease);
        camera.position.add(target.clone().sub(controls.target));
        controls.target.copy(target);
        camera.zoom = T.MathUtils.lerp(flight.zoom, flight.end, ease);
        camera.updateProjectionMatrix();
        controls.update();
        if (f === 1) flight = undefined;
        else request();
      }
      gl.render(scene, camera);
      view.markers.forEach((n, i) => {
        const v = new T.Vector3(...n.position);
        if (n.room) {
          v.z += n.room === "portfolio" ? 0 : 2.2;
          if (n.room === "portfolio") v.y += 2.85;
        }
        v.project(camera);
        pins[i](
          ((v.x + 1) * host.clientWidth) / 2,
          ((1 - v.y) * host.clientHeight) / 2 + (n.room ? 7 : 24),
          Math.abs(v.z) <= 1 && n.key !== view.focus
        );
      });
    } catch {
      fail();
    }
  }
  controls.addEventListener("change", request);
  controls.addEventListener("start", () => {
    flight = undefined;
  });
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  document.addEventListener(
    "visibilitychange",
    () => {
      previous = 0;
      request();
    },
    { signal }
  );
  canvas.addEventListener("webglcontextlost", fail, { signal });
  let down = new T.Vector2();
  canvas.addEventListener("pointerdown", e => down.set(e.clientX, e.clientY), {
    signal,
  });
  canvas.addEventListener(
    "click",
    e => {
      if (down.distanceTo(new T.Vector2(e.clientX, e.clientY)) > 5) return;
      const ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          (2 * e.offsetX) / host.clientWidth - 1,
          1 - (2 * e.offsetY) / host.clientHeight
        ),
        camera
      );
      for (const hit of ray.intersectObject(model)) {
        const data = hit.object.userData;
        const key =
          hit.instanceId === undefined ? data.key : data.keys[hit.instanceId];
        if (key) {
          select(key);
          break;
        }
      }
    },
    { signal }
  );
  function reset() {
    flight = undefined;
    controls.target.set(0, view.graph ? 0 : 1.12, 0);
    camera.position.set(
      ...((view.graph ? [0, 0, 26] : [10, 15, 20]) as [number, number, number])
    );
    camera.position.add(controls.target);
    controls.maxPolarAngle = view.graph ? Math.PI : 0.47 * Math.PI;
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
    request();
  }
  resize();
  return {
    updateContent(value) {
      const changed = view?.graph !== value.graph;
      // Preserve the chosen star's screen position as its neighborhood replaces
      // the old graph. The camera then travels to the new origin.
      if (!changed && value.center && view.center !== value.center) {
        const old = view.markers.find(m => m.key === value.center);
        if (old) {
          const offset = new T.Vector3(...old.position);
          camera.position.sub(offset);
          controls.target.sub(offset);
        }
      }
      view = value;
      rebuild();
      pins = labels(host, value.markers, select);
      if (changed) reset();
      request();
    },
    navigate(key) {
      const n = view.markers.find(n => n.key === key);
      const to = n
        ? new T.Vector3(...n.position)
        : new T.Vector3(0, view.graph ? 0 : 1.12, 0);
      if (n?.room) to.add(new T.Vector3(0.78, 0.55, 1.56));
      flight = {
        from: controls.target.clone(),
        to,
        zoom: camera.zoom,
        end: n?.room ? 1.54 : n ? 2.35 : view.center ? 1.06 : 1,
        time:
          performance.now() -
          (matchMedia("(prefers-reduced-motion:reduce)").matches ? 550 : 0),
      };
      if (!n && controls.target.equals(to) && camera.zoom === flight.end)
        flight = undefined;
      request();
    },
    control(action) {
      flight = undefined;
      if (action === "reset") {
        reset();
        if (view.focus) this.navigate(view.focus);
        return;
      }
      if (action === "left" || action === "right")
        camera.position
          .sub(controls.target)
          .applyAxisAngle(camera.up, action === "left" ? -0.32 : 0.32)
          .add(controls.target);
      else
        camera.zoom = T.MathUtils.clamp(
          camera.zoom * (action === "in" ? 1.25 : 0.8),
          0.65,
          5
        );
      camera.updateProjectionMatrix();
      controls.update();
      request();
    },
    dispose() {
      dead = true;
      events.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      release(scene);
      sun.shadow.dispose();
      gl.dispose();
      gl.forceContextLoss();
      delete host.dataset.performance;
    },
  };
}
