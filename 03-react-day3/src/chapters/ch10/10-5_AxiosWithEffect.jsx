import { useEffect, useState } from "react";
import axios from "axios";

const BASE_URL = "https://jsonplaceholder.typicode.com";

export default function AxiosWithEffect() {
  const [userId, setUserId] = useState(1);
  const [posts, setPosts] = useState([]);
  const [logs, setLogs] = useState([]);

  /*
   ** 화면이 열릴 때 데이터 가져오기 **
   * 화면이 처음 열릴 때 + userId가 바뀔 때마다 데이터를 가져온다
   * - 서버에 요청을 보내고 응답을 받는 것 = Axios, fetch
   * - 언제 요청을 보낼지 정해주는 것 = useEffect
   *   (화면은 return의 JSX로 React가 그리고, useEffect는 그린 "다음에" 실행된다)
   * - [userId] : 이 값이 바뀌면 effect를 다시 실행한다
   */

  useEffect(() => {
    /**
     * AbortController
     * - 브라우저에 들어 있는 객체
     * - 이미 보낸 요청을 중간에 취소할 때 사용
     */
    const controller = new AbortController();

    async function loadPosts() {
      setLogs((prev) => [...prev, `📤 요청 시작  userId=${userId}`]);
      try {
        const response = await axios.get(`${BASE_URL}/posts`, {
          params: { userId },
          // 요청에 붙이는 신호
          signal: controller.signal,
        });
        // 상태 변경되어 화면이 리렌더링 됨
        setPosts(response.data);
        setLogs((prev) => [
          ...prev,
          `✅ 도착     userId=${userId} (${response.data.length}개)`,
        ]);
      } catch (error) {
        if (axios.isCancel(error)) {
          setLogs((prev) => [
            ...prev,
            `🚫 취소됨   userId=${userId} (cleanup)`,
          ]);
          return;
        }
        setLogs((prev) => [...prev, `❌ 실패     ${error.message}`]);
      }
    }
    loadPosts();

    return () => controller.abort(); // cleanup: 다음 effect 실행 전 / 화면이 사라질 때 이전 요청 취소
  }, [userId]); // useEffect를 동작시키는 트리거 (처음 화면이 열릴 때 + userId가 변경되었을 때 동작함)

  return (
    <div className="stack">
      <div className="box stack">
        <div className="row">
          <b>사용자</b>
          {[1, 2, 3, 4, 5].map((id) => (
            <button
              key={id}
              className={id === userId ? "btn primary" : "btn"}
              onClick={() => setUserId(id)}
            >
              {id}
            </button>
          ))}
          <span className="hint">← 빠르게 여러 번 눌러 보세요</span>
        </div>
        <div className="cmd" style={{ maxHeight: 160 }}>
          {logs.join("\n")}
        </div>
      </div>

      <div className="box">
        <h3>
          📝 {userId}번 사용자의 글 ({posts.length}개)
        </h3>
        <ol>
          {posts.map((post) => (
            <li key={post.id}>{post.title}</li>
          ))}
        </ol>
      </div>

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>
            처음 열었을 때 로그: 요청 시작이 두 번 → 첫 번째는 취소됨 → 도착 1번
            (StrictMode가 effect를 한 번 더 실행해 본 것)
          </li>
          <li>
            사용자 버튼을 빠르게 누르면 이전 요청들이 "취소됨"으로 바뀌고,
            마지막 사용자 결과만 남는다
          </li>
          <li>
            아직 빠진 것: 기다리는 동안 "불러오는 중", 실패했을 때 안내 → 10-6
          </li>
        </ul>
      </div>
    </div>
  );
}
