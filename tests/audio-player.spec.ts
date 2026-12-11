import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("article audio takes over page playback and responds to media controls", async ({
  page,
}) => {
  const recording = await readFile(
    new URL("../public/learning-ai-era-reactive-proactive-notebooklm.wav", import.meta.url)
  );
  await page.route(
    "https://cmwen.github.io/podcasts/venturing-into-video-editing.mp3",
    route => {
      const request = route.request();
      const headers: Record<string, string> = {
        "access-control-allow-origin": "*",
        "accept-ranges": "bytes",
        "content-type": "audio/wav",
        "content-length": String(recording.length),
      };
      if (request.method() === "HEAD") return route.fulfill({ status: 200, headers });

      const range = request.headers().range?.match(/^bytes=(\d+)-(\d*)$/);
      if (!range) return route.fulfill({ status: 200, headers, body: recording });

      const start = Number(range[1]);
      const end = range[2] ? Number(range[2]) : recording.length - 1;
      const body = recording.subarray(start, end + 1);
      headers["content-range"] = `bytes ${start}-${end}/${recording.length}`;
      headers["content-length"] = String(body.length);
      return route.fulfill({ status: 206, headers, body });
    }
  );
  await page.addInitScript(() => {
    const session = navigator.mediaSession;
    if (!session) return;

    const handlers = new Map<MediaSessionAction, MediaSessionActionHandler>();
    const register = session.setActionHandler.bind(session);
    session.setActionHandler = (action, handler) => {
      register(action, handler);
      if (handler) handlers.set(action, handler);
      else handlers.delete(action);
    };
    document.addEventListener("test-media-action", event => {
      const details = (event as CustomEvent<MediaSessionActionDetails>).detail;
      handlers.get(details.action)?.(details);
    });
  });

  await page.goto("/posts/venturing-into-video-editing/");
  test.skip(
    !(await page.evaluate(() => Boolean(navigator.mediaSession))),
    "This browser has no Media Session API"
  );

  const play = page.getByRole("button", { name: "Play", exact: true });
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  const audio = page.locator("audio").first();
  await expect(play).toBeVisible();
  await audio.evaluate(element => {
    const other = new Audio((element as HTMLAudioElement).src);
    other.id = "other-audio";
    const button = document.createElement("button");
    button.textContent = "Play other audio";
    button.addEventListener("click", () => void other.play());
    document.body.prepend(button, other);
  });
  const other = page.locator("#other-audio");
  await page.getByRole("button", { name: "Play other audio" }).click();
  await expect(other).toHaveJSProperty("paused", false);

  await play.click();
  await expect(pause).toBeVisible();
  await expect(other).toHaveJSProperty("paused", true);
  await expect
    .poll(() => page.evaluate(() => navigator.mediaSession.metadata?.title))
    .toBe("From Code to Camera: My Journey into Video Production");

  const sendAction = (details: MediaSessionActionDetails) =>
    page.evaluate(details => {
      document.dispatchEvent(new CustomEvent("test-media-action", { detail: details }));
    }, details);
  await sendAction({ action: "pause" });
  await expect(play).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => navigator.mediaSession.playbackState))
    .toBe("paused");

  await sendAction({ action: "seekto", seekTime: 25 });
  await expect(page.getByRole("slider")).toHaveValue("25");
  await sendAction({ action: "play" });
  await expect(pause).toBeVisible();

  await page.locator("#menu-items a[href='/posts/']").click();
  await expect(page).toHaveURL(/\/posts\/$/);
  await expect
    .poll(() => page.evaluate(() => navigator.mediaSession.metadata))
    .toBeNull();
});
