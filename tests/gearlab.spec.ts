import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

const gears = ["spur", "helical", "bevel", "worm", "planetary", "rack-and-pinion", "herringbone", "hypoid", "internal", "harmonic"];

test("all routes load directly from the static export", async ({ page }) => {
  for (const path of ["/", "/gears/", ...gears.map((gear) => `/gears/${gear}/`), "/studio/", "/fundamentals/", "/applications/", "/compare/"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
  }
  expect((await page.goto("/gears/not-a-gear/"))?.status()).toBe(404);
});

test("all six simulators update live calculations and preserve valid planetary geometry", async ({ page }) => {
  await page.goto("/gears/spur/");
  await expect(page.locator(".measurements")).toContainText("60 rpm ↺");
  await page.getByRole("slider", { name: "Driver teeth", exact: true }).fill("36");
  await expect(page.locator(".measurements")).toContainText("90 rpm ↺");
  await page.getByRole("button", { name: "Reverse rotation" }).click();
  await expect(page.locator(".measurements")).toContainText("90 rpm ↻");
  await page.goto("/gears/helical/");
  await page.getByRole("slider", { name: "Helix angle" }).fill("0");
  await expect(page.getByText("NO AXIAL THRUST", { exact: true })).toBeVisible();
  await page.goto("/gears/bevel/");
  await page.getByRole("slider", { name: "Input speed" }).fill("270");
  await expect(page.locator(".measurements")).toContainText("180 rpm");
  await page.goto("/gears/worm/");
  await page.getByRole("slider", { name: "Worm starts" }).fill("4");
  await expect(page.locator(".measurements")).toContainText("12 rpm");
  await page.goto("/gears/planetary/");
  await page.getByRole("slider", { name: "Sun teeth" }).press("ArrowRight");
  const planetary = page.getByRole("region", { name: "Planetary gears simulator" });
  await expect(planetary.getByRole("alert")).toContainText("last valid assembly");
  await expect(planetary.locator(".measurements")).toContainText("60");
  await page.getByRole("slider", { name: "Planet teeth" }).fill("20");
  await expect(planetary.getByRole("alert")).toHaveCount(0);
  await expect(planetary.locator(".measurements")).toContainText("65");
  await page.getByLabel("Transmission configuration").selectOption("direct");
  await expect(page.locator(".measurements")).toContainText("1 : 1");
  await page.goto("/gears/rack-and-pinion/");
  await page.getByText("Playback and overlays").click();
  await page.getByRole("slider", { name: "Manual rotation" }).fill("-360");
  await expect(page.locator(".measurements output")).toHaveText("150.8 mm →");
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.locator(".measurements output")).toHaveText("0 mm");
});

test("Studio supports presets, overlays, persistence, reset and fullscreen", async ({ page }) => {
  await page.goto("/studio/");
  await expect(page.getByRole("button", { name: "Play simulation" })).toBeVisible();
  await expect(page.locator("optgroup[label=Presets] option")).toHaveCount(8);
  await page.getByLabel("Studio preset").selectOption("idler");
  await expect(page.getByText("IDLER", { exact: true })).toBeVisible();
  await page.getByLabel("Studio preset").selectOption("compound");
  await expect(page.getByText("SHARED SHAFT", { exact: true })).toBeVisible();
  await page.getByRole("slider", { name: "Driver teeth", exact: true }).fill("32");
  const pitch = page.getByRole("checkbox", { name: "Pitch circles" });
  await expect(pitch).toBeHidden();
  await page.getByText("Playback and overlays", { exact: true }).press("Enter");
  await pitch.uncheck();
  await page.reload();
  await expect(page.getByLabel("Studio preset")).toHaveValue("compound");
  await expect(page.getByRole("slider", { name: "Driver teeth", exact: true })).toHaveValue("32");
  await expect(pitch).toBeHidden();
  await page.getByText("Playback and overlays", { exact: true }).click();
  await expect(pitch).not.toBeChecked();
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.getByRole("slider", { name: "Driver teeth", exact: true })).toHaveValue("24");
  await page.getByRole("button", { name: "Fullscreen", exact: true }).click();
  await expect(page.getByRole("button", { name: "Exit fullscreen" })).toBeVisible();
  await page.getByRole("button", { name: "Exit fullscreen" }).click();
  await expect(page.getByRole("button", { name: "Fullscreen", exact: true })).toBeVisible();
});

test("educational controls respond and comparison includes all ten gears", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: "A close view of two interlocking spur gear teeth at the pitch point" })).toBeVisible();
  await expect(page.getByText("2:1", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Play mechanics animation" })).toBeVisible();
  await page.getByRole("button", { name: "Move in a line" }).click();
  await expect(page.getByRole("heading", { name: "Turn a wheel. Move a bar." })).toBeVisible();
  await page.goto("/fundamentals/");
  await page.getByRole("button", { name: "Pressure angle", exact: true }).click();
  await expect(page.getByRole("img", { name: "Gear geometry highlighting pressure angle" })).toBeVisible();
  await page.getByRole("slider", { name: "Unwinding angle" }).press("ArrowRight");
  await expect(page.getByText("49°", { exact: true })).toBeVisible();
  await page.goto("/applications/");
  const ratio = page.getByLabel("Representative transmission ratio");
  await ratio.focus();
  await ratio.selectOption("3");
  await expect(ratio).toHaveValue("3");
  await expect(ratio).toBeFocused();
  await expect(page.getByRole("region", { name: "Transmission simulator" }).locator(".measurements")).toContainText("1 : 1");
  const bike = page.getByRole("region", { name: "Bicycle drivetrain simulator" });
  await bike.getByRole("slider", { name: "Front sprocket teeth" }).fill("35");
  await expect(bike.locator(".measurements")).toContainText("125 rpm");
  const rearSprocket = bike.getByRole("slider", { name: "Rear sprocket teeth" });
  await expect(rearSprocket).toBeHidden();
  await bike.getByText("All parameters", { exact: true }).click();
  await expect(rearSprocket).toBeVisible();
  const steering = page.getByRole("region", { name: "Steering rack simulator" });
  await steering.getByRole("slider", { name: "Manual rotation" }).fill("360");
  await expect(steering.locator(".measurements output")).toHaveText("113.1 mm ←");
  await page.goto("/compare/");
  await expect(page.getByLabel("First gear type").locator("option")).toHaveCount(10);
  await page.getByLabel("First gear type").selectOption("harmonic");
  await expect(page.getByRole("columnheader", { name: "Harmonic drives" })).toBeVisible();
});

test("editorial layouts fit the requested viewports and Studio works by keyboard", async ({ page }) => {
  for (const [width, height] of [[320, 700], [390, 844], [667, 572], [768, 900], [1280, 720], [1440, 1000]]) {
    await page.setViewportSize({ width, height });
    for (const path of ["/", "/studio/", "/gears/", "/gears/planetary/", "/fundamentals/", "/applications/", "/compare/"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width);
      if (path === "/" && width === 667) {
        await expect(page.getByRole("link", { name: "Explore gears", exact: true })).toBeInViewport({ ratio: 1 });
        await expect(page.locator(".hero-actions a").last()).toBeInViewport({ ratio: 1 });
        await expect(page.getByRole("img", { name: "Three machined gears", exact: false })).toBeInViewport({ ratio: 1 });
      }
      if (path === "/studio/") {
        const stage = await page.locator(".sim-stage").boundingBox();
        const readouts = await page.locator(".measurements").boundingBox();
        const inspector = await page.locator(".inspector").boundingBox();
        expect(stage).not.toBeNull();
        expect(readouts!.y).toBeGreaterThanOrEqual(stage!.y + stage!.height);
        expect(readouts!.y - stage!.y - stage!.height).toBeLessThan(24);
        if (width <= 760) expect(inspector!.y).toBeGreaterThan(readouts!.y + readouts!.height);
        else expect(inspector!.x).toBeGreaterThan(stage!.x + stage!.width);
        if (width === 1280) {
          const playback = page.getByRole("group", { name: "Simulation playback" });
          await expect(playback).toBeInViewport({ ratio: 1 });
          const toolbar = await playback.boundingBox();
          const diagram = await page.locator(".sim-stage .mechanism-svg").boundingBox();
          expect(toolbar!.y).toBeGreaterThanOrEqual(diagram!.y + diagram!.height - 1);
          await expect(page.locator(".measurements").getByText("Gear ratio", { exact: true })).toBeInViewport({ ratio: 1 });
        }
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.getByRole("button", { name: "Open navigation" }).focus();
  await page.keyboard.press("Enter");
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await mobileNav.getByRole("link", { name: "Gears" }).focus();
  await page.keyboard.press("Escape");
  await expect(mobileNav).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
  await page.keyboard.press("Enter");
  await mobileNav.getByRole("link", { name: "Gear Studio" }).click();
  await expect(page.getByRole("heading", { name: "Gear Studio" })).toBeVisible();
  const slider = page.getByRole("slider", { name: "Driver teeth", exact: true });
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("25");
});

test("animation respects reduced motion, pauses on request, and stops offscreen", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".hero-svg");
  const rotor = hero.locator('[data-spin="1"]').first();
  await expect(page.getByRole("button", { name: "Play hero animation" })).toBeVisible();
  const initial = await rotor.getAttribute("transform");
  await page.getByRole("button", { name: "Play hero animation" }).click();
  await expect(rotor).not.toHaveAttribute("transform", initial!);
  await page.getByRole("button", { name: "Pause hero animation" }).click();
  const paused = await rotor.getAttribute("transform");
  await page.waitForTimeout(100);
  await expect(rotor).toHaveAttribute("transform", paused!);
  await page.getByRole("button", { name: "Play hero animation" }).click();
  await page.locator("#mechanics").scrollIntoViewIfNeeded();
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(hero).not.toBeInViewport();
  await page.waitForTimeout(120);
  const offscreen = await rotor.getAttribute("transform");
  await page.waitForTimeout(100);
  await expect(rotor).toHaveAttribute("transform", offscreen!);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.getByRole("button", { name: "Pause hero animation" })).toBeVisible();
});
