# Sentinela

Estrutura inicial da plataforma Sentinela, construída com React, TypeScript, Vite, Tailwind CSS, React Router e Supabase.

## Requisitos

- Node.js 20.19+ ou 22.12+
- npm

## Executar localmente

1. Instale as dependências. No PowerShell do Windows, use `npm.cmd` para evitar o bloqueio de execução do `npm.ps1`:

   ```sh
   npm install
   ```

   No PowerShell:

   ```powershell
   npm.cmd install
   ```

2. Copie `.env.example` para `.env.local` e substitua os valores ilustrativos pela URL do projeto Supabase e pela chave pública publishable (ou pela chave pública `anon` legada). Não use uma chave `service_role`.
3. Inicie o servidor de desenvolvimento:

   ```sh
   npm run dev
   ```

   No PowerShell do Windows, use `npm.cmd run dev`.

4. Aplique as migrations no projeto de desenvolvimento seguindo as instruções em [Configuração do Supabase](#configuração-do-supabase). Não aplique migrations automaticamente em produção.

O cliente Supabase exige as duas variáveis para autenticar. O cadastro usa Supabase Auth; um trigger no banco cria o perfil, a empresa e a associação dentro da mesma transação da criação do usuário.

## Verificações e produção

- `npm run build`: verifica os tipos TypeScript e gera a versão de produção em `dist/`. No PowerShell do Windows, use `npm.cmd run build`.
- `npm run preview`: serve localmente a versão gerada. No PowerShell do Windows, use `npm.cmd run preview`.

Nunca use chaves `service_role` ou outros segredos no frontend. Variáveis com prefixo `VITE_` são incorporadas ao código enviado ao navegador; use somente credenciais públicas e políticas RLS no Supabase. O arquivo `.env.local` está ignorado pelo Git.

## Estrutura

```text
src/
  app/                 # configuração e composição da aplicação
  components/
    layout/            # estrutura compartilhada do painel
    ui/                # componentes reutilizáveis de interface
  features/
    auth/               # cadastro, login, recuperação e estado da sessão
    dashboard/          # página inicial do painel
  lib/
    supabase/          # cliente e tipos iniciais do banco
  styles/              # estilos globais e Tailwind
supabase/
  migrations/          # esquema multiempresa, trigger transacional e políticas RLS
```

## Configuração do Supabase

- Defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` no `.env.local` e no ambiente de implantação.
- Em **Authentication → URL Configuration**, adicione os endereços de desenvolvimento e produção em **Redirect URLs**, incluindo `/redefinir-senha`.
- Configure o envio e a confirmação de e-mail em **Authentication → Providers → Email**. Com confirmação habilitada, o cadastro aguarda a confirmação antes de permitir o login.
- As migrations habilitam RLS em `profiles`, `companies` e `memberships`; não concedem ao navegador permissão para criar ou alterar empresas e associações. O cadastro cria perfil, empresa e associação por trigger na mesma transação da criação do usuário.
- Use somente a chave pública do projeto. Nunca configure `service_role` no Vite.

O painel permanece sem dados de monitoramento nesta etapa; nenhum dado empresarial simulado é usado como autenticação.

### Aplicar e testar no projeto de desenvolvimento

1. Instale o Supabase CLI e o Docker Desktop. Inicie o Docker Desktop para os testes locais.
2. No terminal, na raiz deste projeto, faça login e vincule **o projeto Supabase de desenvolvimento**:

   ```powershell
   npx supabase login
   npx supabase link --project-ref SEU_PROJECT_REF_DE_DESENVOLVIMENTO
   ```

3. Envie as migrations para o projeto vinculado somente depois de confirmar que o project ref é o de desenvolvimento:

   ```powershell
   npx supabase db push
   ```

   Isso aplica as migrations ainda pendentes; não execute esse comando contra produção sem revisão e autorização.

   Alternativamente, no painel do projeto de desenvolvimento, abra **SQL Editor** e execute o conteúdo completo de cada arquivo em `supabase/migrations`, na ordem dos nomes (primeiro `20261130000000_auth_and_multi_tenant.sql`, depois `20261130000100_harden_multi_tenant_privileges.sql`). Escolha CLI ou SQL Editor para esse projeto; não misture os métodos sem reconciliar o histórico de migrations.

4. Para verificar o isolamento sem tocar no banco remoto, rode a suite contra o banco local do Supabase. O comando inicia/usa os serviços locais e executa os testes SQL em `supabase/tests`:

   ```powershell
   npx supabase start
   npx supabase test db
   ```

   Os testes criam usuários fictícios dentro de uma transação que termina em rollback; não use clientes reais. Para isolar a checagem de RLS das permissões SQL, a própria transação concede privilégios temporários ao papel de teste e os desfaz no rollback. Para parar os serviços locais depois:

   ```powershell
   npx supabase stop
   ```

5. No painel do projeto de desenvolvimento, confirme **Authentication → URL Configuration**: adicione `http://localhost:5173/redefinir-senha` a **Redirect URLs**. Para produção, configure apenas os domínios reais correspondentes.

6. Preencha `.env.local` com os valores do projeto de desenvolvimento e inicie a aplicação:

   ```powershell
   if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
   # Edite .env.local e informe VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
   npm.cmd run dev
   ```

   No **Authentication → Providers → Email**, habilite o provedor e escolha a política de confirmação de e-mail. A URL e a chave publicável são necessárias para conexão real; sem elas a aplicação informa que o Supabase não está configurado.

### Checklist manual de autenticação

Use um endereço de e-mail de teste controlado por você no projeto de desenvolvimento:

1. Cadastre uma conta com nome, empresa, e-mail e senha; confirme que o app pede confirmação de e-mail quando essa opção estiver habilitada.
2. Confirme pelo link recebido e faça login. Credenciais inválidas e e-mail não confirmado devem mostrar mensagens em português.
3. Atualize a página autenticada; a sessão e a empresa devem continuar carregadas. Use **Sair** e confirme que a rota privada volta a exigir login.
4. Sem sessão, abra `/` e confirme o redirecionamento para `/login`.
5. Em `/recuperar-senha`, solicite um link, abra-o e redefina a senha em `/redefinir-senha`; confirme que a senha nova permite login. A tela de redefinição também deve continuar funcional se a página for atualizada durante o fluxo.
6. Remova os valores de `.env.local`, reinicie `npm.cmd run dev` e abra uma rota de autenticação; a aplicação deve informar claramente que Supabase não está configurado, sem simular uma sessão.
