export function parseVouchers(input: string, en = false) {
  const entries = new Map<string, number>();
  for (const line of input.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const match = /^([A-Z0-9_-]{1,30})\s+([1-9]\d?)%?$/.exec(
      line.trim().toUpperCase(),
    );
    if (!match)
      throw Error(
        en
          ? "Use a code and a percentage from 1 to 99, e.g. SAVE 10."
          : "Masukkan kode dan diskon 1–99, misalnya HEMAT 10.",
      );
    if (entries.has(match[1]))
      throw Error(
        (en ? "Duplicate voucher code: " : "Kode voucher berulang: ") +
          match[1],
      );
    entries.set(match[1], Number(match[2]));
  }
  return Object.fromEntries(entries);
}
