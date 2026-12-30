import {
  rooms,
  neighbors,
  related,
  type Item,
  type Room,
  type Marker,
  type Position,
  type SiteRenderer,
} from "./model";

const sites: Record<Room, Position> = {
  about: [0, 0, 4],
  featured: [-5, 0, 0],
  recent: [-2, 0, -5],
  portfolio: [4, 0, -4],
  mcp: [5, 0, 1],
};
const colors = {
  toolbox: "#fbe76b",
  about: "#66ffe0",
  featured: "#ffbb72",
  recent: "#bb9bff",
  portfolio: "#64caff",
  mcp: "#ff89b4",
};
const count = 6;
function element<K extends keyof HTMLElementTagNameMap>(tag: K, text: string) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function button(label: string, action: () => void) {
  const b = element("button", label);
  b.onclick = action;
  return b;
}
export interface Exploration {
  graph: boolean;
  room?: Room;
  page: number;
  selected?: string;
  query: string;
  topic: string;
}
export class Explorer {
  private renderer!: SiteRenderer;
  private graph = false;
  private room?: Room;
  private selected?: Item;
  private page = 0;
  private labels: Record<Room, string>;
  readonly summary: string;
  private get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    this.dialog.querySelector<T>(selector)!;
  private query: HTMLInputElement;
  private topic: HTMLSelectElement;
  constructor(
    private dialog: HTMLDialogElement,
    private items: Item[],
    private zh: boolean,
    signal: AbortSignal,
    restore?: Exploration
  ) {
    this.labels = zh
      ? {
          about: "關於 Min",
          featured: "精選",
          recent: "最新文章",
          portfolio: "作品集",
          mcp: "MCP 伺服器",
        }
      : {
          about: "About Min",
          featured: "Featured",
          recent: "Recent Posts",
          portfolio: "Portfolio",
          mcp: "MCP Servers",
        };
    const posts = items.filter(i => i.date).length;
    const projects = items.filter(
      i => i.room === "portfolio" || i.room === "mcp"
    ).length;
    this.summary = zh
      ? posts + " 篇文章 · " + projects + " 件作品"
      : posts + " articles  /  " + projects + " projects";
    this.query = this.get("#query");
    this.topic = this.get("#topic");
    const tags = [...new Set(items.flatMap(i => i.tags))].sort();
    this.topic.append(...tags.map(t => new Option(t, t)));
    this.query.oninput = this.topic.onchange = () => {
      this.page = 0;
      this.selected = undefined;
      this.render();
    };
    this.get("#lab").onclick = () => this.switch(false);
    this.get("#graph").onclick = () => this.switch(true);
    this.get("#close-panel").onclick = () => this.switch(false);
    dialog
      .querySelectorAll<HTMLButtonElement>("[data-camera]")
      .forEach(
        b => (b.onclick = () => this.renderer.control(b.dataset.camera!))
      );
    dialog.addEventListener(
      "keydown",
      event => {
        if ((event.target as HTMLElement).matches("input,select")) return;
        const action = (
          {
            ArrowLeft: "left",
            ArrowRight: "right",
            "+": "in",
            "-": "out",
            "0": "reset",
          } as Record<string, string>
        )[event.key];
        if (action) {
          event.preventDefault();
          this.renderer.control(action);
        }
      },
      { signal }
    );
    this.selected = items.find(
      i => i.href === decodeURI(location.pathname) + location.hash
    );
    this.graph = !!this.selected;
    if (restore) {
      this.graph = restore.graph;
      this.room = restore.room;
      this.page = restore.page;
      this.selected = items.find(i => i.href === restore.selected);
      this.query.value = restore.query;
      this.topic.value = restore.topic;
    }
  }
  snapshot(): Exploration {
    return {
      graph: this.graph,
      room: this.room,
      page: this.page,
      selected: this.selected?.href,
      query: this.query.value,
      topic: this.topic.value,
    };
  }
  mount(renderer: SiteRenderer) {
    this.renderer = renderer;
    this.render();
  }
  private switch(graph: boolean) {
    this.graph = graph;
    this.room = this.selected = undefined;
    this.query.value = this.topic.value = "";
    this.page = 0;
    this.render();
  }
  select = (key: string) => {
    if (key.startsWith("tag:")) {
      this.topic.value = key.slice(4);
      this.query.value = "";
      this.selected = undefined;
      this.page = 0;
    } else if (rooms.includes(key as Room)) {
      this.room = key as Room;
      this.selected = undefined;
      this.page = 0;
      this.query.value = this.topic.value = "";
    } else {
      this.selected = this.items.find(i => i.href === key);
      if (this.graph) this.page = 0;
    }
    this.render();
    if (this.selected) this.get("#details a").focus({ preventScroll: true });
    else if (this.room !== "about")
      this.get("#section-name").focus({ preventScroll: true });
    else this.get("#details a").focus({ preventScroll: true });
  };
  private render() {
    const { zh, room, graph, selected } = this;
    const drawer = this.get(".drawer");
    drawer.hidden = !graph && !room;
    this.get("#lab").setAttribute("aria-pressed", String(!graph));
    this.get("#graph").setAttribute("aria-pressed", String(graph));
    this.get("#view-name").textContent = graph
      ? zh
        ? "知識星座"
        : "Knowledge Constellation"
      : this.get("#lab").textContent;
    this.get("#section-name").textContent = room
      ? this.labels[room]
      : zh
        ? "探索"
        : "Discover";
    this.get(".filters").hidden = room === "about" || (graph && !!selected);
    const term = this.query.value.trim().toLowerCase();
    const tag = this.topic.value;
    let list = this.items.filter(
      i =>
        (!room || i.room === room) &&
        (!tag || i.tags.includes(tag)) &&
        [i.title, i.description, ...i.tags]
          .join(" ")
          .toLowerCase()
          .includes(term)
    );
    if (room === "recent") list.sort((a, b) => b.date!.localeCompare(a.date!));
    const details = this.get("#details");
    const results = this.get("#results");
    details.replaceChildren();
    results.replaceChildren();
    if (room === "about") {
      const link = element("a", zh ? "關於 Min →" : "About Min →");
      link.href = (zh ? "/zh-hant" : "") + "/about/";
      details.append(element("p", this.dialog.dataset.intro!), link);
    } else if (selected) {
      const link = element(
        "a",
        selected.room === "toolbox"
          ? zh
            ? "開啟 →"
            : "Open →"
          : selected.date
            ? zh
              ? "閱讀文章 →"
              : "Read article →"
            : zh
              ? "查看作品 →"
              : "View project →"
      );
      link.href = selected.href;
      details.append(
        element(
          "small",
          [selected.date, ...selected.tags.slice(0, 3)]
            .filter(Boolean)
            .join(" · ")
        ),
        element("strong", selected.title),
        element("p", selected.description),
        link
      );
      if (graph) {
        list = neighbors(this.items, selected);
        details.append(
          button(zh ? "所有結果" : "All results", () => {
            this.selected = undefined;
            this.page = 0;
            this.render();
          }),
          element("small", zh ? "相關內容" : "Related")
        );
      } else
        details.append(
          button(zh ? "探索關聯" : "Explore related", () => {
            this.graph = true;
            this.room = undefined;
            this.query.value = this.topic.value = "";
            this.page = 0;
            this.render();
          })
        );
    }
    const group = list.slice(this.page * count, (this.page + 1) * count);
    if (!group.length && room !== "about")
      results.append(element("p", zh ? "無結果" : "No matches"));
    for (const item of group) {
      const b = button(item.title, () => this.select(item.href));
      b.style.setProperty("--tone", colors[item.room]);
      b.setAttribute("aria-pressed", String(selected === item));
      if (selected && graph) {
        const score = related(selected, item);
        const reason =
          score >= 100
            ? zh
              ? "直接連結"
              : "Direct link"
            : score >= 20
              ? zh
                ? "同一系列"
                : "Same series"
              : item.tags.filter(t => selected.tags.includes(t)).join(" · ") ||
                item.date;
        b.append(element("small", reason ?? ""));
      }
      results.append(b);
    }
    if (list.length > count) {
      const pager = element("div", "");
      const prev = button("←", () => {
        this.page--;
        this.render();
      });
      const next = button("→", () => {
        this.page++;
        this.render();
      });
      prev.disabled = !this.page;
      next.disabled = (this.page + 1) * count >= list.length;
      pager.append(
        prev,
        element("span", this.page + 1 + " / " + Math.ceil(list.length / count)),
        next
      );
      results.append(pager);
    }
    const markers: Marker[] = [];
    const edges: [string, string][] = [];
    if (graph) {
      const clusters = !term && !tag && !selected;
      const totals = new Map<string, number>();
      if (clusters)
        for (const item of list)
          for (const t of item.tags) totals.set(t, (totals.get(t) ?? 0) + 1);
      const topics = [...totals].sort((a, b) => b[1] - a[1]).slice(0, 8);
      const nodes = clusters
        ? topics.map(([t, n], i) => ({
            key: "tag:" + t,
            label: t + " · " + n,
            color: colors[rooms[i % 5]],
          }))
        : group.map(i => ({
            key: i.href,
            label: i.title,
            color: colors[i.room],
          }));
      if (selected)
        markers.push({
          key: selected.href,
          label: selected.title,
          color: colors.about,
          position: [0, 0, 0],
        });
      nodes.forEach((n, i) => {
        const angle = (i * 2 * Math.PI) / nodes.length;
        markers.push({
          ...n,
          position: [
            5.05 * Math.cos(angle),
            3.5 * Math.sin(angle),
            Math.sin(3 * angle) * 1.7,
          ],
        });
        if (selected) edges.push([selected.href, n.key]);
        for (let j = 0; j < i; j++) {
          const connects = clusters
            ? list.some(
                item =>
                  item.tags.includes(topics[i][0]) &&
                  item.tags.includes(topics[j][0])
              )
            : related(group[i], group[j]) >= 3;
          if (connects) edges.push([nodes[j].key, n.key]);
        }
      });
    } else {
      for (const r of room ? [room] : rooms)
        markers.push({
          key: r,
          position: sites[r],
          label: this.labels[r],
          covers: (room ? group : this.items.filter(i => i.room === r))
            .slice(0, 3)
            .map(i => i.title),
          color: colors[r],
          room: r,
        });
      if (room) {
        const [x, , z] = sites[room];
        group.forEach((item, i) => {
          const dx = ((i % 3) - 1) * 2.45;
          const dz = 3.25 + Math.floor(i / 3) * 2.4;
          markers.push({
            key: item.href,
            label: item.title,
            color: colors[room],
            position: [
              x + 0.894 * dx + 0.447 * dz,
              0.7,
              z - 0.447 * dx + 0.894 * dz,
            ],
          });
        });
      }
    }
    this.renderer.updateContent({
      graph,
      markers,
      edges,
      focus: room,
      center: graph ? selected?.href : undefined,
    });
    this.renderer.navigate(
      graph
        ? undefined
        : selected && group.includes(selected)
          ? selected?.href
          : room
    );
    if (selected) drawer.scrollTop = 0;
  }
}
