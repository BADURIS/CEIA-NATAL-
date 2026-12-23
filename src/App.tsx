import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "./lib/router";
import Layout from "./components/Layout";
import Catalog from "./pages/Catalog";
import RecipePage from "./pages/RecipePage";
import Drinks from "./pages/Drinks";
import Menus from "./pages/Menus";
import SalesPage from "./pages/SalesPage";
import LegalPage from "./pages/LegalPage";
import { useCeia } from "./store/ceia";
import MyCeia from "./pages/MyCeia";
import ShoppingList from "./pages/ShoppingList";
import Account from "./pages/Account";
import AccessGate from "./components/AccessGate";
import { useAuth } from "./lib/auth";

/** Natal usa o planejador de bebidas; os outros cardápios têm fichas de bebida. */
function Bebidas() {
  const { menu } = useCeia();
  return menu === "natal" ? <Drinks /> : <Catalog kind="bebida" />;
}

/** Tela de entrada do app: mostra o login; quem já está liberado vai direto para os cardápios. */
function Entrada() {
  const { status } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (status === "liberado") navigate("/cardapios");
  }, [status, navigate]);
  return <AccessGate>{null}</AccessGate>;
}

/** Mantém compatibilidade com links antigos de /oferta apontando para a raiz. */
function RedirectOferta() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate("/");
  }, [navigate]);
  return <SalesPage />;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Routes>
      <Route path="/" element={<SalesPage />} />
      <Route path="/oferta" element={<RedirectOferta />} />
      <Route path="/entrar" element={<Entrada />} />
      <Route path="/privacidade" element={<LegalPage kind="privacidade" />} />
      <Route path="/termos" element={<LegalPage kind="termos" />} />
      <Route path="/reembolso" element={<LegalPage kind="reembolso" />} />
      <Route element={<AccessGate><Layout /></AccessGate>}>
        <Route path="/cardapios" element={<Menus />} />
        <Route path="/salgados" element={<Catalog kind="salgado" />} />
        <Route path="/sobremesas" element={<Catalog kind="sobremesa" />} />
        <Route path="/receita/:id" element={<RecipePage />} />
        <Route path="/bebidas" element={<Bebidas />} />
        <Route path="/minha-ceia" element={<MyCeia />} />
        <Route path="/lista" element={<ShoppingList />} />
        <Route path="/conta" element={<Account />} />
      </Route>
      <Route path="*" element={<SalesPage />} />
    </Routes>
  );
}
