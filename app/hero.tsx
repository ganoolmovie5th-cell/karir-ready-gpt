import { wedding, themes, brand } from "./core";
import { Sprig } from "./preview";

export function Mark() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      {wedding ? (
        <g stroke="currentColor" strokeWidth="1.7">
          <circle cx="14" cy="22" r="11" />
          <circle cx="26" cy="22" r="11" stroke="#ab8243" />
          <path d="m20 2 3 5-3 5-3-5z" fill="#ab8243" stroke="none" />
        </g>
      ) : (
        <>
          <rect width="40" height="40" rx="11" fill="#1954db" />
          <path
            d="M11 29V11m17 0L12 27m8-7 9 9"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M21 10h9v9"
            stroke="#61f0c1"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}
function Resume({ en }: { en: boolean }) {
  return (
    <div className="demo" aria-hidden>
      <div className="sample">
        <div className="sampleHead">
          <strong>Rani Pratama</strong>
          <div>Product Designer · Jakarta</div>
        </div>
        {(en
          ? ["Profile", "Experience", "Skills", "Education"]
          : ["Profil", "Pengalaman", "Keahlian", "Pendidikan"]
        ).map((x, i) => (
          <div key={x}>
            <b>{x}</b>
            {i === 2 ? (
              <p>
                <mark>Figma</mark>　<mark>UX Research</mark>　Prototyping
              </p>
            ) : (
              <>
                {i === 1 && (
                  <p>
                    Product Designer{" "}
                    <span>2023 – {en ? "Present" : "Sekarang"}</span>
                  </p>
                )}
                <hr />
                <hr />
                <hr />
              </>
            )}
          </div>
        ))}
      </div>
      <div className="match">
        <div className="meter">75%</div>
        <div>
          <b>{en ? "Keyword match" : "Kecocokan kata kunci"}</b>
          <p>{en ? "Example · 3 of 4 found" : "Contoh · 3 dari 4 ditemukan"}</p>
        </div>
      </div>
      <div className="download">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          width="18"
        >
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
        </svg>{" "}
        PDF
      </div>
    </div>
  );
}
export function Hero({
  choose,
  price,
  en,
}: {
  choose: (n: number) => void;
  price: string;
  en: boolean;
}) {
  const t = (id: string, eng: string) => (en ? eng : id);
  const steps = wedding
    ? [
        [
          "Pilih desain",
          "Coba salah satu dari sepuluh tema. Kamu bisa mengganti desain tanpa mengetik ulang detail acara.",
        ],
        [
          "Isi detail acara",
          "Tambahkan jadwal, lokasi, foto, dan musik. Lihat perubahan langsung di pratinjau.",
        ],
        [
          "Bagikan undangan",
          "Setelah pembayaran dikonfirmasi, tulis nama tamu dan kirim tautannya lewat WhatsApp. Pantau kehadiran di dasbor.",
        ],
      ]
    : en
      ? [
          [
            "Choose a layout",
            "Pick a single-column template. Switch layouts at any time without retyping your details.",
          ],
          [
            "Match the job",
            "Paste a job description to find missing keywords. Include only skills and experience you actually have.",
          ],
          [
            "Save as PDF",
            "After payment verification, download a PDF with selectable text or print it from your browser.",
          ],
        ]
      : [
          [
            "Pilih desain CV",
            "Mulai dari salah satu dari lima desain satu kolom. Ganti desain kapan saja tanpa mengetik ulang.",
          ],
          [
            "Sesuaikan dengan lowongan",
            "Tempel deskripsi pekerjaan untuk melihat kata kunci yang belum ada. Tambahkan hanya yang sesuai dengan pengalamanmu.",
          ],
          [
            "Unduh PDF",
            "Setelah pembayaran dikonfirmasi, unduh CV dengan teks yang bisa disalin atau cetak langsung dari browser.",
          ],
        ];
  const action = wedding ? "Buat undangan" : t("Mulai buat CV", "Build my CV");
  return (
    <>
      <section className="hero">
        <div className="pitch">
          <small>
            {wedding
              ? "Undangan pernikahan digital"
              : t("Pembuat CV ramah ATS", "ATS-friendly CV builder")}
          </small>
          <h1>
            {wedding ? (
              <>
                Hari bahagia,
                <br />
                <i>cerita kalian.</i>
              </>
            ) : en ? (
              <>
                Tailor your CV
                <br />
                <i>to the job.</i>
              </>
            ) : (
              <>
                Sesuaikan CV
                <br />
                <i>dengan posisi.</i>
              </>
            )}
          </h1>
          <p>
            {wedding
              ? "Sapa setiap tamu dengan namanya. Kirim undangan lewat WhatsApp dan lihat siapa saja yang akan hadir."
              : t(
                  "Cocokkan kata kunci dengan lowongan, rapikan pengalaman kerja, dan unduh CV satu kolom dalam format PDF.",
                  "Write a single-column CV, compare it with the job description and download a PDF with selectable text.",
                )}
          </p>
          <div className="row">
            <button onClick={() => choose(0)}>
              {action} <span aria-hidden>→</span>
            </button>
            <a href="#templates">{t("Lihat desain", "Explore designs")}</a>
          </div>
          <div className="cost">
            <b>{price}</b>{" "}
            {wedding
              ? "per undangan · Bayar saat siap terbit"
              : t(
                  "per CV · Bayar saat siap mengunduh",
                  "per CV · Pay when you’re ready to download",
                )}
          </div>
        </div>
        {wedding ? (
          <div
            className="photo"
            role="img"
            aria-label="Contoh undangan Aruna dan Bima di atas amplop hijau sage"
          >
            <span>Aruna &amp; Bima</span>
          </div>
        ) : (
          <Resume en={en} />
        )}
      </section>
      <section id="templates" className="gallery">
        <small>
          {wedding ? "Koleksi undangan" : t("Koleksi CV", "CV collection")}
        </small>
        <h2>
          {wedding
            ? "Pilih desain yang terasa seperti kalian"
            : t("Pilih tampilan CV kamu", "Choose your CV layout")}
        </h2>
        <div className="tiles">
          {themes.map((x, i) => (
            <button
              className={"t" + i}
              key={x}
              onClick={() => choose(i)}
              aria-label={t("Pilih ", "Choose ") + x}
            >
              <div className="mini" aria-hidden>
                {wedding ? (
                  <>
                    <Sprig />
                    <span>
                      Aruna <em>&amp;</em> Bima
                    </span>
                    <small>12 · 12 · 2027</small>
                  </>
                ) : (
                  <div>
                    <b>Rani Pratama</b>
                    <p>Product Designer</p>
                    <hr />
                    <hr />
                    <hr />
                    <strong>{t("Pengalaman", "Experience")}</strong>
                    <hr />
                    <hr />
                    <hr />
                  </div>
                )}
              </div>
              <div className="caption">
                {x}
                <span>↗</span>
              </div>
            </button>
          ))}
        </div>
      </section>
      <section id="steps">
        <small>{t("Cara kerja", "How it works")}</small>
        <h2>
          {wedding
            ? "Dari desain hingga hari pernikahan"
            : t(
                "Dari draf hingga siap dikirim",
                "From first draft to final PDF",
              )}
        </h2>
        <div className="steps">
          {steps.map(([title, body], idx) => (
            <div key={title}>
              <i>0{idx + 1}</i>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="price">
        <div>
          <small>{t("Harga", "Pricing")}</small>
          <h2>
            {price}{" "}
            <span>
              {wedding ? "per undangan" : t("per CV premium", "per premium CV")}
            </span>
          </h2>
          <p>
            {wedding
              ? "Coba desain gratis. Pembayaran satu kali membuka tautan undangan, RSVP, dan buku ucapan."
              : t(
                  "Buat draf dan cek kata kunci secara gratis. Bayar satu kali untuk mengunduh PDF dari CV ini.",
                  "Draft and compare keywords for free. Pay once to download this CV as a PDF.",
                )}
          </p>
        </div>
        <button onClick={() => choose(0)}>{action} →</button>
      </section>
      <footer>
        <b>{brand}</b>
        <a href="#top">{t("Kembali ke atas", "Back to top")} ↑</a>
      </footer>
    </>
  );
}
