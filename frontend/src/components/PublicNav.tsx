import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { useI18n } from "../i18n";
import ThemeToggle from "./ThemeToggle";
import LanguageSelector from "./LanguageSelector";

const ROUTE_PAR_ROLE: Record<string, string> = {
  ADMIN: "/tableau-de-bord",
  CONSULTANT: "/tableau-de-bord",
  RECRUTEUR: "/recruteur",
  CANDIDAT: "/candidat",
};

export default function PublicNav() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <header className="m-header">
      <div className="m-brandrow">
        <Link to="/" className="m-brand">
          <span className="m-seal" aria-hidden="true">ID</span>
          <span className="m-brandtext">
            <small>{t("brand.republic")}</small>
            <strong>{t("brand.title")}</strong>
          </span>
        </Link>
        <div className="m-tools">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </div>
      <nav className="m-navband">
        <div className="m-wrap">
          <NavLink to="/" end>{t("nav.home")}</NavLink>
          <NavLink to="/offres">{t("nav.offers")}</NavLink>
          {user ? (
            <>
              <Link to={ROUTE_PAR_ROLE[user.role] ?? "/"}>{t("nav.dashboard")}</Link>
              <button type="button" className="m-linkbtn" onClick={() => { logout(); navigate("/"); }}>
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">{t("nav.login")}</NavLink>
              <NavLink to="/inscription" className="m-cta">{t("nav.register")}</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}