import { PageHeader } from "../../../components/ui/PageHeader";

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Visão geral"
        description="Acompanhe o monitoramento da sua empresa em um só lugar."
      />
      <section
        aria-labelledby="dashboard-placeholder-title"
        className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center sm:px-12"
      >
        <div className="mx-auto max-w-lg">
          <h2
            className="text-base font-semibold text-slate-900"
            id="dashboard-placeholder-title"
          >
            Seu painel está pronto para ser configurado
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Quando os dados da sua organização estiverem conectados, as
            informações de monitoramento aparecerão aqui. Nenhum dado foi
            carregado nesta configuração inicial.
          </p>
        </div>
      </section>
    </>
  );
}
