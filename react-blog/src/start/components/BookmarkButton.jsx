import useBookmarkStore from "../store/useBookmarkStore";

export default function BookmarkButton({ post }) {
  const isBookmarked = useBookmarkStore((s) =>
    s.bookmarks.some((b) => b.id === post.id),
  );
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark);

  return (
    <button
      type="button"
      className={isBookmarked ? "bookmark-btn on" : "bookmark-btn"}
      onClick={() => toggleBookmark(post)}
      aria-pressed={isBookmarked}
      aria-label={isBookmarked ? "북마크 해제" : "북마크"}
    >
      {isBookmarked ? "★" : "☆"}
    </button>
  );
}
