import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const APP_URL = process.env.PASANG3D_APP_URL || "http://127.0.0.1:5173";
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || "/usr/bin/chromium";
const SCREENSHOT_PATH = process.env.SCREENSHOT_PATH || "";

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

  // 1. Verify WebGL canvas rendered inside ExplodedViewer
  const canvasCount = await page.locator("canvas").count();
  assert.ok(canvasCount >= 1, "Expected Three.js <canvas> to be mounted");
  const canvasBox = await page.locator("canvas").first().boundingBox();
  assert.ok(canvasBox && canvasBox.width > 200 && canvasBox.height > 200, "Canvas dimensions too small");

  // 2. Verify trilingual switching (EN -> BM -> 中文 -> EN)
  await page.getByRole("button", { name: "BM", exact: true }).click();
  await page.getByText("Angkat rak botol akrilik").waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: "中文", exact: true }).click();
  await page.getByText("将透明亚克力瓶架垂直向上抬起").waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: "EN", exact: true }).click();

  // 3. Verify 3D Exploded-View Slider controls readout
  const slider = page.getByLabel("3D Exploded-View Slider");
  await slider.fill("1");
  await page.getByText("100%", { exact: true }).waitFor({ timeout: 3000 });

  // 4. Verify Live Backend API round-trip via Vite proxy -> Python backend (:8765)
  await page.getByRole("button", { name: /Instant Verified Cache/i }).click();
  await page.getByRole("button", { name: /Live Backend API/i }).waitFor({ timeout: 3000 });
  await page.getByPlaceholder("e.g. Panasonic fridge clip, Khind fan...").fill("Khind kipas drooping");
  await page.getByPlaceholder("Code (E-CLIP / SF-TILT)").fill("SF-TILT");
  await page.getByRole("button", { name: /Identify & Explode 3D/i }).click();
  await page.getByRole("heading", { name: 'Khind SF1682 16" Stand Fan Neck' }).waitFor({ timeout: 5000 });
  await page.getByText(/instant-cache-heuristic/i).waitFor({ timeout: 3000 });

  // 5. Set slider to 85% and take screenshot before downloading STL
  await slider.fill("0.85");
  await page.waitForTimeout(350);
  if (SCREENSHOT_PATH) {
    fs.mkdirSync(path.dirname(SCREENSHOT_PATH), { recursive: true });
    await page.screenshot({ path: SCREENSHOT_PATH, fullPage: true });
  }

  // 6. Verify real binary .STL file download & IEEE-754 STL structure
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Download Watertight \.STL/i }).click(),
  ]);
  const suggested = download.suggestedFilename();
  assert.equal(suggested, "khind-fan-neck-joint-tilt-ratchet-knuckle.stl");
  const downloadedPath = await download.path();
  assert.ok(downloadedPath, "Expected downloaded .stl file path");
  const buf = fs.readFileSync(downloadedPath);
  const triCount = buf.readUInt32LE(80);
  assert.ok(triCount > 20, `Expected >20 triangles in tilt-ratchet-knuckle STL, got ${triCount}`);
  assert.equal(buf.byteLength, 84 + 50 * triCount, "Binary STL byteLength mismatch");

  // 7. Verify Mobile QR modal generates data:image/png QR code
  await page.getByRole("button", { name: /Mobile QR/i }).click();
  const qrSrc = await page.getByAltText("Mobile 3D preview QR code").getAttribute("src");
  assert.ok(qrSrc && qrSrc.startsWith("data:image/png;base64,"), "Expected valid base64 QR image");

  // 8. Verify zero runtime console/page errors
  assert.deepEqual(errors, [], `Unexpected browser errors:\n${errors.join("\n")}`);

  await browser.close();
  console.log(
    `E2E_PASS url=${APP_URL} stl=${suggested} triangles=${triCount} bytes=${buf.byteLength} errors=0`
  );
}

run().catch((err) => {
  console.error("E2E_FAIL:", err);
  process.exit(1);
});
