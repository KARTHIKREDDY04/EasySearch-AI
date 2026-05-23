import { forwardRef } from "react";
import { cn } from "../../utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-br from-[#28623a] to-[#1e4c2d] text-white border border-white/10 shadow-[0_20px_60px_rgba(40,98,58,0.25)] hover:opacity-95 hover:-translate-y-[1px] active:translate-y-0",
  secondary:
    "bg-white/10 text-white border border-white/15 hover:bg-white/15 hover:-translate-y-[1px] active:translate-y-0",
  ghost:
    "bg-transparent text-white/80 hover:text-white hover:bg-white/10 border border-transparent",
  danger:
    "bg-gradient-to-br from-red-500 to-red-700 text-white border border-white/10 hover:opacity-95 hover:-translate-y-[1px] active:translate-y-0",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 rounded-xl text-sm",
  md: "h-11 px-4 rounded-2xl text-sm font-semibold",
  lg: "h-12 px-5 rounded-2xl text-base font-semibold",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition outline-none focus:ring-4 focus:ring-[#28623a]/30 disabled:opacity-60 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            Loading...
          </span>
        ) : (
          props.children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
