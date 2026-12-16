import type { MenuId } from "./types";

export interface MenuInfo {
  id: MenuId;
  name: string;
  /** Uma linha para o card da tela inicial. */
  tagline: string;
  /** Cores do card (gradiente) — trocar quando chegarem os ícones definitivos. */
  from: string;
  to: string;
}

/** Ordem da tela de escolha. Natal é o cardápio original; os outros quatro são os nichos novos. */
export const MENUS: MenuInfo[] = [
  { id: "natal", name: "Receitas Tradicionais", tagline: "Os clássicos da ceia: peru, pernil, bacalhau, farofas, pavês e bebidas.", from: "#14432F", to: "#2F6B4F" },
  { id: "economico", name: "Receitas Econômicas", tagline: "A ceia de sempre gastando pouco: trocas inteligentes e aproveitamento.", from: "#8A5A1F", to: "#C9A86A" },
  { id: "gourmet", name: "Receitas Gourmet", tagline: "Pratos de presença e confeitaria clássica para uma noite especial.", from: "#3B1F2B", to: "#7A3E55" },
  { id: "fit", name: "Receitas Fitness", tagline: "Versões leves dos clássicos, com menos açúcar, gordura e sal.", from: "#2C5240", to: "#7FA37A" },
  { id: "vegetariano", name: "Receitas Vegetarianas/Veganas", tagline: "Ceia completa sem carne, com as opções veganas marcadas.", from: "#4A5A1F", to: "#9AAE4F" },
];

export const menuById = new Map(MENUS.map((m) => [m.id, m]));
