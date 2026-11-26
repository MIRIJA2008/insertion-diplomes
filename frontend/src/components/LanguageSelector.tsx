import { useRef, useState } from "react";
import { useI18n, type Langue } from "../i18n";
import { api } from "../api";

const LANGUES: { code: Langue; court: string; nom: string }[] = [
  { code: "fr", court: "FR", nom: "Français" },
  { code: "mg", court: "MG", nom: "Malagasy" },
];

const ECHEC: Record<Langue, string> = {
  fr: "Langue modifiée localement, mais non synchronisée avec le serveur.",
  mg: "Niova teto an-toerana ny fiteny, saingy tsy voatahiry tao amin'ny mpizara.",
};

export default function LanguageSelector() {
  const { langue, definirLangue, t } = useI18n();
  const [erreur, setErreur] = useState("");
  const requete = useRef(0);

  const changer = async (l: Langue) => {
    if (l === langue) return;
    definirLangue(l);
    setErreur("");
    const id = ++requete.current;
    try {
      await api("/profils/moi/preferences", { method: "PUT", body: { langue: l } });
    } catch {
      if (id === requete.current) setErreur(ECHEC[l]);
    }
  };

  return (
    <div className="m-langbox">
      <div className="m-switch" role="group" aria-label={t("common.language")}>
        {LANGUES.map((x) => (
          <button
            key={x.code}
            type="button"
            className={x.code === langue ? "on" : ""}
            aria-pressed={x.code === langue}
            title={x.nom}
            lang={x.code}
            onClick={() => void changer(x.code)}
          >
            {x.court}
          </button>
        ))}
      </div>
      {erreur && <p role="alert" className="m-lang-error">{erreur}</p>}
    </div>
  );
}