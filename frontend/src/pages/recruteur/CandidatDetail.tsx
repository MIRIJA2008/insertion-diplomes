import { useI18n } from "../../i18n";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, apiBlob, telechargerBlob } from "../../api";

interface ProfilDetail {
  utilisateur: { id: number; nom: string; email: string };
  profil: {
    niveauEtudes: string | null;
    filiere: { code: string; intitule: string } | null;
    etablissement: string | null;
    diplomes: string[];
    competences: string[];
    experience: string | null;
    aCv: boolean;
    cvNom: string | null;
    aPhoto: boolean;
  };
}

function initiales(nom: string) {
  return nom.trim().split(/\s+/).map((p) => p[0]?.toUpperCase() ?? "").slice(0, 2).join("") || "?";
}

export default function RecruteurCandidatDetail() {
  const { t } = useI18n();
  const { id } = useParams();
  const [data, setData] = useState<ProfilDetail | null>(null);
  const [erreur, setErreur] = useState("");
  const [cvDownloading, setCvDownloading] = useState(false);
  const [cvErreur, setCvErreur] = useState("");

  useEffect(() => {
    // Utilisation de api() qui gère automatiquement le token
    api<ProfilDetail>(`/profils/${id}`)
      .then(setData)
      .catch((e) => setErreur(e.message));
  }, [id]);

  const telechargerCvCandidat = async () => {
    if (!id) return;

    setCvDownloading(true);
    setCvErreur("");

    try {
      const blob = await apiBlob(`/profils/${id}/cv`);
      telechargerBlob(blob, data?.profil.cvNom || `CV-candidat-${id}.pdf`);
    } catch (e) {
      setCvErreur(e instanceof Error ? e.message : "Erreur de telechargement");
    } finally {
      setCvDownloading(false);
    }
  };
  if (erreur) return (
    <div>
      <Link to="/recruteur/candidatures" className="pf-back"><span className="pf-back-icon">&larr;</span> {t("common.back")}</Link>
      <div className="pf-alert pf-alert-error">{erreur}</div>
    </div>
  );

  if (!data) return <p className="muted">{t("common.loading")}</p>;

  const { utilisateur, profil } = data;

  return (
    <div>
      <Link to="/recruteur/candidatures" className="pf-back"><span className="pf-back-icon">&larr;</span> {t("app.backToList")}</Link>

      <div className="rec-hero" style={{ display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
        <div className="rec-avatar rec-avatar-lg">
          {initiales(utilisateur.nom)}
        </div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <h1 style={{ margin: 0 }}>{utilisateur.nom}</h1>
          <p style={{ margin: ".35rem 0" }}>
            {profil.filiere ? `${profil.filiere.code} - ${profil.filiere.intitule}` : "Filiere non precisee"}
            {profil.niveauEtudes ? ` - ${profil.niveauEtudes}` : ""}
          </p>
          <p style={{ margin: 0, color: "var(--texte-muet)" }}>{utilisateur.email}</p>
        </div>
        {profil.aCv && (
          <button
            type="button"
            className="pf-btn pf-btn-primary"
            onClick={telechargerCvCandidat}
            disabled={cvDownloading}
          >
            {cvDownloading ? "Telechargement..." : "Telecharger le CV"}
          </button>
        )}
        {cvErreur && (
          <div className="pf-alert pf-alert-error" style={{ marginTop: ".75rem" }}>
            {cvErreur}
          </div>
        )}
      </div>

      <div className="rec-profile-card">
        <h3>{t("prof.training")}</h3>
        {profil.etablissement && <p><strong>{t("cd.school")} :</strong> {profil.etablissement}</p>}
        {profil.niveauEtudes && <p><strong>{t("cd.level")} :</strong> {profil.niveauEtudes}</p>}
        {profil.diplomes.length > 0 ? (
          <div>
            <p><strong>{t("cd.diplomas")} :</strong></p>
            <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "var(--texte-muet)" }}>
              {profil.diplomes.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </div>
        ) : <p className="muted">{t("cd.noDiploma")}</p>}
      </div>

      <div className="rec-profile-card">
        <h3>{t("cd.skills")}</h3>
        {profil.competences.length === 0 && <p className="muted">{t("cd.noSkill")}</p>}
        {profil.competences.length > 0 && (
          <div className="rec-skill-list">
            {profil.competences.map((c, i) => <span key={i} className="pf-chip pf-chip-cyan">{c}</span>)}
          </div>
        )}
      </div>

      <div className="rec-profile-card">
        <h3>{t("cd.experience")}</h3>
        {profil.experience ? <p style={{ whiteSpace: "pre-line" }}>{profil.experience}</p> : <p className="muted">{t("cd.noExp")}</p>}
      </div>
    </div>
  );
}
