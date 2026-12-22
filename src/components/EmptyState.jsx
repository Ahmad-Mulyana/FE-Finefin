// src/components/EmptyState.jsx

function EmptyState({
  title = "Belum ada data",
  description = "Data akan muncul di sini setelah kamu menambahkannya.",
  actionLabel,
  onAction,
}) {
  return (
    <div className="w-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white border border-gray-200 text-black shadow-xs">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 13V7a2 2 0 00-2-2H6a2 2 0 00-2 2v6m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-4l-2 2h-4l-2-2H4"
          />
        </svg>
      </div>

      <h3 className="text-base font-bold text-black sm:text-lg">{title}</h3>

      <p className="mt-1 max-w-md text-sm text-gray-500">{description}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-gray-400"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;