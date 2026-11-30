import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import { useI18n } from "../i18n";
import PageHeader from "../components/PageHeader";
import { NIVEAUX, SPECIALITES, type NiveauCode, type Specialite } from "../data/metfp";

const normaliser = (texte: string) => texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function Catalogue() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [niveau, setNiveau] = useState<NiveauCode | "">("");
  const [secteur, setSecteur] = useState("");
  const role = user?.role;

  const secteurs = useMemo(() => {
    const liste = SPECIALITES.filter((x) => (!niveau || x.niveau === niveau) && x.secteur).map((x) => x.secteur as string);
    return Array.from(new Set(liste));
  }, [niveau]);

  const resultats = useMemo(() => {
    const motif = normaliser(q.trim());
    return SPECIALITES.filter((x) => {
      if (niveau && x.niveau !== niveau) return false;
      if (secteur && x.secteur !== secteur) return false;
      if (!motif) return true;
      return normaliser([x.nom, x.sigle, x.reforme, x.etablissement, x.secteur].filter(Boolean).join(" ")).includes(motif);
    });
  }, [q, niveau, secteur]);

  const groupes = useMemo(
    () =>
      NIVEAUX.map((n) => {
        const items = resultats.filter((x) => x.niveau === n.code);
        const parCle = new Map<string, Specialite[]>();
        for (const x of items) {
          const cle = x.secteur ?? x.etablissement ?? "";
          parCle.set(cle, [...(parCle.get(cle) ?? []), x]);
        }
        return { niveau: n, total: items.length, parCle: Array.from(parCle.entries()) };
      }).filter((g) => g.total > 0),
    [resultats]
  );

  const sousTitre = role === "CANDIDAT" ? t("cat.subCand") : role === "RECRUTEUR" ? t("cat.subRec") : t("cat.subAdmin");

  const action = (x: Specialite) => {
    if (role === "CANDIDAT")
      return <Link className="link-button" to={`/offres?q=${encodeURIComponent(x.nom)}`}>{t("cat.seeOffers")}</Link>;
    if (role === "RECRUTEUR")
      return <Link className="link-button" to={`/recruteur/decouvrir?q=${encodeURIComponent(x.nom)}`}>{t("cat.findGrads")}</Link>;
    return null;
  };

  const choisirNiveau = (code: NiveauCode | "") => {
    setNiveau(code);
    setSecteur("");
  };

  return (
    <div>
      <PageHeader title={t("cat.title")} subtitle={sousTitre} />

      <div className="cat-levels">
        {NIVEAUX.map((n) => (
          <button
            type="button"
            key={n.code}
            className={`cat-lvl ${niveau === n.code ? "on" : ""}`}
            aria-pressed={niveau === n.code}
            onClick={() => choisirNiveau(niveau === n.code ? "" : n.code)}
          >
            <b>{SPECIALITES.filter((x) => x.niveau === n.code).length}</b>
            <strong>{n.court}</strong>
            <span>{n.nom}</span>
          </button>
        ))}
      </div>

      <div className="pf-filters">
        <div className="pf-filter">
          <label htmlFor="cat-q">{t("common.search")}</label>
          <input id="cat-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("cat.search")} />
        </div>
        <div className="pf-filter">
          <label htmlFor="cat-n">{t("cat.level")}</label>
          <select id="cat-n" value={niveau} onChange={(e) => choisirNiveau(e.target.value as NiveauCode | "")}>
            <option value="">{t("cat.allLevels")}</option>
            {NIVEAUX.map((n) => <option key={n.code} value={n.code}>{n.court}</option>)}
          </select>
        </div>
        <div className="pf-filter">
          <label htmlFor="cat-s">{t("cat.sector")}</label>
          <select id="cat-s" value={secteur} onChange={(e) => setSecteur(e.target.value)}>
            <option value="">{t("cat.allSectors")}</option>
            {secteurs.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <button type="button" className="pf-btn pf-filter-btn" onClick={() => { setQ(""); choisirNiveau(""); }}>
          {t("offers.reset")}
        </button>
      </div>

      <p className="muted"><strong>{resultats.length}</strong> {t("cat.resultsLabel")}</p>

      {groupes.length === 0 && <p className="empty">{t("cat.none")}</p>}

      {groupes.map((g) => (
        <section className="cat-group" key={g.niveau.code}>
          <h2>{g.niveau.nom} <span className="chip">{g.niveau.court}</span></h2>
          {g.parCle.map(([cle, items]) => (
            <div className="cat-sector" key={cle}>
              {cle && <h3>{cle}</h3>}
              <ul className="cat-list">
                {items.map((x) => (
                  <li className="cat-item" key={x.id}>
                    <div>
                      <strong>{x.nom}</strong>{x.sigle && <span className="chip" style={{ marginLeft: 8 }}>{x.sigle}</span>}
                      {x.reforme && <p className="muted small">{t("cat.reform")} : {x.reforme}</p>}
                    </div>
                    {action(x)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}

      <p className="muted small" style={{ marginTop: 32 }}>{t("cat.source")} {t("cat.noteFr")}</p>
    </div>
  );
}