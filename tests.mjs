import test from "node:test";
import assert from "node:assert/strict";
import { quote, score, slug, details, themes, wedding } from "./app/core.ts";
test("verifies voucher server side", () => {
  assert.equal(quote(99000, { HEMAT: 10 }, "HEMAT"), 89100);
  assert.equal(quote(29000, {}, ""), 29000);
  assert.throws(() => quote(29000, {}, "FREE"));
  assert.throws(() => quote(1, {}, "constructor"));
});
test("ATS ignores duplicate words and stopwords", () => {
  assert.deepEqual(score("SQL React", "SQL dan sql Python"), {
    percent: 50,
    missing: ["python"],
  });
  assert.equal(score("", "and").percent, null);
});
test("URL safe", () => {
  assert.ok(slug.safeParse("ana-budi").success);
  assert.ok(!slug.safeParse("../test").success);
});
test("templates and validation", () => {
  assert.equal(new Set(themes).size, wedding ? 10 : 5);
  assert.equal(
    details.safeParse({ name: " ", theme: themes[0] }).success,
    false,
  );
  for (const theme of themes)
    assert.ok(
      details.safeParse({
        name: "A",
        partner: "B",
        date: "2027-02-02T12:00",
        theme,
      }).success,
    );
});
import { renderCV } from "./app/pdf.mjs";
test("paid PDF content is selectable, paginated and excludes private job notes", async () => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  for (const theme of themes) {
    const data = await renderCV({
      theme,
      name: "Dian Putri",
      lang: "en",
      job: "PRIVATE",
      experience: "Project lead\n".repeat(70) + "Last item",
    });
    const pdf = await getDocument({ data, verbosity: 0, useSystemFonts: true })
      .promise;
    assert.ok(pdf.numPages > 1);
    let content = "";
    for (let i = 1; i <= pdf.numPages; i++)
      content += (await (await pdf.getPage(i)).getTextContent()).items
        .map((x) => x.str)
        .join(" ");
    assert.match(content, /Dian Putri/);
    assert.match(content, /Experience/i);
    assert.match(content, /Last item/);
    assert.doesNotMatch(content, /PRIVATE/);
    await pdf.destroy();
  }
});
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "../core" && context.parentURL.endsWith("/api/route.ts"))
      return next("../core.ts", context);
    return next(specifier, context);
  },
});
test("API rejects unauthenticated, non-admin and over-limit requests", async (t) => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only";
  let limited = false;
  t.mock.method(globalThis, "fetch", async (input) => {
    const url = String(input.url || input);
    if (url.endsWith("/rpc/cv_allow_request")) return Response.json(!limited);
    if (url.endsWith("/auth/v1/user"))
      return Response.json({
        id: "customer",
        app_metadata: {},
        user_metadata: { role: "admin" },
      });
    throw Error("Unexpected API access");
  });
  const { POST } = await import("./app/api/route.ts");
  const call = (action, auth = false) =>
    POST(
      new Request("https://example.invalid/api", {
        method: "POST",
        headers: auth ? { authorization: "Bearer customer" } : {},
        body: JSON.stringify({ action }),
      }),
    );
  assert.equal((await call("home")).status, 401);
  for (const op of ["settings", "admin", "verify", "proof"])
    assert.equal((await call(op, true)).status, 403);
  limited = true;
  assert.equal((await call("home", true)).status, 429);
});

import { parseVouchers } from "./app/vouchers.ts";
test("admin voucher fields round-trip without exposing JSON", () => {
  assert.deepEqual(parseVouchers("hemat 10%\nPROMO-2 25"), {
    HEMAT: 10,
    "PROMO-2": 25,
  });
  assert.deepEqual(parseVouchers("   "), {});
  for (const invalid of ["SAVE 0", "a 100", "a 20\nA 10", "a 1 2"])
    assert.throws(() => parseVouchers(invalid));
});
