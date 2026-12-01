# AGENTS.md — react-blog 공통 지시

이 저장소에서 작업하는 모든 에이전트가 따르는 규칙입니다.
무엇을 만드는지는 [SPEC.md](SPEC.md)에 있습니다. 작업 전에 반드시 먼저 읽으세요.
추가 기능의 상세 명세와 확정된 결정 사항은 [FEATURES.md](FEATURES.md)에 있습니다.
싸이월드 리디자인은 [REDESIGN.md](REDESIGN.md)(범위와 결정), [DESIGN.md](DESIGN.md)(생김새 규칙), 단계 문서 `phase-1-layout.md` ~ `phase-5-polish.md`를 따릅니다.
작업 순서와 충돌 방지 규칙은 [WORKFLOW.md](WORKFLOW.md)에 있습니다.

## 1. 사용자와 작업 방식

- 사용자는 React를 배우는 학습자입니다. **모든 답변은 한국어로** 작성합니다.
- 코드를 고치기 전에 **변경 제안을 먼저 채팅으로 보여주고, 승인을 받은 뒤에** 수정합니다.
- 제안하는 변경마다 **파일 경로와 줄 번호**를 적습니다. 예: `src/start/pages/PostListPage.jsx:15`
- 사용자가 직접 쓴 한국어 주석은 지우거나 고치지 않습니다.
- 요청받지 않은 주석은 새로 추가하지 않습니다.
- 개념을 설명할 때는 이 프로젝트의 실제 파일과 줄 번호를 예로 듭니다.

## 2. 작업 범위

| 경로 | 규칙 |
|---|---|
| `src/start/` | **모든 구현은 여기서만** 합니다. |
| `src/start-backup/` | **절대 수정하지 않습니다.** 읽기 전용 참고 자료입니다. |
| `src/main.jsx` | `./start/App`을 불러오도록 바꾸는 것은 확정되었습니다. (SPEC.md 9장 1단계) 그 외의 수정은 사용자에게 먼저 확인합니다. |
| `index.html` | 다크모드 번쩍임 방지 스크립트(FEATURES.md D10-4)만 추가할 수 있습니다. |
| `src/index.css` | 기존 클래스를 먼저 재사용합니다. 새 클래스가 필요하면 제안한 뒤 추가합니다. |

## 3. 기술 스택 (이미 설치되어 있음)

- React 19, Vite, oxlint
- React Router v8: **`react-router`** 에서 import합니다. `react-router-dom`은 쓰지 않습니다.
- Axios: 모든 HTTP 요청에 사용합니다. `fetch`는 쓰지 않습니다.
- Zustand 5: 여러 페이지가 함께 쓰는 클라이언트 상태(북마크)에 사용합니다.
- TanStack Query 등 새 라이브러리는 설치하지 않습니다. 필요해 보이면 먼저 사용자에게 묻습니다.

## 4. 서버 주소와 API 규칙 (가장 중요)

- 서버 주소 `https://jsonplaceholder.typicode.com`은 **`src/start/api/client.js` 한 곳에만** 씁니다.
- `client.js`는 `axios.create({ baseURL })`로 인스턴스를 만들어 `export default` 합니다.
- 다른 파일은 `axios`를 직접 import하지 않고, 이 인스턴스만 사용합니다.
  - 예외: 취소 판별용 `axios.isCancel`
- 요청 함수는 `src/start/api/` 안에 모아 둡니다. 예: `posts.js`, `users.js`
- 페이지와 컴포넌트는 이 함수만 호출합니다. 경로 문자열(`/posts/...`)을 컴포넌트에 직접 쓰지 않습니다.
- 모든 요청 함수는 `{ signal }`을 받아 axios에 넘깁니다. 이렇게 해야 요청을 취소할 수 있습니다.
- 요청 함수는 `response.data`만 반환합니다.

## 5. 데이터 불러오기 패턴

데이터를 불러오는 모든 페이지는 아래 네 가지를 처리합니다.

1. **로딩**: 요청 중에는 `.loading` 영역을 보여줍니다.
2. **오류**: `.error` 영역에 메시지와 "다시 시도" 버튼을 보여줍니다.
3. **404**: 서버가 404를 주거나 주소의 id가 양의 정수가 아니면, 오류 대신 "찾을 수 없음" 화면을 보여줍니다.
4. **취소**: `useEffect` 안에서 `AbortController`를 만들고, cleanup에서 `abort()`를 호출합니다.
   - 취소로 생긴 에러(`axios.isCancel(err)`)는 무시합니다. 오류 화면으로 바꾸지 않습니다.

자세한 화면 문구와 흐름은 SPEC.md의 "공통 상태 처리"를 따릅니다.

## 6. 코드 스타일

- 함수 컴포넌트와 `export default function 이름()` 형식을 씁니다. 기존 파일과 같은 형식입니다.
- 파일 이름 규칙
  - 컴포넌트와 페이지: PascalCase `.jsx`
  - api와 store: camelCase `.js`
- 화면 이동에는 `<a href>` 대신 `Link`, `NavLink`, `useNavigate`를 씁니다.
- 주소의 파라미터는 `useParams`로 꺼냅니다. 값은 항상 문자열이므로 숫자로 쓸 때는 `Number()`로 바꿉니다.
- 스타일은 `src/index.css`의 기존 클래스를 씁니다.
  - 예: `card`, `post-list`, `post-item`, `btn`, `bookmark-btn`, `badge`, `comment`, `loading`, `error`, `empty`, `notice`
  - 인라인 스타일은 최소한으로만 씁니다.

## 7. 확인

변경을 마치면 아래를 실행하고 결과를 그대로 보고합니다.

```bash
npm run lint
npm run build
```

화면 확인이 필요하면 `npm run dev`로 실행합니다. 실패하면 숨기지 않고 출력과 함께 알립니다.
