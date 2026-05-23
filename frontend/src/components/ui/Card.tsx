import { cn } from "../../utils/cn";

export default function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "glass rounded-3xl border border-white/10 shadow-[0_18px_55px_rgba(0,0,0,0.45)] p-6",
        className
      )}
    >
      {children}
    </div>
  );
}
