/**
 * Login e acesso pago via Supabase (REST direto + OAuth Google, sem SDK).
 * Regra: só entra no app quem tem compra aprovada (entitlement ativo) para o e-mail da conta.
 * O acesso é conferido no servidor pela função has_access() — o navegador nunca decide sozinho.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, "");
const viaProxy = typeof window !== "undefined" && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) && !import.meta.env.DEV;
const URL = SUPABASE_URL && (viaProxy ? `${window.location.origin}/sb` : SUPABASE_URL);
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const CHECKOUT_URL = (import.meta.env.VITE_CHECKOUT_URL as string | undefined) || "https://pay.kiwify.com.br/HAtUPH1";
export const authConfigured = Boolean(URL && KEY);

const STORAGE = "ceia-facil:sessao";

export type AuthProviderKind = "google" | "email";
interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  email: string;
  provider?: AuthProviderKind;
}
type Status = "carregando" | "sem-config" | "deslogado" | "sem-acesso" | "liberado";

interface AuthState {
  status: Status;
  email: string | null;
  provider: AuthProviderKind;
  oauthError: string | null;
  clearOAuthError: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<"logado" | "confirmar-email">;
  signInWithGoogle: () => void;
  recover: (email: string) => Promise<void>;
  signOut: () => void;
  updatePassword: (password: string) => Promise<void>;
  recheck: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

const MSGS: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  "Invalid login credentials": "E-mail ou senha incorretos.",
  user_already_exists: "Este e-mail já tem senha criada. Use “Entrar”.",
  "User already registered": "Este e-mail já tem senha criada. Use “Entrar”.",
  email_not_confirmed: "Confirme seu e-mail pelo link que enviamos.",
  weak_password: "Senha fraca: use pelo menos 6 caracteres.",
  over_email_send_rate_limit: "Muitos e-mails enviados agora. Tente de novo em alguns minutos.",
  over_request_rate_limit: "Muitas tentativas. Aguarde um pouco e tente de novo.",
  cadastro_sem_compra: "Não encontramos compra aprovada para este e-mail. Use o mesmo e-mail da compra — se pagou agora, aguarde alguns minutos.",
  P0001: "Não encontramos compra aprovada para este e-mail. Use o mesmo e-mail da compra — se pagou agora, aguarde alguns minutos.",
  unexpected_failure: "Não encontramos compra aprovada para este e-mail. Use o mesmo e-mail da compra — se pagou agora, aguarde alguns minutos.",
  "Database error saving new user": "Não encontramos compra aprovada para este e-mail. Use o mesmo e-mail da compra — se pagou agora, aguarde alguns minutos.",
  access_denied: "Login com Google cancelado. Você pode tentar de novo ou entrar com e-mail.",
  provider_not_enabled: "Login com Google ainda está sendo ativado. Enquanto isso, entre com e-mail e senha.",
};

export const SEM_CONEXAO =
  "Não conseguimos conectar ao servidor. Confira sua internet e tente de novo. Se estiver na internet do trabalho ou com antivírus/bloqueador de anúncios, tente pelo celular no 4G.";

async function rede(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    await new Promise((r) => setTimeout(r, 1500));
    try {
      return await fetch(url, init);
    } catch {
      throw new Error(SEM_CONEXAO);
    }
  }
}

async function api(path: string, body: unknown, token?: string) {
  const res = await rede(`${URL}${path}`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json", Authorization: `Bearer ${token ?? KEY}` },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const code = data.error_code || data.code || data.msg || data.error_description || data.message || "";
    throw new Error(MSGS[data.message] || MSGS[code] || MSGS[data.msg] || MSGS[data.error_description] || "Não foi possível concluir. Tente de novo.");
  }
  return data;
}

function decodeJwt(token: string): { email?: string; app_metadata?: { provider?: string } } {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return {};
  }
}

function toSession(
  d: { access_token: string; refresh_token: string; expires_in: number; user?: { email?: string; app_metadata?: { provider?: string } } },
  fallbackEmail = "",
): Session {
  const claims = decodeJwt(d.access_token);
  const rawProv = d.user?.app_metadata?.provider || claims.app_metadata?.provider;
  return {
    access_token: d.access_token,
    refresh_token: d.refresh_token,
    expires_at: Date.now() + (d.expires_in - 60) * 1000,
    email: (d.user?.email || claims.email || fallbackEmail).toLowerCase(),
    provider: rawProv === "google" ? "google" : "email",
  };
}

function load(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE) || "null");
    return s && s.access_token ? s : null;
  } catch {
    return null;
  }
}

function save(s: Session | null) {
  try {
    if (s) localStorage.setItem(STORAGE, JSON.stringify(s));
    else localStorage.removeItem(STORAGE);
  } catch {
    /* navegador sem armazenamento */
  }
}

async function fresh(s: Session): Promise<Session> {
  if (Date.now() < s.expires_at) return s;
  const d = await api("/auth/v1/token?grant_type=refresh_token", { refresh_token: s.refresh_token });
  const n = toSession(d, s.email);
  save(n);
  return n;
}

async function hasAccess(s: Session): Promise<boolean> {
  const res = await rede(`${URL}/rest/v1/rpc/has_access`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json", Authorization: `Bearer ${s.access_token}` },
    body: "{}",
  });
  if (!res.ok) return false;
  return (await res.json()) === true;
}

function errorFromLink(): string | null {
  const sources = [window.location.search.slice(1), window.location.hash.slice(1)];
  for (const raw of sources) {
    if (!raw.includes("error=")) continue;
    const p = new URLSearchParams(raw);
    const err = p.get("error") || "";
    const desc = p.get("error_description") || "";
    window.history.replaceState(null, "", window.location.pathname + "#entrar");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    if (/cadastro_sem_compra|Database error saving new user/i.test(desc)) return MSGS.cadastro_sem_compra;
    if (/provider is not enabled/i.test(desc)) return MSGS.provider_not_enabled;
    return MSGS[err] || MSGS[desc] || "Não foi possível entrar com o Google. Verifique se usou o mesmo e-mail da compra.";
  }
  return null;
}

function sessionFromLink(): Session | null {
  const h = window.location.hash;
  if (!h.includes("access_token=")) return null;
  const p = new URLSearchParams(h.slice(1));
  const access = p.get("access_token");
  const refresh = p.get("refresh_token");
  if (!access || !refresh) return null;
  const nextRoute = p.get("type") === "recovery" ? "#conta" : "#cardapios";
  window.history.replaceState(null, "", window.location.pathname + nextRoute);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  return toSession({ access_token: access, refresh_token: refresh, expires_in: Number(p.get("expires_in") || 3600) });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<Status>(authConfigured ? "carregando" : "sem-config");
  const [oauthError, setOAuthError] = useState<string | null>(null);

  const evaluate = useCallback(async (s: Session | null, rethrow = false) => {
    if (!authConfigured) return setStatus("sem-config");
    if (!s) {
      setSession(null);
      return setStatus("deslogado");
    }
    try {
      const f = await fresh(s);
      setSession(f);
      setStatus((await hasAccess(f)) ? "liberado" : "sem-acesso");
    } catch (err) {
      const semRede = (err as Error).message === SEM_CONEXAO;
      if (!semRede) save(null);
      setSession(null);
      setStatus("deslogado");
      if (rethrow) throw err;
    }
  }, []);

  useEffect(() => {
    if (authConfigured) {
      const err = errorFromLink();
      if (err) setOAuthError(err);
    }
    const fromLink = authConfigured ? sessionFromLink() : null;
    if (fromLink) save(fromLink);
    evaluate(fromLink ?? load());
  }, [evaluate]);

  const signIn = async (email: string, password: string) => {
    const d = await api("/auth/v1/token?grant_type=password", { email: email.trim().toLowerCase(), password });
    const s = toSession(d, email);
    save(s);
    await evaluate(s, true);
  };

  const signUp = async (email: string, password: string) => {
    const d = await api("/auth/v1/signup", { email: email.trim().toLowerCase(), password });
    if (!d.access_token) return "confirmar-email" as const;
    const s = toSession(d, email);
    save(s);
    await evaluate(s, true);
    return "logado" as const;
  };

  const signInWithGoogle = () => {
    if (!URL) return;
    setOAuthError(null);
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    window.location.assign(`${URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`);
  };

  const recover = async (email: string) => {
    await api(`/auth/v1/recover?redirect_to=${encodeURIComponent(window.location.origin)}`, { email: email.trim().toLowerCase() });
  };

  const signOut = () => {
    if (session) fetch(`${URL}/auth/v1/logout`, { method: "POST", headers: { apikey: KEY!, Authorization: `Bearer ${session.access_token}` } }).catch(() => {});
    save(null);
    setSession(null);
    setStatus(authConfigured ? "deslogado" : "sem-config");
  };

  const updatePassword = async (password: string) => {
    if (!session) throw new Error("Entre novamente para trocar a senha.");
    const s = await fresh(session);
    const res = await rede(`${URL}/auth/v1/user`, {
      method: "PUT",
      headers: { apikey: KEY!, "Content-Type": "application/json", Authorization: `Bearer ${s.access_token}` },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error(MSGS[d.error_code] || MSGS[d.msg] || "Não foi possível trocar a senha.");
    }
  };

  const recheck = async () => {
    setStatus("carregando");
    await evaluate(session ?? load());
  };

  return (
    <Ctx.Provider
      value={{
        status,
        email: session?.email ?? null,
        provider: session?.provider ?? "email",
        oauthError,
        clearOAuthError: () => setOAuthError(null),
        signIn,
        signUp,
        signInWithGoogle,
        recover,
        signOut,
        updatePassword,
        recheck,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth fora do AuthProvider");
  return c;
};
