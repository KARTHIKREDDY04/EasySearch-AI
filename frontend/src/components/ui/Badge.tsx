import { cn } from "../../utils/cn";

type BadgeProps = {
  children: React.ReactNode;
  variant?: "green" | "gray" | "blue";
  className?: string;
};

const variants = {
  green: "bg-[#28623a]/25 text-[#b7f7ce] border-[#28623a]/40",
  gray: "bg-white/10 text-white/80 border-white/15",
  blue: "bg-blue-500/15 text-blue-200 border-blue-400/25",
};

export default function Badge({ children, variant = "gray", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs border",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
