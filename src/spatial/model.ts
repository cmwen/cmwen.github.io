export const rooms = [
  "about",
  "featured",
  "recent",
  "portfolio",
  "mcp",
] as const;
export type Room = (typeof rooms)[number];
export type Item = {
  title: string;
  href: string;
  room: Room | "toolbox";
  tags: string[];
  date?: string;
  references: string[];
  series?: string;
  description: string;
};
export type Mode = "auto" | "html" | "lite" | "immersive";
export type Quality = "lite" | "immersive";
export type Position = [number, number, number];
export type Marker = {
  key: string;
  position: Position;
  color: string;
  label: string;
  room?: Room;
  covers?: string[];
};
export type Diagram = {
  graph: boolean;
  focus?: Room;
  center?: string;
  markers: Marker[];
  edges: [string, string][];
};
export interface SiteRenderer {
  updateContent(view: Diagram): void;
  navigate(key?: string): void;
  control(action: string): void;
  dispose(): void;
}
export function related(a: Item, b: Item) {
  const linked = a.references.includes(b.href) || b.references.includes(a.href);
  const series = a.series && a.series === b.series;
  const shared = a.tags.filter(tag => b.tags.includes(tag)).length;
  const days =
    a.date && b.date
      ? Math.abs(Date.parse(a.date) - Date.parse(b.date)) / 86400000
      : Infinity;
  return (
    (linked ? 100 : 0) +
    (series ? 20 : 0) +
    shared * 3 +
    Math.max(0, 1 - days / 30)
  );
}
export function neighbors(items: Item[], center: Item) {
  return items
    .filter(item => item !== center && related(center, item) > 0)
    .sort((a, b) => related(center, b) - related(center, a));
}
