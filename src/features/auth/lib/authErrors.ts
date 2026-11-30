type ErrorDetails = {
  code?: string;
  message: string;
};

function getErrorDetails(error: unknown): ErrorDetails {
  if (error instanceof Error) {
    const code = "code" in error && typeof error.code === "string" ? error.code : undefined;
    return { code, message: error.message.toLowerCase() };
  }

  if (typeof error === "object" && error !== null) {
    const details = error as { code?: unknown; message?: unknown };
    return {
      code: typeof details.code === "string" ? details.code : undefined,
      message: typeof details.message === "string" ? details.message.toLowerCase() : "",
    };
  }

  return { message: "" };
}

export function toPortugueseAuthError(error: unknown): string {
  const { code, message } = getErrorDetails(error);

  if (
    error instanceof Error &&
    /^(seu perfil não foi encontrado|nenhuma empresa está associada|a empresa associada)/i.test(
      error.message,
    )
  ) {
    return error.message;
  }

  if (message.includes("supabase não configurado")) {
    return error instanceof Error ? error.message : "Supabase não configurado.";
  }

  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos.";
  }
  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "Confirme seu e-mail antes de entrar.";
  }
  if (code === "user_already_exists" || message.includes("user already registered")) {
    return "Este e-mail já possui uma conta.";
  }
  if (code === "weak_password" || message.includes("password should be")) {
    return "Escolha uma senha mais forte, com pelo menos 8 caracteres.";
  }
  if (message.includes("nome inválido")) {
    return "Informe um nome e uma empresa válidos.";
  }
  if (code === "over_email_send_rate_limit" || message.includes("rate limit")) {
    return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "Não foi possível conectar ao Supabase. Verifique sua conexão e tente novamente.";
  }

  return "Não foi possível concluir a operação. Verifique os dados e tente novamente.";
}
