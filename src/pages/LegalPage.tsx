import { ChevronLeft } from "../lib/icons";
import { Link } from "../lib/router";

export type LegalKind = "privacidade" | "termos" | "reembolso";

const CONTENT: Record<LegalKind, { title: string; sections: { heading: string; body: string }[] }> = {
  privacidade: {
    title: "Política de Privacidade (LGPD)",
    sections: [
      {
        heading: "1. Dados coletados e finalidade",
        body: "Coletamos apenas o e-mail utilizado na compra pela Kiwify para liberar e autenticar seu acesso ao aplicativo Ceia Fácil (base legal: execução de contrato — LGPD art. 7º, V). Sua ceia, lista de compras e preferências de acessibilidade ficam salvas localmente no seu próprio aparelho.",
      },
      {
        heading: "2. Compartilhamento com provedores",
        body: "Os pagamentos são processados pela Kiwify. A autenticação e validação de compra utilizam Supabase e hospedagem na Vercel. Não vendemos nem compartilhamos seus dados para fins publicitários de terceiros.",
      },
      {
        heading: "3. Direitos do titular",
        body: "Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento pelo canal oficial de suporte: sacceianatalina@gmail.com.",
      },
    ],
  },
  termos: {
    title: "Termos de Uso",
    sections: [
      {
        heading: "1. Objeto e licença de uso",
        body: "O Ceia Fácil é um aplicativo web de planejamento de ceia de Natal com acesso individual liberado exclusivamente mediante compra aprovada na Kiwify. O acesso é pessoal e intransferível.",
      },
      {
        heading: "2. Propriedade intelectual",
        body: "As receitas organizadas, textos, cálculos e imagens do Ceia Fácil são protegidos por direitos autorais, sendo proibida a reprodução comercial ou revenda do conteúdo.",
      },
      {
        heading: "3. Responsabilidade na cozinha",
        body: "As quantidades e tempos de preparo são estimativas práticas para planejamento. Verifique sempre restrições alimentares e alergias dos seus convidados.",
      },
    ],
  },
  reembolso: {
    title: "Política de Reembolso",
    sections: [
      {
        heading: "1. Garantia legal de 7 dias",
        body: "Conforme o art. 49 do Código de Defesa do Consumidor, você pode solicitar o cancelamento e reembolso integral em até 7 dias corridos após a aprovação da compra, sem burocracia.",
      },
      {
        heading: "2. Como solicitar",
        body: "O pedido pode ser feito diretamente pela plataforma Kiwify (pelo e-mail de confirmação da compra) ou enviando uma mensagem para sacceianatalina@gmail.com informando o e-mail utilizado na compra.",
      },
      {
        heading: "3. Prazo e bloqueio de acesso",
        body: "O estorno segue os prazos da Kiwify/operadora do cartão ou Pix. Após o reembolso ou chargeback, o acesso ao aplicativo é revogado automaticamente.",
      },
    ],
  },
};

export default function LegalPage({ kind }: { kind: LegalKind }) {
  const doc = CONTENT[kind];
  return (
    <div className="min-h-screen bg-cream-100 px-4 py-10 sm:px-6">
      <main className="mx-auto max-w-2xl">
        <Link to="/" className="btn-ghost mb-6">
          <ChevronLeft className="h-4 w-4" /> Voltar para o início
        </Link>
        <article className="card space-y-6 p-6 sm:p-10">
          <h1 className="font-display text-3xl text-pine-900">{doc.title}</h1>
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-display text-xl text-pine-900">{s.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-pine-800/90">{s.body}</p>
            </section>
          ))}
          <p className="border-t border-pine-900/10 pt-4 text-xs text-pine-700/80">
            Ceia Fácil · Suporte: sacceianatalina@gmail.com
          </p>
        </article>
      </main>
    </div>
  );
}
