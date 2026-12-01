import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation } from "react-router";
import axios from "axios";
import { getUserByUsername } from "../api/users";
import ErrorMessage from "../components/ErrorMessage";
import useAuthStore from "../store/useAuthStore";

export default function LoginPage() {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);

  const [username, setUsername] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState(null);
  const controllerRef = useRef(null);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  const from = location.state?.from;
  const to =
    from && from.pathname !== "/login"
      ? from.pathname + from.search + from.hash
      : "/";

  if (user) {
    return <Navigate to={to} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const trimmed = username.trim();
    if (!trimmed) {
      setFieldError("아이디를 입력하세요");
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    setSubmitting(true);
    setRequestError(null);

    try {
      const found = await getUserByUsername(trimmed, {
        signal: controller.signal,
      });
      if (!found) {
        setFieldError("없는 아이디예요");
        setSubmitting(false);
        return;
      }
      login(found);
    } catch (err) {
      if (axios.isCancel(err)) return;
      setRequestError(err);
      setSubmitting(false);
    }
  }

  function handleChange(e) {
    setUsername(e.target.value);
    setFieldError("");
  }

  return (
    <>
      <h1 className="page-title">로그인</h1>
      <p className="notice">
        비밀번호 없이 아이디로만 로그인하는 연습용 화면이에요. 테스트 아이디:
        Bret, Antonette, Samantha
      </p>

      {requestError && (
        <ErrorMessage message="로그인 요청에 실패했어요. 다시 시도해 주세요." />
      )}

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="login-username">아이디</label>
        <input
          id="login-username"
          className="input"
          value={username}
          onChange={handleChange}
          autoComplete="username"
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? "login-username-error" : undefined}
        />
        {fieldError && (
          <p id="login-username-error" className="field-error">
            {fieldError}
          </p>
        )}
        <p className="form-actions">
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? "확인 중..." : "로그인"}
          </button>
        </p>
      </form>
    </>
  );
}
