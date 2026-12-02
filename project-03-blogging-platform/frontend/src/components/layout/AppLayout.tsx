import { Outlet } from "react-router-dom";
import Header from "./Header";

export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto min-h-[75vh] max-w-7xl px-5 py-8">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-8 text-sm text-stone-500">
          <p className="font-semibold text-stone-800">BlogSpace</p>
          <p className="mt-1">A place to share ideas, learn, and connect.</p>
        </div>
      </footer>
    </div>
  );
}
