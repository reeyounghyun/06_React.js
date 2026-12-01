import { Link, useNavigate } from "react-router";
import UpdatedNews from "../components/UpdatedNews";
import Miniroom from "../components/Miniroom";

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <>
      <h1 className="page-title">📝 React Blog</h1>
      <div className="card home-intro">
        <p>
          JSONPlaceholder의 글 · 댓글 · 사용자 데이터로 만드는 블로그입니다.
        </p>
        <p style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <Link to="/posts" className="btn primary">
            Link로 글 목록 보기
          </Link>
          <button className="btn primary" onClick={() => navigate("/posts")}>
            글 목록 보기
          </button>
        </p>
      </div>
      <UpdatedNews />
      <Miniroom />
    </>
  );
}
