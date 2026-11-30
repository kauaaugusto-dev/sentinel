import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toPortugueseAuthError } from "../lib/authErrors";
import {
  AuthError,
  AuthField,
  AuthPageFrame,
  AuthSuccess,
} from "../components/AuthPageFrame";

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await signIn(email, password);
      navigate("/", { replace: true });
    } catch (submitError) {
      setError(toPortugueseAuthError(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthPageFrame
      title="Acesse sua conta"
      description="Entre para acompanhar o ambiente da sua empresa."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {searchParams.get("senha-atualizada") === "1" && (
          <AuthSuccess>Sua senha foi atualizada. Entre com a nova senha.</AuthSuccess>
        )}
        {error && <AuthError>{error}</AuthError>}
        <AuthField
          autoComplete="email"
          id="email"
          label="E-mail"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <AuthField
          autoComplete="current-password"
          id="password"
          label="Senha"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        <div className="text-right">
          <Link
            className="text-sm font-medium text-indigo-700 hover:text-indigo-800"
            to="/recuperar-senha"
          >
            Esqueceu a senha?
          </Link>
        </div>
        <button
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Ainda não tem uma conta?{" "}
        <Link
          className="font-semibold text-indigo-700 hover:text-indigo-800"
          to="/cadastro"
        >
          Criar conta
        </Link>
      </p>
    </AuthPageFrame>
  );
}
