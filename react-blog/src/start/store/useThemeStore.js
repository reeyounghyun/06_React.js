import { create } from "zustand";
import { persist } from "zustand/middleware";

const useThemeStore = create(
  persist(
    (set) => ({
      theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
    }),
    {
      name: "react-blog-theme",
      partialize: (state) => ({ theme: state.theme }),
    },
  ),
);

export default useThemeStore;
