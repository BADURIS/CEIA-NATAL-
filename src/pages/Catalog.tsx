import { ArrowRight, LayoutGrid } from "../lib/icons";
import { useState } from "react";
import { Link } from "../lib/router";
import RecipeCard from "../components/RecipeCard";
import { DraftNotice, PageHeader } from "../components/ui";
import { categoriesFor, recipes } from "../data/catalog";
import { menuById } from "../data/menus";
import type { Recipe } from "../data/types";
import { useCeia } from "../store/ceia";

type Kind = Recipe["kind"];

const COPY: Record<Kind, { natal: [string, string]; other: [string, string]; step: string; next: [string, string] }> = {
  salgado: {
    natal: ["Pratos salgados", "Carnes, acompanhamentos, saladas e entradas. Toque no + para adicionar à sua ceia."],
    other: ["Entradas e pratos principais", "Toque no + para adicionar à sua ceia. As quantidades se ajustam ao número de convidados."],
    step: "Passo 1 de 3",
    next: ["/sobremesas", "sobremesas"],
  },
  sobremesa: {
    natal: ["Sobremesas", "Pavês, pudins, clássicos de Natal e sobremesas geladas."],
    other: ["Sobremesas", "Doces para fechar a ceia. Toque no + para adicionar."],
    step: "Passo 2 de 3",
    next: ["/bebidas", "bebidas"],
  },
  bebida: {
    natal: ["Bebidas", ""],
    other: ["Bebidas", "Sucos, águas aromatizadas e drinks sem álcool, calculados em copos por convidado."],
    step: "Passo 3 de 3",
    next: ["/minha-ceia", "minha ceia"],
  },
};

export default function Catalog({ kind }: { kind: Kind }) {
  const { recipeIds, menu } = useCeia();
  const cats = categoriesFor(menu, kind);
  const [active, setActive] = useState<string | null>(null);
  const info = menuById.get(menu)!;
  const all = recipes.filter((r) => r.menu === menu && r.kind === kind);
  const list = all.filter((r) => !active || r.category === active);
  const picked = all.filter((r) => recipeIds.includes(r.id)).length;
  const c = COPY[kind];
  const [title, subtitle] = menu === "natal" ? c.natal : c.other;

  return (
    <div key={`${menu}-${kind}`}>
      <Link to="/cardapios" className="no-print mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-pine-800 ring-1 ring-pine-900/10 hover:bg-cream-50">
        <LayoutGrid className="h-4 w-4 text-gold-500" /> {info.name} <span className="text-pine-700/50">· trocar</span>
      </Link>
      <PageHeader eyebrow={c.step} title={title} subtitle={subtitle} />
      {cats.length > 1 && (
        <div className="no-print -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
          {[null, ...cats].map((cat) => (
            <button
              key={cat ?? "todas"}
              onClick={() => setActive(cat)}
              className={`chip shrink-0 px-4 py-2 text-sm transition ${active === cat ? "bg-pine-800 text-cream-50" : "bg-white text-pine-700 ring-1 ring-pine-900/10"}`}
            >
              {cat ?? "Todas"}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.map((r) => <RecipeCard key={r.id} recipe={r} />)}
      </div>

      <div className="mt-8"><DraftNotice /></div>

      {picked > 0 && (
        <div className="no-print fixed inset-x-4 bottom-20 z-20 md:static md:mt-8 md:flex md:justify-end">
          <Link to={c.next[0]} className="btn-primary w-full md:w-auto">
            {picked} {picked === 1 ? "escolhido" : "escolhidos"} · Próximo: {c.next[1]} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
