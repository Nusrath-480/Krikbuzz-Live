import { Activity, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthLayout({
  title,
  subtitle,
  children,
}) {
  return (
    <main className="min-h-[calc(100vh-64px)] flex
      items-center justify-center px-5 py-12">

      <div className="w-full max-w-md">

        <Link
          to="/"
          className="inline-flex items-center gap-2
            text-sm text-[#A5A4B2] hover:text-[#B8A5D6] mb-6"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="glass-card soft-glow p-7 sm:p-9">

          <div className="w-14 h-14 rounded-2xl
            bg-[#B8A5D6]/10 flex items-center
            justify-center mb-6">

            <Activity
              size={28}
              className="text-[#B8A5D6]"
            />
          </div>

          <h1 className="page-title text-3xl">
            {title}
          </h1>

          <p className="text-sm text-[#A5A4B2] mt-2 mb-8">
            {subtitle}
          </p>

          {children}

        </div>

        <p className="text-center text-xs
          text-[#A5A4B2] mt-6">
          Krikbuzz Live · Every ball. Every moment.
        </p>

      </div>
    </main>
  );
}