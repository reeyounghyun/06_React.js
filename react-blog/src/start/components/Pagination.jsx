const PAGE_BUTTONS = 5;
const PAGE_STEP = 3;

export default function Pagination({ page, totalPages, onChange }) {
  const lastGroup = Math.max(
    0,
    Math.ceil((totalPages - PAGE_BUTTONS) / PAGE_STEP),
  );
  const group = Math.min(Math.floor((page - 1) / PAGE_STEP), lastGroup);
  const start = Math.max(
    1,
    Math.min(group * PAGE_STEP + 1, totalPages - PAGE_BUTTONS + 1),
  );
  const end = Math.min(totalPages, start + PAGE_BUTTONS - 1);
  const numbers = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <nav className="pagination" aria-label="페이지">
      <button
        type="button"
        className="btn"
        disabled={group === 0}
        onClick={() => onChange((group - 1) * PAGE_STEP + 1)}
      >
        이전
      </button>

      {numbers.map((n) => (
        <button
          key={n}
          type="button"
          className={n === page ? "btn primary" : "btn"}
          aria-current={n === page ? "page" : undefined}
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        className="btn"
        disabled={group === lastGroup}
        onClick={() => onChange((group + 1) * PAGE_STEP + 1)}
      >
        다음
      </button>
    </nav>
  );
}
