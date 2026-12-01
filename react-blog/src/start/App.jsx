import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import PostListPage from "./pages/PostListPage";
import PostDetailPage from "./pages/PostDetailPage";
import UserPage from "./pages/UserPage";
import BookmarksPage from "./pages/BookmarksPage";
import UsersPage from "./pages/UsersPage";
import PostNewPage from "./pages/PostNewPage";
import PostEditPage from "./pages/PostEditPage";
import LoginPage from "./pages/LoginPage";
import RequireAuth from "./components/RequireAuth";
import ProfilePage from "./pages/ProfilePage";
import DiaryPage from "./pages/DiaryPage";
import GuestbookPage from "./pages/GuestbookPage";
import NotFoundPage from "./pages/NotFoundPage";
import { BrowserRouter, Routes, Route } from "react-router";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="diary" element={<DiaryPage />} />
          <Route path="guestbook" element={<GuestbookPage />} />
          <Route path="posts" element={<PostListPage />} />
          <Route path="posts/:postId" element={<PostDetailPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/:userId" element={<UserPage />} />
          <Route path="bookmarks" element={<BookmarksPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route path="posts/new" element={<PostNewPage />} />
            <Route path="posts/:postId/edit" element={<PostEditPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
