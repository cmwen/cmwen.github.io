import type { Marker } from "./model";
export function labels(
  host: HTMLElement,
  nodes: Marker[],
  select: (key: string) => void
) {
  host.querySelectorAll(".pin").forEach(n => n.remove());
  return nodes.map(n => {
    const b = document.createElement("button");
    b.className = n.room ? "pin room" : "pin";
    b.textContent = n.label;
    b.title = n.label;
    b.style.setProperty("--tone", n.color);
    b.onclick = () => select(n.key);
    host.append(b);
    return (x: number, y: number, visible = true) => {
      b.hidden = !visible;
      b.style.transform =
        "translate(" + x + "px," + y + "px) translate(-50%, -50%)";
    };
  });
}
