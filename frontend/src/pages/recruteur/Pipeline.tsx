import { useI18n } from "../../i18n";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";

interface CardCandidature {
  id: number;
  statut: string;
  dateEnvoi: string;
  candidat: { id: number; nom: string; email: string; profilCandidat: { niveauEtudes: string | null } | null };
  offre: { id: number; titre: string; lieu: string; typeContrat: string | null };
}

interface PipelineData {
  ENVOYEE: CardCandidature[];
  VUE: CardCandidature[];
  ACCEPTEE: CardCandidature[];
  REFUSEE: CardCandidature[];
  stats: { total: number; parStatut: Record<string, number> };
}

interface OffreOption { id: number; titre: string }

const COLONNES = [
  { key: "ENVOYEE", title: "Envoyees", cls: "pipe-col-envoyee" },
  { key: "VUE", title: "Vues", cls: "pipe-col-vue" },
  { key: "ACCEPTEE", title: "Acceptees", cls: "pipe-col-acceptee" },
  { key: "REFUSEE", title: "Refusees", cls: "pipe-col-refusee" },
];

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

export default function RecruteurPipeline() {
  const { t } = useI18n();
  const [data, setData] = useState<PipelineData | null>(null);
  const [offres, setOffres] = useState<OffreOption[]>([]);
  const [filtreOffre, setFiltreOffre] = useState("");
  const [saving, setSaving] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [erreurOffres, setErreurOffres] = useState("");

  const charger = () => {
    const url = filtreOffre ? `/recruteur/pipeline?offreId=${filtreOffre}` : "/recruteur/pipeline";
    setData(null);
    setErreur("");
    api<PipelineData>(url).then(setData).catch((e) => {
      setData(null);
      setErreur(e instanceof Error ? e.message : t("pipe.loadFail"));
    });
  };

  useEffect(() => {
    api<OffreOption[]>("/offres/recruteur/mes-offres")
      .then((resultat) => {
        setOffres(resultat.map((o) => ({ id: o.id, titre: o.titre })));
      })
      .catch((e) => {
        setErreurOffres(e instanceof Error ? e.message : "Impossible de charger les offres.");
      });
  }, []);

  useEffect(charger, [filtreOffre]);

  const changerStatut = async (id: number, statut: string) => {
    setSaving(id);
    setMessage("");
    try {
      await api(`/candidatures/${id}/statut`, { method: "PATCH", body: { statut } });
      setMessage(`Statut mis a jour : ${statut}`);
      charger();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur lors du changement de statut.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div>
      <div className="pf-header">
        <div className="pf-header-copy">
          <h1>{t("pipe.title")}</h1>
          <p>{t("pipe.subtitle")}</p>
        </div>
      </div>

      <div className="pipe-filters">
        <select value={filtreOffre} onChange={(e) => setFiltreOffre(e.target.value)}>
          <option value="">{t("pipe.allOffers")}</option>
          {offres.map((o) => <option key={o.id} value={o.id}>{o.titre}</option>)}
        </select>
        {erreurOffres && <p role="alert" className="pf-alert pf-alert-error">{erreurOffres}</p>}
        {message && <p role={message.includes("Erreur") ? "alert" : "status"} className={`pf-alert ${message.includes("Erreur") ? "pf-alert-error" : "pf-alert-success"}`}>{message}</p>}
      </div>

      {data && data.stats.total > 0 && (
        <div className="pipe-stats">
          <div className="pipe-stat"><div className="pipe-stat-label">{t("track.total")}</div><div className="pipe-stat-value">{data.stats.total}</div></div>
          <div className="pipe-stat"><div className="pipe-stat-label">{t("pipe.sent")}</div><div className="pipe-stat-value" style={{ color: "#60a5fa" }}>{data.stats.parStatut.ENVOYEE ?? 0}</div></div>
          <div className="pipe-stat"><div className="pipe-stat-label">{t("pipe.seen")}</div><div className="pipe-stat-value" style={{ color: "#a78bfa" }}>{data.stats.parStatut.VUE ?? 0}</div></div>
          <div className="pipe-stat"><div className="pipe-stat-label">{t("track.accepted")}</div><div className="pipe-stat-value" style={{ color: "#34d399" }}>{data.stats.parStatut.ACCEPTEE ?? 0}</div></div>
        </div>
      )}

      {data === null && !erreur && <p className="muted">{t("common.loading")}</p>}

      {erreur && (
        <div className="pf-empty">
          <h3>{t("pipe.loadFail")}</h3>
          <p>{erreur}</p>
          <button className="pf-btn pf-btn-primary" onClick={charger}>{t("common.retry")}</button>
        </div>
      )}

      {data !== null && (
        <div className="pipe-kanban">
          {COLONNES.map((col) => {
            const items = (data as any)[col.key] as CardCandidature[];
            return (
              <div key={col.key} className={`pipe-col ${col.cls}`}>
                <div className="pipe-col-header">
                  <div className="pipe-col-title">{col.title}</div>
                  <div className="pipe-col-count">{items.length}</div>
                </div>

                {items.length === 0 && (
                  <div className="pipe-empty">{t("pipe.noneShort")}</div>
                )}

                {items.map((c) => (
                  <div key={c.id} className="pipe-card">
                    <div className="pipe-card-top">
                      <div className="rec-avatar" style={{ width: 38, height: 38, fontSize: ".78rem" }}>
                        {initiales(c.candidat?.nom ?? "?")}
                      </div>
                      <div className="pipe-card-body">
                        <div className="pipe-card-name">{c.candidat?.nom ?? "Candidat"}</div>
                        <div className="pipe-card-offre">{c.offre?.titre ?? "Offre"}</div>
                      </div>
                    </div>
                    <div className="pipe-card-date">
                      {c.candidat?.profilCandidat?.niveauEtudes ?? ""}
                      {c.candidat?.profilCandidat?.niveauEtudes ? " · " : ""}
                      {ilYA(c.dateEnvoi)}
                    </div>
                    <div className="pipe-card-actions">
                      <Link to={`/recruteur/candidature/${c.id}`} className="pf-btn pf-btn-view">
                        Detail
                      </Link>
                      {col.key === "ENVOYEE" && (
                        <button className="pf-btn pf-btn-view" disabled={saving === c.id} onClick={() => changerStatut(c.id, "VUE")}>
                          Marquer vue
                        </button>
                      )}
                      {(col.key === "ENVOYEE" || col.key === "VUE") && (
                        <>
                          <button className="pf-btn pf-btn-success" disabled={saving === c.id} onClick={() => changerStatut(c.id, "ACCEPTEE")}>
                            Accepter
                          </button>
                          <button className="pf-btn pf-btn-danger" disabled={saving === c.id} onClick={() => changerStatut(c.id, "REFUSEE")}>
                            Refuser
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {data !== null && data.stats.total === 0 && (
        <div className="pf-empty">
          <h3>{t("pipe.noneShort")}</h3>
          <p>{t("pipe.noneText")}</p>
          <Link to="/recruteur/offres" className="pf-btn pf-btn-primary">{t("pipe.manage")}</Link>
        </div>
      )}
    </div>
  );
}