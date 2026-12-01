import { useEffect } from "react";
import { Outlet } from "react-router";
import Header from "./Header";
import ProfilePanel from "./ProfilePanel";
import BoardSubNav from "./BoardSubNav";
import useThemeStore from "../store/useThemeStore";

export default function Layout() {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="app">
      <div className="frame">
        <div className="frame-inner">
          <Header />
          <div className="frame-body">
            <ProfilePanel />
            <main className="main">
              <BoardSubNav />
              <Outlet />
            </main>
          </div>
        </div>
      </div>
      <footer className="footer">
        React Blog · 데이터: JSONPlaceholder (연습용 가짜 API)
      </footer>
    </div>
  );
}
