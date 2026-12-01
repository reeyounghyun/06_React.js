import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import axios from "axios";
import { createComment } from "../api/comments";
import ErrorMessage from "./ErrorMessage";
import useAuthStore from "../store/useAuthStore";

export default function CommentForm({ postId, onCreated }) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const [body, setBody] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const controllerRef = useRef(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  function handleChange(e) {
    setBody(e.target.value);
    setFieldError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submittingRef.current || !user) return;

    if (!body.trim()) {
      setFieldError("내용을 입력하세요");
      return;
    }

    submittingRef.current = true;
    const controller = new AbortController();
    controllerRef.current = controller;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const created = await createComment(
        {
          postId,
          name: user.name,
          email: user.email,
          body: body.trim(),
        },
        { signal: controller.signal },
      );
      onCreated({ ...created, id: `local-${Date.now()}` });
      setBody("");
    } catch (err) {
      if (axios.isCancel(err)) return;
      setSubmitError(err);
    } finally {
      submittingRef.current = false;
      if (!controller.signal.aborted) setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="comment-form comment-login">
        <p>로그인하면 댓글을 쓸 수 있어요.</p>
        <Link to="/login" state={{ from: location }} className="btn">
          로그인
        </Link>
      </div>
    );
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit} noValidate>
      <h3 className="comment-form-title">댓글 쓰기</h3>

      {submitError && (
        <ErrorMessage message="댓글을 저장하지 못했어요. 다시 작성해 주세요." />
      )}

      <div className="comment-form-row">
        <span className="comment-author">{user.name}</span>
        <div className="comment-field">
          <label htmlFor="comment-body" className="sr-only">
            내용
          </label>
          <textarea
            id="comment-body"
            name="body"
            className="textarea"
            rows={2}
            placeholder="댓글을 남겨 주세요"
            value={body}
            onChange={handleChange}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? "comment-body-error" : undefined}
          />
          {fieldError && (
            <p id="comment-body-error" className="field-error">
              {fieldError}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="btn primary comment-submit"
          disabled={submitting}
        >
          {submitting ? "작성 중..." : "확인"}
        </button>
      </div>
    </form>
  );
}
