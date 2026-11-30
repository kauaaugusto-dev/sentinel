import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/context/AuthContext";

function LoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-6 text-sm text-slate-600">
      Verificando sua sessão...
    </main>
  );
}

function AuthProblem({ message }: { message: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-6">
      <section className="max-w-lg rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-950">
          Não foi possível acessar sua conta
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>
      </section>
    </main>
  );
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isLoading, session, profile, profileError, startupError } = useAuth();
  const location = useLocation();

  if (isLoading || (session && !profile && !profileError && !startupError)) {
    return <LoadingScreen />;
  }
  if (startupError) return <AuthProblem message={startupError} />;
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (profileError) return <AuthProblem message={profileError} />;
  return children;
}

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isLoading, session, isRecovery, startupError } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (startupError) return <AuthProblem message={startupError} />;
  if (session) {
    return <Navigate to={isRecovery ? "/redefinir-senha" : "/"} replace />;
  }
  return children;
}
