import { useI18n } from "../../i18n";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "../../api";

interface Filiere { id: number; code: string; intitule: string }
interface Alerte { id: number; nom: string; filiereId: number | null; filiere: Filiere | null; typeContrat: string | null; ville: string | null; motsCles: string | null; active: boolean; }

const TYPES = ["CDI", "CDD", "STAGE", "INDEPENDANT", "OCCASIONNEL"];

export default function CandidatAlertes() {
  const { t } = useI18n();
  const [alertes, setAlertes] = useState<Alerte[] | null>(null);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [open, setOpen] = useState(false);
  const [nom, setNom] = useState("");
  const [filiereId, setFiliereId] = useState("");
  const [typeContrat, setTypeContrat] = useState("");
  const [ville, setVille] = useState("");
  const [motsCles, setMotsCles] = useState("");
  const [saving, setSaving] = useState(false);
  const [erreurChargement, setErreurChargement] = useState("");
  const [erreurFilieres, setErreurFilieres] = useState("");
  const [erreurAction, setErreurAction] = useState("");

  const charger = useCallback(async () => {
    setAlertes(null);
    setErreurChargement("");
    try {
      const result = await api<Alerte[]>("/alertes");
      setAlertes(result);
    } catch (e) {
      setErreurChargement(e instanceof Error ? e.message : t("alerts.loadFail"));
    }
  }, []);

  useEffect(() => {
    void charger();

    const chargerFilieres = async () => {
      try {
        const result = await api<Filiere[]>("/filieres");
        setFilieres(result);
      } catch (e) {
        setErreurFilieres(e instanceof Error ? e.message : "Impossible de charger les filières.");
      }
    };

    void chargerFilieres();
  }, [charger]);

  const creer = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/alertes", {
        method: "POST",
        body: {
          nom,
          filiereId: filiereId ? Number(filiereId) : undefined,
          typeContrat: typeContrat || undefined,
          ville: ville || undefined,
          motsCles: motsCles || undefined,
        },
      });
      setOpen(false);
      setNom(""); setFiliereId(""); setTypeContrat(""); setVille(""); setMotsCles("");
      charger();
    } catch (e) {
      setErreurAction(e instanceof Error ? e.message : "Impossible de créer cette alerte.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id: number, active: boolean) => {
    setErreurAction("");
    try {
      await api(`/alertes/${id}`, { method: "PATCH", body: { active: !active } });
      await charger();
    } catch (e) {
      setErreurAction(e instanceof Error ? e.message : "Impossible de modifier cette alerte.");
    }
  };

  const supprimer = async (id: number) => {
    if (!confirm("Supprimer cette alerte ?")) return;
    setErreurAction("");
    try {
      await api(`/alertes/${id}`, { method: "DELETE" });
      await charger();
    } catch (e) {
      setErreurAction(e instanceof Error ? e.message : "Impossible de supprimer cette alerte.");
    }
  };

  const actives = alertes ? alertes.filter((a) => a.active).length : 0;

  return (
    <div>
      <div className="pf-header">
        <div className="pf-header-copy">
          <h1>{t("alerts.title")}</h1>
          <p>{t("alerts.subtitle")}</p>
        </div>
        <div className="pf-header-actions">
          <button className="pf-btn pf-btn-primary" onClick={() => setOpen(true)}>+ {t("alerts.createBtn")}</button>
        </div>
      </div>

      {erreurChargement && (
        <div className="alerte-empty" role="alert">
          <h3>{t("alerts.loadFail")}</h3>
          <p>{erreurChargement}</p>
          <button className="pf-btn pf-btn-primary" onClick={() => void charger()}>
            Réessayer
          </button>
        </div>
      )}
      {erreurAction && <p className="pf-error" role="alert">{erreurAction}</p>}
      {alertes === null && !erreurChargement && <p className="muted">{t("common.loading")}</p>}

      {alertes !== null && !erreurChargement && alertes.length === 0 && (
        <div className="alerte-empty">
          <h3>{t("alerts.none")}</h3>
          <p>{t("alerts.noneText")}</p>
        </div>
      )}

      {alertes !== null && !erreurChargement && alertes.length > 0 && (
        <div>
          <p style={{ color: "var(--texte-muet)", marginBottom: "1rem", fontSize: ".9rem" }}>
            <strong style={{ color: "var(--fusion-cyan)" }}>{alertes.length}</strong>
            {` ${t("alerts.countLabel")} — `}
            <strong style={{ color: "var(--fusion-cyan)" }}>{actives}</strong>
            {` ${t("alerts.activeLabel")}`}
          </p>
          {alertes.map((a) => (
            <div key={a.id} className={`alerte-card ${a.active ? "" : "inactive"}`}>
              <div className="alerte-card-header">
                <div className="alerte-card-title">{a.nom}</div>
                <label className="alerte-switch">
                  <input type="checkbox" checked={a.active} onChange={() => toggle(a.id, a.active)} />
                  <span className="alerte-switch-track" />
                </label>
              </div>
              <div className="alerte-card-meta">
                {a.filiere && <span className="pf-chip pf-chip-cyan">{a.filiere.code}</span>}
                {a.typeContrat && <span className="pf-chip pf-chip-violet">{a.typeContrat}</span>}
                {a.ville && <span className="pf-chip">{a.ville}</span>}
                {a.motsCles && <span className="pf-chip">{a.motsCles}</span>}
              </div>
              <div className="alerte-card-actions">
                <button className="pf-btn pf-btn-ghost" style={{ padding: ".35rem .75rem", fontSize: ".8rem" }} onClick={() => supprimer(a.id)}>
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div style={{ position: "fixed", inset: 0, background: "#00000088", zIndex: 100, display: "grid", placeItems: "center", padding: "1rem" }} onClick={() => setOpen(false)}>
          <div className="card" style={{ maxWidth: 520, width: "100%", maxHeight: "90vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>{t("alerts.createBtn")}</h2>
            <form onSubmit={creer} style={{ display: "flex", flexDirection: "column", gap: ".85rem" }}>
              <label>
                Nom *
                <input required value={nom} onChange={(e) => setNom(e.target.value)} placeholder={t("alerts.phName")} />
              </label>
              {erreurFilieres && <p className="pf-error" role="alert">{erreurFilieres}</p>}
              <label>
                Filière
                <select value={filiereId} onChange={(e) => setFiliereId(e.target.value)}>
                  <option value="">{t("common.all")}</option>
                  {filieres.map((f) => <option key={f.id} value={f.id}>{f.code} - {f.intitule}</option>)}
                </select>
              </label>
              <label>
                Type de contrat
                <select value={typeContrat} onChange={(e) => setTypeContrat(e.target.value)}>
                  <option value="">{t("common.all")}</option>
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <label>
                Ville
                <input value={ville} onChange={(e) => setVille(e.target.value)} placeholder={t("alerts.phCity")} />
              </label>
              <label>
                Mots-clés
                <input value={motsCles} onChange={(e) => setMotsCles(e.target.value)} placeholder={t("alerts.phKeywords")} />
              </label>
              <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
                <button type="button" className="pf-btn pf-btn-ghost" onClick={() => setOpen(false)}>{t("common.cancel")}</button>
                <button type="submit" className="pf-btn pf-btn-primary" disabled={saving}>{saving ? "…" : "Créer"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
