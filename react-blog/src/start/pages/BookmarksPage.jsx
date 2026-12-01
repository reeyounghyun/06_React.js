import { Link } from "react-router";
import useBookmarkStore from "../store/useBookmarkStore";
import BookmarkButton from "../components/BookmarkButton";

export default function BookmarksPage() {
  const bookmarks = useBookmarkStore((s) => s.bookmarks);

  return (
    <>
      <h1 className="page-title">북마크</h1>

      {bookmarks.length === 0 && (
        <p className="empty">북마크한 글이 없습니다</p>
      )}

      {bookmarks.length > 0 && (
        <ul className="post-list">
          {bookmarks.map((post) => (
            <li key={post.id} className="post-item">
              <span className="muted">#{post.id}</span>
              <Link to={`/posts/${post.id}`}>{post.title}</Link>
              <BookmarkButton post={post} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
