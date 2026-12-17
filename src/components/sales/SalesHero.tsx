import { ArrowRight, Check, Lock, ShieldCheck } from "../../lib/icons";
import { Link } from "../../lib/router";
import { CHECKOUT_URL, useAuth } from "../../lib/auth";

export default function SalesHero() {
  const { status } = useAuth();
  const appLink = status === "liberado" ? "/cardapios" : "/entrar";
  const appLabel = status === "liberado" ? "Abrir meu app" : "Já comprei · Entrar";

  return (
    <header className="relative isolate overflow-hidden bg-pine-900 text-cream-50">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-30"
        style={{ backgroundImage: "radial-gradient(ellipse at 78% 18%, rgba(201,168,106,.45), transparent 55%)" }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav className="flex items-center justify-between gap-3 py-4 sm:py-5" aria-label="Navegação da página de vendas">
          <Link to="/" className="font-display text-2xl tracking-tight text-cream-50">
            Ceia <span className="text-gold-400">Fácil</span>
          </Link>
          <Link
            to={appLink}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold-300/45 bg-white/8 px-4 py-2 text-sm font-semibold text-cream-50 backdrop-blur transition hover:bg-white/15 active:scale-95"
          >
            <Lock className="h-4 w-4 text-gold-300" aria-hidden="true" />
            <span>{appLabel}</span>
          </Link>
        </nav>

        <div className="grid items-center gap-8 pb-12 pt-4 sm:pb-16 sm:pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pb-20">
          <div>
            <h1 className="font-display text-[2.15rem] leading-[1.06] tracking-[-0.02em] text-cream-50 sm:text-5xl lg:text-[3.5rem]">
              Sua ceia de Natal planejada, sem errar a quantidade nem estourar o bolso.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-cream-100/90 sm:text-lg">
              Acesse <strong>278 receitas + 20 bebidas</strong> com foto em <strong>5 cardápios completos</strong>. Escolha os pratos, informe quantos convidados vêm e receba os ingredientes calculados e a lista de mercado pronta por setor.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href={CHECKOUT_URL} className="btn-gold w-full justify-center text-base sm:w-auto">
                Quero meu acesso · R$ 28,99
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to={appLink}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-cream-100/25 px-5 py-3 text-sm font-semibold text-cream-50 transition hover:bg-white/10 active:scale-95"
              >
                {appLabel}
              </Link>
            </div>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-cream-100/85 sm:text-sm">
              <li className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-gold-400" aria-hidden="true" /> Pagamento único (Pix ou cartão)
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-gold-400" aria-hidden="true" /> Acesso imediato no celular
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-gold-400" aria-hidden="true" /> 7 dias de garantia
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="col-span-2 overflow-hidden rounded-3xl ring-1 ring-gold-300/30 shadow-2xl">
              <img
                src="fotos/peru-assado-tradicional.webp"
                alt="Peru assado natalino dourado servido com ervas frescas e frutas"
                width={1080}
                height={720}
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-2xl ring-1 ring-gold-300/25 shadow-xl">
              <img
                src="fotos/gou-tartar-de-salmao-com-abacate-e-blinis.webp"
                alt="Tartar de salmão com abacate sobre blinis do cardápio Gourmet"
                width={1080}
                height={720}
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-2xl ring-1 ring-gold-300/25 shadow-xl">
              <img
                src="fotos/pave-de-chocolate.webp"
                alt="Pavê de chocolate em travessa de vidro decorado com raspas"
                width={1080}
                height={720}
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
