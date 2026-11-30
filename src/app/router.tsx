import { createBrowserRouter } from "react-router-dom";
import { PublicOnlyRoute, RequireAuth } from "./RouteGuards";
import { AppLayout } from "../components/layout/AppLayout";
import { DashboardPage } from "../features/dashboard/pages/DashboardPage";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { RecoverPasswordPage } from "../features/auth/pages/RecoverPasswordPage";
import { ResetPasswordPage } from "../features/auth/pages/ResetPasswordPage";
import { SignUpPage } from "../features/auth/pages/SignUpPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <PublicOnlyRoute>
        <LoginPage />
      </PublicOnlyRoute>
    ),
  },
  {
    path: "/cadastro",
    element: (
      <PublicOnlyRoute>
        <SignUpPage />
      </PublicOnlyRoute>
    ),
  },
  {
    path: "/recuperar-senha",
    element: (
      <PublicOnlyRoute>
        <RecoverPasswordPage />
      </PublicOnlyRoute>
    ),
  },
  {
    path: "/redefinir-senha",
    element: <ResetPasswordPage />,
  },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [{ index: true, element: <DashboardPage /> }],
  },
]);
