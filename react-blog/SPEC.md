# SPEC.md — React Blog 스펙

## 1. 목표

JSONPlaceholder의 **진짜 데이터**로 블로그를 만듭니다.

- 글 목록, 글 상세, 작성자 페이지를 만들고 서로 링크로 연결합니다.
- 모든 페이지에서 **로딩, 오류, 404, 요청 취소**를 처리합니다.

- 스택: React 19, React Router(`react-router`), Axios, Zustand
- 작업 폴더: `src/start/` (`src/start-backup/`은 수정 금지)
- 공통 규칙: [AGENTS.md](AGENTS.md)

## 2. 폴더 구조 (완성 기준)

```
src/start/
├── App.jsx                  라우트 정의
├── api/
│   ├── client.js            axios 인스턴스 (서버 주소는 여기에만)
│   ├── posts.js             글 관련 요청 함수
│   └── users.js             작성자 관련 요청 함수
├── store/
│   └── useBookmarkStore.js  Zustand 북마크 스토어
├── components/
│   ├── Layout.jsx           Header + <Outlet /> + footer
│   ├── Header.jsx           메뉴 + 북마크 개수 배지
│   ├── Loading.jsx          로딩 표시
│   ├── ErrorMessage.jsx     오류 메시지 + 다시 시도 버튼
│   └── BookmarkButton.jsx   ★/☆ 토글 버튼
└── pages/
    ├── HomePage.jsx
    ├── PostListPage.jsx
    ├── PostDetailPage.jsx
    ├── UserPage.jsx         (신규) 작성자 페이지
    ├── BookmarksPage.jsx    (신규) 북마크 목록
    └── NotFoundPage.jsx
```

FEATURES.md 기능(F1 ~ F10)이 추가한 파일은 FEATURES.md 각 기능의 "변경 파일"에 있습니다.

**싸이월드 리디자인에서 추가하는 파일** ([REDESIGN.md](REDESIGN.md))

```
src/start/
├── api/
│   ├── todos.js             (4단계) 다이어리용 getTodos — R3-1
│   └── comments.js          (4단계) 방명록용 getComments 추가 — R10
├── data/
│   └── dummy.js             JSONPlaceholder에 없는 화면용 더미 값 (방문자 수, 기분, 날짜) — R8
├── utils/
│   └── paths.js             (1단계) isBoardPath: 게시판 탭이 담당하는 주소인지 판단 — R3
├── components/
│   ├── ProfilePanel.jsx     (1단계) 왼쪽 프로필 패널 + 일촌 파도타기 — R5, R6
│   ├── BoardSubNav.jsx      (1단계) 게시판 하위 메뉴: 전체 글 / 스크랩 / 일촌 — R3-2
│   ├── UpdatedNews.jsx      (2단계) 홈의 최신 글 5개 — R7
│   └── Miniroom.jsx         (2단계) CSS 미니룸 — R7
└── pages/
    ├── ProfilePage.jsx      (1단계 임시 → 4단계) 프로필 탭 — R3
    ├── DiaryPage.jsx        (1단계 임시 → 4단계) 다이어리 탭 — R3-1
    └── GuestbookPage.jsx    (1단계 임시 → 4단계) 방명록 탭 — R10
```

## 3. 라우트

| 주소 | 페이지 | 불러오는 데이터 |
|---|---|---|
| `/` | HomePage | 없음 → 리디자인 2단계부터 `GET /posts` (Updated news, R7) |
| `/posts` | PostListPage | `GET /posts` |
| `/posts/:postId` | PostDetailPage | `GET /posts/:id`, `GET /posts/:id/comments`, `GET /users/:userId` |
| `/users/:userId` | UserPage | `GET /users/:id`, `GET /users/:id/posts` |
| `/bookmarks` | BookmarksPage | 없음 (Zustand 스토어 사용) |
| `*` | NotFoundPage | 없음 |

리디자인에서 추가하는 라우트 (R3, R10)

| 주소 | 페이지 | 불러오는 데이터 |
|---|---|---|
| `/profile` | ProfilePage | `GET /users/1` |
| `/diary` | DiaryPage | `GET /todos?userId=1` |
| `/guestbook` | GuestbookPage | `GET /comments?_limit=20` |

FEATURES.md 기능이 추가한 라우트(`/users`, `/posts/new`, `/posts/:postId/edit`, `/login`)는 FEATURES.md 부록 A에 있습니다.

모든 라우트는 `Layout` 아래의 **중첩 라우트**로 둡니다. 지금 `App.jsx`의 구조를 그대로 유지합니다.

## 4. API 계층

### 4-1. `api/client.js`

```js
import axios from 'axios'

const client = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
})

export default client
```

- 서버 주소 문자열은 프로젝트 전체에서 **이 파일에만** 있습니다.

### 4-2. 요청 함수

모든 함수는 `signal`을 받아 axios에 넘기고, `data`만 반환합니다.

| 파일 | 함수 | 요청 |
|---|---|---|
| `posts.js` | `getPosts({ signal })` | `GET /posts` |
| `posts.js` | `getPost(id, { signal })` | `GET /posts/:id` |
| `posts.js` | `getPostComments(id, { signal })` | `GET /posts/:id/comments` |
| `users.js` | `getUser(id, { signal })` | `GET /users/:id` |
| `users.js` | `getUserPosts(id, { signal })` | `GET /users/:id/posts` |

## 5. 공통 상태 처리

데이터를 불러오는 페이지(목록, 상세, 작성자)는 모두 같은 흐름을 따릅니다.

| 상태 | 언제 | 화면 |
|---|---|---|
| 로딩 | 요청 시작부터 응답까지 | `<Loading />` → `.loading` "불러오는 중..." |
| 성공 | 응답을 받음 | 데이터 렌더링 |
| 빈 데이터 | 배열이 비어 있음 | `.empty` "글이 없습니다" |
| 404 | 서버 응답이 404이거나, 주소의 id가 양의 정수가 아님 | "찾을 수 없음" 카드 + 목록으로 가는 링크 |
| 오류 | 404가 아닌 실패 (네트워크 오류, 5xx, 타임아웃) | `<ErrorMessage />` → `.error` 메시지 + "다시 시도" 버튼 |
| 취소 | 컴포넌트가 사라지거나 id가 바뀜 | 아무것도 바꾸지 않음 (무시) |

### 구현 규칙

- 페이지 상태는 `useState`로 `data`, `loading`, `error`를 관리합니다.
  - 404는 `error`의 한 종류로 두거나 `notFound` 상태를 따로 둡니다.
- `useEffect` 안의 흐름
  1. `const controller = new AbortController()`를 만듭니다.
  2. 요청 함수에 `{ signal: controller.signal }`을 넘깁니다.
  3. cleanup에서 `controller.abort()`를 호출합니다.
- `catch` 처리 순서
  1. `axios.isCancel(err)`이면 `return` 합니다.
  2. `err.response?.status === 404`이면 404 화면을 보여줍니다.
  3. 그 외에는 오류 화면을 보여줍니다.
- 취소된 요청이 끝난 뒤 `setLoading(false)`가 실행되지 않게 합니다.
  - 예: `finally`에서 `if (!controller.signal.aborted)`를 확인합니다.
- **다시 시도**: 버튼을 누르면 같은 요청을 다시 보냅니다.
  - 예: `retryKey` state를 하나 올리고, 그 값을 `useEffect` 의존성 배열에 넣습니다.
- **id 검사**: `Number(postId)`가 양의 정수가 아니면 요청을 보내지 않고 바로 404 화면을 보여줍니다.
- **취소 확인 방법**
  - StrictMode에서는 개발 중 effect가 두 번 실행되므로, 첫 요청이 취소되는 것을 개발자도구 Network 탭에서 볼 수 있습니다.
  - 상세 페이지에서 "다음글"을 빠르게 누르면 이전 요청이 취소되어야 합니다.

## 6. 페이지별 스펙

### 6-1. HomePage `/`

- 블로그 소개와 "글 목록 보기" 버튼 2개(`Link` / `useNavigate` 비교)가 있습니다.
- 리디자인 2단계(R7): 소개와 버튼 2개는 그대로 두고 모양만 바꿉니다. 아래에 Updated news(최신 글 5개, `getPosts`)와 미니룸을 추가합니다.

### 6-2. PostListPage `/posts`

- `getPosts`로 글 100개를 불러옵니다.
- 각 항목(`.post-item`)에는 아래가 들어갑니다.
  - `#id`
  - 제목: `Link`로 `/posts/:id`에 연결합니다. **`<a href>`를 쓰지 않습니다.**
  - `<BookmarkButton post={post} />`
- 로딩, 오류, 빈 데이터, 취소를 처리합니다.

### 6-3. PostDetailPage `/posts/:postId`

- `useParams`로 `postId`를 꺼내고 숫자인지 검사합니다.
- 요청 순서
  1. `getPost`와 `getPostComments`를 `Promise.all`로 동시에 요청합니다.
  2. 받은 글의 `userId`로 `getUser`를 요청해 작성자 이름을 가져옵니다.
- 화면
  - 제목, 본문
  - 작성자 이름: `Link`로 `/users/:userId`에 연결합니다.
  - `<BookmarkButton />`
  - 댓글 목록: `.comment` 영역에 이름, 이메일, 본문을 보여줍니다.
  - 하단 링크: 목록 / 이전글(id > 1일 때만) / 다음글(id < 100일 때만)
- 로딩, 오류, 404, 취소를 처리합니다.
  - 확인할 주소: `/posts/9999`(서버 404), `/posts/abc`(id 검사 404)

### 6-4. UserPage `/users/:userId`

- `getUser`와 `getUserPosts`를 `Promise.all`로 요청합니다.
- 화면
  - 이름, 아이디(`username`), 이메일, 웹사이트, 회사(`company.name`)
  - "이 작성자의 글" 목록: `.post-list` 형식이고, 각 제목은 `/posts/:id`로 연결합니다.
- 로딩, 오류, 404, 취소를 처리합니다.
  - 확인할 주소: `/users/999`

### 6-5. BookmarksPage `/bookmarks`

- Zustand 스토어의 북마크 목록을 `.post-list`로 보여줍니다. 서버 요청은 하지 않습니다.
- 각 제목은 `/posts/:id`로 연결하고, `BookmarkButton`으로 북마크를 해제할 수 있습니다.
- 북마크가 없으면 `.empty` "북마크한 글이 없습니다"를 보여줍니다.

### 6-6. NotFoundPage `*`

- 지금 그대로 둡니다. 없는 주소를 보여주고, "홈으로"와 "뒤로 가기" 버튼이 있습니다.

## 7. 공통 컴포넌트

| 컴포넌트 | props | 내용 |
|---|---|---|
| `Header` | 없음 | `NavLink`로 홈, 글 목록, 북마크 메뉴를 만듭니다. 북마크 메뉴 옆에 `.badge`로 개수를 보여줍니다. **리디자인 1단계부터**: 미니홈피 상단(방문자 수, 제목, 로그인·테마)과 오른쪽 세로 탭(홈 / 프로필 / 다이어리 / 게시판 / 방명록)으로 바뀝니다. 작성자·북마크는 게시판 하위 메뉴로 옮겨요. (REDESIGN R3, R4) |
| `ProfilePanel` (리디자인) | 없음 | 왼쪽 프로필 패널. `getUsers`를 한 번 요청해 1번 사용자 프로필과 일촌 파도타기(장식) 옵션을 보여줍니다. 로딩·오류는 패널 안에서만 처리합니다. (REDESIGN R5, R6) |
| `Loading` | 없음 | `<p className="loading">불러오는 중...</p>` |
| `ErrorMessage` | `message`, `onRetry` | `.error` 안에 메시지와 `btn` "다시 시도" 버튼을 보여줍니다. |
| `BookmarkButton` | `post` (`{ id, title }`) | `.bookmark-btn`을 씁니다. 북마크 상태면 `.on` 클래스를 붙이고 ★, 아니면 ☆을 보여줍니다. |

## 8. Zustand 스토어 — `store/useBookmarkStore.js`

```
state
  bookmarks: [{ id, title }]   (북마크한 글 목록)
actions
  toggleBookmark(post)         (있으면 제거, 없으면 추가)
```

- 컴포넌트에서는 필요한 값만 selector로 꺼냅니다.
  - 예: `useBookmarkStore((s) => s.bookmarks)`
- 북마크 여부는 `bookmarks.some((b) => b.id === post.id)`로 확인합니다.
- 새로고침하면 초기화되어도 됩니다. `persist`는 이번 범위가 아닙니다.

## 9. 구현 순서

1. `src/main.jsx`가 `./start/App`을 불러오도록 바꿉니다. (확정: 2026-11-30)
   - 4번째 줄 주석을 풀고, 5번째 줄을 주석 처리합니다.
2. `api/client.js`, `api/posts.js`, `api/users.js`
3. `Loading`, `ErrorMessage`
4. PostListPage: 진짜 데이터를 불러오고, `<a href>`를 `Link`로 바꿉니다.
5. PostDetailPage: 글, 댓글, 작성자 + 404와 취소 처리
6. UserPage와 라우트 추가
7. Zustand 스토어, `BookmarkButton`, `BookmarksPage`, Header 배지
8. `npm run lint`, `npm run build` 통과를 확인합니다.

## 10. 완료 기준

- [ ] 서버 주소가 `src/start/api/client.js`에만 있습니다. (`grep jsonplaceholder src/start` 결과가 1건)
- [ ] `src/start/` 안에 `<a href`, `fetch(`, `react-router-dom`이 없습니다.
- [ ] 목록 → 상세 → 작성자 → 상세로 새로고침 없이 이동합니다.
- [ ] `/posts/9999`, `/posts/abc`, `/users/999`에서 404 화면이 나옵니다.
- [ ] 네트워크를 Offline으로 바꾸면 오류 화면이 나오고, "다시 시도"가 동작합니다.
- [ ] 다음글을 빠르게 누르면 이전 요청이 canceled로 표시되고, 화면이 깜빡이거나 섞이지 않습니다.
- [ ] 북마크 토글이 목록, 상세, 북마크 페이지, 헤더 배지에 함께 반영됩니다.
- [ ] `src/start-backup/`에 변경 사항이 없습니다.
- [ ] `npm run lint`, `npm run build`가 통과합니다.
