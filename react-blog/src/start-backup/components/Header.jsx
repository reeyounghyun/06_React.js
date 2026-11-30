// Link : 클릭하면 새로고침 없이 주소를 바꿔준다.
// NavLink : Link + "지금 주소와 같으면" active 클래스를 붙인다.
// 현재 웹 페이지의 주소가 NavLink에서 to로 걸어놓은 주소와 같으면 class='active'를 붙여준다.

import { Link, NavLink } from "react-router";

export default function Header() {
  return (
    <header className="header">
      {/* a태그를 Link라는 컴포넌트로 변경하고 + href를 to로 변경함 */}
      <Link to="/" className="brand">
        📝 React Blog
      </Link>

      {/* end="false" => 클래스가(주소가) 끝까지 정확하게 일치할 때만 active
        - end="false"는 문자열이라 true로 처리됨
        - end={false} => 주소가 to로 시작하면 active */}
      <nav className="nav">
        <NavLink to="/" end="false">
          홈
        </NavLink>
        <NavLink to="/posts">글 목록</NavLink>
      </nav>
    </header>
  );
}
