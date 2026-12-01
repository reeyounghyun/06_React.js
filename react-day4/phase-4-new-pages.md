# 4단계 — 방명록

공통 규칙은 [REDESIGN.md](REDESIGN.md), 생김새는 [DESIGN.md](DESIGN.md), 코드 규칙은 [AGENTS.md](AGENTS.md)를 따릅니다.
1 ~ 3단계가 끝난 상태에서 진행합니다.

## 목표

방명록 페이지(`/guestbook`)를 만들고 방명록 탭을 추가합니다.

## 시작 전에 확정할 결정

R10. B(만들지 않음)로 정하면 이 단계는 건너뜁니다.

## 이번 단계에서 하는 것

### 1. SPEC.md 반영

- 코드보다 먼저 SPEC.md 2장 폴더 구조와 3장 라우트 표에 추가하는 제안을 보여줍니다.

### 2. 요청 함수 (`api/comments.js`)

- `getComments({ limit, signal })` → `GET /comments?_limit=20`
  - 쿼리는 axios의 `params`로 넘깁니다.
  - `response.data`만 반환합니다.
- `comments.js`가 이미 있으면(F7) 함수만 추가합니다.

### 3. 페이지 (`pages/GuestbookPage.jsx`, 신규)

- 영역 제목: `방명록`
- 댓글 20개를 방명록 카드로 보여줍니다.
  - 카드 머리 (연한 파랑 배경, 11px): `No.20  이름  날짜`
    - 번호는 최신이 위로 오게 큰 번호부터
    - 날짜는 `dummyDate(id)` (R8)
  - 카드 본문: 왼쪽에 이름 첫 글자 박스, 오른쪽에 내용
- 입력창은 만들지 않습니다. 댓글 쓰기는 F7이 상세 페이지에서 담당합니다.
- 데이터 불러오기 패턴(AGENTS.md 5장)을 따릅니다. 로딩, 오류 + 다시 시도, 빈 데이터, 취소. 404는 해당 없습니다.
- 새 클래스 목록을 먼저 제안합니다.

### 4. 라우트와 탭

- `App.jsx`: `Layout` 아래 중첩 라우트로 `<Route path="guestbook" element={<GuestbookPage />} />`
- `Header.jsx`: 방명록 탭 추가 (R3)

## 이번 단계에서 하지 않는 것

- 방명록 글쓰기
- 다이어리 페이지 (R3에서 만들지 않기로 함)
- 다른 페이지 변경

## 완료 조건

- [ ] 방명록 탭을 누르면 `/guestbook`으로 이동하고 탭이 선택됩니다.
- [ ] Network 탭에 `/comments?_limit=20` 요청 1개만 보입니다.
- [ ] 로딩, 오류(Offline) + 다시 시도, 취소가 동작합니다.
- [ ] 새로고침해도 날짜가 바뀌지 않습니다.
- [ ] `/guestbook`으로 바로 들어가거나 새로고침해도 페이지가 나옵니다.
- [ ] `grep jsonplaceholder src/start` 결과가 그대로 1건입니다.
- [ ] 768px 이하에서 깨지지 않습니다.
- [ ] `npm run lint`, `npm run build`가 통과합니다.

## 요청 예시

```
phase-4-new-pages.md를 읽고 4단계 변경 제안을 보여줘. SPEC.md 수정 제안부터 보여줘.
```
