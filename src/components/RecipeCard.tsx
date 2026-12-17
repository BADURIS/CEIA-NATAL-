import { Check, Plus } from "../lib/icons";
import { Link } from "../lib/router";
import type { Recipe } from "../data/types";
import { useCeia } from "../store/ceia";
import { DishVisual } from "./ui";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { hasRecipe, toggleRecipe } = useCeia();
  const added = hasRecipe(recipe.id);
  return (
    <article className="card group relative overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-glow">
      <Link to={`/receita/${recipe.id}`} className="block overflow-hidden">
        <DishVisual role={recipe.role} name={recipe.name} id={recipe.id} className="aspect-[3/2] transition duration-500 group-hover:scale-[1.03]" />
      </Link>
      <div className="flex items-start justify-between gap-2.5 p-4">
        <Link to={`/receita/${recipe.id}`} className="min-w-0 flex-1">
          <h3 className="font-display text-lg leading-snug text-pine-900">{recipe.name}</h3>
          <p className="mt-0.5 text-xs font-medium text-pine-700/85">{recipe.yieldText}</p>
          {recipe.tags?.map((t) => (
            <span
              key={t}
              className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                t === "Vegano" ? "bg-pine-800 text-cream-50" : "bg-gold-300/60 text-pine-900"
              }`}
            >
              {t}
            </span>
          ))}
        </Link>
        <button
          type="button"
          onClick={() => toggleRecipe(recipe.id)}
          aria-label={added ? `Remover ${recipe.name} da ceia` : `Adicionar ${recipe.name} à ceia`}
          aria-pressed={added}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition duration-150 active:scale-95 ${
            added ? "bg-gold-500 text-white shadow" : "bg-pine-800 text-cream-50 hover:bg-pine-700"
          }`}
        >
          {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        </button>
      </div>
    </article>
  );
}
