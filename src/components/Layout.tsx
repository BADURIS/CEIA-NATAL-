import { useEffect } from "react";
import { CakeSlice, Drumstick, HelpCircle, LayoutGrid, ShoppingBasket, User, UtensilsCrossed, Wine } from "../lib/icons";
import { NavLink, Outlet } from "../lib/router";
import { useCeia } from "../store/ceia";
import { usePrefs } from "../store/prefs";
import TutorialModal from "./TutorialModal";
import { Logo } from "./ui";

const NAV = [
  { to: "/cardapios", label: "Cardápios", icon: LayoutGrid, desktopOnly: false },
  { to: "/salgados", label: "Pratos", icon: Drumstick, desktopOnly: false },
  { to: "/sobremesas", label: "Sobremesas", icon: CakeSlice, desktopOnly: false },
  { to: "/bebidas", label: "Bebidas", icon: Wine, desktopOnly: true },
  { to: "/minha-ceia", label: "Minha Ceia", icon: UtensilsCrossed, desktopOnly: false },
  { to: "/lista", label: "Lista", icon: ShoppingBasket, desktopOnly: false },
  { to: "/conta", label: "Conta", icon: User, desktopOnly: true },
];

export default function Layout() {
  const { recipeIds, drinkIds } = useCeia();
  const { tutorialSeen, openTutorial } = usePrefs();
  const count = recipeIds.length + drinkIds.length;

  useEffect(() => {
    if (!tutorialSeen) openTutorial();
  }, [tutorialSeen, openTutorial]);

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <a href="#conteudo-principal" className="skip-link">
        Ir para o conteúdo principal
      </a>

      <header className="no-print sticky top-0 z-30 border-b border-pine-900/8 bg-cream-100/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `inline-flex min-h-[40px] items-center rounded-full px-3.5 py-2 text-sm font-medium transition active:scale-95 ${
                    isActive ? "bg-pine-800 text-cream-50" : "text-pine-800 hover:bg-white"
                  }`
                }
              >
                {n.label}
                {n.to === "/minha-ceia" && count > 0 && (
                  <span className="ml-1.5 rounded-full bg-gold-400 px-1.5 text-xs font-bold text-pine-900 tabular">{count}</span>
                )}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={openTutorial}
              aria-label="Abrir guia rápido de como usar o app"
              className="ml-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-pine-800/15 bg-white/75 px-3 py-1.5 text-sm font-medium text-pine-800 transition hover:bg-white active:scale-95"
            >
              <HelpCircle className="h-4 w-4 text-gold-600" aria-hidden="true" />
              <span>Ajuda</span>
            </button>
          </nav>

          {/* Ações rápidas no mobile (Lei de Hick: Bebidas, Ajuda e Conta sempre acessíveis) */}
          <div className="flex items-center gap-1.5 md:hidden">
            <NavLink
              to="/bebidas"
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition active:scale-95 ${
                  isActive ? "border-pine-800 bg-pine-800 text-cream-50" : "border-pine-800/20 bg-white/80 text-pine-800"
                }`
              }
            >
              <Wine className="h-4 w-4" aria-hidden="true" />
              <span>Bebidas</span>
            </NavLink>
            <button
              type="button"
              onClick={openTutorial}
              aria-label="Como usar o app"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-pine-800/15 bg-white/80 text-pine-800 transition active:scale-95"
            >
              <HelpCircle className="h-5 w-5 text-gold-600" />
            </button>
            <NavLink
              to="/conta"
              aria-label="Configurações da conta"
              className={({ isActive }) =>
                `flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-95 ${
                  isActive ? "border-pine-800 bg-pine-800 text-cream-50" : "border-pine-800/15 bg-white/80 text-pine-800"
                }`
              }
            >
              <User className="h-5 w-5" />
            </NavLink>
          </div>
        </div>
      </header>

      <main id="conteudo-principal" tabIndex={-1} className="mx-auto max-w-6xl px-4 pt-5 outline-none sm:pt-6">
        <Outlet />
      </main>

      <nav
        aria-label="Menu inferior"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-pine-900/10 bg-cream-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-5 px-1 py-1">
          {NAV.filter((n) => !n.desktopOnly).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] transition active:scale-95 ${
                  isActive ? "bg-pine-800/10 font-semibold text-pine-900" : "font-medium text-pine-800/70"
                }`
              }
            >
              <n.icon className="h-5 w-5" aria-hidden="true" />
              <span>{n.label}</span>
              {n.to === "/minha-ceia" && count > 0 && (
                <span className="absolute right-[18%] top-1 h-4 min-w-4 rounded-full bg-gold-500 px-1 text-center text-[10px] font-bold leading-4 text-white tabular">
                  {count}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <TutorialModal />
    </div>
  );
}
