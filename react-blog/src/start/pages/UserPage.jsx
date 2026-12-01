import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import axios from "axios";
import { getUser, getUserPosts } from "../api/users";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

export default function UserPage() {
  const { userId } = useParams();
  const id = Number(userId);
  const isValidId = Number.isInteger(id) && id > 0;

  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!isValidId) return;

    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([getUser(id, { signal }), getUserPosts(id, { signal })])
      .then(([user, posts]) => setResult({ id, user, posts }))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setFailure({ id, notFound: err.response?.status === 404 });
      });

    return () => controller.abort();
  }, [id, isValidId, retryKey]);

  const current = result?.id === id ? result : null;
  const currentFailure = failure?.id === id ? failure : null;
  const notFound = !isValidId || currentFailure?.notFound;
  const loading = isValidId && !current && !currentFailure;

  function handleRetry() {
    setFailure(null);
    setRetryKey((key) => key + 1);
  }

  return (
    <>
      <h1 className="page-title">작성자</h1>

      {loading && <Loading />}

      {notFound && (
        <div className="card">
          <p>#{userId} 작성자를 찾을 수 없어요.</p>
          <p>
            <Link to="/posts" className="btn">
              글 목록으로
            </Link>
          </p>
        </div>
      )}

      {currentFailure && !currentFailure.notFound && (
        <ErrorMessage
          message="작성자 정보를 불러오지 못했어요."
          onRetry={handleRetry}
        />
      )}

      {current && (
        <>
          <div className="card">
            <h2>{current.user.name}</h2>
            <p className="muted">@{current.user.username}</p>
            <p>이메일: {current.user.email}</p>
            <p>웹사이트: {current.user.website}</p>
            <p>회사: {current.user.company.name}</p>
          </div>

          <h2>이 작성자의 글</h2>
          {current.posts.length === 0 && <p className="empty">글이 없습니다</p>}
          {current.posts.length > 0 && (
            <ul className="post-list">
              {current.posts.map((post) => (
                <li key={post.id} className="post-item">
                  <span className="muted">#{post.id}</span>
                  <Link to={`/posts/${post.id}`}>{post.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
