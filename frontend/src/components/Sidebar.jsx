import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import LogoutButton from "./LogoutButton";
import { dashboardHomePaths } from "./dashboardNavigation";

function isNavItemActive(itemPath, location) {
  const [targetPathname, targetSearch] = itemPath.split("?");

  if (targetSearch) {
    if (location.pathname !== targetPathname) {
      return false;
    }
    const targetParams = new URLSearchParams(targetSearch);
    const currentParams = new URLSearchParams(location.search);
    const targetTab = targetParams.get("tab");
    const currentTab = currentParams.get("tab") || "compliance";
    return targetTab === currentTab;
  }

  const isHomeRoute = Object.values(dashboardHomePaths).includes(targetPathname);
  if (isHomeRoute) {
    return location.pathname === targetPathname;
  }

  return (
    location.pathname === targetPathname ||
    location.pathname.startsWith(`${targetPathname}/`)
  );
}

export default function Sidebar({
  role,
  displayRoleLabel,
  navGroups,
  fullName,
  initials,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) {
  const location = useLocation();
  const homePath = dashboardHomePaths[role] || "/";

  return (
    <aside
      className={`dashboard-sidebar${collapsed ? " dashboard-sidebar--collapsed" : ""}${mobileOpen ? " dashboard-sidebar--open" : ""}`}
      aria-label={`${displayRoleLabel} navigation`}
    >
      <div className="dashboard-sidebar__brand-row">
        <Link
          className="dashboard-sidebar__brand"
          to={homePath}
          onClick={onCloseMobile}
          aria-label="Grantora dashboard"
          title={collapsed ? "Grantora — Grant Platform" : undefined}
        >
          <span className="dashboard-sidebar__brand-mark" aria-hidden="true">
            G
          </span>
          <span className="dashboard-sidebar__brand-copy">
            <span className="dashboard-sidebar__brand-name">Grantora</span>
            <span className="dashboard-sidebar__brand-tag">Grant Platform</span>
          </span>
        </Link>

        <button
          className="dashboard-sidebar__collapse-btn"
          type="button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggleCollapse}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <button
          className="dashboard-sidebar__mobile-close"
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
        >
          <X size={20} />
        </button>
      </div>

      <nav className="dashboard-sidebar__nav" aria-label="Main Navigation">
        {navGroups
          .filter((group) => group.items && group.items.length > 0)
          .map((group) => (
            <div key={group.section} className="dashboard-sidebar__group">
              <div className="dashboard-sidebar__section-label">
                {group.section}
              </div>
              {group.items.map(({ label, path, icon: Icon }) => {
                const active = isNavItemActive(path, location);
                return (
                  <Link
                    key={path}
                    to={path}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? label : undefined}
                    className={`dashboard-sidebar__link${active ? " dashboard-sidebar__link--active" : ""}`}
                    onClick={onCloseMobile}
                  >
                    <span className="dashboard-sidebar__link-icon" aria-hidden="true">
                      {Icon ? <Icon size={19} strokeWidth={1.85} /> : null}
                    </span>
                    <span className="dashboard-sidebar__link-label">{label}</span>
                    <span className="dashboard-sidebar__tooltip" role="tooltip">
                      {label}
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
      </nav>

      <div className="dashboard-sidebar__footer">
        <div
          className="dashboard-sidebar__user"
          title={collapsed ? `${fullName} · ${displayRoleLabel}` : undefined}
        >
          <span className="dashboard-sidebar__avatar" aria-hidden="true">
            {initials || "G"}
          </span>
          <span className="dashboard-sidebar__user-copy">
            <strong>{fullName}</strong>
            <span>{displayRoleLabel}</span>
          </span>
          <span className="dashboard-sidebar__tooltip" role="tooltip">
            {fullName} · {displayRoleLabel}
          </span>
        </div>
        <LogoutButton
          className="dashboard-sidebar__logout"
          isCollapsed={collapsed}
        />
      </div>
    </aside>
  );
}
