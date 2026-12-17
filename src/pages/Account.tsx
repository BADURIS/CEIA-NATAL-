import { useState, type FormEvent } from "react";
import {
  Check, Contrast, Eye, EyeOff, HelpCircle, Lock, LogOut, Mail, RefreshCw,
  ShieldCheck, SlidersHorizontal, Trash2, TypeIcon, User, Users,
} from "../lib/icons";
import { PageHeader } from "../components/ui";
import { MENUS } from "../data/menus";
import { SEM_CONEXAO, useAuth } from "../lib/auth";
import { useCeia } from "../store/ceia";
import { usePrefs, type TextSize } from "../store/prefs";

function ToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
  icon: Icon,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: typeof Contrast;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="min-w-0">
        <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold text-pine-900">
          <Icon className="h-4 w-4 text-gold-600" aria-hidden="true" />
          {label}
        </label>
        <p className="mt-0.5 text-xs text-pine-700/85">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition duration-150 ${
          checked ? "bg-pine-800" : "bg-cream-200 ring-1 ring-pine-900/15"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition duration-150 ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

const TEXT_SIZES: { id: TextSize; label: string }[] = [
  { id: "normal", label: "Normal" },
  { id: "large", label: "Grande" },
  { id: "xlarge", label: "Extra" },
];

export default function Account() {
  const { email, provider, signOut, updatePassword, recheck } = useAuth();
  const { menu, setMenu, guests, setGuests, recipeIds, drinkIds, shopping, clearCeia } = useCeia();
  const { textSize, setTextSize, highContrast, setHighContrast, reduceMotion, setReduceMotion, openTutorial } = usePrefs();

  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await updatePassword(pw);
      setPw("");
      setMsg({ ok: true, text: "Senha atualizada com sucesso." });
    } catch (err) {
      const m = (err as Error).message;
      setMsg({ ok: false, text: /fetch|network|load failed/i.test(m) ? SEM_CONEXAO : m });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-6">
      <PageHeader
        eyebrow="Configurações"
        title="Sua conta e preferências"
        subtitle="Personalize a leitura na cozinha, gerencie sua ceia salva e a segurança do seu acesso."
      />

      {/* 1. Perfil e status de acesso */}
      <section className="card space-y-4 p-5 sm:p-6" aria-labelledby="sec-perfil">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pine-800 text-cream-50">
              <User className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="sec-perfil" className="font-display text-xl text-pine-900">Acesso ativo</h2>
              <p className="truncate text-sm text-pine-700">{email}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pine-800/10 px-3 py-1.5 text-xs font-semibold text-pine-900">
            <ShieldCheck className="h-4 w-4 text-pine-700" aria-hidden="true" /> Compra aprovada
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream-100 px-4 py-3 text-xs text-pine-800">
          <span className="flex items-center gap-2 font-medium">
            <Mail className="h-4 w-4 text-gold-600" aria-hidden="true" />
            Entrada via {provider === "google" ? "Conta Google" : "E-mail e senha"}
          </span>
          <button type="button" onClick={recheck} className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-pine-900 underline">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Atualizar acesso
          </button>
        </div>
      </section>

      {/* 2. Acessibilidade na cozinha */}
      <section className="card space-y-4 p-5 sm:p-6" aria-labelledby="sec-a11y">
        <h2 id="sec-a11y" className="flex items-center gap-2 font-display text-xl text-pine-900">
          <SlidersHorizontal className="h-5 w-5 text-gold-600" aria-hidden="true" />
          Acessibilidade e leitura
        </h2>

        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-pine-900">
            <TypeIcon className="h-4 w-4 text-gold-600" aria-hidden="true" /> Tamanho da letra
          </p>
          <p className="mt-0.5 text-xs text-pine-700/85">Aumente para ler ingredientes à distância enquanto cozinha.</p>
          <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-2xl bg-cream-100 p-1.5" role="radiogroup" aria-label="Tamanho da letra">
            {TEXT_SIZES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={textSize === opt.id}
                onClick={() => setTextSize(opt.id)}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition active:scale-95 ${
                  textSize === opt.id ? "bg-pine-800 text-cream-50 shadow-sm" : "text-pine-800 hover:bg-white/70"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-pine-900/8 border-t border-pine-900/8 pt-2">
          <ToggleRow
            id="pref-contrast"
            label="Modo alto contraste"
            description="Reforça bordas e textos para leitura sob luz forte."
            checked={highContrast}
            onChange={setHighContrast}
            icon={Contrast}
          />
          <ToggleRow
            id="pref-motion"
            label="Reduzir animações"
            description="Desativa transições e efeitos de movimento no app."
            checked={reduceMotion}
            onChange={setReduceMotion}
            icon={SlidersHorizontal}
          />
        </div>
      </section>

      {/* 3. Preferências da Ceia + Tutorial */}
      <section className="card space-y-4 p-5 sm:p-6" aria-labelledby="sec-ceia">
        <h2 id="sec-ceia" className="font-display text-xl text-pine-900">Preferências da ceia</h2>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-100 p-4">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-pine-900">
              <Users className="h-4 w-4 text-gold-600" aria-hidden="true" /> Convidados padrão
            </p>
            <p className="text-xs text-pine-700/85">Usado para calcular quantidades nas receitas.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Diminuir convidados"
              onClick={() => setGuests(guests - 1)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-bold text-pine-900 shadow-sm ring-1 ring-pine-900/10 active:scale-95"
            >
              −
            </button>
            <span className="min-w-[3rem] text-center font-display text-2xl text-pine-900 tabular">{guests}</span>
            <button
              type="button"
              aria-label="Aumentar convidados"
              onClick={() => setGuests(guests + 1)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-800 text-lg font-bold text-cream-50 shadow-sm active:scale-95"
            >
              +
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="pref-menu" className="block text-sm font-semibold text-pine-900">Cardápio aberto</label>
          <select
            id="pref-menu"
            value={menu}
            onChange={(e) => setMenu(e.target.value as typeof menu)}
            className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-pine-900/15 bg-white px-4 py-3 text-sm font-medium text-pine-900"
          >
            {MENUS.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pine-900/8 pt-4">
          <div className="text-xs text-pine-700/90 tabular">
            Salvo neste aparelho: <strong>{recipeIds.length}</strong> pratos · <strong>{drinkIds.length}</strong> bebidas · <strong>{shopping.length}</strong> itens na lista
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={openTutorial} className="btn-ghost">
              <HelpCircle className="h-4 w-4 text-gold-600" /> Rever tutorial
            </button>
            {!confirmClear ? (
              <button
                type="button"
                disabled={recipeIds.length === 0 && drinkIds.length === 0 && shopping.length === 0}
                onClick={() => setConfirmClear(true)}
                className="btn-ghost text-red-700 disabled:opacity-45"
              >
                <Trash2 className="h-4 w-4" /> Limpar ceia
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { clearCeia(); setConfirmClear(false); }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-red-700 px-4 text-xs font-semibold text-white active:scale-95"
                >
                  Confirmar limpeza
                </button>
                <button type="button" onClick={() => setConfirmClear(false)} className="btn-ghost text-xs">
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Segurança e sair */}
      <section className="card space-y-4 p-5 sm:p-6" aria-labelledby="sec-seguranca">
        <h2 id="sec-seguranca" className="flex items-center gap-2 font-display text-xl text-pine-900">
          <Lock className="h-5 w-5 text-gold-600" aria-hidden="true" />
          {provider === "google" ? "Criar senha de acesso (opcional)" : "Trocar senha"}
        </h2>

        <form onSubmit={changePassword} className="space-y-3">
          <div className="relative">
            <label htmlFor="account-new-pw" className="sr-only">Nova senha</label>
            <input
              id="account-new-pw"
              type={showPw ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Nova senha (mín. 6 caracteres)"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="min-h-[48px] w-full rounded-full border border-pine-900/15 bg-white px-4 py-3 pr-12 text-pine-900 placeholder:text-pine-700/60"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              aria-label={showPw ? "Esconder senha" : "Mostrar senha"}
              className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-pine-700"
            >
              {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          {msg && (
            <p
              role={msg.ok ? "status" : "alert"}
              aria-live="polite"
              className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ${
                msg.ok ? "bg-pine-800/10 text-pine-900" : "animate-shake bg-red-50 text-red-800"
              }`}
            >
              {msg.ok && <Check className="h-4 w-4 text-pine-800" />}
              {msg.text}
            </p>
          )}

          <button disabled={busy} className="btn-ghost w-full justify-center disabled:opacity-60">
            {busy ? "Salvando…" : "Salvar nova senha"}
          </button>
        </form>

        <div className="border-t border-pine-900/10 pt-4">
          <button type="button" onClick={signOut} className="btn-primary w-full justify-center">
            <LogOut className="h-4 w-4" /> Sair da conta
          </button>
        </div>
      </section>
    </div>
  );
}
