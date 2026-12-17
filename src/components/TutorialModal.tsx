import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronLeft, LayoutGrid, Plus, ShoppingBasket, Users, X } from "../lib/icons";
import { usePrefs } from "../store/prefs";

interface Step {
  id: string;
  title: string;
  body: string;
  tip: string;
  visual: ReactNode;
}

const STEPS: Step[] = [
  {
    id: "cardapios",
    title: "1. Escolha um cardápio",
    body: "Você tem 5 estilos prontos: Tradicional, Econômico, Gourmet, Fitness e Vegetariano. Pode navegar livremente e misturar pratos de vários cardápios na mesma ceia.",
    tip: "Toque em qualquer cardápio na tela inicial para ver salgados, sobremesas e bebidas.",
    visual: (
      <div className="relative overflow-hidden rounded-2xl bg-pine-900 p-4 text-cream-50">
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { name: "Tradicional", img: "fotos/peru-assado-tradicional.webp", tag: "58 receitas" },
            { name: "Econômico", img: "fotos/eco-salpicao-de-frango-economico.webp", tag: "Mais popular" },
            { name: "Gourmet", img: "fotos/gou-tartar-de-salmao-com-abacate-e-blinis.webp", tag: "55 receitas" },
            { name: "Fitness", img: "fotos/fit-salada-natalina-de-quinoa-com-roma-e-nozes.webp", tag: "55 receitas" },
          ].map((c) => (
            <div key={c.name} className="relative h-20 overflow-hidden rounded-xl ring-1 ring-gold-400/35">
              <img src={c.img} alt="" className="h-full w-full object-cover opacity-75" />
              <div className="absolute inset-0 bg-gradient-to-t from-pine-900/90 via-pine-900/30 to-transparent" />
              <div className="absolute bottom-2 left-2.5 right-2">
                <p className="font-display text-sm leading-tight text-white">{c.name}</p>
                <p className="text-[10px] font-medium text-gold-300">{c.tag}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "adicionar",
    title: "2. Toque no + para montar sua ceia",
    body: "Gostou de um prato ou sobremesa? Toque no botão + no card para colocar na sua ceia. Toque na foto para abrir a receita completa com modo de preparo e dicas.",
    tip: "O contador dourado em “Minha Ceia” mostra quantos pratos você já escolheu.",
    visual: (
      <div className="rounded-2xl bg-cream-100 p-4 ring-1 ring-pine-900/10">
        <div className="mx-auto max-w-[260px] overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-pine-900/8">
          <img src="fotos/pave-de-chocolate.webp" alt="" className="aspect-[3/2] w-full object-cover" />
          <div className="flex items-center justify-between gap-3 p-3.5">
            <div>
              <p className="font-display text-base leading-snug text-pine-900">Pavê de Chocolate</p>
              <p className="text-xs text-pine-700/80">10 porções · Sobremesa</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-800 text-cream-50">
                <Plus className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-gold-600">→</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 text-white shadow">
                <Check className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "convidados",
    title: "3. Ajuste quantos convidados vêm",
    body: "Deslize o controle de convidados (de 1 a 80 pessoas). O app recalcula automaticamente ingredientes em xícaras/colheres, peso de compra no mercado e quantas formas vai precisar.",
    tip: "Se você escolher 2 carnes principais, o app divide a porção certinho para não sobrar nem faltar.",
    visual: (
      <div className="rounded-2xl bg-cream-100 p-4 ring-1 ring-pine-900/10">
        <div className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-pine-900/8">
          <div className="flex items-baseline justify-between">
            <span className="flex items-center gap-1.5 text-sm font-medium text-pine-700">
              <Users className="h-4 w-4 text-gold-600" /> Convidados
            </span>
            <span className="font-display text-3xl text-pine-900 tabular">15 <span className="font-sans text-xs text-pine-700">pessoas</span></span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-cream-200">
            <div className="h-full w-2/5 rounded-full bg-pine-800" />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[5, 10, 15, 20, 30].map((n) => (
              <span key={n} className={`rounded-full px-3 py-1 text-xs font-semibold tabular ${n === 15 ? "bg-pine-800 text-cream-50" : "bg-cream-200 text-pine-800"}`}>
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "lista",
    title: "4. Leve a Lista pronta pro mercado",
    body: "Na aba Lista, todos os ingredientes da sua ceia são somados e separados por setor do mercado. Vá marcando o que já pegou, edite quantidades ou compartilhe no WhatsApp.",
    tip: "Você também pode aumentar a letra ou ativar Alto Contraste em Conta para ler fácil na cozinha.",
    visual: (
      <div className="rounded-2xl bg-cream-100 p-4 ring-1 ring-pine-900/10">
        <div className="space-y-2 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-pine-900/8">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-600">
            <ShoppingBasket className="h-3.5 w-3.5" /> Açougue e Frios
          </p>
          {[
            { name: "Peito de frango", qty: "1,5 kg", done: true },
            { name: "Peru inteiro", qty: "1 peça (4,5 kg)", done: false },
            { name: "Creme de leite", qty: "3 caixinhas", done: false },
          ].map((item) => (
            <div key={item.name} className="flex items-center justify-between rounded-xl bg-cream-50 px-3 py-2 text-sm">
              <span className="flex items-center gap-2">
                <span className={`flex h-5 w-5 items-center justify-center rounded-md ${item.done ? "bg-pine-800 text-cream-50" : "border border-pine-800/30 bg-white"}`}>
                  {item.done && <Check className="h-3.5 w-3.5" />}
                </span>
                <span className={item.done ? "text-pine-700/60 line-through" : "font-medium text-pine-900"}>{item.name}</span>
              </span>
              <span className="text-xs font-semibold text-pine-700 tabular">{item.qty}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

export default function TutorialModal() {
  const { tutorialOpen, closeTutorial } = usePrefs();
  const [step, setStep] = useState(0);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (!tutorialOpen) return;
    setStep(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTutorial();
      if (e.key === "ArrowRight") setStep((s) => Math.min(STEPS.length - 1, s + 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tutorialOpen, closeTutorial]);

  if (!tutorialOpen) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-pine-900/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
      onClick={closeTutorial}
    >
      <div
        className="animate-overlay-in w-full max-w-lg rounded-t-[28px] bg-cream-50 p-5 pb-7 shadow-2xl ring-1 ring-pine-900/10 sm:rounded-[28px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (dx < -45 && !isLast) setStep((s) => s + 1);
          if (dx > 45 && step > 0) setStep((s) => s - 1);
        }}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-gold-600">
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Guia rápido · Passo {step + 1} de {STEPS.length}</span>
          </div>
          <button
            type="button"
            onClick={closeTutorial}
            aria-label="Fechar tutorial"
            className="flex h-11 w-11 items-center justify-center rounded-full text-pine-800 hover:bg-cream-200 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barra de progresso */}
        <div className="mb-4 flex gap-1.5" aria-hidden="true">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              tabIndex={-1}
              onClick={() => setStep(i)}
              className={`h-1.5 flex-1 rounded-full transition duration-200 ${i <= step ? "bg-pine-800" : "bg-cream-200"}`}
            />
          ))}
        </div>

        <div className="mb-4">{current.visual}</div>

        <h2 id="tutorial-title" className="font-display text-2xl leading-tight text-pine-900">
          {current.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-pine-800/90">{current.body}</p>
        <p className="mt-2.5 rounded-2xl bg-pine-800/6 px-3.5 py-2.5 text-xs font-medium text-pine-800">
          Dica: {current.tip}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-ghost px-4">
              <ChevronLeft className="h-4 w-4" /> Voltar
            </button>
          ) : (
            <button type="button" onClick={closeTutorial} className="min-h-[44px] px-3 text-sm font-medium text-pine-700 underline">
              Pular guia
            </button>
          )}

          <button
            type="button"
            onClick={() => (isLast ? closeTutorial() : setStep((s) => s + 1))}
            className="btn-primary flex-1 justify-center sm:flex-none sm:px-7"
          >
            {isLast ? "Começar a montar" : "Próximo"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
