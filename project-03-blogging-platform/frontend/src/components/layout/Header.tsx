import { Link, NavLink } from "react-router-dom";
import { BookOpen, PenLine } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2">
          <BookOpen className="h-7 w-7 text-stone-900" />
          <span className="text-xl font-bold tracking-tight">BlogSpace</span>
        </Link>

        <nav className="flex items-center gap-5">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-sm font-medium ${
                isActive ? "text-stone-950" : "text-stone-500"
              }`
            }
          >
            Explore
          </NavLink>

          <Link
            to="/write"
            className="flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700"
          >
            <PenLine size={16} />
            Write a post
          </Link>
        </nav>
      </div>
    </header>
  );
}
