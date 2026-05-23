export default function Loader({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-white/80">
      <div className="h-5 w-5 rounded-full border-2 border-white/25 border-t-white animate-spin" />
      {label ? <span className="text-sm">{label}</span> : null}
    </div>
  );
}
