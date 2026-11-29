// 🎯 미션 08-4. 새 알림 개수를 탭 제목에 — useEffect
// 📘 문법 — useEffect
//
// 기능: 읽지 않은 알림 개수를 브라우저 탭 제목에 보여 주는 기능
// 목표: React 바깥에 있는 "브라우저 탭 제목"을 state와 맞춘다 (= 외부 시스템과 동기화)
//
// 순서
//   1. import에 useEffect 를 추가한다
//   2. unread가 바뀔 때마다 탭 제목을 바꾸는 effect를 만든다
//      - 탭 제목은 document.title 에 문자열을 넣으면 바뀐다
//      - unread가 1 이상이면 "(3) 새 알림" 처럼, 0이면 "알림 없음"
//      - 의존성 배열에는 effect 안에서 쓰는 state를 넣는다
//   3. effect 안에 console.log 를 넣고, 언제 실행되는지 콘솔로 확인한다
//   4. (도전) [이름 바꾸기] 버튼을 누르면 effect가 실행되는지 확인하고, 이유를 말해 본다 (08-5)
//
// ✅ 확인: [알림 오기]를 누를 때마다 브라우저 탭 제목이 "(3) 새 알림" 처럼 바뀐다
// 💡 렌더링(화면 계산) → 화면 반영 → effect 실행  순서다
// 📖 막히면: 08-4 예제
//
// ─── 추가 연습 ───────────────────────────────────────────────
//   5. 다크 모드 — 페이지 배경색을 state와 맞추기
//        const [isDark, setIsDark] = useState(false)
//        [다크 모드 켜기/끄기] 버튼으로 isDark 를 뒤집는다   setIsDark(!isDark)
//        isDark 가 바뀔 때마다 effect 에서 페이지 색을 바꾼다
//          document.body.style.backgroundColor = isDark ? '#222' : '#fff'
//          document.body.style.color           = isDark ? '#fff' : '#222'
//        버튼 글자도 isDark 에 따라 "다크 모드 끄기" / "다크 모드 켜기" 로 바뀌게
//      ※ document.body 는 React 바깥(외부 시스템)이라서 effect 로 맞춰 준다
//
//   6. 할 일 개수 + 이름 — 의존성이 두 개인 effect
//        const [user, setUser] = useState('')
//        const [todoLeft, setTodoLeft] = useState(3)
//        <input> 에 이름을 쓰면 user 가 바뀐다
//        [하나 완료] 버튼: todoLeft 를 1 줄인다 (0 아래로는 안 내려가게)
//        effect 에서 탭 제목을 바꾼다
//          user 가 있으면  "영현님, 할 일 3개"
//          user 가 비어 있으면 "할 일 3개"
//        의존성 배열에는 effect 안에서 쓰는 state 를 "모두" 넣는다  →  [user, todoLeft]
//      ※ [todoLeft] 만 넣으면? 이름을 바꿔도 탭 제목이 안 바뀐다. 직접 확인해 볼 것
//
// 도전: ① 6번 effect 에 console.log 를 넣고, [이름 바꾸기]·[알림 오기] 를 눌렀을 때도 실행되는지 확인
//       ② 다크 모드를 켠 채로 다른 레슨으로 이동하면 배경이 그대로 남는다. 왜 그럴까? (힌트: 08-6 Cleanup)
import { useState, useEffect } from "react";

export default function Mission() {
  const [unread, setUnread] = useState(0);
  const [name, setName] = useState("리액트");
  const [isDark, setIsDark] = useState(false);
  const [user, setUser] = useState("");
  const [todoLeft, setTodoLeft] = useState(3);
  
  // TODO 2~3
  useEffect(() => {
    console.log(`effect 실행: unread = ${unread}`);
    document.title = unread > 0 ? `(${unread}) 새 알림` : "알림 없음";
  }, [unread]);

  // TODO 5 — isDark 가 바뀔 때마다 document.body 색 바꾸기

  useEffect(() => {
    console.log(`다크모드 실행: ${isDark}`)
    document.body.style.backgroundColor = isDark ? "#222" : "#fff";
    document.body.style.color = isDark ? "#fff" : "#222";
  }, [isDark])

  // TODO 6 — user, todoLeft 로 탭 제목 바꾸기 (의존성 두 개)
  useEffect(() => {
    console.log(`effect 실행: user = ${user}, todoLeft = ${todoLeft}`);
    document.title = user
      ? `${user}님, 할 일 ${todoLeft}개`
      : `할 일 ${todoLeft}개`;
  }, [user, todoLeft]);

  //TODO 4
  /*
  문제:[이름 바꾸기] 버튼을 누르면 effect가 실행되는지 확인하고, 이유를 말해 본다 (08-5)
  답변: 의존성 배열에 unread만 들어 있어요, 그래서 effect는 unread가 바뀔 때만 실행된다. */

  return (
    <div
      style={{
        backgroundColor: isDark ? "#222" : "#fff",
        color: isDark ? "#fff" : "#222",
        padding: 16,
      }}
    >
      <div>
        <h3>
          🔔 {name}님의 알림: {unread}개
        </h3>
        <button onClick={() => setUnread(unread + 1)}>알림 오기</button>
        <button onClick={() => setUnread(0)}>모두 읽음</button>
        <button onClick={() => setName(name === "리액트" ? "훅스" : "리액트")}>
          이름 바꾸기
        </button>
        <p>
          <small>👆 누르고 브라우저 탭 제목을 보세요</small>
        </p>
        <h3>5. 다크 모드</h3>
        {/* TODO 5 */}
        {/* [다크 모드 켜기/끄기] 버튼 */}
        <button type="button" onClick={() => setIsDark(!isDark)}>
          {isDark ? "다크 모드 끄기" : "다크 모드 켜기"}
        </button>
      </div>
      <h3>6. 할 일 개수 + 이름</h3>
      {/* TODO 6 */}
      {/* 이름 input, "남은 할 일: N개" 표시, [하나 완료] 버튼 */}
      <div>
        <input
          type="text"
          placeholder="이름"
          value={user}
          onChange={(e) => {
            setUser(e.target.value);
          }}
        />
        <p style={{ display: "inline-blcok", paddingRight: 9 }}>
          남은 할 일: {todoLeft} 개
        </p>
        <button
          type="button"
          onClick={() => setTodoLeft(todoLeft > 0 ? todoLeft - 1 : 0)}
        >
          {" "}
          하나 완료
        </button>
      </div>
    </div>
  );
}
