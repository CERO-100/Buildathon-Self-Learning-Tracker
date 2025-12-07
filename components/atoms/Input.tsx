import { InputHTMLAttributes, useState } from "react";
import { SearchIcon } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "search";
  error?: boolean;
}

export const Input = ({
  variant = "default",
  error = false,
  className = "",
  ...props
}: InputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  const baseStyles =
    "w-full px-3 py-2 h-10 rounded-[8px] bg-[--surface] border transition-all duration-200";

  const stateStyles = error
    ? "border-[--error] text-[--error]"
    : isFocused
    ? "border-[--accent] ring-2 ring-[--accent]/20"
    : "border-[--border] hover:border-[--border]";

  const textStyles =
    "text-[--text-primary] placeholder:text-[--text-secondary]";

  if (variant === "search") {
    return (
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <SearchIcon />
        </div>
        <input
          className={`${baseStyles} ${stateStyles} ${textStyles} pl-10 ${className}`}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
      </div>
    );
  }

  return (
    <input
      className={`${baseStyles} ${stateStyles} ${textStyles} ${className}`}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      {...props}
    />
  );
};
