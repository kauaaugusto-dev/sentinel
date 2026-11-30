import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "../../../lib/supabase/client";
import { toPortugueseAuthError } from "../lib/authErrors";

type AuthProfile = {
  fullName: string;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: AuthProfile | null;
  companyName: string | null;
  isLoading: boolean;
  isRecovery: boolean;
  startupError: string | null;
  profileError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    fullName: string,
    companyName: string,
    email: string,
    password: string,
  ) => Promise<boolean>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [companyName, setCompanyName] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);
  const [startupError, setStartupError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function initializeAuth() {
      try {
        const client = getSupabaseClient();
        const { data } = client.auth.onAuthStateChange((event, nextSession) => {
          if (!active) return;
          setSession(nextSession);
          setProfile(null);
          setCompanyName(null);
          setProfileError(null);
          setStartupError(null);
          setIsRecovery(event === "PASSWORD_RECOVERY");
          setAuthLoading(false);
        });
        unsubscribe = () => data.subscription.unsubscribe();

        const { data: sessionData, error } = await client.auth.getSession();
        if (error) throw error;
        if (!active) return;
        setSession(sessionData.session);
        setStartupError(null);
        setAuthLoading(false);
      } catch (error) {
        if (!active) return;
        setStartupError(toPortugueseAuthError(error));
        setAuthLoading(false);
      }
    }

    void initializeAuth();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAccountDetails() {
      if (!session) {
        setProfile(null);
        setCompanyName(null);
        setProfileError(null);
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);
      setProfileError(null);

      try {
        const client = getSupabaseClient();
        const { data: profileData, error: profileQueryError } = await client
          .from("profiles")
          .select("full_name")
          .eq("id", session.user.id)
          .maybeSingle();
        if (profileQueryError) throw profileQueryError;
        if (!profileData) {
          throw new Error("Seu perfil não foi encontrado. Verifique a migração de autenticação no Supabase.");
        }

        const { data: membership, error: membershipError } = await client
          .from("memberships")
          .select("company_id")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();
        if (membershipError) throw membershipError;
        if (!membership) {
          throw new Error("Nenhuma empresa está associada a esta conta.");
        }

        const { data: company, error: companyError } = await client
          .from("companies")
          .select("name")
          .eq("id", membership.company_id)
          .maybeSingle();
        if (companyError) throw companyError;
        if (!company) {
          throw new Error("A empresa associada a esta conta não foi encontrada.");
        }

        if (active) {
          setProfile({ fullName: profileData.full_name });
          setCompanyName(company.name);
        }
      } catch (error) {
        if (active) setProfileError(toPortugueseAuthError(error));
      } finally {
        if (active) setProfileLoading(false);
      }
    }

    void loadAccountDetails();
    return () => {
      active = false;
    };
  }, [session]);

  async function signIn(email: string, password: string) {
    const { error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
  }

  async function signUp(
    fullName: string,
    newCompanyName: string,
    email: string,
    password: string,
  ) {
    const { data, error } = await getSupabaseClient().auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          company_name: newCompanyName.trim(),
        },
      },
    });
    if (error) throw error;
    return Boolean(data.session);
  }

  async function signOut() {
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) throw error;
  }

  async function sendPasswordReset(email: string) {
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${window.location.origin}/redefinir-senha` },
    );
    if (error) throw error;
  }

  async function updatePassword(password: string) {
    const { error } = await getSupabaseClient().auth.updateUser({ password });
    if (error) throw error;
    setIsRecovery(false);
  }

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    profile,
    companyName,
    isLoading: authLoading || profileLoading,
    isRecovery,
    startupError,
    profileError,
    signIn,
    signUp,
    signOut,
    sendPasswordReset,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return context;
}
