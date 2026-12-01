import { useEffect, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import { getUsers } from "../api/users";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getUsers({ signal: controller.signal })
      .then((data) => setUsers(data))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [retryKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setRetryKey((key) => key + 1);
  }

  return (
    <>
      <h1 className="page-title">작성자</h1>

      {loading && <Loading />}

      {!loading && error && (
        <ErrorMessage
          message="작성자 목록을 불러오지 못했어요."
          onRetry={handleRetry}
        />
      )}

      {!loading && !error && users.length === 0 && (
        <p className="empty">작성자가 없습니다</p>
      )}

      {!loading && !error && users.length > 0 && (
        <ul className="user-grid">
          {users.map((user) => (
            <li key={user.id}>
              <Link to={`/users/${user.id}`} className="card user-card">
                <b>{user.name}</b>
                <span className="muted">@{user.username}</span>
                <span>{user.email}</span>
                <span className="muted">{user.company.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
