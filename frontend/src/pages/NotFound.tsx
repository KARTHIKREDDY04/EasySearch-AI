import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="p-8 rounded-3xl bg-glass border border-borderGlass max-w-lg w-full">
        <h1 className="text-3xl font-bold">404</h1>
        <p className="mt-2 text-white/75">Page not found.</p>

        <Link
          to="/"
          className="inline-block mt-6 px-5 py-3 rounded-2xl bg-bg2 hover:opacity-90 font-semibold"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
