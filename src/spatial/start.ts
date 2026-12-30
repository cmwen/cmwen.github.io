import "./style.css";
import { capabilities, choose, probe } from "./selection";
import type { Mode, Quality, SiteRenderer } from "./model";

import type { Exploration } from "./explorer";
// Keep the imports in separate loader functions so Vite does not preload
// the WebGL chunk when calling the lightweight loader.
const loaders = {
  lite: () => import("./lite"),
  immersive: () => import("./three"),
};
const visits = new Map<string, Exploration>();
let traversal = false;
document.addEventListener("astro:before-preparation", event => {
  traversal = event.navigationType === "traverse";
});
let cleanup: (() => void) | undefined;
function start() {
  cleanup?.();
  const root = document.querySelector<HTMLElement>("#spatial");
  if (!root) return;
  root.hidden = false;
  const dialog = root.querySelector("dialog")!;
  const mode = root.querySelector<HTMLSelectElement>("#renderer")!;
  const surface = root.querySelector<HTMLElement>("#surface")!;
  const status = root.querySelector<HTMLElement>("#status")!;
  const quality = root.querySelector<HTMLElement>("#quality")!;
  const focus = root.querySelector<HTMLButtonElement>("#focus-read")!;
  const zh = root.dataset.lang !== "en";
  const route = location.pathname + location.search;
  const home = location.pathname === root.dataset.prefix;
  const key = "cmwen.renderer";
  const restore = traversal ? visits.get(route) : undefined;
  traversal = false;
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let level: Quality | "html" = "html";
  let renderer: SiteRenderer | undefined;
  let run = 0;
  let app: import("./explorer").Explorer | undefined;
  let timer = 0;
  try {
    mode.value = localStorage.getItem(key) || "auto";
  } catch {
    /* private storage */
  }
  if (!mode.value) mode.value = "auto";
  const quiet = (active: boolean) => {
    document.body.toggleAttribute(
      "data-quiet",
      active ||
        document.body.classList.contains("reading") ||
        mode.value === "html" ||
        capabilities().save
    );
    document.dispatchEvent(new Event("spatial-change"));
  };
  const dispose = () => {
    run++;
    renderer?.dispose();
    renderer = undefined;
    surface.replaceChildren();
  };
  const close = () => {
    clearTimeout(timer);
    dispose();
    dialog.close();
    try {
      mode.value = localStorage.getItem(key) ?? mode.value;
    } catch {
      /* no persistent preference */
    }
    quiet(false);
  };
  const open = async (request: Mode, automatic = false, notice = "") => {
    clearTimeout(timer);
    dispose();
    const current = run;
    const active = () => current === run && !signal.aborted;
    if (request === "html") {
      close();
      return;
    }
    const caps = capabilities();
    if (
      automatic &&
      request === "auto" &&
      (caps.save || caps.reduced || document.hidden)
    )
      return;
    let score = Infinity;
    if (
      request === "immersive" ||
      (request === "auto" && !caps.reduced && !caps.save)
    )
      try {
        score = probe();
      } catch {
        /* GPU unavailable */
      }
    level = choose(request, caps, score);
    if (automatic && level === "html") return;
    if (level === "html" || (score === Infinity && level === "immersive")) {
      level = "lite";
      notice = zh ? "使用輕量模式" : "Using lightweight mode";
    }
    if (!dialog.open) {
      if (home && automatic) {
        dialog.show();
        dialog.querySelector<HTMLElement>(":focus")?.blur();
      } else dialog.showModal();
    }
    quiet(true);
    status.textContent = notice || (zh ? "載入中…" : "Loading…");
    quality.toggleAttribute("data-lite", level === "lite");
    quality.textContent =
      level === "lite" ? (zh ? "輕量" : "Lightweight") : "WebGL 2";
    const degrade = () => {
      if (!active()) return;
      if (level === "immersive")
        void open(
          "lite",
          false,
          zh ? "已切換至輕量模式" : "Switched to lightweight mode"
        );
      else close();
    };
    try {
      const [{ Explorer }, engine] = await Promise.all([
        import("./explorer"),
        loaders[level](),
      ]);
      if (!active()) return;
      if (!app) {
        const res = await fetch("/" + root.dataset.lang + "-spatial.json", {
          signal,
        });
        if (!res.ok) throw Error("Content unavailable");
        const items = await res.json();
        if (!active()) return;
        app = new Explorer(dialog, items, zh, signal, restore);
      }
      renderer = engine.mount(surface, app.select, degrade);
      app.mount(renderer);
      status.textContent = notice || app.summary;
    } catch {
      degrade();
    }
  };
  mode.onchange = () => {
    try {
      localStorage.setItem(key, mode.value);
    } catch {
      /* session only */
    }
    void open(mode.value as Mode);
  };
  dialog.oncancel = e => {
    e.preventDefault();
    close();
  };
  root.querySelector<HTMLButtonElement>("#leave")!.onclick = close;
  root.querySelector<HTMLButtonElement>("#explore")!.onclick = () => {
    if (dialog.open) dialog.scrollIntoView();
    else {
      if (mode.value === "html") mode.value = "lite";
      void open(mode.value as Mode);
    }
  };
  focus.hidden = !document.querySelector("#article");
  focus.onclick = () => {
    const reading = document.body.classList.toggle("reading");
    focus.textContent = reading
      ? zh
        ? "退出專注"
        : "Exit focus"
      : zh
        ? "專注閱讀"
        : "Focus";
    quiet(dialog.open);
  };
  cleanup = () => {
    if (app && dialog.open) {
      if (visits.size >= 12) visits.delete(visits.keys().next().value!);
      visits.set(route, app.snapshot());
    } else visits.delete(route);
    lifetime.abort();
    clearTimeout(timer);
    dispose();
    document.body.removeAttribute("data-quiet");
    document.body.classList.remove("reading");
  };
  if (mode.value === "html" || capabilities().save) quiet(false);
  matchMedia("(prefers-reduced-motion:reduce)").addEventListener(
    "change",
    event => {
      if (event.matches && mode.value === "auto") close();
    },
    { signal }
  );
  dialog.addEventListener(
    "keydown",
    event => {
      if (event.key === "Escape" && !dialog.matches(":modal")) close();
    },
    { signal }
  );
  if (restore && mode.value !== "html") {
    void open(mode.value as Mode, home);
  } else if (home && !location.hash && mode.value !== "html") {
    timer = window.setTimeout(() => {
      if (!scrollY && document.activeElement === document.body && !dialog.open)
        void open(mode.value as Mode, true);
    }, 350);
  }
}
document.addEventListener("astro:before-swap", () => {
  cleanup?.();
  cleanup = undefined;
});
document.addEventListener("astro:page-load", start);
