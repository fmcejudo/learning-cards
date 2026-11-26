import { useEffect, useRef } from "react";
import { Link, matchPath, Outlet, useLocation } from "react-router";
import "./AppLayout.css";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/study", label: "Study" },
  { to: "/topics", label: "Topics" },
  { to: "/statistics", label: "Statistics" },
];

export function AppLayout() {
  const { pathname, state } = useLocation();
  const previousPath = useRef(pathname);
  const mainRef = useRef<HTMLElement>(null);
  const page = navigation.find((item) =>
    matchPath({ path: item.to, end: true }, pathname),
  );
  const title = page?.label ?? "Page not found";

  useEffect(() => {
    document.title = `${title} | Learning Cards`;

    if (previousPath.current !== pathname || state?.fromQuestions === true) {
      mainRef.current?.focus();
      previousPath.current = pathname;
    }
  }, [pathname, title, state]);

  return (
    <div className="app-layout">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-mark" aria-hidden="true">
            ✳
          </span>
          <span>Learning Cards</span>
        </div>
        <nav aria-label="Primary">
          <ul className="navigation-list">
            {navigation.map(({ to, label }) => (
              <li key={to}>
                <Link
                  className="navigation-link"
                  to={to}
                  aria-current={
                    matchPath({ path: to, end: true }, pathname)
                      ? "page"
                      : undefined
                  }
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main
        className="app-content"
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
      >
        <Outlet />
      </main>
    </div>
  );
}
