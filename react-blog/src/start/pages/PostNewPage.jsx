import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import { createPost } from "../api/posts";
import ErrorMessage from "../components/ErrorMessage";
import PostForm from "../components/PostForm";
import useAuthStore from "../store/useAuthStore";

export default function PostNewPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const controllerRef = useRef(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  async function handleSubmit(values) {
    if (submittingRef.current) return;
    submittingRef.current = true;

    const controller = new AbortController();
    controllerRef.current = controller;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const created = await createPost(
        { ...values, userId: user.id },
        { signal: controller.signal },
      );
      navigate("/posts", { state: { created } });
    } catch (err) {
      if (axios.isCancel(err)) return;
      submittingRef.current = false;
      setSubmitError(err);
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1 className="page-title">글쓰기</h1>
      <p className="notice">
        연습용 API라서 실제로 저장되지 않아요. 새로고침하면 원래대로 돌아갑니다.
      </p>

      {submitError && (
        <ErrorMessage message="글을 저장하지 못했어요. 다시 저장해 주세요." />
      )}

      <PostForm
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="저장"
      />
    </>
  );
}
