import { useState } from "react";
import { Link } from "../lib/router";

const CONSENT_KEY = "ceia-facil:cookies:v1";

export default function CookieBanner() {
  const [choice, setChoice] = useState<string | null>(() => {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch {
      return "essential";
    }
  });

  if (choice) return null;

  const save = (value: "all" | "essential") => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* ignora */
    }
    setChoice(value);
  };

  return (
    <aside
      aria-label="Preferências de cookies"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-xl rounded-3xl bg-pine-900 p-4 text-cream-50 shadow-2xl ring-1 ring-gold-400/30 sm:inset-x-6 sm:bottom-5 sm:p-5"
    >
      <p className="text-xs leading-relaxed text-cream-100/90 sm:text-sm">
        Usamos armazenamento local estritamente essencial para manter sua sessão e salvar sua ceia neste aparelho. Leia nossa{" "}
        <Link to="/privacidade" className="font-semibold text-gold-300 underline">
          Política de Privacidade
        </Link>
        .
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => save("all")}
          className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-gold-400 px-4 text-xs font-bold text-pine-900 transition hover:brightness-105 active:scale-95"
        >
          Aceitar
        </button>
        <button
          type="button"
          onClick={() => save("essential")}
          className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-cream-100/30 px-4 text-xs font-semibold text-cream-50 transition hover:bg-white/10 active:scale-95"
        >
          Apenas essenciais
        </button>
      </div>
    </aside>
  );
}
