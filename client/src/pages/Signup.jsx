import { useState } from "react";

import {
  UserRound,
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

export default function Signup() {
  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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

    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter a valid name.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError("Password is too long.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      toast.success("Welcome to Krikbuzz Live!");

      navigate("/", { replace: true });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to create your account. Please try again."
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
      title="Join the game."
      subtitle="Predict, compete and connect with cricket fans."
    >

      <form onSubmit={handleSubmit} className="space-y-5">

        <Input
          label="Full name"
          icon={UserRound}
          name="name"
          placeholder="Enter your name"
          value={form.name}
          onChange={handleChange}
          autoComplete="name"
          minLength={2}
          maxLength={80}
          required
        />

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
          placeholder="At least 8 characters"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />

        <Input
          label="Confirm password"
          icon={LockKeyhole}
          type="password"
          name="confirmPassword"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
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
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={18} />
            </>
          )}
        </button>

      </form>

      <p className="text-center text-sm
        text-[#A5A4B2] mt-7">

        Already have an account?{" "}

        <Link
          to="/login"
          className="text-[#B8A5D6] font-semibold
            hover:underline"
        >
          Sign in
        </Link>

      </p>

    </AuthLayout>
  );
}