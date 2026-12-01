import { useEffect, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import { getPosts } from "../api/posts";
import Loading from "./Loading";
import ErrorMessage from "./ErrorMessage";
import { dummyDate } from "../data/dummy";

export default function UpdatedNews() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getPosts({ signal: controller.signal })
      .then((data) => setPosts(data))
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

  const latest = [...posts].sort((a, b) => b.id - a.id).slice(0, 5);

  return (
    <section className="section" aria-labelledby="updated-news-title">
      <h2 id="updated-news-title" className="section-title">
        Updated news
      </h2>

      {loading && <Loading />}

      {!loading && error && (
        <ErrorMessage message="새 글을 불러오지 못했어요." onRetry={handleRetry} />
      )}

      {!loading && !error && latest.length === 0 && (
        <p className="empty">새 글이 없습니다</p>
      )}

      {!loading && !error && latest.length > 0 && (
        <ul className="news-list">
          {latest.map((post) => (
            <li key={post.id} className="news-item">
              <span className="news-label">[게시판]</span>
              <Link to={`/posts/${post.id}`} className="news-title">
                {post.title}
              </Link>
              <span className="news-date">{dummyDate(post.id)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
