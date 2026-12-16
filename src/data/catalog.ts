import raw from "./recipes.json";
import salgados from "./details-salgados.json";
import sobremesas from "./details-sobremesas.json";
import economico from "./menus/economico.json";
import gourmet from "./menus/gourmet.json";
import fit from "./menus/fit.json";
import vegetariano from "./menus/vegetariano.json";
import type { MenuId, Recipe, RecipeDetails } from "./types";

const details = { ...salgados, ...sobremesas } as Record<string, RecipeDetails>;

/** Cardápio de Natal original (58 receitas + planejador de bebidas). */
export const natalRecipes: Recipe[] = (raw as Omit<Recipe, "menu">[]).map((r) => ({ ...r, menu: "natal", details: details[r.id] }));

/** Cardápios novos: 55 fichas cada (entradas, pratos principais, sobremesas e bebidas). */
export const menuRecipes: Recipe[] = [economico, gourmet, fit, vegetariano].flat() as Recipe[];

export const recipes: Recipe[] = [...natalRecipes, ...menuRecipes];
export const byId = new Map(recipes.map((r) => [r.id, r]));

export const savoryCategories = [
  "Carnes e pratos principais",
  "Arroz, farofas e acompanhamentos",
  "Saladas e pratos frios",
  "Entradas e complementos",
];
export const dessertCategories = [
  "Pavês e sobremesas de travessa",
  "Sobremesas tradicionais de Natal",
  "Pudins, mousses e sobremesas geladas",
  "Sobremesas especiais",
];

export const recipesOf = (menu: MenuId) => recipes.filter((r) => r.menu === menu);

/** Filtros (chips) de cada página do cardápio. */
export function categoriesFor(menu: MenuId, kind: Recipe["kind"]): string[] {
  if (menu === "natal") return kind === "salgado" ? savoryCategories : kind === "sobremesa" ? dessertCategories : [];
  return [...new Set(recipesOf(menu).filter((r) => r.kind === kind).map((r) => r.category))];
}
