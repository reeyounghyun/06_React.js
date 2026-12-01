import { NavLink, useLocation } from "react-router";
import useBookmarkStore from "../store/useBookmarkStore";
import { isBoardPath } from "../utils/paths";

export default function BoardSubNav() {
  const location = useLocation();
  const count = useBookmarkStore((s) => s.bookmarks.length);

  if (!isBoardPath(location.pathname)) return null;

  return (
    <nav className="sub-nav" aria-label="게시판 메뉴">
      <NavLink to="/posts">전체 글</NavLink>
      <NavLink to="/bookmarks">
        스크랩
        {count > 0 && <span className="badge">{count}</span>}
      </NavLink>
      <NavLink to="/users">일촌</NavLink>
    </nav>
  );
}
