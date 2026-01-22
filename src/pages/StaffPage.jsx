import { Link, Routes, Route, useLocation, Navigate } from "react-router-dom";
import CombinedPrepMonitor from "./staff/CombinedPrepMonitor";

export default function StaffPage() {
  const location = useLocation();
  const isActive = (path) => location.pathname.startsWith(path);

  const linkBase =
    "rounded-xl px-4 py-3 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-slate-400";
  const linkActive = "bg-slate-900 text-white shadow-sm";
  const linkIdle = "text-slate-700 hover:bg-slate-100 hover:text-slate-900";

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 md:flex-row">
      {/* Sidebar */}
      <aside className="w-full bg-white shadow-sm ring-1 ring-slate-200 md:w-[280px]">
        <div className="border-b border-slate-100 px-6 py-5">
          <h1 className="text-lg font-semibold text-slate-900">Staff Panel</h1>
          <p className="mt-1 text-xs text-slate-500">
            Prep • Kitchen • Grocery • Steward
          </p>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-3 md:flex-col md:gap-1 md:overflow-visible">
          <Link
            to="/staff/prep"
            className={[
              linkBase,
              "shrink-0",
              isActive("/staff/prep") ? linkActive : linkIdle,
            ].join(" ")}
          >
            Prep Monitor
          </Link>

          <Link
            to=""
            className={[
              linkBase,
              "shrink-0",
              isActive("/staff/kitchen") ? linkActive : linkIdle,
            ].join(" ")}
          >
            Kitchen Monitor
          </Link>

          <Link
            to=""
            className={[
              linkBase,
              "shrink-0",
              isActive("/staff/grocery") ? linkActive : linkIdle,
            ].join(" ")}
          >
            Grocery Monitor
          </Link>

          <Link
            to="/staff/steward"
            className={[
              linkBase,
              "shrink-0",
              isActive("/staff/steward") ? linkActive : linkIdle,
            ].join(" ")}
          >
            Steward Monitor
          </Link>
        </nav>

        <div className="mt-auto hidden px-6 py-4 md:block">
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200">
            <p className="text-xs text-slate-600">
              Logged in as <span className="font-semibold">Staff</span>
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-slate-50">
        <div className="p-4 sm:p-6">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <Routes>
              {/* <Route path="/" element={<Navigate to="/staff/prep" replace />} /> */}
              <Route path="/prep" element={<CombinedPrepMonitor />} />

              {/* <Route path="/steward" element={<StewardMonitor />} /> */}

              <Route
                path="*"
                element={
                  <div className="text-center">
                    <h1 className="text-xl font-semibold text-slate-900">
                      Staff Dashboard
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                      Select a monitor from the sidebar.
                    </p>
                  </div>
                }
              />
            </Routes>
          </div>
        </div>
      </main>
    </div>
  );
}
