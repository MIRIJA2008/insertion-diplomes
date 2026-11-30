import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../auth";
import { useI18n } from "../../i18n";
import { api, type Notification } from "../../api";
import ThemeToggle from "../../components/ThemeToggle";
import BackButton from "../../components/BackButton";
import SuggestionButton from "../../components/SuggestionButton";
import LanguageSelector from "../../components/LanguageSelector";

function Contenu() {
  const { user, logout } = useAuth();
  const { t, langue, definirLangue } = useI18n();
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [ouvert, setOuvert] = useState(false);
  const admin = user?.role === "ADMIN" || user?.role === "CONSULTANT";

  useEffect(() => {
    api<{ notifications: Notification[]; total: number }>("/notifications").then((r) => setNotifs(r.notifications)).catch(() => setNotifs([]));
  }, []);

  // Espace administrateur : français uniquement
  useEffect(() => {
    if (admin && langue !== "fr") definirLangue("fr");
  }, [admin, langue]);

  if (!user) return <Navigate to="/login" replace />;

  const nonLues = notifs.filter((n) => !n.lue).length;

  const toutLire = () => {
    api("/notifications/tout-lire", { method: "PATCH" }).then(() =>
      setNotifs((ns) => ns.map((n) => ({ ...n, lue: true })))
    );
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="logo">{t("brand.title")}</div>

        {admin && (
          <>
            <NavLink to="/tableau-de-bord">Tableau de bord</NavLink>
            <NavLink to="/filieres">Filières</NavLink>
            <NavLink to="/admin/diplomes">Suivi des diplômés</NavLink>
            <NavLink to="/admin/organismes">Recruteurs &amp; Organismes</NavLink>
            <NavLink to="/admin/stats">Rapports &amp; Stats</NavLink>
            <NavLink to="/admin/alertes">Alertes &amp; Suivi</NavLink>
            <NavLink to="/tableau-de-bord/audit">Journal d’audit</NavLink>
            <NavLink to="/tableau-de-bord/suggestions">Suggestions</NavLink>
            {user.role === "ADMIN" && <NavLink to="/campagnes">Campagnes</NavLink>}
            {user.role === "ADMIN" && (<><NavLink to="/candidat" end>Aperçu : espace diplômé</NavLink><NavLink to="/recruteur" end>Aperçu : espace recruteur</NavLink></>)}
            <NavLink to="/offres">Offres d’emploi</NavLink>
            <NavLink to="/filieres-metfp">Catalogue des filières</NavLink>
            <NavLink to="/communautes">Communautés</NavLink>
            <NavLink to="/messages">Messages</NavLink>
          </>
        )}

        {user.role === "CANDIDAT" && (
          <>
            <NavLink to="/candidat" end>{t("nav.candidateSpace")}</NavLink>
            <NavLink to="/offres">{t("nav.offers")}</NavLink>
            <NavLink to="/candidat/profil">{t("nav.profile")}</NavLink>
            <NavLink to="/candidat/candidatures">{t("nav.applications")}</NavLink>
            <NavLink to="/candidat/favoris">{t("nav.favorites")}</NavLink>
            <NavLink to="/candidat/alertes">{t("nav.alerts")}</NavLink>
            <NavLink to="/filieres-metfp">{t("nav.catalog")}</NavLink>
            <NavLink to="/communautes">{t("nav.communities")}</NavLink>
            <NavLink to="/messages">{t("nav.messages")}</NavLink>
            <NavLink to="/notifications">{t("nav.notifications")}</NavLink>
            <NavLink to="/candidat/parametres">{t("nav.settings")}</NavLink>
          </>
        )}

        {user.role === "RECRUTEUR" && (
          <>
            <NavLink to="/recruteur" end>{t("nav.recruiter")}</NavLink>
            <NavLink to="/recruteur/organisme">{t("nav.organization")}</NavLink>
            <NavLink to="/recruteur/decouvrir">{t("nav.discover")}</NavLink>
            <NavLink to="/recruteur/offres">{t("nav.myOffers")}</NavLink>
            <NavLink to="/recruteur/candidatures">{t("nav.received")}</NavLink>
            <NavLink to="/recruteur/pipeline">{t("nav.pipeline")}</NavLink>
            <NavLink to="/filieres-metfp">{t("nav.catalog")}</NavLink>
            <NavLink to="/communautes">{t("nav.communities")}</NavLink>
            <NavLink to="/messages">{t("nav.messages")}</NavLink>
            <NavLink to="/notifications">{t("nav.notifications")}</NavLink>
          </>
        )}

        <div className="spacer" />
        <Link to="/presentation" className="sidebar-public-link">{admin ? "Site public" : t("nav.publicSite")}</Link>
        <button className="secondary" onClick={logout}>{t("nav.logout")}</button>
      </aside>

      <div className="main-col">
        <div className="toprow">
          <h1>{t(`role.${user.role}`)}{" \u00B7 "}{user.nom}</h1>
          <div className="popover-wrap">
            <button type="button" className="notif-btn" onClick={() => setOuvert((o) => !o)}>
              {admin ? "Notifications" : t("nav.notifications")}
              {nonLues > 0 && <span className="pastille">{nonLues}</span>}
            </button>
            {ouvert && (
              <div className="notif-panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: ".5rem .8rem" }}>
                  <strong>{t("notif.title")}</strong>
                  <button className="secondary" style={{ padding: ".2rem .5rem", fontSize: ".78rem" }} onClick={toutLire}>
                    {t("notif.readAll")}
                  </button>
                </div>
                {notifs.length === 0 && <p className="muted small" style={{ padding: ".5rem .8rem" }}>{t("common.none")}</p>}
                {notifs.map((n) => (
                  <div key={n.id} className={`notif ${n.lue ? "" : "non-lue"}`}>
                    <strong>{n.titre}</strong>
                    {n.contenu}
                  </div>
                ))}
              </div>
            )}
          </div>
          {!admin && <LanguageSelector />}
          <ThemeToggle />
        </div>
        <main className="page">
          <BackButton />
          <Outlet />
        </main>
        <SuggestionButton />
      </div>
    </div>
  );
}

export default function AppLayout() {
  return <Contenu />;
}