import { getCollection } from "astro:content";
import { locales, type Locale } from "@i18n/config";
import { projects } from "@data/projects";
import getSortedPosts from "@utils/getSortedPosts";
import { TOOLBOX } from "@data/toolbox";
import { messages } from "@i18n/dict";
import getSortedNotebooks from "@utils/getSortedNotebooks";
import { getNotebookSlug, getPostSlug } from "@utils/contentEntry";
import type { Item } from "../spatial/model";

export const getStaticPaths = () =>
  locales.map(locale => ({ params: { locale } }));

export async function GET({ params }: { params: { locale: Locale } }) {
  const lang = params.locale;
  const prefix = lang === "en" ? "/" : "/zh-hant/";
  const posts = getSortedPosts(
    await getCollection("blog", post => post.data.lang === lang)
  );
  const catalog = projects(lang);
  const projectsList: Item[] = Object.entries(catalog).map(([id, p]) => ({
    title: p.title,
    description: p.description,
    href: prefix + "portfolio/#" + id,
    room: p.topic === "mcp" ? "mcp" : "portfolio",
    tags: [p.topic, id.toLowerCase()],
    references: [],
  }));
  const articles: Item[] = posts.map(post => {
    const { title, description, featured, tags, pubDatetime } = post.data;
    const body = post.body ?? "";
    const refs = [
      ...body.matchAll(
        /\]\((?:https?:\/\/cmwen\.dev)?\/(?:zh-hant\/)?posts\/([^/#?)\s]+)/g
      ),
    ].map(m => prefix + "posts/" + m[1] + "/");
    for (const [id, p] of Object.entries(catalog)) {
      if (
        body.includes(p.link) ||
        body.toLowerCase().includes("/cmwen/" + id.toLowerCase() + ")")
      )
        refs.push(prefix + "portfolio/#" + id);
    }
    return {
      title,
      description,
      room: featured ? "featured" : "recent",
      href: prefix + "posts/" + getPostSlug(post) + "/",
      tags: tags.map(t => t.toLowerCase()),
      date: pubDatetime.toISOString().slice(0, 10),
      references: [...new Set(refs)],
    };
  });
  for (const index of articles.filter(
    a => a.href.includes("/00-") || /series map|系列索引/i.test(a.title)
  )) {
    for (const a of articles)
      if (index.references.includes(a.href) || a === index)
        a.series = index.href;
  }
  const sections = messages[lang].toolbox.sections;
  const tools: Item[] = TOOLBOX.map(s => ({
    title: sections[s.id as keyof typeof sections] ?? s.title,
    description: s.tools.map(t => t.name).join(" · "),
    href: prefix + "toolbox/#" + s.id,
    tags: [...new Set(["toolbox", ...s.tools.flatMap(t => t.tags ?? [])])],
    room: "toolbox",
    references: [],
  }));
  for (const n of getSortedNotebooks(await getCollection("notebooks"))) {
    tools.push({
      title: n.data.title,
      description: n.data.description,
      tags: ["notebooks", ...n.data.tags],
      href: prefix + "toolbox/notebooks/" + getNotebookSlug(n) + "/",
      room: "toolbox",
      references: [],
    });
  }
  for (const n of await getCollection("mindmaps")) {
    tools.push({
      title: n.data.title,
      description: n.data.description,
      tags: ["mindmaps", ...n.data.tags],
      href: prefix + "toolbox/mindmaps/" + n.id + "/",
      room: "toolbox",
      references: [],
    });
  }
  return Response.json([...articles, ...projectsList, ...tools]);
}
