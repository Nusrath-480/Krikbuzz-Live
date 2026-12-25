import { LoaderCircle } from "lucide-react";

export default function Loader({
  message = "Loading...",
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center
        justify-center py-20 gap-4"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-[#B8A5D6]"
      />

      <p className="text-sm text-[#A5A4B2]">
        {message}
      </p>
    </div>
  );
}