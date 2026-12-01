import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import axios from "axios";
import { getPosts } from "../api/posts";
import { getUsers } from "../api/users";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import BookmarkButton from "../components/BookmarkButton";
import PostFilter from "../components/PostFilter";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 10;

export default function PostListPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const [users, setUsers] = useState(null);
  const [usersStatus, setUsersStatus] = useState("loading");
  const [usersRetryKey, setUsersRetryKey] = useState(0);

  const [searchParams, setSearchParams] = useSearchParams();

  const location = useLocation();
  const navigate = useNavigate();
  const [created] = useState(() => location.state?.created ?? null);
  const [deletedId] = useState(() => location.state?.deletedId ?? null);

  useEffect(() => {
    if (location.state) {
      navigate(location.pathname + location.search, {
        replace: true,
        state: null,
      });
    }
  }, [location, navigate]);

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

  useEffect(() => {
    const controller = new AbortController();

    getUsers({ signal: controller.signal })
      .then((data) => {
        setUsers(data);
        setUsersStatus("success");
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setUsersStatus("error");
      });

    return () => controller.abort();
  }, [usersRetryKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setRetryKey((key) => key + 1);
  }

  function handleRetryUsers() {
    setUsersStatus("loading");
    setUsersRetryKey((key) => key + 1);
  }

  const q = searchParams.get("q") ?? "";
  const rawUserId = searchParams.get("userId") ?? "";

  const visiblePosts = deletedId ? posts.filter((p) => p.id !== deletedId) : posts;
  const userIds = [...new Set(visiblePosts.map((p) => p.userId))].sort((a, b) => a - b);
  const nameById = Object.fromEntries((users ?? []).map((u) => [u.id, u.name]));
  const userId = userIds.includes(Number(rawUserId)) ? Number(rawUserId) : null;

  const keyword = q.trim().toLowerCase();
  const filtered = visiblePosts
    .filter((p) => userId === null || p.userId === userId)
    .filter((p) => p.title.toLowerCase().includes(keyword));
  const isFiltering = keyword !== "" || userId !== null;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(
    Math.max(1, Math.floor(Number(searchParams.get("page"))) || 1),
    totalPages,
  );
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleFilterChange(changes) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => {
          if (value) next.set(key, value);
          else next.delete(key);
        });
        next.delete("page");
        return next;
      },
      { replace: "q" in changes },
    );
  }

  function handleReset() {
    setSearchParams({});
  }

  function handlePageChange(nextPage) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage === 1) next.delete("page");
      else next.set("page", String(nextPage));
      return next;
    });
    window.scrollTo(0, 0);
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">글 목록</h1>
        <Link to="/posts/new" className="btn primary">
          글쓰기
        </Link>
      </div>

      {created && (
        <p className="notice">
          '{created.title}'이 작성되었어요 (응답 id: {created.id})
        </p>
      )}

      {deletedId && (
        <p className="notice">
          #{deletedId} 글이 삭제되었어요. 연습용 API라서 새로고침하면 다시 보여요.
        </p>
      )}

      {loading && <Loading />}

      {!loading && error && (
        <ErrorMessage
          message="글 목록을 불러오지 못했어요."
          onRetry={handleRetry}
        />
      )}

      {!loading && !error && posts.length === 0 && (
        <p className="empty">글이 없습니다</p>
      )}

      {!loading && !error && posts.length > 0 && (
        <>
          <PostFilter
            q={q}
            userId={userId === null ? "" : String(userId)}
            userIds={userIds}
            nameById={nameById}
            usersStatus={usersStatus}
            canReset={q !== "" || rawUserId !== ""}
            onChange={handleFilterChange}
            onReset={handleReset}
            onRetryUsers={handleRetryUsers}
          />

          {isFiltering && (
            <p className="muted">검색 결과 {filtered.length}개</p>
          )}

          {filtered.length === 0 && (
            <p className="empty">
              {keyword
                ? `'${q.trim()}'에 맞는 글이 없습니다`
                : "조건에 맞는 글이 없습니다"}
            </p>
          )}

          {filtered.length > 0 && (
            <ul className="post-list">
              {pageItems.map((post) => (
                <li key={post.id} className="post-item">
                  <span className="muted">#{post.id}</span>
                  <Link to={`/posts/${post.id}`}>{post.title}</Link>
                  <BookmarkButton post={post} />
                </li>
              ))}
            </ul>
          )}

          {totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={handlePageChange}
            />
          )}
        </>
      )}
    </>
  );
}
