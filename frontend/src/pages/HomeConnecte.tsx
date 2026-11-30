import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, type Offre } from "../api";
import { useI18n } from "../i18n";
import { useAuth } from "../auth";
import OffreCard from "../components/OffreCard";
import PublicNav from "../components/PublicNav";

interface Accueil {
  stats: { diplomes: number; offres: number; organismes: number; filieres: number; candidats: number };
  categories: string[];
  dernieresOffres: Offre[];
}

const fmt = (n: number | undefined) => (n === undefined ? "—" : n.toLocaleString("fr-FR"));

export default function HomeConnecte() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donnees, setDonnees] = useState<Accueil | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    api<Accueil>("/public/accueil").then(setDonnees).catch(() => setDonnees(null));
  }, []);

  const chercher = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/offres?q=${encodeURIComponent(q.trim())}` : "/offres");
  };

  const s = donnees?.stats;

  return (
    <main className="home-page">
      <PublicNav />

      <section className="m-hero">
        <div className="m-wrap m-herogrid">
          <div>
            <span className="m-kicker">{t("brand.republic")}</span>
            <h1>{t("home.heroTitle")}</h1>
            <p>{t("home.heroSubtitle")}</p>
            <form className="m-search" onSubmit={chercher}>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("home.searchPlaceholder")}
                aria-label={t("home.searchPlaceholder")}
              />
              <button type="submit">{t("common.search")}</button>
            </form>
          </div>
          <div className="m-flag">
            <div className="m-flag-w"><strong>{fmt(s?.diplomes)}</strong><span>{t("home.statsGraduates")}</span></div>
            <div className="m-flag-r"><strong>{fmt(s?.offres)}</strong><span>{t("home.statsOffers")}</span></div>
            <div className="m-flag-g"><strong>{fmt(s?.candidats)}</strong><span>{t("home.statsCandidates")}</span></div>
          </div>
        </div>
      </section>

      <div className="m-wrap m-pull">
        <div className="m-strip">
          <div className="m-stat"><strong>{fmt(s?.organismes)}</strong><span>{t("home.statsOrganizations")}</span></div>
          <div className="m-stat"><strong>{fmt(s?.filieres)}</strong><span>{t("home.statsFields")}</span></div>
          <Link className="m-cell m-cell-g" to="/offres">{t("home.ctaSearch")}</Link>
          {!user && <Link className="m-cell m-cell-r" to="/inscription">{t("home.ctaRegister")}</Link>}
        </div>
      </div>

      <div className="m-wrap">
        <div className="m-sec"><h2>{t("home.spacesTitle")}</h2></div>
        <div className="m-grid m-g2">
          <article className="card">
            <span className="m-tag">{t("nav.candidateSpace")}</span>
            <h3>{t("auth.candidate")}</h3>
            <p className="muted">{t("home.candidateText")}</p>
            {!user && <p><Link className="link-button" to="/inscription">{t("home.ctaRegister")}</Link></p>}
          </article>
          <article className="card">
            <span className="m-tag">{t("nav.recruiter")}</span>
            <h3>{t("nav.organization")}</h3>
            <p className="muted">{t("home.recruiterText")}</p>
            {!user && <p><Link className="link-button" to="/inscription">{t("home.ctaRegister")}</Link></p>}
          </article>
        </div>

        <div className="m-sec"><h2>{t("home.servicesTitle")}</h2></div>
        <article className="card"><p style={{ margin: 0 }}>{t("home.servicesText")}</p></article>

        <div className="m-sec">
          <h2>{t("home.latestOffers")}</h2>
          <Link to="/offres">{t("home.ctaSearch")}</Link>
        </div>
        {donnees && donnees.dernieresOffres.length > 0 ? (
          <div className="grille">
            {donnees.dernieresOffres.map((offre) => <OffreCard key={offre.id} offre={offre} />)}
          </div>
        ) : (
          <div className="empty">{t("home.emptyOffers")}</div>
        )}

        {donnees && donnees.categories.length > 0 && (
          <>
            <div className="m-sec"><h2>{t("home.categoriesTitle")}</h2><p>{t("home.categoriesText")}</p></div>
            <div className="m-chips">
              {donnees.categories.map((categorie) => (
                <Link key={categorie} to={`/offres?q=${encodeURIComponent(categorie.replace(/_/g, " "))}`}>
                  {categorie.replace(/_/g, " ")}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      <footer className="m-footer">
        <div className="m-wrap m-footgrid">
          <div><strong>{t("brand.title")}</strong><p>{t("home.footerAbout")}</p></div>
          <div>
            <h4>{t("nav.offers")}</h4>
            <p><Link to="/offres">{t("home.ctaSearch")}</Link></p>
            {!user && <p><Link to="/inscription">{t("home.ctaRegister")}</Link></p>}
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