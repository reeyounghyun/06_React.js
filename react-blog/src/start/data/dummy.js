// JSONPlaceholder에 없는 화면용 더미 값
export const visitors = { today: 12, total: 3456 };

export const mood = { emoji: "😊", label: "행복" };

export function dummyDate(id) {
  const date = new Date(Date.UTC(2006, 2, 15) + id * 24 * 60 * 60 * 1000);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}
