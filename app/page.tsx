/* eslint-disable @next/next/no-img-element */
"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { Input } from "@/components/ui/input";
import { brand, wedding, themes, score, type Fields } from "./core";
import { parseVouchers } from "./vouchers";
import { Hero, Mark } from "./hero";
import { asset, Preview } from "./preview";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const auth = url && key ? createClient(url, key).auth : null;
type Doc = {
  id: string;
  slug: string;
  data: Fields;
  status: string;
  amount: number;
};
type Config = {
  price: number;
  qr: string;
  bank: string;
  vouchers: Record<string, number>;
};
type Home = Config & { docs: Doc[]; admin: boolean };
type Guest = { name: string; coming: boolean; message: string };
type Portal = { data: Fields; replies: Guest[] };
type Admin = {
  config: Config;
  sales: { count: number; total: number };
  orders: (Doc & { owner: string; created: string; voucher: string })[];
};
const money = (n: number) => "Rp" + n.toLocaleString("id-ID");
const blank = { theme: themes[0], zone: "+07:00", lang: "id" };
async function api<T>(action: string, payload: object = {}): Promise<T> {
  const token = (await auth?.getSession())?.data.session?.access_token;
  const r = await fetch("/api", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify({ action, ...payload }),
  });
  const body = await r.json();
  if (!r.ok) throw Error(body.error);
  return body;
}
async function upload(file: File, kind: string) {
  if (!file || file.size > 3000000) throw Error("File max 3 MB");
  const data = await new Promise<string>((resolve, reject) => {
    const f = new FileReader();
    f.onload = () => resolve(String(f.result).split(",")[1]);
    f.onerror = reject;
    f.readAsDataURL(file);
  });
  return (await api<{ path: string }>("upload", { kind, file: data })).path;
}
export default function Page() {
  const [view, show] = useState("hero"),
    [busy, setBusy] = useState(false),
    [msg, say] = useState("");
  const [home, setHome] = useState<Home>(),
    [price, setPrice] = useState(wedding ? 99000 : 29000);
  const [d, set] = useState<Fields>(blank),
    [id, select] = useState(""),
    [slug, path] = useState(""),
    [guest, personal] = useState("");
  const [portal, publish] = useState<Portal>(),
    [guests, list] = useState<Guest[]>([]);
  const [voucher, coupon] = useState(""),
    [amount, total] = useState(0),
    [proof, receipt] = useState("");
  const [admin, manage] = useState<Admin>(),
    [offset, page] = useState(0),
    [qr, image] = useState("");
  const [origin, host] = useState(""),
    [resume, back] = useState(false),
    [result, suggest] = useState(""),
    [letter, cover] = useState(false);
  const en = d.lang === "en",
    t = (a: string, b: string) => (en ? b : a);
  const [preview, setPreview] = useState(false);
  const statusName = (status: string) =>
    ({
      draft: t("Draf", "Draft"),
      paid: t("Lunas", "Paid"),
      pending: t("Menunggu verifikasi", "Awaiting verification"),
      rejected: t("Bukti ditolak", "Proof rejected"),
    })[status] || status;
  const current = home?.docs.find((x) => x.id === id);
  const link = origin + "/?u=" + slug + "&to=" + encodeURIComponent(guest);
  const analysis = score(
    [d.role, d.intro, d.school, d.skills, d.experience, d.extra].join(" "),
    d.job || "",
  );
  function go(v: string) {
    say("");
    setPreview(false);
    show(v);
    window.scrollTo(0, 0);
  }
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }
  async function refresh() {
    const h = await api<Home>("home");
    setHome(h);
    setPrice(h.price);
    return h;
  }
  useEffect(() => {
    const saved = window.localStorage.getItem("lang");
    queueMicrotask(() => {
      const q = new URLSearchParams(location.search),
        s = q.get("u");
      host(location.origin);
      if (saved === "en") set((v) => ({ ...v, lang: "en" }));
      if (wedding && s) {
        path(s);
        personal(q.get("to")?.slice(0, 100) || "");
        show("guest");
        void run(async () => publish(await api<Portal>("open", { slug: s })));
        return;
      }
      if (auth)
        void run(async () => {
          if ((await auth.getSession()).data.session) await refresh();
          else setPrice((await api<{ price: number }>("price")).price);
        });
    });
  }, []);
  useEffect(() => {
    document.documentElement.lang = d.lang || "id";
    window.localStorage.setItem("lang", d.lang || "id");
  }, [d.lang]);
  function edit(i: number, doc?: Doc) {
    set(doc?.data || { ...blank, lang: d.lang, theme: themes[i] });
    select(doc?.id || "");
    path(doc?.slug || "");
    personal("");
    suggest("");
    go("edit");
  }
  function login(restore: boolean) {
    back(restore);
    go("login");
  }
  function field(k: string, title: string, type = "text") {
    const props = {
      value: d[k] || "",
      placeholder: (
        {
          name: wedding
            ? "Nama panggilan"
            : t(
                "Nama yang digunakan saat melamar",
                "Name used on applications",
              ),
          partner: "Nama panggilan",
          place: "Nama gedung, jalan, dan kota",
          intro: wedding
            ? "Tulis sapaan singkat untuk para tamu"
            : t(
                "Ceritakan bidang keahlian dan pencapaian utamamu.",
                "Summarize your expertise and key achievements.",
              ),
          role: t("Contoh: Analis Data", "Example: Data Analyst"),
          experience: t(
            "Jabatan, perusahaan, periode kerja, lalu hasil yang kamu capai.",
            "Role, company, dates and what you achieved.",
          ),
          school: t(
            "Program studi, institusi, dan tahun kelulusan",
            "Degree, school and graduation year",
          ),
          skills: t(
            "Pisahkan keahlian dengan koma",
            "Separate skills with commas",
          ),
          job: t(
            "Tempel tanggung jawab dan kualifikasi dari iklan lowongan. Bagian ini tidak masuk ke PDF.",
            "Paste the responsibilities and requirements. This text stays out of your PDF.",
          ),
        } as Fields
      )[k],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => set({ ...d, [k]: e.target.value }),
    };
    return (
      <label>
        {title}
        {type === "area" ? (
          <textarea maxLength={12000} {...props} />
        ) : (
          <Input type={type} maxLength={200} {...props} />
        )}
      </label>
    );
  }
  function file(title: string, kind: string, done: (x: string) => void) {
    return (
      <label>
        {title} (≤ 3 MB)
        <Input
          type="file"
          accept={
            kind === "music" ? "audio/mpeg" : "image/png,image/jpeg,image/webp"
          }
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f)
              void run(async () => {
                done(await upload(f, kind));
                say(t("Terunggah", "Uploaded"));
              });
          }}
        />
      </label>
    );
  }
  async function save(pay: boolean) {
    if (!home) return login(true);
    if (
      !d.name?.trim() ||
      (wedding &&
        (!d.partner?.trim() ||
          !d.date ||
          !/^[a-z0-9][a-z0-9-]{2,59}$/.test(slug)))
    )
      throw Error(
        wedding
          ? "Lengkapi kedua nama, waktu dan URL (3–60 huruf kecil, angka atau tanda hubung)"
          : t("Lengkapi nama", "Enter your name"),
      );
    const r = await api<{ id: string }>("save", { id, data: d, slug });
    select(r.id);
    const h = await refresh();
    if (pay) {
      total(h.price);
      coupon("");
      receipt("");
      go("pay");
    } else say(t("Tersimpan", "Saved"));
  }
  async function settings(from = 0) {
    const m = await api<Admin>("admin", { from });
    manage(m);
    image(m.config.qr);
    page(from);
    go("admin");
  }
  function ai(isLetter: boolean) {
    if (!home) return login(true);
    void run(async () => {
      const input = wedding
        ? {
            name: d.name,
            partner: d.partner,
            place: d.place,
            date: d.date,
            intro: d.intro,
          }
        : {
            role: d.role,
            name: d.name,
            experience: d.experience,
            skills: d.skills,
            summary: d.intro,
            job: d.job,
            education: d.school,
          };
      const r = await api<{ result: string }>("ai", {
        input: JSON.stringify(input),
        letter: isLetter,
        en,
      });
      cover(isLetter);
      suggest(r.result);
    });
  }
  const notice =
    busy || msg ? (
      <button role="status" className="notice" onClick={() => say("")}>
        {busy ? "…" : msg + " ×"}
      </button>
    ) : null;
  if (view === "guest")
    return (
      <main className="max-w-2xl!">
        {notice}
        {portal ? (
          <>
            <Preview d={portal.data} guest={guest} />
            <form
              className="panel"
              onSubmit={(e) => {
                e.preventDefault();
                const f = e.currentTarget,
                  b = new FormData(f);
                void run(async () => {
                  publish(
                    await api<Portal>("reply", {
                      slug,
                      name: b.get("name"),
                      coming: b.get("coming") === "yes",
                      message: b.get("message"),
                    }),
                  );
                  f.reset();
                  say("Terima kasih atas konfirmasinya");
                });
              }}
            >
              <h2>Konfirmasi kehadiran</h2>
              <p>Kabari kami apakah kamu bisa hadir di hari pernikahan kami.</p>
              <Input
                placeholder="Nama"
                name="name"
                defaultValue={guest}
                required
                maxLength={90}
              />
              <select name="coming">
                <option value="yes">Hadir</option>
                <option value="no">Tidak hadir</option>
              </select>
              <textarea
                name="message"
                maxLength={600}
                placeholder="Tulis ucapan untuk kedua mempelai (terlihat oleh tamu lain)"
              />
              <button disabled={busy}>Kirim konfirmasi</button>
            </form>
            <section className="panel">
              <h2>Ucapan untuk mempelai</h2>
              {!portal.replies.length && (
                <p>Jadilah yang pertama menyampaikan doa dan ucapan.</p>
              )}
              {portal.replies.map((x, i) => (
                <p key={i}>
                  <b>{x.name}</b> · {x.message}
                </p>
              ))}
            </section>
          </>
        ) : (
          <p>{busy ? "Memuat…" : "Undangan belum tersedia"}</p>
        )}
      </main>
    );
  return (
    <main>
      {notice}
      <header id="top">
        <button
          className="logo quiet"
          onClick={(e) => {
            e.preventDefault();
            go("hero");
          }}
        >
          <Mark />
          {brand}
        </button>
        {view === "hero" && (
          <div className="links">
            <a href="#templates">{t("Desain", "Designs")}</a>
            <a href="#steps">{t("Cara kerja", "How it works")}</a>
            <a href="#price">{t("Harga", "Pricing")}</a>
          </div>
        )}
        <nav>
          {!wedding && (
            <button
              className="quiet"
              onClick={() => set({ ...d, lang: en ? "id" : "en" })}
            >
              {en ? "ID" : "EN"}
            </button>
          )}
          {home ? (
            <>
              <button
                className="quiet"
                onClick={() =>
                  run(async () => {
                    await refresh();
                    go("home");
                  })
                }
              >
                {wedding ? "Undangan saya" : t("CV saya", "My CVs")}
              </button>
              {home.admin && (
                <button onClick={() => run(() => settings())}>Admin</button>
              )}
              <button
                className="quiet"
                onClick={() =>
                  run(async () => {
                    await auth?.signOut({ scope: "local" });
                    location.replace("/");
                  })
                }
              >
                {t("Keluar", "Sign out")}
              </button>
            </>
          ) : (
            <button onClick={() => login(view === "edit")}>
              {t("Masuk", "Sign in")}
            </button>
          )}
        </nav>
      </header>
      <fieldset disabled={busy} className="min-w-0">
        {view === "hero" && (
          <Hero choose={(i) => edit(i)} price={money(price)} en={en} />
        )}
        {view === "login" && (
          <form
            className="panel account max-w-md mx-auto"
            onSubmit={(e) => {
              e.preventDefault();
              const b = new FormData(
                e.currentTarget,
                (e.nativeEvent as SubmitEvent).submitter,
              );
              void run(async () => {
                if (!auth) throw Error("Supabase belum dikonfigurasi");
                const creds = {
                  email: String(b.get("email")),
                  password: String(b.get("password")),
                };
                const r = b.get("signup")
                  ? await auth.signUp({
                      ...creds,
                      options: { emailRedirectTo: location.origin + "/" },
                    })
                  : await auth.signInWithPassword(creds);
                if (r.error) throw r.error;
                if (!r.data.session)
                  return say(
                    t("Cek email untuk konfirmasi", "Check your email"),
                  );
                await refresh();
                go(resume ? "edit" : "home");
              });
            }}
          >
            <small>{brand}</small>
            <h2>{t("Masuk atau daftar", "Sign in or create an account")}</h2>
            <p>
              {t(
                "Satu akun untuk JanjiKita dan KarirReady. Gunakan email dan kata sandi yang sama di kedua situs.",
                "One account works on both JanjiKita and KarirReady. Use the same email and password on either site.",
              )}
            </p>
            <label>
              Email
              <Input name="email" type="email" required />
            </label>
            <label>
              {t(
                "Kata sandi (minimal 8 karakter)",
                "Password (at least 8 characters)",
              )}
              <Input name="password" type="password" required minLength={8} />
            </label>
            <button>{t("Masuk", "Sign in")}</button>
            <button className="quiet" name="signup" value="1">
              {t("Belum punya akun? Daftar", "Create an account")}
            </button>
          </form>
        )}
        {view === "home" && home && (
          <>
            <div className="row dashboardTitle">
              <h2>{wedding ? "Undangan saya" : t("CV saya", "My CVs")}</h2>
              <button onClick={() => edit(0)}>
                + {wedding ? "Buat undangan" : t("Buat CV", "New CV")}
              </button>
            </div>
            {!home.docs.length && (
              <div className="empty">
                <h3>
                  {wedding
                    ? "Belum ada undangan"
                    : t("Belum ada CV", "No CVs yet")}
                </h3>
                <p>
                  {t(
                    "Pilih desain untuk memulai draf pertama. Draf yang kamu simpan akan muncul di sini.",
                    "Choose a design to get started. Saved drafts will appear here.",
                  )}
                </p>
                <button className="quiet" onClick={() => go("hero")}>
                  {t("Lihat desain", "Explore designs")}
                </button>
              </div>
            )}
            {home.docs.map((x) => (
              <div key={x.id} className="panel document">
                <div>
                  <h3>
                    {x.data.name}
                    {wedding ? " & " + x.data.partner : ""} · {x.data.theme}
                  </h3>
                  <p>
                    {x.slug || x.data.role}{" "}
                    <span className={"pill " + x.status}>
                      {statusName(x.status)}
                    </span>{" "}
                    {x.amount ? money(x.amount) : ""}
                  </p>
                </div>
                <div className="row">
                  <button onClick={() => edit(0, x)}>
                    {x.status === "paid"
                      ? wedding
                        ? "Edit dan bagikan"
                        : t("Edit dan unduh", "Edit and download")
                      : t("Buka editor", "Open editor")}
                  </button>
                  {wedding && (
                    <button
                      onClick={() =>
                        run(async () => {
                          list(
                            (
                              await api<{ guests: Guest[] }>("guests", {
                                id: x.id,
                              })
                            ).guests,
                          );
                          go("guests");
                        })
                      }
                    >
                      RSVP
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
        {view === "guests" && (
          <div className="panel">
            <h2>
              Hadir {guests.filter((x) => x.coming).length} / {guests.length}
            </h2>
            {guests.map((x, i) => (
              <p key={i}>
                {x.name} · {x.coming ? "Hadir" : "Tidak hadir"} · {x.message}
              </p>
            ))}
          </div>
        )}
        {view === "edit" && (
          <div className={preview ? "split showPreview" : "split"}>
            <div className="toolbar">
              {[false, true].map((mode) => (
                <button
                  key={String(mode)}
                  aria-pressed={preview === mode}
                  className={preview === mode ? "" : "quiet"}
                  onClick={() => {
                    setPreview(mode);
                    window.scrollTo(0, 0);
                  }}
                >
                  {mode ? t("Pratinjau", "Preview") : "Editor"}
                </button>
              ))}
            </div>
            <div className="panel controls">
              <h2>
                {wedding
                  ? "Undangan kalian"
                  : t("Susun CV kamu", "Build your CV")}
              </h2>
              <label>
                {t("Desain", "Layout")}
                <select
                  value={d.theme}
                  onChange={(e) => set({ ...d, theme: e.target.value })}
                >
                  {themes.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              {field(
                "name",
                wedding ? "Mempelai pertama" : t("Nama lengkap", "Full name"),
              )}
              {wedding ? (
                <>
                  {field("partner", "Mempelai kedua")}
                  <label>
                    URL · /?u=
                    <Input
                      value={slug}
                      placeholder="nama-pasangan"
                      onChange={(e) => path(e.target.value.toLowerCase())}
                    />
                  </label>
                  {field("date", "Tanggal dan waktu", "datetime-local")}
                  <select
                    aria-label="Zona"
                    value={d.zone}
                    onChange={(e) => set({ ...d, zone: e.target.value })}
                  >
                    <option value="+07:00">WIB</option>
                    <option value="+08:00">WITA</option>
                    <option value="+09:00">WIT</option>
                  </select>
                  {field("place", "Nama tempat dan alamat acara")}
                  {field("intro", "Pembuka", "area")}
                  {field(
                    "gift",
                    "Amplop digital · bank, nomor rekening, dan nama penerima",
                    "area",
                  )}
                  {home ? (
                    <>
                      <p>
                        Siapa pun yang memiliki tautan file dapat membuka foto
                        dan musik yang kamu unggah.
                      </p>
                      {file("Galeri · tambah foto", "photo", (x) =>
                        set({
                          ...d,
                          photos: [d.photos, x].filter(Boolean).join(","),
                        }),
                      )}
                      {file("Musik MP3", "music", (x) =>
                        set({ ...d, music: x }),
                      )}
                      <button
                        className="quiet"
                        onClick={() => set({ ...d, music: "", photos: "" })}
                      >
                        Hapus foto dan musik dari undangan
                      </button>
                    </>
                  ) : (
                    <button onClick={() => login(true)}>
                      Masuk untuk menambahkan foto dan musik
                    </button>
                  )}
                </>
              ) : (
                <>
                  {field("role", t("Posisi yang dilamar", "Target role"))}
                  {field(
                    "contact",
                    t("Email, telepon, dan kota", "Email, phone and city"),
                  )}
                  {field(
                    "intro",
                    t("Ringkasan profil", "Professional summary"),
                    "area",
                  )}
                  {field(
                    "experience",
                    t("Pengalaman kerja", "Experience"),
                    "area",
                  )}
                  {field("school", t("Pendidikan", "Education"), "area")}
                  {field("skills", t("Keahlian", "Skills"), "area")}
                  {field(
                    "extra",
                    t("Sertifikasi & proyek", "Certifications & projects"),
                    "area",
                  )}
                  <small className="sectionName">
                    {t("Cek kata kunci ATS", "ATS keyword check")}
                  </small>
                  {field(
                    "job",
                    t("Deskripsi lowongan", "Job description"),
                    "area",
                  )}
                  <div className="ats">
                    <h3>
                      {analysis.percent === null
                        ? t("Cek kecocokan CV", "Check your CV")
                        : t("Kecocokan kata kunci", "Keyword match") +
                          " · " +
                          analysis.percent +
                          "%"}
                    </h3>
                    {analysis.percent !== null && (
                      <progress
                        aria-label={t("Kecocokan", "Match")}
                        max="100"
                        value={analysis.percent}
                      />
                    )}
                    <p>
                      {analysis.percent === null
                        ? t(
                            "Tempel deskripsi lowongan di atas untuk membandingkan kata kuncinya dengan isi CV.",
                            "Paste a job description above to compare its keywords with your CV.",
                          )
                        : analysis.missing.length
                          ? t("Belum ada di CV", "Missing from your CV") +
                            " — " +
                            analysis.missing.join(", ")
                          : t(
                              "Semua kata kunci ditemukan di CV.",
                              "All keywords appear in your CV.",
                            )}
                    </p>
                    <p>
                      {t(
                        "Persentase ini hanya mengukur kecocokan kata, bukan peluang lolos seleksi.",
                        "This measures keyword overlap, not your chances of getting hired.",
                      )}
                    </p>
                  </div>
                </>
              )}
              <small className="sectionName">
                {t("Bantuan AI", "AI writing tools")}
              </small>
              <p className="text-xs">
                {t(
                  "Saat kamu memakai AI, kami mengirim bagian formulir yang diperlukan ke OpenAI. Periksa hasilnya sebelum digunakan.",
                  "AI sends relevant form content to OpenAI.",
                )}
              </p>
              <div className="row">
                <button className="quiet" onClick={() => ai(false)}>
                  ✧{" "}
                  {wedding
                    ? "Tulis pembuka dengan AI"
                    : t("Perbaiki profil", "Improve summary")}
                </button>
                {!wedding && (
                  <button className="quiet" onClick={() => ai(true)}>
                    ✧ {t("Surat lamaran", "Cover letter")}
                  </button>
                )}
              </div>
              {result && (
                <>
                  <textarea
                    value={result}
                    onChange={(e) => suggest(e.target.value)}
                  />
                  <button
                    onClick={() => {
                      set({ ...d, [letter ? "letter" : "intro"]: result });
                      suggest("");
                    }}
                  >
                    {t("Gunakan", "Apply")}
                  </button>
                </>
              )}
              {!wedding &&
                d.letter &&
                field("letter", t("Surat lamaran", "Cover letter"), "area")}
              <div className="row">
                <button onClick={() => run(() => save(false))}>
                  {t("Simpan perubahan", "Save changes")}
                </button>
                {current?.status === "paid" ? (
                  !wedding && (
                    <>
                      <button
                        onClick={() =>
                          run(async () => {
                            await save(false);
                            const { pdf } = await api<{ pdf: string }>("pdf", {
                              id,
                            });
                            const a = document.createElement("a");
                            a.href = "data:application/pdf;base64," + pdf;
                            a.download = "KarirReady.pdf";
                            a.click();
                          })
                        }
                      >
                        {t("Unduh PDF", "Download PDF")}
                      </button>
                      <button onClick={() => window.print()}>
                        {t("Cetak / Simpan PDF", "Print / Save PDF")}
                      </button>
                    </>
                  )
                ) : current?.status === "pending" ? (
                  <p>{t("Menunggu verifikasi", "Pending review")}</p>
                ) : (
                  <button onClick={() => run(() => save(true))}>
                    {t("Lanjut ke pembayaran", "Continue to payment")} ·{" "}
                    {money(price)}
                  </button>
                )}
              </div>
              {wedding &&
                current?.status === "paid" &&
                current.slug === slug && (
                  <>
                    <label>
                      Nama tamu
                      <Input
                        value={guest}
                        onChange={(e) => personal(e.target.value)}
                      />
                    </label>
                    <a href={link} target="_blank" rel="noreferrer">
                      {link}
                    </a>
                    <p>
                      <a
                        href={
                          "https://wa.me/?text=" +
                          encodeURIComponent(
                            "Untuk " +
                              guest +
                              ", kami mengundang Anda ke pernikahan kami. " +
                              link,
                          )
                        }
                      >
                        Kirim lewat WhatsApp
                      </a>
                    </p>
                  </>
                )}
            </div>
            <div
              className={
                current?.status === "paid"
                  ? "previewSide printable"
                  : "previewSide"
              }
            >
              <small>
                {t("Pratinjau", "Live preview")} · {d.theme}
              </small>
              <Preview d={d} paid={current?.status === "paid"} guest={guest} />
            </div>
          </div>
        )}
        {view === "pay" && home && (
          <section className="panel max-w-xl mx-auto">
            <button className="quiet" onClick={() => go("edit")}>
              {t("Kembali ke editor", "Back to editor")}
            </button>
            <small>{t("Total pembayaran", "Amount due")}</small>
            <h2>
              {amount
                ? money(amount)
                : t("Hitung harga sebelum membayar", "Calculate before paying")}
            </h2>
            <label>
              {t("Kode voucher (opsional)", "Voucher code (optional)")}
              <Input
                value={voucher}
                onChange={(e) => {
                  coupon(e.target.value.toUpperCase());
                  total(0);
                }}
              />
            </label>
            <button
              onClick={() =>
                run(async () =>
                  total(
                    (await api<{ amount: number }>("quote", { id, voucher }))
                      .amount,
                  ),
                )
              }
            >
              {t("Terapkan kode", "Apply code")}
            </button>
            {(home.bank || home.qr) && (
              <p>
                {t(
                  "Bayar sesuai total di atas, lalu unggah bukti pembayaran untuk diperiksa admin.",
                  "Pay the amount shown above, then upload your receipt for review.",
                )}
              </p>
            )}
            <p className="wrap">{home.bank}</p>
            {home.qr && <img width="320" alt="QRIS" src={asset(home.qr)} />}
            {!home.qr && !home.bank ? (
              <p>
                {t(
                  "Pembayaran belum tersedia. Draf kamu sudah tersimpan. Silakan kembali nanti.",
                  "Payments are unavailable. Your draft is saved. Please try again later.",
                )}
              </p>
            ) : (
              <>
                {file(
                  t(
                    "Unggah bukti transfer atau pembayaran QRIS",
                    "Upload proof of payment",
                  ),
                  "proof",
                  receipt,
                )}
                <button
                  disabled={!proof || !amount}
                  onClick={() =>
                    run(async () => {
                      await api("checkout", { id, voucher, amount, proof });
                      await refresh();
                      go("home");
                    })
                  }
                >
                  {t("Kirim untuk verifikasi", "Submit for review")}
                </button>
              </>
            )}
          </section>
        )}
        {view === "admin" && admin && (
          <>
            <div className="summary">
              <small>{t("Total penjualan", "Total sales")}</small>
              <h2>{money(admin.sales.total)}</h2>
              <p>
                {admin.sales.count} {t("transaksi lunas", "paid orders")}
              </p>
            </div>
            <form
              key={JSON.stringify(admin.config)}
              className="panel"
              onSubmit={(e) => {
                e.preventDefault();
                const b = new FormData(e.currentTarget);
                void run(async () => {
                  await api("settings", {
                    config: {
                      bank: b.get("bank"),
                      price: Number(b.get("price")),
                      qr,
                      vouchers: parseVouchers(String(b.get("vouchers")), en),
                    },
                  });
                  await refresh();
                  await settings();
                  say(t("Pengaturan disimpan", "Settings saved"));
                });
              }}
            >
              <label>
                {t("Harga (rupiah)", "Price (IDR)")}
                <Input
                  name="price"
                  type="number"
                  defaultValue={admin.config.price}
                />
              </label>
              <label>
                {t(
                  "Nama bank, nomor rekening, dan nama pemilik",
                  "Bank name, account number and holder",
                )}
                <textarea
                  name="bank"
                  maxLength={500}
                  defaultValue={admin.config.bank}
                  placeholder={t(
                    "Informasi ini akan tampil saat pelanggan membayar.",
                    "Customers will see these details at checkout.",
                  )}
                />
              </label>
              <label>
                {t(
                  "Kode voucher dan diskon (%)",
                  "Voucher codes and discounts (%)",
                )}
                <textarea
                  name="vouchers"
                  placeholder={t("Contoh: HEMAT 10", "Example: SAVE 10")}
                  defaultValue={Object.entries(admin.config.vouchers)
                    .map(([code, discount]) => code + " " + discount)
                    .join("\n")}
                />
              </label>
              <p className="text-sm">
                {t(
                  "Tulis satu kode per baris, diikuti spasi dan angka 1–99. Kosongkan untuk menonaktifkan semua voucher.",
                  "Use one code per line followed by a space and a number from 1 to 99. Leave blank to disable all vouchers.",
                )}
              </p>
              {file("QRIS", "qr", image)}
              {qr && (
                <>
                  <img width="160" alt="QRIS" src={asset(qr)} />
                  <button
                    type="button"
                    className="quiet"
                    onClick={() => image("")}
                  >
                    {t(
                      "Hapus QRIS dari halaman pembayaran",
                      "Remove QRIS from checkout",
                    )}
                  </button>
                </>
              )}
              <button>{t("Simpan pengaturan", "Save settings")}</button>
            </form>
            <h3>{t("Riwayat pembayaran", "Payment history")}</h3>
            {!admin.orders.length && (
              <p>
                {t(
                  "Belum ada pembayaran untuk diperiksa.",
                  "No payments to review.",
                )}
              </p>
            )}
            {admin.orders.map((o) => (
              <section key={o.id} className="panel">
                <h3>
                  {money(o.amount)} · {statusName(o.status)} {o.voucher}
                </h3>
                <p>
                  {o.id} · {o.created} · {o.owner}
                </p>
                <div className="row">
                  <button
                    onClick={() =>
                      run(async () => {
                        const r = await api<{ signedUrl: string }>("proof", {
                          id: o.id,
                        });
                        const a = document.createElement("a");
                        a.href = r.signedUrl;
                        a.target = "_blank";
                        a.rel = "noopener noreferrer";
                        a.click();
                      })
                    }
                  >
                    {t("Lihat bukti pembayaran", "View receipt")}
                  </button>
                  {o.status === "pending" &&
                    ["paid", "rejected"].map((status) => (
                      <button
                        key={
                          status === "paid"
                            ? t("Konfirmasi pembayaran", "Confirm payment")
                            : t("Tolak bukti", "Reject proof")
                        }
                        onClick={() =>
                          run(async () => {
                            if (
                              confirm(
                                status === "paid"
                                  ? t(
                                      "Dana sudah masuk dan sesuai dengan tagihan?",
                                      "Have you received the correct amount?",
                                    )
                                  : t(
                                      "Tolak bukti dan minta pelanggan mengunggah ulang?",
                                      "Reject this receipt and request another?",
                                    ),
                              )
                            ) {
                              await api("verify", { id: o.id, status });
                              await settings(offset);
                            }
                          })
                        }
                      >
                        {status === "paid"
                          ? t("Konfirmasi pembayaran", "Confirm payment")
                          : t("Tolak bukti", "Reject proof")}
                      </button>
                    ))}
                </div>
              </section>
            ))}
            <button
              disabled={!offset}
              onClick={() => run(() => settings(offset - 25))}
            >
              {t("Sebelumnya", "Previous")}
            </button>
            <button
              disabled={admin.orders.length < 25}
              onClick={() => run(() => settings(offset + 25))}
            >
              {t("Berikutnya", "Next")}
            </button>
          </>
        )}
      </fieldset>
    </main>
  );
}
