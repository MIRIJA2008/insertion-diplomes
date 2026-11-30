import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Candidature } from "../../api";
import { useI18n } from "../../i18n";

const STATUTS = [
  { key: "", label: "Toutes" },
  { key: "ENVOYEE", label: "Envoyees" },
  { key: "VUE", label: "Vues" },
  { key: "ACCEPTEE", label: "Acceptees" },
  { key: "REFUSEE", label: "Refusees" },
];

const LABEL: Record<string, string> = {
  ENVOYEE: "Envoyee", VUE: "Vue", ACCEPTEE: "Acceptee", REFUSEE: "Refusee",
};

function initiales(nom: string) {
  return nom.trim().split(/\s+/).map((p) => p[0]?.toUpperCase() ?? "").slice(0, 2).join("") || "?";
}

export default function RecruteurRecu() {
  const { t } = useI18n();
  const [all, setAll] = useState<Candidature[] | null>(null);
  const [filtre, setFiltre] = useState("");

  const charger = () => {
    setAll(null);
    api<Candidature[]>("/recruteur/candidatures").then(setAll).catch(() => setAll([]));
  };
  useEffect(charger, []);

  const filtered = useMemo(() => {
    if (!all) return null;
    if (!filtre) return all;
    return all.filter((c) => c.statut === filtre);
  }, [all, filtre]);

  return (
    <div>
      <div className="pf-header">
        <div className="pf-header-copy">
          <h1>{t("nav.received")}</h1>
          <p>{t("recu.subtitle")}</p>
        </div>
      </div>

      <div className="rec-filters">
        {STATUTS.map((s) => (
          <button key={s.key} className={`rec-filter-chip ${filtre === s.key ? "active" : ""}`} onClick={() => setFiltre(s.key)}>
            {s.label}
          </button>
        ))}
      </div>

      {all === null && <p className="muted">{t("common.loading")}</p>}
      {all !== null && all.length === 0 && (
        <div className="pf-empty">
          <h3>{t("pipe.noneShort")}</h3>
          <p>{t("recu.noneText")}</p>
        </div>
      )}
      {filtered !== null && filtered.length === 0 && all !== null && all.length > 0 && (
        <p className="empty">{t("track.noneFilter")}</p>
      )}
      {filtered !== null && filtered.length > 0 && (
        <div className="rec-list">
          {filtered.map((c: any) => (
            <Link key={c.id} to={`/recruteur/candidature/${c.id}`} className="rec-item">
              <div className="rec-avatar">{initiales(c.candidat?.nom ?? "Candidat")}</div>
              <div className="rec-item-body">
                <div className="rec-item-title">{c.candidat?.nom ?? "Candidat"}</div>
                <div className="rec-item-meta">
                  {c.offre?.titre ?? "Offre"} - {new Date(c.dateEnvoi).toLocaleDateString("fr-FR")}
                </div>
              </div>
              <span className="pf-chip pf-chip-cyan">{LABEL[c.statut] ?? c.statut}</span>
              <span className="pf-arrow">{t("common.view")} &rarr;</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}