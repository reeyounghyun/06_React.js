export default function PostFilter({
  q,
  userId,
  userIds,
  nameById,
  usersStatus,
  canReset,
  onChange,
  onReset,
  onRetryUsers,
}) {
  return (
    <div className="post-filter" role="search">
      <input
        type="search"
        className="input"
        placeholder="제목 검색..."
        aria-label="제목 검색"
        value={q}
        onChange={(e) => onChange({ q: e.target.value })}
      />
      <select
        className="input"
        aria-label="작성자"
        value={userId}
        onChange={(e) => onChange({ userId: e.target.value })}
      >
        <option value="">전체 작성자</option>
        {userIds.map((id) => (
          <option key={id} value={id}>
            {nameById[id] ?? `작성자 ${id}`}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="btn"
        onClick={onReset}
        disabled={!canReset}
      >
        초기화
      </button>

      {usersStatus === "loading" && (
        <span className="muted">이름 불러오는 중...</span>
      )}
      {usersStatus === "error" && (
        <span className="muted">
          이름을 불러오지 못했어요{" "}
          <button type="button" className="btn" onClick={onRetryUsers}>
            이름 다시 불러오기
          </button>
        </span>
      )}
    </div>
  );
}
