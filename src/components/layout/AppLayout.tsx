import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/context/AuthContext";
import { toPortugueseAuthError } from "../../features/auth/lib/authErrors";

export function AppLayout() {
  const { profile, companyName, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  async function handleSignOut() {
    setLogoutError("");
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(toPortugueseAuthError(error));
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="border-b border-slate-200 bg-white px-6 py-5 lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
        <Link
          className="flex items-center gap-3 text-lg font-semibold tracking-tight"
          to="/"
        >
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white"
          >
            S
          </span>
          Sentinela
        </Link>
        <nav aria-label="Navegação principal" className="mt-8">
          <NavLink
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2 text-sm font-medium ${
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
            end
            to="/"
          >
            Visão geral
          </NavLink>
        </nav>
        <div className="mt-8 border-t border-slate-200 pt-5">
          <p className="truncate text-sm font-semibold text-slate-900">
            {companyName}
          </p>
          <p className="mt-1 truncate text-sm text-slate-600">
            {profile?.fullName}
          </p>
          <p className="mt-1 truncate text-xs text-slate-400">{user?.email}</p>
          {logoutError && (
            <p className="mt-3 text-xs text-rose-700" role="alert">
              {logoutError}
            </p>
          )}
          <button
            className="mt-4 text-sm font-medium text-slate-600 hover:text-indigo-700"
            onClick={() => void handleSignOut()}
            type="button"
          >
            Sair
          </button>
        </div>
        <p className="mt-auto hidden pt-8 text-xs leading-5 text-slate-400 lg:block">
          Plataforma de monitoramento empresarial
        </p>
      </aside>

      <main className="mx-auto max-w-7xl px-6 py-8 lg:ml-64 lg:px-10 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
