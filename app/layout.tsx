import "./style.css";
import { brand, wedding } from "./core";
import { Analytics } from "@vercel/analytics/next";
export const metadata = {
  title:
    brand +
    (wedding
      ? " • Undangan Pernikahan Digital"
      : " • CV ATS Indonesia & English"),
  description: wedding
    ? "Rancang undangan pernikahan digital dengan galeri, RSVP dan ucapan tamu."
    : "Buat CV ramah ATS, cocokkan kata kunci lowongan dan simpan sebagai PDF.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={wedding ? "wedding" : "career"}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
