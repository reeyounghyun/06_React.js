import { useEffect, useState } from "react";
import axios from "axios";

/*
 * 서버 데이터의 상태
 * 데이터 / 로딩 중 / 오류
 *  */
const BASE_URL = "https://jsonplaceholder.typicode.com";

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);

      // axios 전용 에러 객체
      // 요청이 취소되면 axios 전용 "취소 에러"(CanceledError)를 던진다
      // → catch에서 axios.isCancel(err)로 진짜 오류와 구분해서 무시할 수 있다
      reject(new axios.CanceledError());
    });
  });
}

function toMessage(err) {
  if (err.response) {
    if (err.response.status === 404) return "그런 사용자가 없어요 (404)";
    return `서버 오류가 났어요 (${err.response.status})`;
  }
  return "서버에 연결할 수 없어요. 인터넷 연결을 확인하세요";
}

export default function LoadingError() {
  const [userId, setUserId] = useState(1);
  const [slow, setSlow] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const [user, setUser] = useState(null); // 데이터 : 서버가 보내준 사용자 정보
  const [isLoading, setIsLoading] = useState(true); // 로딩 중 : 응답을 기다리는 중인지
  const [error, setError] = useState(null); // 오류 : 실패했을 때의 에러 메시지

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      // 상태값이 바뀌면서 - isLoading 상태 변경
      setIsLoading(true); // 1. 요청 시작 -> 로딩 중 켜기
      setError(null); // 이전 오류는 지우기
      try {
        if (slow) await wait(1500, controller.signal);
        const response = await axios.get(`${BASE_URL}/users/${userId}`, {
          signal: controller.signal,
        });

        // 2. 성공 -> 데이터 저장
        // 성공하면 데이터를 user 상태에 담기
        setUser(response.data);
      } catch (err) {
        if (axios.isCancel(err)) return;

        // 2. 실패 -> 오류 메시지 저장
        // 오류 상태를 저장
        setError(toMessage(err));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
        // setIsLoading(false); => 3. 성공이든 실패든 끝났으니 로딩 중 끄기
        // 취소된 요청이면 isLoading 상태를 끄지 않는다
      }
    }
    loadUser();

    return () => controller.abort();
  }, [userId, slow, retryCount]);

  let content;
  // 로딩 중일 때
  if (isLoading) {
    content = <p className="hint">⏳ 불러오는 중…</p>;
  } else if (error) {
    // 에러 (Error)
    content = (
      <div className="row">
        <span className="bad">❌ {error}</span>
        <button className="btn" onClick={() => setRetryCount(retryCount + 1)}>
          다시 시도
        </button>
      </div>
    );
  } else {
    // 정상 (data)
    content = (
      <>
        <h3>👤 {user.name}</h3>
        <p>
          📧 {user.email} · 📍 {user.address.city}
        </p>
      </>
    );
  }

  return (
    <div className="stack">
      <div className="box stack">
        <div className="row">
          <b>사용자</b>
          {[1, 2, 3, 999].map((id) => (
            <button
              key={id}
              className={id === userId ? "btn primary" : "btn"}
              onClick={() => setUserId(id)}
            >
              {id === 999 ? "999 (없는 사용자)" : id}
            </button>
          ))}
        </div>
        <label className="row">
          <input
            type="checkbox"
            checked={slow}
            onChange={(e) => setSlow(e.target.checked)}
          />
          느린 인터넷 흉내 (1.5초 기다렸다가 요청)
        </label>
      </div>

      <div className="box" style={{ minHeight: 90 }}>
        {content}
      </div>

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>
            999를 누르면 404 → "그런 사용자가 없어요". [다시 시도]를 눌러도 같은
            결과 (주소가 같으니까)
          </li>
          <li>
            인터넷 끊김 흉내: F12 → Network 탭 → No throttling 을 <b>Offline</b>
            으로 바꾸고 [다시 시도] → err.response 가 없는 오류
          </li>
          <li>
            체크를 끄고 Network 탭에서 <b>Slow 4G</b>를 골라도 로딩 화면을 볼 수
            있다 (진짜 느린 인터넷 흉내)
          </li>
        </ul>
      </div>
    </div>
  );
}
