import { useEffect, useState } from "react";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/*
 * TanStack Query (구 React Query) 라이브러리
 * - 서버에서 데이터를 가지고 올 때 필요한 것 (데이터, 로딩, 오류)
 *   → 직접 하면 useState 3개 + useEffect + try/catch/finally + AbortController
 *   → useQuery 한 번으로 줄어든다
 * - 설치 : npm install @tanstack/react-query
 *
 * 라이브러리가 자동으로 해주는 기능
 * 1. 캐싱 : 기존에 데이터가 있었으면 그걸 먼저 보여줌
 *  - queryKey(["users"])가 캐시의 이름표 → 같은 키면 저장된 데이터를 꺼내 씀
 *
 * 2. 백그라운드 재요청 : 캐시를 보여주는 동안 뒤에서 요청을 보내고, 응답이 오면 새로운 내용으로 변경한다.
 *  - isPending  : 캐시도 없이 처음 불러오는 중
 *  - isFetching : 캐시는 보여주면서 뒤에서 새로 확인하는 중
 *
 * 신선한 데이터 VS 썩은(stale) 데이터
 *
 * 데이터를 따로 관리(썩었는지 신선한지)
 *  - TanStack Query는 캐시에 저장한 데이터마다 아직 믿을 만한지(신선) 아니면 오래돼서 다시 확인해야 하는지(썩음)를 따로 관리
 * 신선함(fresh) : 캐시만 보여주고 서버에 다시 요청 안 함
 * 썩음(stale) : 캐시를 먼저 보여주고 뒤에서 다시 요청함
 *
 * 신선한지? 판단의 기준 : staleTime 옵션 (기본값 0초 → 받자마자 stale)
 *  → 예: staleTime: 10000 으로 설정하면 받은 뒤 10초 동안 신선 (이 파일 코드에는 staleTime이 없음)
 */
const BASE_URL = "https://jsonplaceholder.typicode.com";

// 요청 보내는 함수를 만들어서 리턴
async function fetchUsers(signal) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const response = await axios.get(`${BASE_URL}/users`, { signal });
  return response.data;
}

// useEffect 버전 : state 3개 + useEffect + AbortController로 직접 관리
function UsersWithEffect() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await fetchUsers(controller.signal);
        setUsers(data);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    load();

    return () => controller.abort();
  }, []);

  if (isLoading) return <p className="hint">⏳ 불러오는 중…</p>;
  if (error) return <p className="bad">❌ {error}</p>;
  return <UserList users={users} />;
}

function usePostPutDelete() {
  const queryClient = useQueryClient(); // main.jsx의 Provider에 넣어 둔 queryClient 꺼내기
  const mutation = useMutation({
    mutationFn: (newPost) => axios.post(`${BASE_URL}/posts`, newPost),
    // 맞는 주소 : mutationFn: (newPost) => axios.post(`${BASE_URL}/posts`, newPost),
    // (처음에 쓴 axios.post("/post")는 BASE_URL도 없고 posts의 s도 빠져서 404)
    // 새로운 post를 서버에 등록 -> 데이터베이스 업데이트 -> 화면에 state로 관리되는 posts는 업데이트가 필요한 것!
    // queryKey: ['posts'] 데이터가 낡았으니 새로 가져와 (데이터 재호출)
    // (참고) 이 파일에는 ['posts'] 쿼리가 없어서 실제로 다시 가져오는 건 없음 → 사용법 예시
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["posts"] }),
  });

  // mutation.mutate({ title: "새 글" }); // post 요청 보내기
  // mutation.isPending; // 보내는 중인지 확인
  return mutation; // 사용하는 쪽에서 mutation.mutate(...), mutation.isPending 으로 사용
}

// useEffect 사용 버전이랑 같은 내용
// 코드를 이렇게 작성했을 때 장점?
/* 1. 캐시 : 같은 쿼리 키는 한 번 담아 두고 다시 보여줄 때 바로 꺼낸다. (사용하지 않는 데이터를 항상 담아 두면
    문제가 생겨, 안 쓰는 데이터는 5분 뒤에 삭제한다 이것을 gcTime이라고 함)
  2. 새로 확인 : 캐시를 먼저 보여주고 뒤에서 다시 요청을 보낸다. (시간을 설정해서 몇 분 동안은 다시 요청 보내지 마 설정하는 것)
  3. 재시도 : 실패하면 3번까지 다시 시도하고 error 상태가 된다.
  4. 취소 : 화면이 사라지면 요청을 취소한다. (signal을 넘겨주면)
*/

function UsersWithQuery() {
  /**
   * data : 서버에서 받아온 데이터 (queryFn이 반환한 값, 처음엔 undefined)
   * isPending : 캐시도 없이 처음 불러오는 중이면 true (아직 데이터가 한 번도 없다 첫 로딩)
   * error : 요청이 실패했을 때의 에러 객체 (성공이면 null)
   * isFetching : 요청이 진행 중이면 true (캐시를 보여주면서 뒤에서 새로 확인할 때도 true)
   * refetch : 다시 요청하는 함수 (예: 새로고침 버튼 onClick={() => refetch()})
   */
  // useQuery 훅
  const { data, isPending, error, isFetching } = useQuery({
    queryKey: ["users"], // 해당 요청의 데이터의 이름표 ['users'] 받아 둔 데이터가 있으면 이걸 먼저 보여줌

    // 요청을 보내서 저장할 데이터를 넣어준다
    queryFn: ({ signal }) => fetchUsers(signal), // signal을 넘겨두면 화면이 사라질 때 요청을 취소함.
  });

  if (isPending) return <p className="hint">⏳ 불러오는 중…</p>;
  if (error) return <p className="bad">❌ {error.message}</p>;
  return (
    <>
      {isFetching && (
        <p className="hint">
          🔄 캐시를 먼저 보여 주고, 뒤에서 새로 확인하는 중
        </p>
      )}
      <UserList users={data} />
    </>
  );
}

function UserList({ users }) {
  return (
    <ol>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ol>
  );
}

// 1. QueryClient 적용하기
// 데이터를 보관하는 공간
// main.jsx에서 한 번 만들어 놓는다
// → const queryClient = new QueryClient(); 는 main.jsx로 옮김 (여기서 또 만들면 중복)

export default function TanstackQuery() {
  const [show, setShow] = useState(true);

  return (
    // QueryClientProvider: 원래 <App> 컴포넌트를 감싸게 해 놓는 게 정석이다
    // → main.jsx에서 <App>을 감싸고 있으므로 여기서는 Fragment(<>)로 바꿈
    <>
      <div className="stack">
        <div className="row">
          <button className="btn primary" onClick={() => setShow(!show)}>
            {show ? "숨기기" : "보이기"}
          </button>
          <span className="hint">← 숨겼다가 다시 보이게 해 보세요</span>
        </div>

        <div className="row" style={{ alignItems: "flex-start" }}>
          <div className="box" style={{ flex: 1, minWidth: 260 }}>
            <h3>① useEffect 버전</h3>
            <p className="hint">state 3개 + useEffect + AbortController</p>
            {show && <UsersWithEffect />}
          </div>
          <div className="box" style={{ flex: 1, minWidth: 260 }}>
            <h3>② useQuery 버전</h3>
            <p className="hint">useQuery 한 번</p>
            {show && <UsersWithQuery />}
          </div>
        </div>

        <div className="note">
          <h3>👉 확인해 보세요</h3>
          <ul>
            <li>
              다시 보이게 하면 ①은 또 1초 기다리지만, ②는 캐시에 있던 목록이
              바로 나온다
            </li>
            <li>
              코드 보기 탭에서 두 컴포넌트의 길이를 비교해 보세요. 하는 일은
              같다
            </li>
            <li>
              오후 react-blog은 useEffect + Custom Hook으로 만든다 → 도전 과제:
              AI에게 TanStack Query로 바꿔 달라고 하고 검증하기
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
