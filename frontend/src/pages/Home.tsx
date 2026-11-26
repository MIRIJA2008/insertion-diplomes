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

export default function Home() {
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

  const stats: [string, number][] = donnees
    ? [
        [t("home.statsGraduates"), donnees.stats.diplomes],
        [t("home.statsOffers"), donnees.stats.offres],
        [t("home.statsOrganizations"), donnees.stats.organismes],
        [t("home.statsFields"), donnees.stats.filieres],
        [t("home.statsCandidates"), donnees.stats.candidats],
      ]
    : [];

  return (
    <main className="home-page">
      <PublicNav />

      <section className="m-hero">
        <div className="m-wrap">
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
      </section>

      <div className="m-wrap m-pull">
        {donnees ? (
          <div className="m-stats">
            {stats.map(([titre, valeur]) => (
              <div className="m-stat" key={titre}>
                <strong>{valeur.toLocaleString("fr-FR")}</strong>
                <span>{titre}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="m-note">{t("home.statsUnavailable")}</p>
        )}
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