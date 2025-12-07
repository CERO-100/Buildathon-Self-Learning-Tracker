import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  // widen variant set to include 'default' and 'outline' used elsewhere
  variant?:
    | "primary"
    | "secondary"
    | "default"
    | "outline"
    | "ghost"
    | "link"
    | "destructive";
  size?: "small" | "medium" | "large" | "sm" | "lg" | "icon" | "default";
  children: React.ReactNode;
}

export const Button = ({
  variant = "primary",
  size = "medium",
  children,
  className = "",
  disabled = false,
  ...props
}: ButtonProps) => {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-[8px] transition-all duration-200 cursor-pointer border";

  const variantStyles: Record<string, string> = {
    primary:
      "bg-[--accent] text-white border-[--accent] hover:bg-[--accent-hover] active:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm",
    secondary:
      "bg-[--surface] text-[--text-primary] border-[--border] hover:bg-[--surface-alt] active:bg-[--surface] disabled:opacity-50 disabled:cursor-not-allowed",
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline:
      "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    link: "text-primary underline-offset-4 hover:underline",
    destructive: "bg-destructive text-white",
  };

  const sizeStyles: Record<string, string> = {
    small: "px-3 py-1.5 h-8",
    medium: "px-4 py-2 h-10",
    large: "px-6 py-3 h-12",
    sm: "h-8 rounded-md gap-1.5 px-3",
    lg: "h-10 rounded-md px-6",
    icon: "size-9 inline-flex items-center justify-center",
    default: "h-9 px-4 py-2",
  };

  const v = variant || "primary";
  const s = size || "medium";

  return (
    <button
      className={`${baseStyles} ${variantStyles[v]} ${sizeStyles[s]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
