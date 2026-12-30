import { test, expect } from "@playwright/test";

test("recording and generated audio share one player and release the session", { tag: "@audio-playback" }, async ({
  page,
}) => {
  await page.goto("/media-test/");
  const audio = page.locator("audio");
  for (const mode of ["Recording", "WAV", "Queue"]) {
    await page.locator('button[value="' + mode + '"]').click();
    await expect
      .poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime))
      .toBeGreaterThan(0);
    if (await page.evaluate(() => !!navigator.mediaSession)) {
      await expect
        .poll(() => page.evaluate(() => navigator.mediaSession.metadata?.title))
        .toBe(mode);
    }
    if (mode !== "Recording")
      await expect(audio).toHaveJSProperty("duration", 30);
  }
  await audio.evaluate((a: HTMLAudioElement) => a.pause());
  await expect(audio).toHaveJSProperty("paused", true);
  await audio.evaluate((a: HTMLAudioElement) => a.play());
  for (let i = 1; i <= 6; i++) {
    await expect(page.getByRole("status")).toHaveText("Queue · segment " + i);
    await expect
      .poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime))
      .toBeGreaterThan(0);
    await audio.evaluate((a: HTMLAudioElement) => {
      a.currentTime = 29.9;
    });
  }
  await expect(page.getByRole("status")).toHaveText("Finished");
  await page.locator('button[value="Queue"]').click();
  await page.getByText("Stop", { exact: true }).click();
  await expect(audio).not.toHaveAttribute("src");
  expect(
    await page.evaluate(() => navigator.mediaSession?.metadata ?? null)
  ).toBeNull();
});
