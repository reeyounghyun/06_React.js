import { useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'

/* 통로에 실제 값을 넣기 */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)


  /* AuthProvider가 다시 그려지때 마다 주소가 달라지지 않게 하기 위해
  user가 변경이 되지않아도 주소가 변경되면 안되니까, user가 바뀌었을때만 새 객체를 만들도록 userMemo */
  const value = useMemo(
    () => ({
      user,
      login: (name) => setUser({ name }),
      logout: () => setUser(null),
    }),
    [user],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
