/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { themes, wedding, type Fields } from "./core";
export function asset(key: string) {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    "/storage/v1/object/public/cv_media/" +
    key
  );
}
export function Sprig() {
  return (
    <svg
      aria-hidden
      className="sprig"
      viewBox="0 0 180 200"
      fill="currentColor"
    >
      <path
        d="M3 198 Q23 49 169 12 M18 134 Q50 101 131 94 M53 72 Q58 44 45 7"
        stroke="currentColor"
        fill="none"
      />
      {[
        [18, 136, -22],
        [27, 109, -35],
        [43, 85, -16],
        [62, 65, 2],
        [89, 45, 18],
        [112, 33, 36],
        [140, 21, 64],
        [45, 114, 64],
        [72, 104, 105],
        [96, 98, 59],
        [122, 95, 81],
        [54, 51, -45],
        [52, 32, -5],
        [33, 99, 107],
        [67, 61, 94],
        [100, 39, 102],
      ].map(([x, y, r], i) => (
        <path
          key={i}
          transform={"translate(" + x + " " + y + ") rotate(" + r + ")"}
          opacity={0.38 + (i % 4) * 0.14}
          d="M0 0Q-17 -23 0 -47 Q15 -20 0 0"
        />
      ))}
    </svg>
  );
}
function Clock({ date }: { date: number }) {
  const [now, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((date - now) / 1000));
  return now ? (
    <strong>
      {s
        ? Math.floor(s / 86400) +
          " hari · " +
          (Math.floor(s / 3600) % 24) +
          " jam · " +
          (Math.floor(s / 60) % 60) +
          " menit · " +
          (s % 60) +
          " detik"
        : "Hari yang kami nantikan telah tiba"}
    </strong>
  ) : null;
}
export function Preview({
  d,
  guest = "",
  paid = false,
}: {
  d: Fields;
  guest?: string;
  paid?: boolean;
}) {
  const i = themes.indexOf(d.theme);
  const en = d.lang === "en";
  if (!wedding)
    return (
      <article className={"cv t" + i}>
        <h2>{d.name || (en ? "Full name" : "Nama lengkap")}</h2>
        {!paid &&
          !d.intro &&
          !d.experience &&
          !d.school &&
          !d.skills &&
          !d.extra && (
            <div className="hint">
              {en
                ? "Your CV takes shape here as you fill in each section."
                : "Isi bagian profil, pengalaman, atau pendidikan untuk melihat susunan CV di sini."}
            </div>
          )}
        <b>{d.role}</b>
        <p>{d.contact}</p>
        {[
          ["intro", "Profil", "Summary"],
          ["experience", "Pengalaman", "Experience"],
          ["school", "Pendidikan", "Education"],
          ["skills", "Keahlian", "Skills"],
          ["extra", "Sertifikasi & proyek", "Certifications & projects"],
        ].map(
          ([key, id, eng]) =>
            d[key] && (
              <section key={key}>
                <h3>{en ? eng : id}</h3>
                <p>{d[key]}</p>
              </section>
            ),
        )}
        {!paid && <small>{en ? "Preview" : "Pratinjau"} · KarirReady</small>}
      </article>
    );
  const date = Date.parse(d.date + ":00" + d.zone);
  return (
    <article className={"invite t" + i}>
      <Sprig />
      <small>Undangan pernikahan</small>
      <h2>
        {d.name || "Mempelai"}
        <em> & </em>
        {d.partner || "Pasangan"}
      </h2>
      {guest && (
        <p>
          Kepada Yth.
          <br />
          <b>{guest}</b>
        </p>
      )}
      <p>{d.intro}</p>
      {Number.isFinite(date) && (
        <>
          <h3>
            {new Date(d.date).toLocaleDateString("id-ID", {
              dateStyle: "full",
            })}
          </h3>
          <p>
            {d.date.slice(11)}{" "}
            {d.zone === "+07:00" ? "WIB" : d.zone === "+08:00" ? "WITA" : "WIT"}
          </p>
          <Clock date={date} />
        </>
      )}
      {d.place && (
        <>
          <p>{d.place}</p>
          <a
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(d.place)
            }
          >
            Buka Google Maps ↗
          </a>
        </>
      )}
      {d.music && <audio controls src={asset(d.music)} />}
      <div className="grid grid-cols-2 gap-2">
        {d.photos
          ?.split(",")
          .filter(Boolean)
          .map((x) => (
            <img key={x} alt="Galeri pernikahan" src={asset(x)} />
          ))}
      </div>
      {d.gift && (
        <p>
          Amplop digital
          <br />
          {d.gift}
        </p>
      )}
    </article>
  );
}
