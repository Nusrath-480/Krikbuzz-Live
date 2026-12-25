import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export default function ErrorState({
  message = "Something went wrong.",
  onRetry,
}) {
  return (
    <div className="glass-card p-10 text-center">

      <AlertCircle
        size={36}
        className="text-[#E5A5AE] mx-auto mb-4"
      />

      <h2 className="page-title text-xl mb-2">
        Unable to load data
      </h2>

      <p role="alert" className="text-[#A5A4B2] text-sm">
        {message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2
            bg-[#B8A5D6]/15 text-[#B8A5D6]
            px-5 py-3 rounded-xl mt-5
            hover:bg-[#B8A5D6]/25 transition"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      )}

    </div>
  );
}