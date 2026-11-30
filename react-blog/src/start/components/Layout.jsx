import { Outlet } from "react-router";
import Header from "./Header";

export default function Layout() {
  return (
    <div className="app">
      <Header />
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        React Blog · 데이터: JSONPlaceholder (연습용 가짜 API)
      </footer>
    </div>
  );
}
