import { create } from "zustand";
import { persist } from "zustand/middleware";

const useBookmarkStore = create(
  persist(
    (set) => ({
      bookmarks: [],
      toggleBookmark: (post) =>
        set((state) =>
          state.bookmarks.some((b) => b.id === post.id)
            ? { bookmarks: state.bookmarks.filter((b) => b.id !== post.id) }
            : { bookmarks: [...state.bookmarks, { id: post.id, title: post.title }] },
        ),
      removeBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((b) => b.id !== id),
        })),
    }),
    {
      name: "react-blog-bookmarks",
      partialize: (state) => ({ bookmarks: state.bookmarks }),
    },
  ),
);

export default useBookmarkStore;
