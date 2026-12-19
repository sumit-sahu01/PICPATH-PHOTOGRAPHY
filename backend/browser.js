import { chromium } from "playwright";
import mongoose from "mongoose";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
process.env.UPLOAD_DIR = "backend/uploads/test";
const { app } = await import("./app.js");
import fs from "node:fs";
const uri = process.env.TEST_URI;
assert.equal(new URL(uri).pathname, "/picpath_test");
await mongoose.connect(uri);
const server = app.listen(0, "127.0.0.1");
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
});
const page = await browser.newPage({
  baseURL: "http://localhost:5173",
  viewport: { width: 1440, height: 950 },
});
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.stack?.slice(0, 500));
});
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 120));
});
page.on("response", (r) => {
  if (r.status() >= 400) console.log(r.status(), r.url().split("?")[0]);
});
await page.route("**/api/**", async (route) => {
  const url = new URL(route.request().url());
  const response = await route.fetch({
    url: "http://127.0.0.1:" + server.address().port + url.pathname,
  });
  await route.fulfill({ response });
});
fs.mkdirSync("docs", { recursive: true });
const shot = async (name) => {
  await page.waitForTimeout(700);
  await page.screenshot({ path: "docs/" + name + ".png" });
};
const click = (text) => page.getByText(text, { exact: true }).first().click();
const visit = async (path) => {
  await page.goto(path);
  await page.locator(".top-actions").waitFor();
};
const email = randomUUID() + "@example.com",
  pw = randomUUID();
async function credentials() {
  await page.locator("input[type=email]").fill(email);
  for (const field of await page.locator("input[type=password]").all())
    await field.fill(pw);
  await page.locator("form .primary").click();
  await page.locator(".top-actions").waitFor();
}
try {
  await visit("/");
  await shot("dashboard");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile");
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1440, height: 950 });
  console.log("PASS guest dashboard and mobile width");
  for (const path of [
    "/assistant",
    "/guide",
    "/inspiration",
    "/settings",
    "/saved",
  ])
    await visit(path);
  await visit("/explore");
  await page.locator(".heart-btn").first().click();
  await page.reload();
  await page.locator(".heart-btn.active").first().waitFor();
  await click("Map");
  await page.locator(".leaflet-container").waitFor();
  console.log("PASS guest persistence and map");
  await visit("/poses");
  await page.locator(".heart-btn").first().click();
  await visit("/profile");
  await click("New collection");
  await page.getByLabel("Collection name").fill("Field notes");
  await click("Save name");
  await page
    .getByText(/Field notes/)
    .first()
    .waitFor();
  await visit("/planner");
  await click("Create a plan");
  await page.getByLabel("Shoot title").fill("Morning light");
  await page.locator("form select").nth(2).selectOption({ index: 1 });
  await page.locator("input[type=date]").fill("2028-01-12");
  await click("Create plan");
  await page.getByText("Morning light", { exact: true }).first().waitFor();
  console.log("PASS guest planner, poses and collections");
  await click("Login");
  await click("Continue as Guest");
  await click("Signup");
  await page.getByLabel("Full name").fill("Asha Rao");
  page.once("dialog", (d) => d.accept());
  await credentials();
  await visit("/planner");
  await page.getByText("Morning light", { exact: true }).first().waitFor();
  await shot("planner");
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("picpath-guest-v2")).plans.length,
    ),
    0,
  );
  console.log("PASS signup and consent migration");
  await page.getByLabel("Open profile menu").click();
  await click("Sign out");
  await page.getByText("Login", { exact: true }).first().waitFor();
  await click("Login");
  await credentials();
  await visit("/profile");
  await page
    .getByText(/Field notes/)
    .first()
    .waitFor();
  await click("Edit profile");
  await page.getByLabel("Full name").fill("Asha Verma");
  await click("Save profile");
  await page.getByRole("heading", { name: "Asha Verma" }).waitFor();
  await click("My Gallery");
  await click("Upload photo");
  await page
    .locator("input[type=file]")
    .setInputFiles("public/images/mountains.jpg");
  await page.getByLabel("Photo name").fill("Mountains");
  await page.locator("form .primary").click();
  await page.locator(".gallery-photo").waitFor();
  await page.reload();
  await page.locator(".gallery-photo img").waitFor();
  await page.waitForFunction(
    () => document.querySelector(".gallery-photo img")?.naturalWidth > 0,
  );
  assert.match(
    await page.locator(".gallery-photo img").getAttribute("src"),
    /^\/api\/photos\//,
  );
  console.log("PASS gallery upload and reload");
  await visit("/saved");
  await page.locator(".heart-btn.active").first().waitFor();
  await visit("/poses");
  await page.locator(".heart-btn.active").first().waitFor();
  assert.deepEqual(errors, []);
  console.log("PASS logout, login and restored favourites");
} catch (e) {
  console.log((await page.locator("body").innerText()).slice(-400));
  throw e;
} finally {
  await browser.close();
  server.close();
  await mongoose.disconnect();
}
