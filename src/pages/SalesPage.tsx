import CookieBanner from "../components/CookieBanner";
import SalesHero from "../components/sales/SalesHero";
import SalesOfferFooter from "../components/sales/SalesOfferFooter";
import SalesShowcase from "../components/sales/SalesShowcase";

export default function SalesPage() {
  return (
    <div className="min-h-screen bg-cream-100 text-pine-900">
      <a href="#conteudo-oferta" className="skip-link">
        Ir para o conteúdo principal
      </a>
      <SalesHero />
      <main id="conteudo-oferta" tabIndex={-1} className="outline-none">
        <SalesShowcase />
        <SalesOfferFooter />
      </main>
      <CookieBanner />
    </div>
  );
}
