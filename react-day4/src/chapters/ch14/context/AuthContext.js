import { createContext, useContext } from 'react'

// useContext : Props 전달할 통호

// AuthContext : 로그인 정보를 전달하는 통로 (처음 값은 null)
export const AuthContext = createContext(null)

// 꺼내기 : useAuth로 감싸놓음
// -> Provider를 이용해서 user를 꺼내는데 없을때는 
// 예상치못한곳에서 예외가 발생할 수 있어 return context로 예외 검사를 해주는것이다.

export function useAuth() {
  const context = useContext(AuthContext)

  // context에 user가 없으면 예러를 발생시켜주기
  if (context === null) {
    throw new Error('useAuth 는 AuthProvider 안쪽에서만 쓸 수 있다.')
  }
  return context
}
