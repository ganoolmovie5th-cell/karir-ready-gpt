import { wedding, themes } from "./core";
import { Sprig } from "./preview";
export function Hero({
  choose,
  price,
  en,
}: {
  choose: (n: number) => void;
  price: string;
  en: boolean;
}) {
  return (
    <>
      <div className="hero">
        <div>
          <small>
            {wedding
              ? "UNDANGAN PERNIKAHAN DIGITAL"
              : en
                ? "ATS-FRIENDLY CV BUILDER"
                : "PEMBUAT CV RAMAH ATS"}
          </small>
          <h1>
            {wedding ? (
              <>
                Satu janji,
                <br />
                <i>seribu cerita.</i>
              </>
            ) : en ? (
              <>
                Your next role
                <br />
                <i>starts here.</i>
              </>
            ) : (
              <>
                CV yang siap
                <br />
                <i>buka peluang.</i>
              </>
            )}
          </h1>
          <p>
            {wedding
              ? "Bagikan hari bahagia lewat undangan personal. Satukan galeri, peta lokasi, dan konfirmasi kehadiran dalam satu tautan."
              : en
                ? "Write your CV, check job keywords and export a clean text PDF."
                : "Susun CV, cek kata kunci lowongan, dan unduh PDF yang mudah dibaca sistem rekrutmen."}
          </p>
          <button onClick={() => choose(0)}>
            {wedding ? "Buat undangan" : en ? "Build my CV" : "Buat CV saya"}　→
          </button>
          <p className="text-sm">
            {price}{" "}
            {wedding ? "/ undangan" : en ? "/ premium CV" : "/ CV premium"}
          </p>
        </div>
        <div className="art" aria-hidden>
          {wedding ? (
            <>
              <div className="envelope" />
              <div className="card">
                <Sprig />
                <small>THE WEDDING OF</small>
                <h2>
                  Aruna
                  <br />
                  <i>&</i>
                  <br />
                  Bima
                </h2>
                <small>12　·　12　·　2027</small>
                <Sprig />
              </div>
              <div className="seal">J</div>
            </>
          ) : (
            <>
              <div className="paper">
                <strong>Aditya Putra</strong>
                <p>Product Designer</p>
                {["Summary", "Experience", "Education", "Skills"].map((x) => (
                  <div key={x}>
                    <b>{x}</b>
                    <hr />
                    <hr />
                    <hr />
                  </div>
                ))}
              </div>
              <div className="badge">
                <span>✓</span> {en ? "Single column" : "Satu kolom"}
              </div>
              <div className="pdf">PDF ↗</div>
            </>
          )}
        </div>
      </div>
      <section id="templates">
        <small>{en ? "CHOOSE A TEMPLATE" : "PILIH TEMPLATE"}</small>
        <div className="tiles">
          {themes.map((x, i) => (
            <button className={"t" + i} key={x} onClick={() => choose(i)}>
              <span>{wedding ? "A & B" : "Aa"}</span>
              {x}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
