import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === null) {
    throw new Error('useAuth 는 AuthProvider 안쪽에서만 쓸 수 있다.')
  }
  return context
}
