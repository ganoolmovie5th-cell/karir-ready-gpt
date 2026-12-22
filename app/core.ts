import { z } from "zod";
export const wedding = false as boolean;
export const brand = wedding ? "JanjiKita" : "KarirReady";
export const themes = wedding
  ? [
      "Sage Garden",
      "Ivory Classic",
      "Rose Letter",
      "Midnight",
      "Olive Frame",
      "Terracotta",
      "Blue Mist",
      "Lavender",
      "Champagne",
      "Forest",
    ]
  : ["Executive", "Minimal", "Emerald", "Classic", "Modern"];
export type Fields = Record<string, string>;
export function score(cv: string, job: string) {
  const words = (s: string) =>
    s
      .toLowerCase()
      .match(/[\p{L}\d][\p{L}\d+#.-]*/gu)
      ?.map((x) => x.replace(/[.-]+$/, "")) || [];
  const have = new Set(words(cv));
  const keys = [
    ...new Set(
      words(job).filter(
        (x) =>
          x.length >= 2 &&
          !"dan di ke yang untuk dengan dari atau dalam kami anda adalah akan pada the and for to of an in with is are or as we you our be this have"
            .split(" ")
            .includes(x),
      ),
    ),
  ];
  const missing = keys.filter((x) => !have.has(x));
  return {
    percent: keys.length
      ? Math.round(100 * (1 - missing.length / keys.length))
      : null,
    missing,
  };
}
export function quote(
  price: number,
  vouchers: Record<string, number>,
  code: string,
) {
  if (code && !Object.hasOwn(vouchers, code)) throw Error("Voucher");
  return Math.max(1, Math.round((price * (100 - (vouchers[code] || 0))) / 100));
}
export const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{2,59}$/);
export const details = z
  .record(z.string().regex(/^[a-zA-Z]+$/), z.string().max(12000))
  .refine(
    (d) =>
      Object.keys(d).length < 30 &&
      Object.values(d).join("").length < 50000 &&
      themes.includes(d.theme) &&
      !!d.name?.trim() &&
      (!wedding ||
        (!!d.partner?.trim() && Number.isFinite(Date.parse(d.date)))),
  );
