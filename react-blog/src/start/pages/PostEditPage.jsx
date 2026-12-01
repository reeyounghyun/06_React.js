import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router";
import axios from "axios";
import { getPost, updatePost } from "../api/posts";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import PostForm from "../components/PostForm";
import useAuthStore from "../store/useAuthStore";

export default function PostEditPage() {
  const { postId } = useParams();
  const id = Number(postId);
  const isValidId = Number.isInteger(id) && id > 0;
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const controllerRef = useRef(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!isValidId) return;

    const controller = new AbortController();

    getPost(id, { signal: controller.signal })
      .then((post) => setResult({ id, post }))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setFailure({ id, notFound: err.response?.status === 404 });
      });

    return () => controller.abort();
  }, [id, isValidId, retryKey]);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  const current = result?.id === id ? result : null;
  const currentFailure = failure?.id === id ? failure : null;
  const notFound = !isValidId || currentFailure?.notFound;
  const loading = isValidId && !current && !currentFailure;
  const isOwner = current && user?.id === current.post.userId;

  function handleRetry() {
    setFailure(null);
    setRetryKey((key) => key + 1);
  }

  async function handleSubmit(values) {
    if (submittingRef.current) return;
    submittingRef.current = true;

    const controller = new AbortController();
    controllerRef.current = controller;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const updated = await updatePost(
        id,
        { ...current.post, ...values },
        { signal: controller.signal },
      );
      navigate(`/posts/${id}`, { state: { updated } });
    } catch (err) {
      if (axios.isCancel(err)) return;
      submittingRef.current = false;
      setSubmitError(err);
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1 className="page-title">글 수정</h1>
      <p className="notice">
        연습용 API라서 실제로 저장되지 않아요. 새로고침하면 원래대로 돌아갑니다.
      </p>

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

      {current && !isOwner && (
        <div className="card">
          <p>이 글을 수정할 권한이 없어요.</p>
          <p>
            <Link to={`/posts/${id}`} className="btn">
              글로 돌아가기
            </Link>
          </p>
        </div>
      )}

      {current && isOwner && (
        <>
          {submitError && (
            <ErrorMessage message="글을 수정하지 못했어요. 다시 저장해 주세요." />
          )}
          <PostForm
            key={id}
            initialValues={{ title: current.post.title, body: current.post.body }}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="수정"
          />
        </>
      )}
    </>
  );
}
