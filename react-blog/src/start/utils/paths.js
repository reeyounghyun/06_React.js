export function isBoardPath(pathname) {
  return (
    pathname === "/posts" ||
    pathname.startsWith("/posts/") ||
    pathname === "/bookmarks" ||
    pathname === "/users" ||
    pathname.startsWith("/users/")
  );
}
