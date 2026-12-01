import { useState } from "react";
import { useNavigate } from "react-router";

export default function PostForm({
  initialValues = { title: "", body: "" },
  onSubmit,
  submitting,
  submitLabel = "저장",
}) {
  const navigate = useNavigate();
  const [title, setTitle] = useState(initialValues.title);
  const [body, setBody] = useState(initialValues.body);
  const [errors, setErrors] = useState({});

  function validate() {
    const next = {};
    const trimmedTitle = title.trim();
    if (!trimmedTitle) next.title = "제목을 입력하세요";
    else if (trimmedTitle.length > 100) next.title = "제목은 100자 이하로 입력하세요";
    if (!body.trim()) next.body = "본문을 입력하세요";
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({ title: title.trim(), body: body.trim() });
  }

  function handleTitleChange(e) {
    setTitle(e.target.value);
    setErrors((prev) => ({ ...prev, title: undefined }));
  }

  function handleBodyChange(e) {
    setBody(e.target.value);
    setErrors((prev) => ({ ...prev, body: undefined }));
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="post-title">제목</label>
      <input
        id="post-title"
        className="input"
        value={title}
        onChange={handleTitleChange}
        aria-invalid={Boolean(errors.title)}
        aria-describedby={errors.title ? "post-title-error" : undefined}
      />
      {errors.title && (
        <p id="post-title-error" className="field-error">
          {errors.title}
        </p>
      )}

      <label htmlFor="post-body">본문</label>
      <textarea
        id="post-body"
        className="textarea"
        value={body}
        onChange={handleBodyChange}
        aria-invalid={Boolean(errors.body)}
        aria-describedby={errors.body ? "post-body-error" : undefined}
      />
      {errors.body && (
        <p id="post-body-error" className="field-error">
          {errors.body}
        </p>
      )}

      <p className="form-actions">
        <button type="button" className="btn" onClick={() => navigate(-1)}>
          취소
        </button>
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? "저장 중..." : submitLabel}
        </button>
      </p>
    </form>
  );
}
