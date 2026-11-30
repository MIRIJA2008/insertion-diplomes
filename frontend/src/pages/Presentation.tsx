import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useI18n } from "../i18n";
import PublicNav from "../components/PublicNav";

interface Stats { diplomes: number; offres: number; candidats: number }

const fmt = (n: number | undefined) => (n === undefined ? "—" : n.toLocaleString("fr-FR"));

const PROFILS: [string, string][] = [
  ["lp.pGradTitle", "lp.pGradText"],
  ["lp.pRecTitle", "lp.pRecText"],
  ["lp.pAdminTitle", "lp.pAdminText"],
];
const ATOUTS: [string, string][] = [
  ["lp.surveyTitle", "lp.surveyText"],
  ["lp.commTitle", "lp.commText"],
  ["lp.trustTitle", "lp.trustText"],
  ["lp.langTitle", "lp.langText"],
];
const ETAPES: [string, string][] = [
  ["lp.s1t", "lp.s1"],
  ["lp.s2t", "lp.s2"],
  ["lp.s3t", "lp.s3"],
  ["lp.s4t", "lp.s4"],
];
const OBJECTIFS = ["lp.goal1", "lp.goal2", "lp.goal3"];

export default function Presentation() {
  const { t } = useI18n();
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    api<{ stats: Stats }>("/public/accueil").then((r) => setS(r.stats)).catch(() => setS(null));
  }, []);

  return (
    <main className="home-page">
      <PublicNav />

      <section className="m-hero">
        <div className="m-wrap m-herogrid">
          <div>
            <span className="m-kicker">{t("brand.republic")}</span>
            <h1>{t("lp.heroTitle")}</h1>
            <p>{t("lp.heroText")}</p>
            <div className="m-herobtns">
              <Link className="m-btn-r" to="/inscription">{t("home.ctaRegister")}</Link>
              <Link className="m-btn-o" to="/login">{t("nav.login")}</Link>
            </div>
          </div>
          <div className="m-flag">
            <div className="m-flag-w"><strong>{fmt(s?.diplomes)}</strong><span>{t("home.statsGraduates")}</span></div>
            <div className="m-flag-r"><strong>{fmt(s?.offres)}</strong><span>{t("home.statsOffers")}</span></div>
            <div className="m-flag-g"><strong>{fmt(s?.candidats)}</strong><span>{t("home.statsCandidates")}</span></div>
          </div>
        </div>
      </section>

      <nav className="m-anchors" aria-label="Sections">
        <div className="m-wrap">
          <a href="#ministere">{t("lp.navMinistry")}</a>
          <a href="#projet">{t("lp.navProject")}</a>
          <a href="#etapes">{t("lp.navSteps")}</a>
        </div>
      </nav>

      <div className="m-wrap">
        <section id="ministere" className="m-block">
          <div className="m-sec"><div><span className="m-tag">{t("lp.minKicker")}</span><h2>{t("lp.minTitle")}</h2></div></div>
          <p className="m-lead">{t("lp.minIntro")}</p>
          <div className="m-grid m-g3" style={{ marginTop: 24 }}>
            <article className="card"><h3>{t("lp.minMissionTitle")}</h3><p className="muted">{t("lp.minMissionText")}</p></article>
            <article className="card"><h3>{t("lp.minOrgTitle")}</h3><p className="muted">{t("lp.minOrgText")}</p></article>
            <article className="card"><h3>{t("lp.minPrioTitle")}</h3><p className="muted">{t("lp.minPrioText")}</p></article>
          </div>
          <div className="m-callout">
            <h3>{t("lp.minWhyTitle")}</h3>
            <p>{t("lp.minWhyText")}</p>
          </div>
          <div className="m-links">
            <a className="link-button" href="https://metfp.gov.mg" target="_blank" rel="noopener noreferrer">{t("lp.minLinkSite")}</a>
            <a className="link-button" href="https://metfp.gov.mg/uploads/METFP_PAS_2026_2027.pdf" target="_blank" rel="noopener noreferrer">{t("lp.minLinkPlan")}</a>
          </div>
        </section>

        <section id="projet" className="m-block">
          <div className="m-sec"><div><span className="m-tag">{t("lp.projKicker")}</span><h2>{t("lp.projTitle")}</h2></div></div>
          <p className="m-lead">{t("lp.projIntro")}</p>

          <div className="m-sec"><h2>{t("lp.goalsTitle")}</h2></div>
          <div className="m-goals">
            {OBJECTIFS.map((cle, i) => (
              <div className="m-goal" key={cle}><b>{`0${i + 1}`}</b><p>{t(cle)}</p></div>
            ))}
          </div>

          <div className="m-sec"><h2>{t("lp.profilesTitle")}</h2></div>
          <div className="m-grid m-g3">
            {PROFILS.map(([titre, texte]) => (
              <article className="card" key={titre}><h3>{t(titre)}</h3><p className="muted">{t(texte)}</p></article>
            ))}
          </div>

          <div className="m-sec"><h2>{t("lp.featTitle")}</h2></div>
          <div className="m-grid m-g2">
            {ATOUTS.map(([titre, texte]) => (
              <article className="card" key={titre}><h3>{t(titre)}</h3><p className="muted">{t(texte)}</p></article>
            ))}
          </div>

          <div className="m-grid m-g2" style={{ marginTop: 24 }}>
            <article className="card"><h3>{t("lp.ctxTitle")}</h3><p className="muted">{t("lp.ctxText")}</p></article>
            <article className="card"><h3>{t("lp.techTitle")}</h3><p className="muted">{t("lp.techText")}</p></article>
          </div>
        </section>

        <section id="etapes" className="m-block">
          <div className="m-sec"><h2>{t("lp.stepsTitle")}</h2></div>
          <div className="m-steps">
            {ETAPES.map(([titre, texte], i) => (
              <div className="m-step" key={titre}><b>{`0${i + 1}`}</b><h3>{t(titre)}</h3><p>{t(texte)}</p></div>
            ))}
          </div>
        </section>
      </div>

      <section className="m-ctaband">
        <div className="m-wrap">
          <div><h2>{t("lp.ctaTitle")}</h2><p>{t("lp.ctaText")}</p></div>
          <div className="m-herobtns">
            <Link className="m-btn-r" to="/inscription">{t("home.ctaRegister")}</Link>
            <Link className="m-btn-o" to="/login">{t("nav.login")}</Link>
          </div>
        </div>
      </section>

      <footer className="m-footer">
        <div className="m-wrap m-footgrid">
          <div><strong>{t("brand.title")}</strong><p>{t("home.footerAbout")}</p></div>
          <div>
            <h4>{t("nav.offers")}</h4>
            <p><Link to="/offres">{t("home.ctaSearch")}</Link></p>
            <p><Link to="/inscription">{t("home.ctaRegister")}</Link></p>
          </div>
          <div>
            <h4>{t("common.language")}</h4>
            <p>Français · Malagasy</p>
          </div>
        </div>
        <div className="m-wrap"><p className="m-copy">© {new Date().getFullYear()} {t("brand.title")}</p></div>
      </footer>
    </main>
  );
}