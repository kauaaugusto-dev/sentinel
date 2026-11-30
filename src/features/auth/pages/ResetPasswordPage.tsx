import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toPortugueseAuthError } from "../lib/authErrors";
import {
  AuthError,
  AuthField,
  AuthPageFrame,
} from "../components/AuthPageFrame";

export function ResetPasswordPage() {
  const { isRecovery, isLoading, session, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canUpdatePassword = isRecovery || Boolean(session);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("As senhas informadas não coincidem.");
      return;
    }

    setIsSubmitting(true);
    try {
      await updatePassword(password);
      navigate("/", { replace: true });
    } catch (submitError) {
      setError(toPortugueseAuthError(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthPageFrame
      title="Defina uma nova senha"
      description="Escolha uma senha segura para voltar a acessar sua conta."
    >
      {isLoading ? (
        <p className="text-sm text-slate-600">Validando o link de recuperação...</p>
      ) : !canUpdatePassword ? (
        <div className="space-y-4">
          <p className="text-sm leading-6 text-slate-600">
            Para sua segurança, abra o link de recuperação enviado ao seu
            e-mail. Se necessário, solicite um novo link.
          </p>
          <Link
            className="block text-center text-sm font-semibold text-indigo-700 hover:text-indigo-800"
            to="/recuperar-senha"
          >
            Solicitar novo link
          </Link>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <AuthError>{error}</AuthError>}
          <AuthField
            autoComplete="new-password"
            id="password"
            label="Nova senha (mínimo de 8 caracteres)"
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
          <AuthField
            autoComplete="new-password"
            id="confirmation"
            label="Confirme a nova senha"
            minLength={8}
            onChange={(event) => setConfirmation(event.target.value)}
            required
            type="password"
            value={confirmation}
          />
          <button
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Atualizando..." : "Atualizar senha"}
          </button>
        </form>
      )}
    </AuthPageFrame>
  );
}
