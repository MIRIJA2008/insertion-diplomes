import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Candidature, type Offre } from "../../api";
import { useAuth } from "../../auth";
import { useI18n } from "../../i18n";

interface MesOffres extends Array<Offre> {}

function initiales(nom: string) {
  return nom.trim().split(/\s+/).map((p) => p[0]?.toUpperCase() ?? "").slice(0, 2).join("") || "?";
}

function ilYA(date: string) {
  const d = new Date(date);
  const jours = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (jours === 0) return "aujourd hui";
  if (jours === 1) return "hier";
  if (jours < 7) return `il y a ${jours} jours`;
  return d.toLocaleDateString("fr-FR");
}

export default function RecruteurAccueil() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [offres, setOffres] = useState<MesOffres | null>(null);
  const [candidatures, setCandidatures] = useState<Candidature[] | null>(null);

  useEffect(() => {
    api<MesOffres>("/offres/recruteur/mes-offres").then(setOffres).catch(() => setOffres([]));
    api<Candidature[]>("/recruteur/candidatures").then(setCandidatures).catch(() => setCandidatures([]));
  }, []);

  const nbOffresActives = offres?.filter((o) => o.statut !== "CLOTUREE").length ?? 0;
  const nbCandidatures = candidatures?.length ?? 0;
  const nbEnAttente = candidatures?.filter((c) => c.statut === "ENVOYEE" || c.statut === "VUE").length ?? 0;
  const nbAcceptees = candidatures?.filter((c) => c.statut === "ACCEPTEE").length ?? 0;

  const dernieres = (candidatures ?? []).slice(0, 5);

  return (
    <div>
      <div className="rec-hero">
        <h1>Bonjour {user?.nom?.split(" ")[0] ?? ""}, bienvenue dans votre espace recruteur</h1>
        <p>{t("rec.welcomeText")}</p>
        <div className="rec-hero-actions">
          <Link to="/recruteur/offres" className="pf-btn pf-btn-primary">{t("nav.myOffers")}</Link>
          <Link to="/recruteur/candidatures" className="pf-btn">{t("nav.received")}</Link>
          <Link to="/recruteur/organisme" className="pf-btn pf-btn-ghost">{t("nav.organization")}</Link>
        </div>
      </div>

      <div className="rec-stats">
        <div className="rec-stat">
          <div className="rec-stat-label">{t("home.statsOffers")}</div>
          <div className="rec-stat-value">{nbOffresActives}</div>
          <div className="rec-stat-hint">sur {offres?.length ?? 0} publiees</div>
        </div>
        <div className="rec-stat">
          <div className="rec-stat-label">{t("nav.received")}</div>
          <div className="rec-stat-value">{nbCandidatures}</div>
          <div className="rec-stat-hint">{t("rec.hintAll")}</div>
        </div>
        <div className="rec-stat">
          <div className="rec-stat-label">{t("track.pending")}</div>
          <div className="rec-stat-value">{nbEnAttente}</div>
          <div className="rec-stat-hint">{t("rec.hintToDo")}</div>
        </div>
        <div className="rec-stat">
          <div className="rec-stat-label">{t("track.accepted")}</div>
          <div className="rec-stat-value">{nbAcceptees}</div>
          <div className="rec-stat-hint">{t("rec.hintHired")}</div>
        </div>
      </div>

      <div className="rec-section-title">
        <h2>{t("rec.latest")}</h2>
        <Link to="/recruteur/candidatures">{t("common.seeAll")} &rarr;</Link>
      </div>

      {candidatures === null && <p className="muted">{t("common.loading")}</p>}
      {candidatures !== null && candidatures.length === 0 && (
        <div className="pf-empty">
          <h3>{t("track.none")}</h3>
          <p>{t("rec.noAppText")}</p>
          <Link to="/recruteur/offres" className="pf-btn pf-btn-primary">{t("rec.createOffer")}</Link>
        </div>
      )}
      {dernieres.length > 0 && (
        <div className="rec-list">
          {dernieres.map((c) => (
            <Link key={c.id} to={`/recruteur/candidat/${c.candidat?.id ?? 0}`} className="rec-item">
              <div className="rec-avatar">{initiales(c.candidat?.nom ?? "Candidat")}</div>
              <div className="rec-item-body">
                <div className="rec-item-title">{c.candidat?.nom ?? "Candidat"}</div>
                <div className="rec-item-meta">
                  {c.offre.titre} - statut {c.statut}
                </div>
              </div>
              <div className="rec-item-time">{ilYA(c.dateEnvoi)}</div>
            </Link>
          ))}
        </div>
      )}

      <div className="rec-section-title">
        <h2>{t("rec.recentOffers")}</h2>
        <Link to="/recruteur/offres">{t("rec.manage")} &rarr;</Link>
      </div>

      {offres === null && <p className="muted">{t("common.loading")}</p>}
      {offres !== null && offres.length === 0 && (
        <p className="empty">{t("rec.noOffers")}</p>
      )}
      {offres !== null && offres.length > 0 && (
        <div className="rec-list">
          {offres.slice(0, 5).map((o) => (
            <div key={o.id} className="rec-item">
              <div className="rec-avatar">{o.titre.slice(0, 2).toUpperCase()}</div>
              <div className="rec-item-body">
                <div className="rec-item-title">{o.titre}</div>
                <div className="rec-item-meta">
                  {o.typeContrat ?? "-"} - {o.lieu} - {o.nbCandidatures} candidature{o.nbCandidatures > 1 ? "s" : ""}
                </div>
              </div>
              <div className="rec-item-time">
                {o.statut === "CLOTUREE" ? "Cloturee" : "Ouverte"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}