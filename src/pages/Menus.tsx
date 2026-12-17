import { ArrowRight, Check, ClipboardList, Clock, ShoppingBasket, Star, Users, UtensilsCrossed } from "../lib/icons";
import { Link, useNavigate } from "../lib/router";
import { MenuIcon } from "../components/MenuIcon";
import { MENUS } from "../data/menus";
import { natalRecipes, recipesOf } from "../data/catalog";
import type { MenuId } from "../data/types";
import { useCeia } from "../store/ceia";

/** Foto, cor do selo do ícone e texto curto de cada cardápio na tela de escolha. */
const VISUAL: Record<MenuId, { foto: string; selo: string; texto: string; destaque?: string }> = {
  natal: { foto: "lombo-suino-ao-molho-de-laranja", selo: "#8E1F1F", texto: "Os clássicos da ceia: peru, pernil, bacalhau e muito mais." },
  economico: { foto: "frango-assado-com-batatas", selo: "#1F5A3A", texto: "Uma ceia deliciosa sem gastar muito.", destaque: "Mais popular" },
  gourmet: { foto: "costela-bovina-assada", selo: "#8E1F1F", texto: "Pratos especiais para impressionar." },
  fit: { foto: "peixe-assado-com-ervas-e-limao", selo: "#1F5A3A", texto: "Versões leves dos clássicos natalinos." },
  vegetariano: { foto: "legumes-assados", selo: "#8E1F1F", texto: "Uma ceia completa e especial, sem carne." },
};

const total = (id: MenuId) => (id === "natal" ? natalRecipes.length : recipesOf(id).length);

const BENEFICIOS = [
  { icon: Users, texto: "Quantidade certa para cada convidado" },
  { icon: ClipboardList, texto: "Lista de compras pronta" },
  { icon: Clock, texto: "Modo de preparo simples e rápido" },
];

export default function Menus() {
  const { menu, setMenu, recipeIds } = useCeia();
  const nav = useNavigate();
  const open = (id: MenuId) => {
    setMenu(id);
    nav("/salgados");
  };
  const scrollToCards = () => document.getElementById("cardapios")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="animate-rise -mx-4 overflow-hidden bg-[#1A120C] text-[#FBF3E4] sm:mx-0 sm:rounded-[28px]">
      {/* Topo: título + peru */}
      <section className="relative isolate min-h-[420px] overflow-hidden px-5 pb-10 pt-10 sm:px-10 sm:pt-14 lg:min-h-[460px]">
        <img
          src="fotos/peru-assado-tradicional.webp"
          alt=""
          className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover object-[70%_50%] opacity-90 lg:w-[68%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1A120C] via-[#1A120C]/85 to-[#1A120C]/10 lg:via-[#1A120C]/70" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-[#1A120C] to-transparent" />
        <div className="absolute inset-0 -z-10 opacity-60" style={{ backgroundImage: "radial-gradient(circle at 85% 15%, rgba(232,196,106,.25), transparent 35%)" }} />

        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E8C46A]">Cardápios de Natal</p>
          <h1 className="mt-3 text-[2.6rem] leading-[1.02] text-white sm:text-6xl">
            Qual ceia você vai <em className="font-display italic text-[#E8C46A]">montar?</em>
          </h1>
          <p className="mt-4 max-w-md text-base text-[#F3E7D3]/90 sm:text-lg">
            Escolha um cardápio e descubra receitas deliciosas, práticas e perfeitas para o <span className="font-semibold italic text-[#E8C46A]">seu Natal!</span>
          </p>
          <button
            onClick={scrollToCards}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#E8C46A] px-6 py-3 font-semibold text-[#1A120C] shadow-[0_8px_24px_rgba(232,196,106,.35)] transition hover:-translate-y-0.5 hover:bg-[#F0D184]"
          >
            <UtensilsCrossed className="h-5 w-5" /> Explorar receitas <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="absolute right-6 top-6 hidden rotate-6 rounded-xl border border-[#C9A86A]/60 bg-[#F6E7C8] px-5 py-4 text-center font-display text-lg italic leading-tight text-[#5A2A1A] shadow-xl md:block">
          <span className="absolute -top-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-[#C0392B] shadow" />
          Faça um Natal
          <br />
          ainda mais especial
        </div>
      </section>

      {recipeIds.length > 0 && (
        <div className="px-5 sm:px-10">
          <Link to="/minha-ceia" className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-[#E8C46A]/30 bg-white/5 px-5 py-4 text-[#FBF3E4] hover:bg-white/10">
            <span className="flex items-center gap-3">
              <ShoppingBasket className="h-5 w-5 text-[#E8C46A]" />
              Sua ceia já tem {recipeIds.length} {recipeIds.length === 1 ? "prato" : "pratos"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Cards dos cardápios: 3 em cima, 2 largos embaixo */}
      <section id="cardapios" className="grid scroll-mt-20 gap-4 px-4 pb-6 sm:px-10 md:grid-cols-6">
        {MENUS.map((m, i) => {
          const v = VISUAL[m.id];
          const active = m.id === menu;
          return (
            <button
              key={m.id}
              onClick={() => open(m.id)}
              style={{ animationDelay: `${i * 70}ms` }}
              className={`group animate-rise relative isolate flex min-h-[190px] overflow-hidden rounded-2xl border text-left shadow-[0_10px_30px_rgba(0,0,0,.35)] transition duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[#E8C46A] md:col-span-2 ${i >= 3 ? "md:col-span-3" : ""} ${active ? "border-[#E8C46A]" : "border-[#E8C46A]/35 hover:border-[#E8C46A]/80"}`}
            >
              <img
                src={`fotos/${v.foto}.webp`}
                alt=""
                loading="lazy"
                className="absolute inset-y-0 right-0 -z-10 h-full w-[72%] object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1E140D] via-[#1E140D]/90 to-[#1E140D]/5" />

              {v.destaque && (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#E8C46A] px-3 py-1 text-xs font-bold text-[#1A120C] shadow">
                  <Star className="h-3.5 w-3.5 fill-current" /> {v.destaque}
                </span>
              )}

              <div className="flex w-[64%] flex-col p-4 sm:w-[60%] sm:p-5">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full shadow-lg ring-2 ring-[#E8C46A]/40 transition duration-300 group-hover:-rotate-6"
                  style={{ background: v.selo }}
                >
                  <MenuIcon id={m.id} className="h-8 w-8" />
                </span>
                <h2 className="mt-3 text-[1.35rem] font-bold leading-tight text-white sm:text-2xl">{m.name}</h2>
                <p className="mt-1 text-sm leading-snug text-[#F3E7D3]/85">{v.texto}</p>
                <p className="mt-auto flex items-center gap-1.5 whitespace-nowrap pt-3 text-xs font-semibold text-[#E8C46A]">
                  <UtensilsCrossed className="h-3.5 w-3.5" /> {total(m.id)} receitas
                  {active && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white">
                      <Check className="h-3 w-3" /> aberto
                    </span>
                  )}
                </p>
              </div>

              <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#E8C46A] text-[#1A120C] shadow-lg transition group-hover:translate-x-0.5 group-hover:bg-[#F0D184]">
                <ArrowRight className="h-5 w-5" />
              </span>
            </button>
          );
        })}
      </section>

      {/* Faixa de benefícios */}
      <section className="mx-4 mb-6 grid gap-3 rounded-2xl border border-[#E8C46A]/30 bg-[#123222]/80 px-5 py-4 sm:mx-10 sm:mb-10 sm:grid-cols-3">
        {BENEFICIOS.map(({ icon: Icon, texto }) => (
          <div key={texto} className="flex items-center gap-3 text-sm text-[#F3E7D3]">
            <Icon className="h-7 w-7 shrink-0 text-[#E8C46A]" strokeWidth={1.6} />
            {texto}
          </div>
        ))}
      </section>
    </div>
  );
}
