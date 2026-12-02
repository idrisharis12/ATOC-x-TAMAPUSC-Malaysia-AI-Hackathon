import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const APP_URL = process.env.PASANG3D_APP_URL || "http://127.0.0.1:5173";
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || "/usr/bin/chromium";
const SCREENSHOT_PATH = process.env.SCREENSHOT_PATH || "";

// 1x1 orange PNG buffer for photo upload preview verification
const SAMPLE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

async function verifyStlDownload(page, expectedFilename) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Download Watertight \.STL/i }).click(),
  ]);
  assert.equal(download.suggestedFilename(), expectedFilename);
  const downloadedPath = await download.path();
  assert.ok(downloadedPath, `Expected downloaded path for ${expectedFilename}`);
  const buf = fs.readFileSync(downloadedPath);
  const triCount = buf.readUInt32LE(80);
  assert.ok(triCount >= 12, `Expected >=12 triangles in ${expectedFilename}, got ${triCount}`);
  assert.equal(buf.byteLength, 84 + 50 * triCount, `Binary STL byteLength mismatch for ${expectedFilename}`);
  return { filename: expectedFilename, triCount, bytes: buf.byteLength };
}

async function run() {
  const browser = await chromium.launch({
    executablePath: CHROMIUM_PATH,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
  });
  const page = await context.newPage();

  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });

  await page.goto(APP_URL, { waitUntil: "networkidle" });

  // 1. Verify WebGL canvas mounted
  const canvasBox = await page.locator("canvas").first().boundingBox();
  assert.ok(canvasBox && canvasBox.width > 200 && canvasBox.height > 200, "Canvas dimensions too small");

  // 2. Verify Case #1 (Panasonic Fridge) STL download + trilingual EN -> BM -> 中文 -> EN
  const stl1 = await verifyStlDownload(page, "panasonic-fridge-shelf-clip-right-locking-bracket.stl");
  await page.getByRole("button", { name: "BM", exact: true }).click();
  await page.getByText("Angkat rak botol akrilik").waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: "中文", exact: true }).click();
  await page.getByText("将透明亚克力瓶架垂直向上抬起").waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: "EN", exact: true }).click();

  // 3. Verify APU User-Test Stopwatch increments
  await page.getByRole("button", { name: /APU Test/i }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /Stop/i }).click();
  const timerText = await page.locator("header").getByText(/^\d+\.\ds$/).textContent();
  assert.ok(timerText && parseFloat(timerText) > 0, `Expected stopwatch > 0.0s, got ${timerText}`);

  // 4. Verify Case #2 (Khind Fan) via photo upload preview + Live Backend API round-trip
  await page.locator('input[type="file"]').setInputFiles({
    name: "broken-khind-fan.png",
    mimeType: "image/png",
    buffer: SAMPLE_PNG,
  });
  await page.getByAltText("Uploaded broken part preview").waitFor({ timeout: 3000 });

  await page.getByRole("button", { name: /Instant Verified Cache/i }).click();
  await page.getByRole("button", { name: /Live Backend API/i }).waitFor({ timeout: 3000 });
  await page.getByPlaceholder("e.g. Panasonic fridge clip, Khind fan...").fill("Khind kipas drooping");
  await page.getByPlaceholder("Code (E-CLIP / SF-TILT)").fill("SF-TILT");
  await page.getByRole("button", { name: /Identify & Explode 3D/i }).click();
  await page.getByRole("heading", { name: 'Khind SF1682 16" Stand Fan Neck' }).waitFor({ timeout: 5000 });
  await page.getByText(/instant-cache-heuristic/i).waitFor({ timeout: 3000 });
  const stl2 = await verifyStlDownload(page, "khind-fan-neck-joint-tilt-ratchet-knuckle.stl");

  // 5. Verify Case #3 (IKEA LACK) + Prev/Next step navigation + slider + STL download
  await page.getByRole("button", { name: /IKEA Flat-Pack Shelf Corner Joint/i }).click();
  await page.getByRole("heading", { name: "IKEA Flat-Pack Shelf Corner Joint" }).waitFor({ timeout: 3000 });
  await page.getByLabel("Next step").click();
  await page.getByLabel("Next step").click();
  await page.getByText("3 / 4", { exact: true }).waitFor({ timeout: 3000 });
  const slider = page.getByLabel("3D Exploded-View Slider");
  await slider.fill("0.85");
  await page.getByText("85%", { exact: true }).waitFor({ timeout: 3000 });
  await page.waitForTimeout(300);
  if (SCREENSHOT_PATH) {
    fs.mkdirSync(path.dirname(SCREENSHOT_PATH), { recursive: true });
    await page.screenshot({ path: SCREENSHOT_PATH, fullPage: true });
  }
  const stl3 = await verifyStlDownload(page, "ikea-lack-cam-bracket-corner-l-brace.stl");

  // 6. Verify Mobile QR modal
  await page.getByRole("button", { name: /Mobile QR/i }).click();
  const qrSrc = await page.getByAltText("Mobile 3D preview QR code").getAttribute("src");
  assert.ok(qrSrc && qrSrc.startsWith("data:image/png;base64,"), "Expected valid base64 QR image");

  // 7. Zero console/page errors
  assert.deepEqual(errors, [], `Unexpected browser errors:\n${errors.join("\n")}`);

  await browser.close();
  console.log(
    JSON.stringify({
      status: "E2E_ALL_3_SCENARIOS_PASS",
      url: APP_URL,
      stopwatch: timerText,
      stls: [stl1, stl2, stl3],
      errors: 0,
    })
  );
}

run().catch((err) => {
  console.error("E2E_FAIL:", err);
  process.exit(1);
});
