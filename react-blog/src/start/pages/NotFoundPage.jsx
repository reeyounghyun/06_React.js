import { useNavigate, useLocation } from "react-router"

export default function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="card">
      <h1 className="page-title">404 · 페이지를 찾을 수 없어요</h1>
      <p className="muted">
        <code>{location.pathname}</code>
        없는 주소입니다
      </p>
      <p>
        <button className="btn primary" onClick={() => navigate("/")}>
          홈으로
        </button>{" "}
        <button className="btn" onClick={() => navigate(-1)}>
          뒤로 가기
        </button>
      </p>
    </div>
  );
}
