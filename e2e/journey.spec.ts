import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { themes, wedding } from "../app/core";

const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const png = {
  name: "fixture.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  ),
};
const table = wedding ? "docs" : "cv_docs";
const label = wedding ? "Undangan saya" : "CV saya";
const amount = wedding ? "Rp89.100" : "Rp26.100";
async function enter(p: Page, email: string, password: string, signup = false) {
  const ready = p.waitForResponse(
    (r) =>
      r.url().endsWith("/api") && r.request().postDataJSON().action === "price",
  );
  await p.goto("/");
  await ready;
  await btn(p, "Masuk").click();
  const f = p.locator("form.account");
  await f.locator("input[type=email]").fill(email);
  await f.locator("input[type=password]").fill(password);
  await f.getByRole("button", { name: signup ? /Daftar/ : /^Masuk$/ }).click();
  await expect(btn(p, label)).toBeVisible();
}
async function upload(p: Page, field: RegExp) {
  const done = p.waitForResponse(
    (r) =>
      r.url().endsWith("/api") &&
      r.request().postDataJSON().action === "upload",
  );
  await p.getByLabel(field).setInputFiles(png);
  expect((await done).status()).toBe(200);
  await expect(p.getByRole("status")).toHaveText(/Terunggah/);
}
test("customer, isolated RLS, operator review, rejection, resubmission and fulfilment", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(120000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  expect(url).toBe("http://127.0.0.1:54321");
  expect(baseURL).toBe("http://127.0.0.1:3210");
  const db = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  const suffix = randomUUID(),
    password = randomUUID() + "Aa1!",
    customer = "customer-" + suffix + "@example.com",
    operator = "admin-" + suffix + "@example.com";
  const { error } = await db.auth.admin.createUser({
    email: operator,
    password,
    email_confirm: true,
    app_metadata: { [wedding ? "role" : "cv_role"]: "admin" },
  });
  expect(error).toBeNull();
  const admin = await browser.newPage({ baseURL });
  await enter(admin, operator, password);
  await btn(admin, "Admin").click();
  await admin.locator("[name=bank]").fill("Bank uji lokal");
  await admin.locator("[name=vouchers]").fill("HEMAT 10");
  await upload(admin, /QRIS/);
  await btn(admin, "Simpan pengaturan").click();
  await expect(admin.getByRole("status")).toContainText("Pengaturan disimpan");
  await enter(page, customer, password, true);
  await expect(btn(page, "Admin")).toHaveCount(0);
  await Promise.all([page.waitForEvent("load"), btn(page, "Keluar").click()]);
  await expect(btn(page, "Masuk")).toBeVisible();
  await enter(page, customer, password);
  await page.locator(".empty button").click();
  await btn(page, "Pilih " + themes[0]).click();
  await btn(page, "Simpan perubahan").click();
  await expect(page.getByRole("status")).toContainText("Lengkapi");
  const name = page.getByLabel(wedding ? "Mempelai pertama" : "Nama lengkap");
  await name.fill("Dian");
  if (wedding) {
    await page.getByLabel("Mempelai kedua").fill("Budi");
    await page.getByPlaceholder("nama-pasangan").fill(suffix);
    await page.getByLabel("Tanggal dan waktu").fill("2035-11-01T12:00");
    await upload(page, /Galeri · tambah foto/);
    await expect(page.locator("article img")).toHaveCount(1);
  } else await page.getByLabel("Keahlian", { exact: true }).fill("SQL");
  await btn(page, "Simpan perubahan").click();
  await expect(page.getByRole("status")).toContainText("Tersimpan");
  await btn(page, label).click();
  await btn(page, "Buka editor").click();
  await expect(name).toHaveValue("Dian");
  await name.fill("Dian Putri");
  const { data: doc } = await db.from(table).select("id").single();
  expect(doc).toBeTruthy();
  const other = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  expect(
    (await other.auth.signInWithPassword({ email: operator, password })).error,
  ).toBeNull();
  const rows = await other.from(table).select("id").eq("id", doc!.id);
  expect(rows.error).toBeNull();
  expect(rows.data).toEqual([]);
  expect(
    (await other.from(table).update({ status: "paid" }).eq("id", doc!.id))
      .error,
  ).toBeTruthy();
  for (const decision of ["Tolak bukti", "Konfirmasi pembayaran"]) {
    await page.getByRole("button", { name: /Lanjut ke pembayaran/ }).click();
    await expect(page.getByText("Bank uji lokal")).toBeVisible();
    await expect(page.getByAltText("QRIS")).toBeVisible();
    await page
      .locator("input[type=file]")
      .setInputFiles({ ...png, buffer: Buffer.from("bad file") });
    await expect(page.getByRole("status")).toContainText("File tidak valid");
    await page.getByLabel(/Kode voucher/).fill("salah");
    await btn(page, "Terapkan kode").click();
    await expect(page.getByRole("status")).toContainText("Voucher tidak valid");
    await page.getByLabel(/Kode voucher/).fill("hemat");
    await btn(page, "Terapkan kode").click();
    await expect(page.locator("h2")).toHaveText(amount);
    await upload(page, /Unggah bukti/);
    await btn(page, "Kirim untuk verifikasi").click();
    await expect(page.locator(".pill")).toHaveText("Menunggu verifikasi");
    await btn(admin, "Admin").click();
    await expect(btn(admin, decision)).toBeVisible();
    const order = await db.from(table).select("proof,status,amount").single();
    expect(order.data?.status).toBe("pending");
    expect(
      (
        await other.storage
          .from(wedding ? "proofs" : "cv_proofs")
          .download(order.data!.proof)
      ).error,
    ).toBeTruthy();
    admin.once("dialog", (dialog) => dialog.accept());
    await btn(admin, decision).click();
    await expect(btn(admin, decision)).toHaveCount(0);
    await btn(page, label).click();
    if (decision === "Tolak bukti") {
      await expect(page.locator(".pill")).toHaveText("Bukti ditolak");
      await btn(page, "Buka editor").click();
    }
  }
  await expect(admin.locator(".summary")).toContainText(amount);
  await expect(page.locator(".pill")).toHaveText("Lunas");
  await btn(page, wedding ? "Edit dan bagikan" : "Edit dan unduh").click();
  await expect(name).toHaveValue("Dian Putri");
  if (wedding) {
    await page.getByLabel("Nama tamu", { exact: true }).fill("Tamu A");
    const share = await page
      .getByRole("link", { name: /WhatsApp/ })
      .getAttribute("href");
    expect(new URL(share!).searchParams.get("text")).toContain(
      "/u/" + suffix + "?to=Tamu%20A",
    );
    const guest = await browser.newPage({ baseURL });
    await guest.goto("/u/" + suffix + "?to=Tamu%20A");
    await expect(guest.locator("article")).toContainText("Tamu A");
    await guest.locator("[name=message]").fill("Selamat menikah");
    await btn(guest, "Kirim konfirmasi").click();
    await expect(guest.getByRole("status")).toContainText("Terima kasih");
    await expect(guest.locator("section.panel")).toContainText(
      "Selamat menikah",
    );
    await btn(page, label).click();
    await btn(page, "RSVP").click();
    await expect(page.locator("h2")).toHaveText("Hadir 1 / 1");
    await guest.close();
  } else {
    const download = page.waitForEvent("download");
    await btn(page, "Unduh PDF").click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("KarirReady.pdf");
    expect(await file.failure()).toBeNull();
  }
  await admin.close();
});
