import { ArrowRight, Check, ChevronDown, Lock, ShieldCheck } from "../../lib/icons";
import { Link } from "../../lib/router";
import { CHECKOUT_URL, useAuth } from "../../lib/auth";

const INCLUDED = [
  "5 cardápios completos: Tradicional, Econômico, Gourmet, Fitness e Vegetariano/Vegano",
  "278 receitas ilustradas com modo de preparo, dicas e substituições",
  "Planejador de 20 bebidas com quantidade de garrafas, jarras e gelo",
  "Calculadora automática de 1 a 80 convidados com aviso de formas e fornadas",
  "Lista de compras consolidada por setor do mercado, editável e pronta para WhatsApp",
  "Modo de leitura acessível na cozinha (letra grande, alto contraste e guia passo a passo)",
];

const FAQS = [
  {
    q: "Como recebo o acesso após pagar?",
    a: "Assim que o pagamento (Pix ou cartão) é aprovado na Kiwify, seu e-mail é liberado automaticamente e você recebe as instruções por e-mail. Basta tocar em “Já comprei · Entrar”, informar o mesmo e-mail da compra e entrar com Google ou criar sua senha.",
  },
  {
    q: "Preciso baixar aplicativo na loja?",
    a: "Não. O Ceia Fácil roda direto no navegador do celular, tablet ou computador, sem ocupar espaço na memória. Sua ceia e sua lista ficam salvas automaticamente no aparelho.",
  },
  {
    q: "É mensalidade ou pagamento único?",
    a: "Pagamento único de R$ 28,99. Sem assinatura, sem cobrança recorrente e sem taxas escondidas.",
  },
  {
    q: "Como funciona a garantia de 7 dias?",
    a: "Você tem 7 dias corridos a partir da compra (art. 49 do Código de Defesa do Consumidor) para testar todo o app. Se não gostar, pode solicitar o reembolso integral direto pela Kiwify ou pelo nosso e-mail de suporte.",
  },
];

export default function SalesOfferFooter() {
  const { status } = useAuth();
  const appLink = status === "liberado" ? "/cardapios" : "/entrar";

  return (
    <>
      <section id="oferta" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="overflow-hidden rounded-[32px] bg-pine-900 p-6 text-cream-50 shadow-2xl sm:p-10 lg:grid lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-10">
          <div>
            <h2 className="font-display text-3xl text-cream-50 sm:text-4xl">
              Tudo pronto para sua ceia em um só lugar
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-cream-100/90 sm:text-base">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 rounded-3xl bg-cream-50 p-6 text-pine-900 shadow-soft lg:mt-0 sm:p-8">
            <p className="text-sm font-semibold text-pine-700">Acesso completo · Pagamento único</p>
            <p className="mt-2 font-display text-5xl text-pine-900 tabular">
              R$ 28,99
            </p>
            <p className="mt-1 text-xs text-pine-700/85">Liberação automática após aprovação na Kiwify</p>

            <a href={CHECKOUT_URL} className="btn-gold mt-6 w-full justify-center text-base">
              Garantir meu acesso
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <Link to={appLink} className="btn-ghost mt-3 w-full justify-center">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {status === "liberado" ? "Abrir meu app" : "Já comprei · Entrar"}
            </Link>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-pine-700">
              <ShieldCheck className="h-4 w-4 text-pine-800" aria-hidden="true" />
              Garantia incondicional de 7 dias (CDC art. 49)
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        <h2 className="font-display text-3xl text-pine-900 sm:text-center">Perguntas frequentes</h2>
        <div className="mt-6 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-white p-5 shadow-soft ring-1 ring-pine-900/8">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-pine-900">
                <span>{f.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-pine-700 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-pine-700/90">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-pine-900/10 bg-cream-50 py-10 text-sm text-pine-700">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-xl text-pine-900">
              Ceia <span className="text-gold-600">Fácil</span>
            </p>
            <p className="mt-1 text-xs text-pine-700/85">
              Suporte ao comprador: <a href="mailto:sacceianatalina@gmail.com" className="underline">sacceianatalina@gmail.com</a>
            </p>
            <p className="mt-1 text-xs text-pine-700/75">
              Sugestões de bebidas alcoólicas são destinadas exclusivamente a maiores de 18 anos. Beba com moderação.
            </p>
          </div>
          <nav aria-label="Links legais" className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-pine-800">
            <Link to="/privacidade" className="underline">Política de Privacidade</Link>
            <Link to="/termos" className="underline">Termos de Uso</Link>
            <Link to="/reembolso" className="underline">Política de Reembolso</Link>
            <Link to={appLink} className="underline">Área de quem comprou</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
