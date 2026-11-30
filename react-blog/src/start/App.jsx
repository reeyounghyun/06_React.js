import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import PostListPage from "./pages/PostListPage";
import PostDetailPage from "./pages/PostDetailPage";
import NotFoundPage from "./pages/NotFoundPage";
import { BrowserRouter, Routes, Route } from "react-router";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="posts" element={<PostListPage />} />
          <Route path="posts/:postId" element={<PostDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
