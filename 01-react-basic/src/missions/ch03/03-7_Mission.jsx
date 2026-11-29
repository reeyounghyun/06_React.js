// 미션 03-7. State 3종 세트 — 숫자 · 불리언 · 문자열
//
// 목표: 여러 종류의 값을 useState 로 기억하고 바꿔 본다.
//
// 순서
//   1. 숫자   : const [likes, setLikes] = useState(0)
//               [좋아요 {likes}] 버튼을 누르면 +1
//   2. 불리언 : const [isOpen, setIsOpen] = useState(false)
//               버튼 글자는 {isOpen ? '접기 ▲' : '펼치기 ▼'}
//               누르면 setIsOpen(!isOpen)
//               {isOpen && <p>숨겨진 내용이 나타났다!</p>}   (조건부 렌더링은 04-3에서 자세히)
//   3. 문자열 : const [mood, setMood] = useState('보통')
//               [좋음] [나쁨] 버튼을 누르면 "오늘 기분: 좋음" 이 바뀐다
//
// 확인: 세 가지가 서로 영향을 주지 않고 따로따로 기억된다.
//
// ─── 추가 연습 ───────────────────────────────────────────────
//   4. 객체 — 간단한 회원가입 폼
//        const [form, setForm] = useState({ name: '', email: '' })
//        <input> 두 개(이름, 이메일)의 value 를 form.name / form.email 로 연결
//        onChange 에서 바뀐 칸만 고치고 나머지는 그대로 둔다
//          setForm({ ...form, name: e.target.value })
//          setForm({ ...form, email: e.target.value })
//        아래에 "이름: ○○ / 이메일: ○○" 를 실시간으로 보여준다
//        [초기화] 버튼: setForm({ name: '', email: '' })
//      ※ form.name = '홍길동' 처럼 직접 바꾸면 화면이 안 바뀐다! 꼭 새 객체로 교체할 것
//
//   5. 배열 — 검색 기록
//        const [keyword, setKeyword] = useState('')
//        const [history, setHistory] = useState([])
//        <input> 에 검색어를 쓰고 [검색] 을 누르면 기록 맨 뒤에 추가
//          setHistory([...history, keyword])
//          추가한 뒤 setKeyword('') 로 입력칸 비우기
//        기록은 목록으로 보여준다   (map 은 04-4에서 자세히)
//          <ul>{history.map((item, i) => <li key={i}>{item}</li>)}</ul>
//        [기록 전체 삭제] 버튼: setHistory([])
//        {history.length === 0 && <p>검색 기록이 없습니다.</p>}
//      ※ history.push(keyword) 는 원본을 바꾸기 때문에 화면이 안 바뀐다!
//
// 도전: ① 빈 검색어는 추가하지 않기  (if (keyword.trim() === '') return)
//       ② 이메일에 '@' 가 없으면 "이메일 형식이 아닙니다" 표시
import { useState } from "react";

export default function Mission() {
  // TODO 1~3. state 3개를 만드세요
  const [likes, setLikes] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [mood, setMood] = useState("보통");
  const [form, setForm] = useState({ name: "", email: "" });
  const [keyword, setKeyword] = useState("");
  const [history, setHistory] = useState([]);

  return (
    <div>
      <h3>1. 숫자</h3>
      {/* TODO 1 */}
      {/* 좋아요를 눌렀을때, +1씩 증가 */}
      <button type="button" className="btn" onClick={() => setLikes(likes + 1)}>
        👍좋아요
      </button>
      <span>{likes} 올라갑니다.</span>

      <h3>2. 불리언</h3>
      {/* TODO 2 */}
      <button
        type="button"
        className="btn"
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        {isOpen ? "접기 ▲" : "펼치기 ▼"}
      </button>
      {isOpen && <p>숨겨진 내용이 나타났다!</p>}

      <h3>3. 문자열</h3>
      {/* TODO 3 */}
      <button type="button" onClick={() => setMood("좋음")}>
        {" "}
        좋음
      </button>
      <button type="button" onClick={() => setMood("나쁨")}>
        {" "}
        나쁨
      </button>
      <p>오늘 기분: {mood}</p>

      <h3>4.회원가입 폼</h3>
      {/* TODO 4 */}
      {/* 이름 input, 이메일 input, 입력값 미리보기, [초기화] 버튼 */}
      <input type="text" placeholder="이름" value={form.name} onChange={(e) => {setForm({ ...form, name: e.target.value }); }}/>
      <input type="text" placeholder="이메일" value={form.email} onChange={(e) => {setForm({ ...form, email: e.target.value });}}/>
      <div>
        <span>이름: {form.name}</span>
        <span>이메일: {form.email}</span>
      </div>
      {form.email && !form.email.includes("@") && (
        <p style={{ color: "red" }}>이메일 형식이 아닙니다</p>
      )}
      <button type="button" className="btn" onClick={() => setForm({ name: "", email: "" })}>초기화</button>

      <h3>5.검색 기록</h3>
      {/* TODO 5 */}
      {/* 검색어 input + [검색] 버튼, 기록 목록(ul), [기록 전체 삭제] 버튼 */}
      <input type="text" placeholder="검색어" value={keyword} onChange={(e) => setKeyword(e.target.value)}/>
      <button type="button" className="btn" onClick={() => 
      {if (keyword.trim() === "") 
        return; setHistory([...history, keyword]); setKeyword(""); }
      }>      
      검색
      </button>
      <button type="button" className="btn" onClick={() => setHistory([])}>기록 전체 삭제</button>
      {history.length === 0 && <p>검색 기록이 없습니다.</p>}
      <ul> {history.map((item, i) => (<li key={i}>{item}</li> ))}</ul>
    </div>
  );
}