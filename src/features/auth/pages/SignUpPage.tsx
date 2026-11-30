import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toPortugueseAuthError } from "../lib/authErrors";
import {
  AuthError,
  AuthField,
  AuthPageFrame,
  AuthSuccess,
} from "../components/AuthPageFrame";

export function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);
    try {
      const hasSession = await signUp(fullName, companyName, email, password);
      if (hasSession) {
        navigate("/", { replace: true });
      } else {
        setSuccess(
          "Sua conta e empresa foram criadas. Verifique seu e-mail para confirmar o cadastro e depois entre.",
        );
      }
    } catch (submitError) {
      setError(toPortugueseAuthError(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthPageFrame
      title="Crie sua conta"
      description="Cadastre seu usuário e a empresa que será vinculada a esta conta."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error && <AuthError>{error}</AuthError>}
        {success && <AuthSuccess>{success}</AuthSuccess>}
        <AuthField
          autoComplete="name"
          id="full-name"
          label="Seu nome"
          maxLength={120}
          onChange={(event) => setFullName(event.target.value)}
          required
          value={fullName}
        />
        <AuthField
          autoComplete="organization"
          id="company-name"
          label="Nome da empresa"
          maxLength={160}
          onChange={(event) => setCompanyName(event.target.value)}
          required
          value={companyName}
        />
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
          autoComplete="new-password"
          id="password"
          label="Senha (mínimo de 8 caracteres)"
          minLength={8}
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        <button
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Criando conta..." : "Criar conta"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem uma conta?{" "}
        <Link
          className="font-semibold text-indigo-700 hover:text-indigo-800"
          to="/login"
        >
          Entrar
        </Link>
      </p>
    </AuthPageFrame>
  );
}
