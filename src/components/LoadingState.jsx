// src/components/LoadingState.jsx

function LoadingState({ message = "Memuat data...", fullScreen = false }) {
  const content = (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullScreen ? "w-full max-w-md" : "w-full"
      } flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 px-6 py-10 text-center`}
    >
      {/* Spinner murni Tailwind agar konsisten dan ringan */}
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-gray-600">{message}</p>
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

export default LoadingState;