import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import PostListPage from "./pages/PostListPage";
import PostDetailPage from "./pages/PostDetailPage";
import NotFoundPage from "./pages/NotFoundPage";
import { BrowserRouter, Routes, Route } from "react-router";

// react-router : npm i react-router
// React앱은 페이지가 하나인(index.html) SPA라서,
// 주소에 따라 컴포넌트를 바꿔끼우는 일은 React-Router가 한다.

// BrowserRouter : 주소를 보고 화면을 고르는 역할 (앱 전체를 한번만 감쌈)
// 이 프로젝트에서는 편의상 App.jsx에서 감싸지만, 원래는 main.jsx에서 전역 설정을 해줘야 한다.
// Routes : 안에 있는 Route들 중에서 주소와 맞는 것 하나를 선택
// Route : 주소에 맞게 보여줄 컴포넌트

// Link : <a href> 대신에 페이지의 주소만 이동시킨다. (새로고침이 발생하지 않아 state(상태값) 유지 가능)
// useNavigate : 코드 형태로 주소를 이동시킴
// useLocation : 현재 주소의 정보를 알 수 있는 객체이다.
// useParams : 주소에서 값 꺼내기 (동적 라우팅)
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/*
         중첩라우팅
          
        */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          {/* path="/" 는 홈페이지를 보여주겠다. 왜? element에 홈페이지 컴포넌트가 들어가 있으니까 */}
          <Route path="posts" element={<PostListPage />} /> {/* 글목록 */}
          {/* 동적라우팅 앞에 콜론("/:postId")이 들어가있음 */}
          <Route path="posts/:postId" element={<PostDetailPage />} />
          {/* 글상세페이지 */}
          {/* 지정되지 않은 모든 경로 요청은 NotFoundPage로 이동 */}
          <Route path="*" element={<NotFoundPage />} />
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
