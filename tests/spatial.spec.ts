import { test, expect } from "@playwright/test";
import { choose } from "../src/spatial/selection";
import type { Item } from "../src/spatial/model";

test("selection considers measured work and preferences", () => {
  const phone = {
    cores: 8,
    memory: 4,
    touch: true,
    mouse: false,
    keyboard: false,
    width: 390,
    height: 844,
    webgpu: false,
    save: false,
    reduced: false,
  };
  expect(choose("auto", phone, 4)).toBe("immersive");
  expect(choose("auto", phone, 20)).toBe("lite");
  expect(choose("auto", { ...phone, mouse: true, width: 1500 }, 60)).toBe(
    "html"
  );
  expect(choose("auto", { ...phone, save: true }, 1)).toBe("html");
  expect(choose("auto", { ...phone, reduced: true }, 1)).toBe("html");
});
test("catalog connects published articles to series and project anchors", async ({
  request,
}) => {
  const catalog: Item[] = await (await request.get("/en-spatial.json")).json();
  expect(catalog.filter(i => i.series).length).toBeGreaterThan(4);
  expect(
    catalog.some(i => i.references.includes("/portfolio/#FNK0104B"))
  ).toBeTruthy();
  const html = await (await request.get("/portfolio/")).text();
  for (const i of catalog.filter(i => i.href.startsWith("/portfolio/")))
    expect(html).toContain('id="' + i.href.split("#")[1] + '"');
});
test("native reader without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/posts/webmcp-discovery-problem/");
  await expect(page.locator("#article")).toBeVisible();
  await expect(page.locator("#explore")).toBeHidden();
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    /webmcp-discovery-problem/
  );
  await page.close();
});
test("reduced motion, lightweight search, native navigation and focus", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#world")).toBeHidden();
  await page.locator("#explore").click();
  await page.locator("#renderer").selectOption("lite");
  await page.locator("#graph").click();
  await page.locator("#query").fill("webmcp");
  await page.locator("#results>button").first().click();
  const article = page.locator("#details a");
  const href = await article.getAttribute("href");
  await article.click();
  await expect(page).toHaveURL(href!);
  await expect(page.locator("#article")).toBeVisible();
  await page.locator("#focus-read").click();
  await expect(page.locator(".post-sidebar")).toBeHidden();
  await page.locator("#explore").click();
  await expect(page.locator("#details a")).toHaveAttribute("href", href!);
  await page.keyboard.press("Escape");
  await page.goBack();
  await expect(page.locator("#details a")).toHaveAttribute("href", href!);
  await expect(page.locator("#renderer")).toHaveValue("lite");
  await page.goForward();
  await expect(page.locator("#article")).toBeVisible();
});
test("touch-sized Chinese lab, projects and HTML preference", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    if (!localStorage.getItem("cmwen.renderer"))
      localStorage.setItem("cmwen.renderer", "lite");
  });
  await page.goto("/zh-hant/");
  await page.locator(".room").filter({ hasText: "MCP" }).click();
  await page.locator("#results>button").first().click();
  await expect(page.locator("#details a")).toHaveAttribute(
    "href",
    /^\/zh-hant\/portfolio\/#/
  );
  expect(
    await page.evaluate(
      () =>
        performance
          .getEntriesByType("resource")
          .filter(e => e.name.includes("/three.")).length
    )
  ).toBe(0);
  await page.locator("#renderer").selectOption("html");
  await page.reload();
  await expect(page.locator("#renderer")).toHaveValue("html");
  await expect(page.locator("#world")).toBeHidden();
});
test("3D controls, switching and context loss keep selection", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("cmwen.renderer", "immersive")
  );
  await page.goto("/");
  const gl = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2")
  );
  test.skip(!gl, "WebGL 2 unavailable");
  await page.locator(".room").filter({ hasText: "Featured" }).click();
  await page.locator("#results>button").first().click();
  const href = await page.locator("#details a").getAttribute("href");
  await page.locator('[data-camera="left"]').click();
  await page.locator("#renderer").selectOption("lite");
  await expect(page.locator("#quality")).toHaveText("Lightweight");
  await page.locator("#renderer").selectOption("immersive");
  await expect(page.locator("#quality")).toHaveText("WebGL 2");
  await page
    .locator("#surface canvas")
    .evaluate(canvas =>
      (canvas as HTMLCanvasElement)
        .getContext("webgl2")!
        .getExtension("WEBGL_lose_context")!
        .loseContext()
    );
  await expect(page.locator("#quality")).toHaveText("Lightweight");
  await expect(page.locator("#details a")).toHaveAttribute("href", href!);
});

test("missing WebGL and failed catalog do not block the homepage", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...options: unknown[]) {
        return type.startsWith("webgl")
          ? null
          : Reflect.apply(original, this, [type, ...options]);
      },
    });
    localStorage.setItem("cmwen.renderer", "immersive");
  });
  await page.goto("/");
  await expect(page.locator("#quality")).toHaveText("Lightweight");
  await expect(page.locator(".room")).toHaveCount(5);
  await page.route("**/en-spatial.json", route => route.abort());
  await page.reload();
  await expect(page.locator("#explore")).toBeVisible();
  await page.locator("#explore").click();
  await expect(page.locator("#world")).toBeHidden();
  await expect(page.locator("#hero")).toBeVisible();
});

test("topic clusters expand into bounded neighborhoods and preserve the camera controls", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("cmwen.renderer", "lite")
  );
  await page.goto("/");
  await page.locator("#graph").click();
  const nodes = page.locator("#surface .pin");
  await expect(nodes).toHaveCount(8);
  await nodes.first().click();
  await expect(page.locator("#topic")).not.toHaveValue("");
  expect(await nodes.count()).toBeLessThanOrEqual(6);
  const original = await nodes.first().getAttribute("style");
  await page.locator('[data-camera="in"]').click();
  await expect(nodes.first()).not.toHaveAttribute("style", original!);
  await page.locator("#results>button").first().click();
  await expect(page.locator("#details a")).toBeVisible();
  expect(await nodes.count()).toBeLessThanOrEqual(7);
  await page.locator("#details button").click();
  await page.locator("#topic").selectOption("mindmaps");
  await page.locator("#results>button").first().click();
  await expect(page.locator("#details a")).toHaveAttribute(
    "href",
    /\/toolbox\/mindmaps\//
  );
});
