import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
export async function renderCV(d) {
  const pdf = await PDFDocument.create();
  const serif = d.theme === "Classic";
  const body = await pdf.embedFont(
    serif ? StandardFonts.TimesRoman : StandardFonts.Helvetica,
  );
  const bold = await pdf.embedFont(
    serif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold,
  );
  const palette = {
    Executive: rgb(0.11, 0.29, 0.65),
    Emerald: rgb(0, 0.4, 0.32),
    Classic: rgb(0.1, 0.18, 0.3),
    Minimal: rgb(0.12, 0.12, 0.12),
    Modern: rgb(0.34, 0.2, 0.55),
  };
  const accent = palette[d.theme];
  const ink = rgb(0.11, 0.13, 0.17);
  let page, y;
  function add() {
    page = pdf.addPage([595, 842]);
    y = 784;
  }
  add();
  function line(text, font, size, color, center = false) {
    if (y < 52) add();
    const x = center ? (595 - font.widthOfTextAtSize(text, size)) / 2 : 50;
    page.drawText(text, { x, y, font, size, color });
    y -= size * 1.42;
  }
  function write(text, font = body, size = 11, color = ink, center = false) {
    if (!text) return;
    for (const p of text.normalize().replace(/\r/g, "").split("\n")) {
      let s = "";
      for (const word of p.trim().split(/\s+/)) {
        if (s && font.widthOfTextAtSize(s + " " + word, size) > 495) {
          line(s, font, size, color, center);
          s = "";
        }
        if (s) s += " ";
        for (const c of word) {
          if (font.widthOfTextAtSize(s + c, size) > 495) {
            line(s, font, size, color, center);
            s = "";
          }
          s += c;
        }
      }
      line(s, font, size, color, center);
    }
  }
  const center = d.theme === "Emerald";
  write(d.name, bold, 24, accent, center);
  write(d.role, bold, 13, ink, center);
  write(d.contact, body, 10, ink, center);
  for (const [k, id, en] of [
    ["intro", "Profil", "Summary"],
    ["experience", "Pengalaman", "Experience"],
    ["school", "Pendidikan", "Education"],
    ["skills", "Keahlian", "Skills"],
    ["extra", "Sertifikasi & proyek", "Certifications & projects"],
  ]) {
    if (!d[k]) continue;
    y -= 14;
    if (y < 95) add();
    const title = d.lang === "en" ? en : id;
    if (d.theme === "Modern")
      page.drawRectangle({
        x: 40,
        y: y - 2,
        width: 4,
        height: 14,
        color: accent,
      });
    else if (d.theme !== "Minimal")
      page.drawLine({
        start: { x: 50, y: y - 4 },
        end: { x: 545, y: y - 4 },
        thickness: 0.6,
        color: accent,
      });
    write(
      d.theme === "Minimal" ? title.toUpperCase() : title,
      bold,
      13,
      accent,
    );
    y -= 4;
    write(d[k]);
  }
  return pdf.save();
}
