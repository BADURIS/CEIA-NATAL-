import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ChevronLeft, Eye, EyeOff, Lock, Sparkles } from "../lib/icons";
import { Link } from "../lib/router";
import { CHECKOUT_URL, SEM_CONEXAO, useAuth } from "../lib/auth";
import { Logo } from "./ui";

/** Ícone oficial colorido do Google (identidade real, sem estilização genérica). */
function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

/** Protege o app: só quem entrou com o e-mail da compra aprovada vê o conteúdo. */
export default function AccessGate({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === "liberado") return <>{children}</>;
  return (
    <div className="min-h-screen bg-cream-100 lg:grid lg:grid-cols-[1.08fr_1fr]">
      <aside className="relative h-64 overflow-hidden bg-pine-900 sm:h-76 lg:sticky lg:top-0 lg:h-screen">
        <img src="fotos/peru-assado-tradicional.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-pine-900 via-pine-900/45 to-pine-900/15" />
        <div className="absolute inset-x-0 bottom-0 p-6 pb-12 sm:p-10 sm:pb-14 lg:pb-12">
          <Logo light />
          <p className="mt-3 max-w-md font-display text-[1.4rem] leading-snug text-cream-50 sm:text-3xl lg:text-4xl">
            Sua ceia de Natal planejada, do cardápio à lista de compras.
          </p>
          <p className="mt-2 hidden text-cream-100/85 lg:block">Receitas com a quantidade certa para cada convidado.</p>
        </div>
      </aside>
      <main className="relative z-10 -mt-7 flex flex-col justify-center px-4 pb-12 sm:px-8 lg:mt-0 lg:min-h-screen lg:py-10">
        <div className="mx-auto w-full max-w-md">
          {status === "carregando" && (
            <div className="card space-y-3 p-8 text-center" role="status" aria-live="polite">
              <div className="mx-auto h-5 w-40 animate-pulse rounded-full bg-cream-200" />
              <p className="text-sm text-pine-700">Verificando seu acesso…</p>
            </div>
          )}
          {status === "sem-config" && (
            <Box title="Acesso em configuração" text="O login ainda não foi ligado neste site. Volte em instantes." />
          )}
          {status === "deslogado" && <LoginForm />}
          {status === "sem-acesso" && <NoAccess />}
        </div>
      </main>
    </div>
  );
}

function Box({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="card animate-rise p-6 sm:p-8">
      <h1 className="font-display text-2xl text-pine-800">{title}</h1>
      <p className="mt-2 text-pine-700/85">{text}</p>
      {children}
    </div>
  );
}

function NoAccess() {
  const { email, signOut, recheck } = useAuth();
  return (
    <Box
      title="Compra não encontrada"
      text={`Não achamos um pagamento aprovado para ${email ?? "este e-mail"}. Use o mesmo e-mail da compra. Se pagou agora, o Pix pode levar alguns minutos para ser confirmado.`}
    >
      <div className="mt-6 space-y-3">
        {CHECKOUT_URL && (
          <a href={CHECKOUT_URL} className="btn-gold w-full justify-center">
            <Sparkles className="h-4 w-4" /> Comprar acesso
          </a>
        )}
        <button onClick={recheck} className="btn-ghost w-full justify-center">Já paguei, verificar de novo</button>
        <button onClick={signOut} className="min-h-[44px] w-full text-sm font-medium text-pine-800 underline">Entrar com outro e-mail</button>
      </div>
    </Box>
  );
}

type Mode = "entrar" | "criar" | "esqueci";

export function LoginForm() {
  const { signIn, signUp, signInWithGoogle, recover, oauthError, clearOAuthError } = useAuth();
  const [mode, setMode] = useState<Mode>("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const activeError = !msg?.ok && (msg?.text || oauthError);

  const switchMode = (next: Mode) => {
    setMode(next);
    setMsg(null);
    clearOAuthError();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    clearOAuthError();
    setBusy(true);
    try {
      if (mode === "entrar") await signIn(email, password);
      else if (mode === "criar") {
        const r = await signUp(email, password);
        if (r === "confirmar-email") setMsg({ ok: true, text: "Enviamos um link para seu e-mail. Abra para confirmar e depois entre aqui." });
      } else {
        await recover(email);
        setMsg({ ok: true, text: "Se o e-mail tiver conta, enviamos um link para criar uma nova senha." });
      }
    } catch (err) {
      const m = (err as Error).message;
      setShakeKey((k) => k + 1);
      setMsg({ ok: false, text: /fetch|network|load failed/i.test(m) ? SEM_CONEXAO : m });
    } finally {
      setBusy(false);
    }
  };

  const titles: Record<Mode, [string, string]> = {
    entrar: ["Entrar na sua ceia", "Use o mesmo e-mail ou Gmail da compra."],
    criar: ["Criar sua conta", "Comprou agora? Entre com Google ou crie sua senha abaixo."],
    esqueci: ["Recuperar senha", "Informe seu e-mail para receber o link de nova senha."],
  };

  return (
    <div className="card animate-rise p-6 sm:p-8">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-600">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Acesso exclusivo de quem comprou
      </div>
      <h1 className="mt-1.5 font-display text-3xl text-pine-800">{titles[mode][0]}</h1>
      <p className="mt-1 text-sm text-pine-700/85">{titles[mode][1]}</p>

      {mode !== "esqueci" && (
        <>
          <div className="mt-5 grid grid-cols-2 rounded-full bg-cream-200 p-1 text-sm font-medium" role="tablist" aria-label="Tipo de acesso">
            {(["entrar", "criar"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`min-h-[40px] rounded-full py-2 transition ${mode === m ? "bg-white text-pine-900 shadow-soft" : "text-pine-700"}`}
              >
                {m === "entrar" ? "Já tenho conta" : "Primeiro acesso"}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <button type="button" onClick={signInWithGoogle} className="btn-google">
              <GoogleIcon />
              {mode === "entrar" ? "Entrar com Google" : "Criar conta com Google"}
            </button>
          </div>

          <div className="my-4 flex items-center gap-3 text-xs font-medium text-pine-700/70" aria-hidden="true">
            <span className="h-px flex-1 bg-pine-900/10" />
            <span>ou com e-mail</span>
            <span className="h-px flex-1 bg-pine-900/10" />
          </div>
        </>
      )}

      <form onSubmit={submit} className={mode === "esqueci" ? "mt-5 space-y-3" : "space-y-3"} noValidate={false}>
        <div>
          <label htmlFor="auth-email" className="sr-only">E-mail da compra</label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="E-mail da compra"
            aria-invalid={Boolean(activeError)}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-[48px] w-full rounded-full border border-pine-900/15 bg-white px-4 py-3 text-pine-900 placeholder:text-pine-700/60 focus:border-pine-800"
          />
        </div>
        {mode !== "esqueci" && (
          <div className="relative">
            <label htmlFor="auth-password" className="sr-only">Senha</label>
            <input
              id="auth-password"
              type={show ? "text" : "password"}
              required
              minLength={6}
              autoComplete={mode === "criar" ? "new-password" : "current-password"}
              placeholder={mode === "criar" ? "Crie uma senha (mín. 6 caracteres)" : "Sua senha"}
              aria-invalid={Boolean(activeError)}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[48px] w-full rounded-full border border-pine-900/15 bg-white px-4 py-3 pr-12 text-pine-900 placeholder:text-pine-700/60 focus:border-pine-800"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? "Esconder senha" : "Mostrar senha"}
              aria-pressed={show}
              className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-pine-700 hover:bg-cream-100"
            >
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        )}

        {(msg || oauthError) && (
          <p
            key={shakeKey}
            role={msg?.ok ? "status" : "alert"}
            aria-live="polite"
            className={`rounded-2xl px-4 py-3 text-sm ${msg?.ok ? "bg-pine-800/10 text-pine-900" : "animate-shake bg-red-50 text-red-800 ring-1 ring-red-200"}`}
          >
            {msg?.text ?? oauthError}
          </p>
        )}

        <button disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60">
          {busy ? "Aguarde…" : mode === "entrar" ? "Entrar com e-mail" : mode === "criar" ? "Criar senha e entrar" : "Enviar link"}
          {!busy && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <div className="mt-3 text-center text-sm">
        {mode === "esqueci" ? (
          <button type="button" onClick={() => switchMode("entrar")} className="min-h-[44px] px-3 font-medium text-pine-800 underline">
            Voltar para entrar
          </button>
        ) : (
          <button type="button" onClick={() => switchMode("esqueci")} className="min-h-[44px] px-3 font-medium text-pine-800 underline">
            Esqueci minha senha
          </button>
        )}
      </div>

      {CHECKOUT_URL && (
        <p className="mt-4 border-t border-pine-900/10 pt-4 text-center text-sm text-pine-700/85">
          Ainda não comprou? <a href={CHECKOUT_URL} className="font-semibold text-pine-900 underline">Garanta seu acesso · R$ 28,99</a>
        </p>
      )}
      <div className="mt-3 flex items-center justify-between text-xs text-pine-700/80">
        <Link to="/" className="inline-flex min-h-[36px] items-center gap-1 font-medium underline">
          <ChevronLeft className="h-3.5 w-3.5" /> Ver página do app
        </Link>
        <Link to="/privacidade" className="min-h-[36px] py-2 underline">Privacidade (LGPD)</Link>
      </div>
    </div>
  );
}
