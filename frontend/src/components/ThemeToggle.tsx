import { useTheme } from "../theme";
import { useI18n } from "../i18n";

export default function ThemeToggle() {
  const { sombre, basculerTheme } = useTheme();
  const { t } = useI18n();
  const choisir = (versSombre: boolean) => {
    if (versSombre !== sombre) basculerTheme();
  };
  return (
    <div className="m-switch" role="group" aria-label={t("theme.label")}>
      <button type="button" className={!sombre ? "on" : ""} aria-pressed={!sombre} onClick={() => choisir(false)}>
        {t("theme.light")}
      </button>
      <button type="button" className={sombre ? "on" : ""} aria-pressed={sombre} onClick={() => choisir(true)}>
        {t("theme.dark")}
      </button>
    </div>
  );
}