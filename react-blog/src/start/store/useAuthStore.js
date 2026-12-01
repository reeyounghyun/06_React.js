import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      login: (user) =>
        set({
          user: {
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email,
          },
        }),
      logout: () => set({ user: null }),
    }),
    {
      name: "react-blog-auth",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ user: state.user }),
    },
  ),
);

export default useAuthStore;
