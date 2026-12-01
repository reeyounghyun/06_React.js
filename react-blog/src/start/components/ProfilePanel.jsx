import { useEffect, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import { getUsers } from "../api/users";
import Loading from "./Loading";
import ErrorMessage from "./ErrorMessage";
import { mood } from "../data/dummy";

export default function ProfilePanel() {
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

  const me = users.find((u) => u.id === 1);

  return (
    <aside className="profile-panel" aria-label="프로필">
      {loading && <Loading />}

      {!loading && error && (
        <ErrorMessage message="프로필을 불러오지 못했어요." onRetry={handleRetry} />
      )}

      {!loading && !error && me && (
        <>
          <div className="profile-photo" aria-hidden="true">
            {me.name[0]}
          </div>
          <p className="profile-mood">
            TODAY IS... <span aria-hidden="true">{mood.emoji}</span> {mood.label}
          </p>
          <p className="profile-intro">{me.company.catchPhrase}</p>
          <p className="profile-name">
            <Link to="/users/1">{me.name}</Link>
          </p>
          <p className="muted">{me.email}</p>
          <select className="input" defaultValue="" aria-label="일촌 파도타기">
            <option value="">일촌 파도타기 ▼</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </>
      )}
    </aside>
  );
}
