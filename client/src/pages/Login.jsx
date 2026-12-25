import { useState } from "react";
import {
  Mail,
  LockKeyhole,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import AuthLayout from "../components/layout/AuthLayout";
import Input from "../components/common/Input";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      toast.success("Welcome back!");
      navigate("/", { replace: true });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to sign in. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Sign in to continue your cricket experience."
    >

      <form onSubmit={handleSubmit} className="space-y-5">

        <Input
          label="Email address"
          icon={Mail}
          type="email"
          name="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          icon={LockKeyhole}
          type="password"
          name="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
        />

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-[#E5A5AE]/10
              border border-[#E5A5AE]/20
              text-[#E5A5AE] text-sm p-3"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#B8A5D6]
            hover:bg-[#C8B9E0] text-[#171923]
            font-semibold py-3.5 rounded-xl
            flex items-center justify-center gap-2
            transition disabled:opacity-50
            disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={18} />
            </>
          )}
        </button>

      </form>

      <p className="text-center text-sm
        text-[#A5A4B2] mt-7">

        New to Krikbuzz?{" "}

        <Link
          to="/signup"
          className="text-[#B8A5D6] font-semibold
            hover:underline"
        >
          Create an account
        </Link>

      </p>

    </AuthLayout>
  );
}