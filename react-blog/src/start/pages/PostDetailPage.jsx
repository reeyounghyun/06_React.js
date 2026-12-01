import { useEffect, useRef, useState } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router";
import axios from "axios";
import { getPost, getPostComments, deletePost } from "../api/posts";
import { getUser } from "../api/users";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import BookmarkButton from "../components/BookmarkButton";
import CommentForm from "../components/CommentForm";
import useBookmarkStore from "../store/useBookmarkStore";
import useAuthStore from "../store/useAuthStore";

export default function PostDetailPage() {
  const { postId } = useParams();
  const id = Number(postId);
  const isValidId = Number.isInteger(id) && id > 0;
  const location = useLocation();
  const navigate = useNavigate();
  const removeBookmark = useBookmarkStore((s) => s.removeBookmark);
  const user = useAuthStore((s) => s.user);

  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const [updated, setUpdated] = useState(() => location.state?.updated ?? null);
  const [prevPostId, setPrevPostId] = useState(postId);
  if (prevPostId !== postId) {
    setPrevPostId(postId);
    setUpdated(null);
  }
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const deleteControllerRef = useRef(null);

  useEffect(() => {
    if (!isValidId) return;

    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([getPost(id, { signal }), getPostComments(id, { signal })])
      .then(async ([post, comments]) => {
        const author = await getUser(post.userId, { signal });
        setResult({ id, post, comments, author });
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setFailure({ id, notFound: err.response?.status === 404 });
      });

    return () => controller.abort();
  }, [id, isValidId, retryKey]);

  useEffect(() => {
    if (location.state) {
      navigate(location.pathname + location.search, {
        replace: true,
        state: null,
      });
    }
  }, [location, navigate]);

  useEffect(() => {
    return () => deleteControllerRef.current?.abort();
  }, []);

  const current = result?.id === id ? result : null;
  const currentFailure = failure?.id === id ? failure : null;
  const notFound = !isValidId || currentFailure?.notFound;
  const loading = isValidId && !current && !currentFailure;
  const isUpdated = updated?.id === id;
  const post = current && (isUpdated ? { ...current.post, ...updated } : current.post);

  function handleRetry() {
    setFailure(null);
    setRetryKey((key) => key + 1);
  }

  function handleCommentCreated(comment) {
    setResult((prev) =>
      prev && prev.id === comment.postId
        ? { ...prev, comments: [...prev.comments, comment] }
        : prev,
    );
  }

  async function handleDelete() {
    if (!window.confirm("정말 삭제할까요?")) return;

    const controller = new AbortController();
    deleteControllerRef.current = controller;
    setDeleting(true);
    setDeleteError(null);

    try {
      await deletePost(id, { signal: controller.signal });
      removeBookmark(id);
      navigate("/posts", { state: { deletedId: id } });
    } catch (err) {
      if (axios.isCancel(err)) return;
      setDeleteError(err);
      setDeleting(false);
    }
  }

  return (
    <>
      <h1 className="page-title">글 상세</h1>

      {loading && <Loading />}

      {notFound && (
        <div className="card">
          <p>#{postId} 글을 찾을 수 없어요.</p>
          <p>
            <Link to="/posts" className="btn">
              목록으로
            </Link>
          </p>
        </div>
      )}

      {currentFailure && !currentFailure.notFound && (
        <ErrorMessage message="글을 불러오지 못했어요." onRetry={handleRetry} />
      )}

      {current && (
        <>
          {isUpdated && (
            <p className="notice">
              수정되었어요. 연습용 API라서 새로고침하면 원래 글이 보여요.
            </p>
          )}
          {deleteError && <ErrorMessage message="글을 삭제하지 못했어요." />}

          <article className="card">
            <h2>{post.title}</h2>
            <p>
              <BookmarkButton post={post} />
            </p>
            <p className="muted">
              작성자:{" "}
              <Link to={`/users/${current.author.id}`}>
                {current.author.name}
              </Link>
            </p>
            <p>{post.body}</p>
            {user?.id === post.userId && (
              <p className="form-actions">
                <Link to={`/posts/${id}/edit`} className="btn">
                  수정
                </Link>
                <button
                  type="button"
                  className="btn"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? "삭제 중..." : "삭제"}
                </button>
              </p>
            )}
          </article>

          <section className="card">
            <h3>댓글 {current.comments.length}개</h3>
            {current.comments.length === 0 && (
              <p className="empty">댓글이 없습니다</p>
            )}
            {current.comments.map((comment) => (
              <div key={comment.id} className="comment">
                <p>
                  <b>{comment.name}</b>{" "}
                  <span className="muted">{comment.email}</span>
                </p>
                <p>{comment.body}</p>
              </div>
            ))}
            <CommentForm
              key={id}
              postId={id}
              onCreated={handleCommentCreated}
            />
          </section>
        </>
      )}

      {!notFound && (
        <p>
          <Link to="/posts" className="btn">
            목록
          </Link>

          {id > 1 && (
            <Link to={`/posts/${id - 1}`} className="btn">
              이전글
            </Link>
          )}

          {id < 100 && (
            <Link to={`/posts/${id + 1}`} className="btn">
              다음글
            </Link>
          )}
        </p>
      )}
    </>
  );
}
