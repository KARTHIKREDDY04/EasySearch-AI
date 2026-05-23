import { forwardRef } from "react";
import { cn } from "../../utils/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string | null;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="label">{label}</label>}
        <input
          ref={ref}
          className={cn(
            "input",
            error ? "border-red-400/40 focus:shadow-[0_0_0_6px_rgba(255,92,92,0.15)]" : "",
            className
          )}
          {...props}
        />
        {error && <p className="mt-2 text-sm text-red-200">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
