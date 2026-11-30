import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toPortugueseAuthError } from "../lib/authErrors";
import {
  AuthError,
  AuthField,
  AuthPageFrame,
  AuthSuccess,
} from "../components/AuthPageFrame";

export function RecoverPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSent(false);
    setIsSubmitting(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (submitError) {
      setError(toPortugueseAuthError(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthPageFrame
      title="Recuperar senha"
      description="Informe o e-mail da sua conta para receber um link de redefinição."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error && <AuthError>{error}</AuthError>}
        {sent && (
          <AuthSuccess>
            Se este e-mail estiver associado a uma conta, você receberá as
            instruções para redefinir sua senha.
          </AuthSuccess>
        )}
        <AuthField
          autoComplete="email"
          id="email"
          label="E-mail"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <button
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Enviando..." : "Enviar instruções"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        <Link
          className="font-semibold text-indigo-700 hover:text-indigo-800"
          to="/login"
        >
          Voltar para o login
        </Link>
      </p>
    </AuthPageFrame>
  );
}
