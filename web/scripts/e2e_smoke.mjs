import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const APP_URL = process.env.PASANG3D_APP_URL || "http://127.0.0.1:5173";
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || "/usr/bin/chromium";
const SCREENSHOT_PATH = process.env.SCREENSHOT_PATH || "";

// 1x1 orange PNG buffer for photo upload preview verification
const SAMPLE_PNG = Buffer.from(
  "iVBORw0KGgoAAAABUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

async function verifyStlDownload(page, expectedFilename) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /Print this part/i }).click(),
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

  // 0. Welcome screen: TNG-style camera landing with the two big buttons
  await page.goto(APP_URL, { waitUntil: "networkidle" });
  await page.getByText("How do I BUILD it?").waitFor({ timeout: 5000 });
  await page.getByText("Something is BROKEN").waitFor({ timeout: 5000 });

  // 1. Repair flow: big white button -> scanner -> identify
  await page.getByText("Something is BROKEN").click();
  await page.getByPlaceholder("e.g. Panasonic fridge clip, Khind fan...").waitFor({ timeout: 5000 });

  // 1a. Case #2 (Khind Fan) with photo upload preview + error code routing
  await page.locator('input[type="file"]').setInputFiles({
    name: "broken-khind-fan.png",
    mimeType: "image/png",
    buffer: SAMPLE_PNG,
  });
  await page.getByAltText("Uploaded broken part preview").waitFor({ timeout: 3000 });
  await page.getByPlaceholder("e.g. Panasonic fridge clip, Khind fan...").fill("Khind kipas drooping");
  await page.getByPlaceholder("Code (E-CLIP / SF-TILT)").fill("SF-TILT");
  await page.getByRole("button", { name: /Identify & Explode 3D/i }).click();
  await page.getByText(/Khind SF1682/i).waitFor({ timeout: 5000 });

  // 1b. Guide screen: 3D canvas + big Back/Next controls
  const canvasBox = await page.locator("canvas").first().boundingBox();
  assert.ok(canvasBox && canvasBox.width > 200 && canvasBox.height > 200, "Canvas dimensions too small");
  await page.getByRole("button", { name: /^Next$/i }).waitFor({ timeout: 3000 });
  const stlKhind = await verifyStlDownload(page, "khind-fan-neck-joint-tilt-ratchet-knuckle.stl");

  // 1c. Trilingual switch via the expandable right-side pill
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await page.getByText("Bahasa Melayu").click();
  await page.getByRole("button", { name: "BM", exact: true }).waitFor({ timeout: 3000 });
  await page.getByText(/Seterusnya/i).waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: "BM", exact: true }).click();
  await page.getByText("中文").click();
  await page.getByText(/下一步/i).waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: "中文", exact: true }).click();
  await page.getByText("English").click();
  await page.getByRole("button", { name: "EN", exact: true }).waitFor({ timeout: 3000 });

  // 1d. Step navigation: Next x2, Back x1
  await page.getByRole("button", { name: /^Next$/i }).click();
  await page.getByRole("button", { name: /^Next$/i }).click();
  await page.getByText(/Step 3 of/i).waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: /^Back$/i }).click();
  await page.getByText(/Step 2 of/i).waitFor({ timeout: 3000 });

  // 2. Case #1 (Panasonic Fridge) STL via welcome -> repair -> case select
  await page.goto(`${APP_URL}/?case=panasonic-fridge-shelf-clip`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Print this part/i }).waitFor({ timeout: 5000 });
  const stlFridge = await verifyStlDownload(page, "panasonic-fridge-shelf-clip-right-locking-bracket.stl");

  // 3. Case #3 (IKEA LACK) deep link + STL
  await page.goto(`${APP_URL}/?case=ikea-lack-cam-bracket`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Print this part/i }).waitFor({ timeout: 5000 });
  const stlLack = await verifyStlDownload(page, "ikea-lack-cam-bracket-corner-l-brace.stl");

  // 4. BILLY manual flow: welcome -> "How do I BUILD it?" -> manual studio
  await page.goto(APP_URL, { waitUntil: "networkidle" });
  await page.getByText("How do I BUILD it?").waitFor({ timeout: 5000 });
  await page.waitForTimeout(600); // let the welcome camera settle
  await page.getByText("How do I BUILD it?").click();
  await page.getByRole("heading", { name: "Upload Assembly Manual (PDF)" }).waitFor({ timeout: 5000 });

  if (SCREENSHOT_PATH) {
    fs.mkdirSync(path.dirname(SCREENSHOT_PATH), { recursive: true });
    await page.screenshot({ path: SCREENSHOT_PATH, fullPage: true });
  }

  // 5. Zero console/page errors
  assert.deepEqual(errors, [], `Unexpected browser errors:\n${errors.join("\n")}`);

  await browser.close();
  console.log(
    JSON.stringify({
      status: "E2E_NEW_UX_ALL_PASS",
      url: APP_URL,
      stls: [stlFridge, stlKhind, stlLack],
      errors: 0,
    })
  );
}

run().catch((err) => {
  console.error("E2E_FAIL:", err);
  process.exit(1);
});
