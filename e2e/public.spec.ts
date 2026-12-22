import { test, expect, type Page } from "@playwright/test";
import { themes, wedding } from "../app/core";

const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function preview(p: Page) {
  if ((p.viewportSize()?.width || 0) <= 760) await btn(p, "Pratinjau").click();
  await expect(p.locator("article")).toBeVisible();
}
async function fits(p: Page) {
  expect(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBeTruthy();
}
test.beforeEach(async ({ page }) => {
  const ready = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api") &&
      r.request().postDataJSON()?.action === "price",
  );
  await page.goto("/");
  expect((await ready).status()).toBe(200);
});
test("price, navigation and all design selections", async ({ page }) => {
  await fits(page);
  await expect(page.locator(".cost")).toContainText(
    wedding ? "Rp99.000" : "Rp29.000",
  );
  await expect(page.locator(".tiles button")).toHaveCount(themes.length);
  await page.getByRole("link", { name: "Lihat desain" }).click();
  await expect(page).toHaveURL(/#templates$/);
  for (const [i, name] of themes.entries()) {
    await btn(page, "Pilih " + name).click();
    await expect(page.locator(".controls select").first()).toHaveValue(name);
    await preview(page);
    await expect(page.locator("article")).toHaveClass(
      new RegExp("t" + i + "$"),
    );
    await fits(page);
    await page.locator(".logo").click();
  }
});
test("login validation prevents empty and short passwords", async ({
  page,
}) => {
  await btn(page, "Masuk").click();
  const form = page.locator("form.account");
  await form.locator("input[type=email]").fill("test@example.com");
  await form.locator("input[type=password]").fill("123");
  await form.getByRole("button", { name: /Daftar/ }).click();
  expect(
    await form.evaluate((e: HTMLFormElement) => e.checkValidity()),
  ).toBeFalsy();
  await fits(page);
});
test("editor, live preview and local draft preservation", async ({ page }) => {
  await btn(page, "Pilih " + themes[0]).click();
  await page
    .getByLabel(wedding ? "Mempelai pertama" : "Nama lengkap")
    .fill("Dian");
  if (wedding) {
    await page.getByLabel("Mempelai kedua").fill("Adi");
    await page.getByLabel("Tanggal dan waktu").fill("2035-10-10T12:30");
    await page.getByLabel("Zona").selectOption("+08:00");
    await page.getByLabel("Nama tamu untuk pratinjau").fill("Intan");
    await page.getByLabel("Nama tempat dan alamat acara").fill("A & B Jakarta");
    await page.getByLabel(/Amplop digital/).fill("Rekening uji");
  } else {
    await page.getByLabel("Keahlian", { exact: true }).fill("SQL");
    await page.getByLabel("Deskripsi lowongan").fill("SQL Python");
    await expect(page.locator(".ats")).toContainText("50%");
    await expect(page.locator(".ats")).toContainText("python");
  }
  await page.locator(".controls select").first().selectOption(themes[1]);
  await fits(page);
  await preview(page);
  const article = page.locator("article");
  await expect(article).toContainText("Dian");
  if (wedding) {
    for (const x of ["Adi", "Intan", "12:30 WITA", "Rekening uji", "detik"])
      await expect(article).toContainText(x);
    await expect(article.locator("a")).toHaveAttribute(
      "href",
      /query=A%20%26%20B%20Jakarta/,
    );
  } else {
    await btn(page, "EN").click();
    await expect(article).toContainText("Skills");
    await expect(article).not.toContainText("Python");
    await btn(page, "ID").click();
  }
  if ((page.viewportSize()?.width || 0) <= 760)
    await btn(page, "Editor").click();
  await btn(page, "Simpan perubahan").click();
  await expect(page.locator("form.account")).toBeVisible();
});
test("API rejects anonymous account access", async ({ request }) => {
  for (const action of [
    "home",
    "settings",
    "admin",
    "save",
    "upload",
    "ai",
    "verify",
  ]) {
    const r = await request.post("/api", { data: { action } });
    expect(r.status()).toBe(401);
  }
});
