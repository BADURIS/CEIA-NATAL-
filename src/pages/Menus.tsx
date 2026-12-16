import { ArrowRight, Check, Crown, Leaf, PiggyBank, Sprout, TreePine, UtensilsCrossed, type LucideIcon } from "../lib/icons";
import { Link, useNavigate } from "../lib/router";
import { MENUS } from "../data/menus";
import { natalRecipes, recipesOf } from "../data/catalog";
import { drinks } from "../data/drinks";
import type { MenuId } from "../data/types";
import { useCeia } from "../store/ceia";

/** Ícones provisórios: o João vai desenhar um ícone próprio para cada cardápio. */
const ICON: Record<MenuId, LucideIcon> = { natal: TreePine, economico: PiggyBank, gourmet: Crown, fit: Leaf, vegetariano: Sprout };

function counts(id: MenuId) {
  if (id === "natal") {
    const salg = natalRecipes.filter((r) => r.kind === "salgado").length;
    const sob = natalRecipes.filter((r) => r.kind === "sobremesa").length;
    return [`${salg} salgados`, `${sob} sobremesas`, `${drinks.length} bebidas`];
  }
  const list = recipesOf(id);
  const n = (c: string) => list.filter((r) => r.category === c).length;
  return [`${n("Entradas")} entradas`, `${n("Pratos principais")} pratos`, `${n("Sobremesas")} sobremesas`, `${n("Bebidas")} bebidas`];
}

export default function Menus() {
  const { menu, setMenu, recipeIds } = useCeia();
  const nav = useNavigate();
  const open = (id: MenuId) => {
    setMenu(id);
    nav("/salgados");
  };

  return (
    <div className="animate-rise">
      <header className="mb-7">
        <p className="eyebrow">Cardápios</p>
        <h1 className="mt-1 text-3xl text-pine-800 sm:text-4xl">Qual ceia você vai montar?</h1>
        <p className="mt-2 max-w-xl text-pine-700/80">
          Escolha um cardápio. Em todos, as quantidades se ajustam ao número de convidados e viram lista de compras.
        </p>
      </header>

      {recipeIds.length > 0 && (
        <Link to="/minha-ceia" className="mb-6 flex items-center justify-between gap-3 rounded-2xl bg-pine-800 px-5 py-4 text-cream-50 shadow-soft">
          <span className="flex items-center gap-3">
            <UtensilsCrossed className="h-5 w-5 text-gold-300" />
            Sua ceia já tem {recipeIds.length} {recipeIds.length === 1 ? "prato" : "pratos"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MENUS.map((m, i) => {
          const Icon = ICON[m.id];
          const active = m.id === menu;
          return (
            <button
              key={m.id}
              onClick={() => open(m.id)}
              style={{ animationDelay: `${i * 60}ms` }}
              className="card group animate-rise overflow-hidden text-left transition hover:-translate-y-0.5 hover:shadow-glow focus-visible:outline-2 focus-visible:outline-gold-500"
            >
              <div className="relative flex h-28 items-end justify-between p-5" style={{ background: `linear-gradient(135deg, ${m.from}, ${m.to})` }}>
                <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "14px 14px" }} />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur">
                  <Icon className="h-7 w-7 text-white" strokeWidth={1.6} />
                </span>
                {active && (
                  <span className="relative inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-pine-800">
                    <Check className="h-3.5 w-3.5" /> Aberto
                  </span>
                )}
              </div>
              <div className="p-5">
                <h2 className="text-2xl leading-tight text-pine-800">{m.name}</h2>
                <p className="mt-1.5 text-sm text-pine-700/80">{m.tagline}</p>
                <p className="mt-3 text-xs font-medium text-pine-700/60">{counts(m.id).join(" · ")}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600 transition group-hover:gap-2.5">
                  Abrir cardápio <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
