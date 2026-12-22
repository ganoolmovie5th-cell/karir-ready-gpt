import { test, expect } from "@playwright/test";
import { wedding } from "../app/core";
const prefix = wedding ? "" : "cv_";
const base = "https://fixture.invalid";
test.beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = base;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "fixture-only";
  process.env.OPENAI_API_KEY = "fixture-only";
  process.env.OPENAI_MODEL = "model-fixture";
});
const original = globalThis.fetch;
test.afterEach(() => {
  globalThis.fetch = original;
});
async function simulate(
  body: object,
  options: {
    admin?: boolean;
    limited?: boolean;
    aiStatus?: number;
    anonymous?: boolean;
  } = {},
) {
  const calls: string[] = [];
  let prompt = "";
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    calls.push(url.pathname);
    if (url.origin === base) {
      if (url.pathname.endsWith("/rpc/" + prefix + "allow_request"))
        return Response.json(!options.limited);
      if (url.pathname === "/auth/v1/user")
        return Response.json({
          id: "customer",
          app_metadata: {
            [wedding ? "cv_role" : "role"]: "admin",
            ...(options.admin
              ? { [wedding ? "role" : "cv_role"]: "admin" }
              : {}),
          },
          user_metadata: { role: "admin", cv_role: "admin" },
        });
      if (url.pathname === "/rest/v1/" + prefix + "config")
        return Response.json({
          price: wedding ? 99000 : 29000,
          bank: "fixture",
          qr: "",
          vouchers: { SAVE: 10 },
        });
      if (url.pathname === "/rest/v1/" + prefix + "docs")
        return Response.json({ status: "draft" });
    }
    if (url.href === "https://api.openai.com/v1/responses") {
      const payload = JSON.parse(String(init?.body));
      prompt = payload.instructions;
      return Response.json(
        { output: [{ content: [{ text: "Text fixture" }] }] },
        { status: options.aiStatus || 200 },
      );
    }
    throw Error("Unexpected network call");
  };
  const { POST } = await import("../app/api/route");
  const r = await POST(
    new Request(base + "/api", {
      method: "POST",
      headers: options.anonymous ? {} : { authorization: "Bearer test-only" },
      body: JSON.stringify(body),
    }),
  );
  return { status: r.status, data: await r.json(), calls, prompt };
}
test("public pricing returns only the price from the correct product", async () => {
  const r = await simulate({ action: "price" }, { anonymous: true });
  expect(r.data).toEqual({ price: wedding ? 99000 : 29000 });
});
test("admin from another product and user metadata confer no operator rights", async () => {
  for (const action of ["verify", "admin", "settings", "proof"])
    expect((await simulate({ action })).status).toBe(403);
});
test("authentication and throttling precede protected actions", async () => {
  expect((await simulate({ action: "home" }, { anonymous: true })).status).toBe(
    401,
  );
  expect((await simulate({ action: "price" }, { limited: true })).status).toBe(
    429,
  );
});
test("invalid media rejected before storage", async () => {
  expect(
    (await simulate({ action: "upload", kind: "proof", file: "QUJD" })).data
      .error,
  ).toMatch(/File tidak valid/);
  expect(
    (await simulate({ action: "upload", kind: "qr", file: "QUJD" })).status,
  ).toBe(403);
});
test("checkout rejects changed price and unknown voucher", async () => {
  const id = "cf1f22c9-2f5c-4f78-99d8-c7bc1f9a4563";
  expect(
    (await simulate({ action: "quote", id, voucher: "SAVE" })).data.amount,
  ).toBe(wedding ? 89100 : 26100);
  expect(
    (await simulate({ action: "quote", id, voucher: "INVALID" })).status,
  ).toBe(400);
  const r = await simulate({ action: "checkout", id, amount: 1 });
  expect(r.status).toBe(400);
  expect(r.data.error).toContain("harga");
});
test("OpenAI contract handles success, language and service errors without network", async () => {
  const body = { action: "ai", input: "A local example", en: true };
  const r = await simulate(body);
  expect(r.data).toEqual({ result: "Text fixture" });
  expect(r.prompt).toContain(wedding ? "undangan" : "English");
  if (!wedding)
    expect((await simulate({ ...body, letter: true })).prompt).toContain(
      "cover letter",
    );
  expect((await simulate(body, { aiStatus: 429 })).status).toBe(502);
});
