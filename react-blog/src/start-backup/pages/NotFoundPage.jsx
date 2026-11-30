import { useNavigate, useLocation } from "react-router"

/* 
- Link: 사용자가 클릭할 때 이동
- useNavigate: 링크 클릭이 아닌 코드로 주소를 바꾸는 함수이다. 
*/

export default function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation(); // 지금 주소의 정보를 알 수 있다.

  return (
    <div className="card">
      <h1 className="page-title">404 · 페이지를 찾을 수 없어요</h1>
      <p className="muted">
        <code>{location.pathname}</code>
        없는 주소입니다
      </p>
      <p>
        {/* 버튼을 눌렀을 때 */}
        <button className="btn primary" onClick={() => navigate("/")}>
          홈으로
        </button>{" "}
        {/* 
          - navigate("/"): 문자열 안의 경로로 이동
          - navigate(-1): 뒤로 가기
        */}
        <button className="btn" onClick={() => navigate(-1)}>
          뒤로 가기
        </button>
      </p>
    </div>
  );
}
