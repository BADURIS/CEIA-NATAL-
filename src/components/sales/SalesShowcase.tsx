import { ClipboardList, ShoppingBasket, Users } from "../../lib/icons";

const MENU_CARDS = [
  {
    title: "Receitas Tradicionais",
    count: "58 receitas + 20 bebidas",
    desc: "Os clássicos que toda família espera: peru, pernil, bacalhau, arroz à grega, farofas, pavês e rabanadas.",
    img: "fotos/lombo-suino-ao-molho-de-laranja.webp",
    alt: "Lombo suíno assado ao molho de laranja",
  },
  {
    title: "Receitas Econômicas",
    count: "55 receitas",
    desc: "Ceia farta e bonita gastando pouco, com trocas inteligentes e reaproveitamento sem perder o sabor.",
    img: "fotos/eco-salpicao-de-frango-economico.webp",
    alt: "Salpicão de frango econômico com batata palha crocante",
  },
  {
    title: "Receitas Gourmet",
    count: "55 receitas",
    desc: "Entradas autorais, cortes especiais e confeitaria refinada para impressionar os convidados.",
    img: "fotos/gou-burrata-com-tomates-confit-e-pesto-de-manjericao.webp",
    alt: "Burrata cremosa com tomates confit e pesto de manjericão",
  },
  {
    title: "Receitas Fitness",
    count: "55 receitas",
    desc: "Versões leves dos pratos de fim de ano, equilibrando sabor com menos açúcar e gordura.",
    img: "fotos/fit-salada-natalina-de-quinoa-com-roma-e-nozes.webp",
    alt: "Salada natalina de quinoa com romã e nozes",
  },
  {
    title: "Vegetarianas e Veganas",
    count: "55 receitas",
    desc: "Ceia completa sem carne, com pratos principais de presença e opções veganas sinalizadas.",
    img: "fotos/veg-petit-gateau-vegano.webp",
    alt: "Petit gateau vegano com calda de chocolate e sorvete",
  },
];

const HOW_STEPS = [
  {
    icon: ClipboardList,
    title: "Escolha seus pratos em segundos",
    text: "Navegue pelos 5 cardápios, misture receitas tradicionais com econômicas ou fitness e toque no + para montar sua ceia.",
  },
  {
    icon: Users,
    title: "Quantidade exata para cada convidado",
    text: "Informe de 1 a 80 pessoas. O app recalcula ingredientes em xícaras, colheres, peso de compra e avisa quantas formas vai usar.",
  },
  {
    icon: ShoppingBasket,
    title: "Lista de mercado pronta por setor",
    text: "Todos os ingredientes somados em Açougue, Hortifruti, Mercearia e Bebidas — marque o que pegou ou compartilhe no WhatsApp.",
  },
];

export default function SalesShowcase() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl text-pine-900 sm:text-4xl">
            5 cardápios completos no mesmo aplicativo
          </h2>
          <p className="mt-3 text-base text-pine-700/90">
            Todas as 278 receitas e 20 bebidas têm foto, modo de preparo direto ao ponto, dicas práticas e cálculo automático de porções.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MENU_CARDS.map((m) => (
            <article key={m.title} className="card group overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-glow">
              <div className="overflow-hidden">
                <img
                  src={m.img}
                  alt={m.alt}
                  width={1080}
                  height={720}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl text-pine-900">{m.title}</h3>
                  <span className="shrink-0 rounded-full bg-cream-200 px-2.5 py-0.5 text-xs font-semibold text-pine-800 tabular">
                    {m.count}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-pine-700/90">{m.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-pine-900/8 bg-cream-50 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl text-pine-900 sm:text-4xl">
              Do cardápio ao carrinho do mercado, sem planilha
            </h2>
            <p className="mt-3 text-base text-pine-700/90">
              Feito para funcionar direto no celular enquanto você planeja no sofá, compra no mercado ou cozinha na véspera.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {HOW_STEPS.map((s) => (
              <div key={s.title} className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-pine-900/8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pine-800 text-gold-300">
                  <s.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl text-pine-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-pine-700/90">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
