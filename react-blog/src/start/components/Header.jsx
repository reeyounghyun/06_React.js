import { Link, NavLink, useLocation } from "react-router";
import useThemeStore from "../store/useThemeStore";
import useAuthStore from "../store/useAuthStore";
import { isBoardPath } from "../utils/paths";
import { visitors } from "../data/dummy";

export default function Header() {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();
  const boardActive = isBoardPath(location.pathname);

  return (
    <>
      <header className="header">
        <p className="visitor">
          TODAY <b className="today">{visitors.today}</b> | TOTAL{" "}
          {visitors.total.toLocaleString()}
        </p>
        <Link to="/" className="brand">
          미니홈피 <span aria-hidden="true">♡</span>
        </Link>
        <div className="header-actions">
          {user ? (
            <>
              <span className="muted">{user.name}</span>
              <button type="button" className="btn" onClick={logout}>
                로그아웃
              </button>
            </>
          ) : (
            <NavLink to="/login" state={{ from: location }} className="btn">
              로그인
            </NavLink>
          )}
          <button
            type="button"
            className="btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "밝은 테마로 바꾸기" : "어두운 테마로 바꾸기"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <nav className="tabs" aria-label="미니홈피 메뉴">
        <NavLink to="/" end className="tab">
          홈
        </NavLink>
        <NavLink to="/profile" className="tab">
          프로필
        </NavLink>
        <NavLink to="/diary" className="tab">
          다이어리
        </NavLink>
        <Link
          to="/posts"
          className={boardActive ? "tab active" : "tab"}
          aria-current={boardActive ? "page" : undefined}
        >
          게시판
        </Link>
        <NavLink to="/guestbook" className="tab">
          방명록
        </NavLink>
      </nav>
    </>
  );
}
