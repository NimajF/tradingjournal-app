"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type PasswordInputProps = Omit<React.ComponentProps<"input">, "type">;

export default function PasswordInput({
  className = "",
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const Icon = showPassword ? EyeOff : Eye;

  return (
    <div className="relative">
      <input
        {...props}
        type={showPassword ? "text" : "password"}
        className={`${className} pr-9`}
      />
      <button
        type="button"
        onClick={() => setShowPassword((v) => !v)}
        aria-label="Show password"
        aria-pressed={showPassword}
        aria-controls={props.id}
        className="absolute right-1 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-sm text-subtle-fg transition-colors duration-150 hover:text-foreground"
      >
        <Icon size={16} aria-hidden />
      </button>
    </div>
  );
}
