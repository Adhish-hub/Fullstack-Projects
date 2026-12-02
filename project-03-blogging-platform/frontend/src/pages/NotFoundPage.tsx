import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-stone-500">
        Error 404
      </p>
      <h1 className="mt-3 text-4xl font-bold">Page not found</h1>
      <p className="mt-3 text-stone-600">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-7 inline-block rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white"
      >
        Return home
      </Link>
    </div>
  );
}
