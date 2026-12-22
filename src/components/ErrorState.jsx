// src/components/ErrorState.jsx

function ErrorState({
  title = "Terjadi kesalahan",
  message = "Gagal memuat data. Silakan periksa koneksi internetmu dan coba lagi.",
  retryLabel = "Coba Lagi",
  onRetry,
  fullScreen = false,
}) {
  const content = (
    <div
      role="alert"
      className={`${
        fullScreen ? "w-full max-w-md" : "w-full"
      } flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center`}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white border border-red-200 text-red-600 shadow-xs">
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
            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
          />
        </svg>
      </div>

      <h3 className="text-base font-bold text-black sm:text-lg">{title}</h3>

      <p className="mt-1 max-w-md text-sm text-red-700">{message}</p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-gray-400"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-white px-4">
        {content}
      </div>
    );
  }

  return content;
}

export default ErrorState;