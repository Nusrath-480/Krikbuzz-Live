import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function Input({
  label,
  icon: Icon,
  type = "text",
  ...props
}) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="space-y-2">

      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#F0EDF4]"
      >
        {label}
      </label>

      <div className="relative">

        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className="absolute left-4 top-1/2
              -translate-y-1/2 text-[#A5A4B2]"
          />
        )}

        <input
          {...props}
          id={id}
          type={
            isPassword && showPassword
              ? "text"
              : type
          }
          className={`w-full bg-[#171923]
            border border-[#414354] rounded-xl
            py-3.5 text-sm text-[#F0EDF4]
            placeholder:text-[#777989]
            focus:outline-none focus:border-[#B8A5D6]
            focus:ring-2 focus:ring-[#B8A5D6]/15
            transition
            ${Icon ? "pl-12" : "pl-4"}
            ${isPassword ? "pr-12" : "pr-4"}`}
        />

        {isPassword && (
          <button
            type="button"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            onClick={() =>
              setShowPassword(!showPassword)
            }
            className="absolute right-4 top-1/2
              -translate-y-1/2 text-[#A5A4B2]
              hover:text-[#B8A5D6]"
          >
            {showPassword
              ? <EyeOff size={18} />
              : <Eye size={18} />}
          </button>
        )}

      </div>
    </div>
  );
}