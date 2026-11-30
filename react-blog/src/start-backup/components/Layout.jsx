import { Outlet } from 'react-router'
import Header from './Header'
import { useState } from 'react';

export default function Layout() {
  const [count, setCount] = useState(0);
  return (
    <div className="app">
      <Header />
      <main className="main"><Outlet /></main>
      {/* Outlet : 중첩 라우팅에서 내부(자식) 라우트의 페이지가 들어올 자리 */}
      <footer className="footer">
        React Blog · 데이터: JSONPlaceholder (연습용 가짜 API)
        <button type='button' className='btn' onClick={() => setCount(count + 1)}>
        Layout의 state. : {count}
        </button>
      </footer>
    </div>
  );
}
