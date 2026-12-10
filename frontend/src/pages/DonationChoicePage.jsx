import { Link } from "react-router-dom";

// Etapa 4: interface de escolha. Nenhuma cobrança é iniciada sem provedor homologado.
const plans = [
  {
    title: "Doar uma vez",
    desc: "Uma contribuição única, sem renovação automática.",
  },
  {
    title: "Doação recorrente",
    desc: "Contribuições periódicas. Frequência e cancelamento serão informados após homologação.",
  },
];
export default function DonationChoicePage() {
  return (
    <main id="conteudo" className="page-container donation-choice">
      <p className="section-kicker">SOLIDÁRIOS DO AMOR</p>
      <h1>Escolha como deseja contribuir</h1>
      <p>
        O pagamento ainda não está disponível. A ONG confirmará o provedor Pix e
        as condições da doação recorrente antes da ativação.
      </p>
      <div className="donation-options">
        {plans.map((plan) => (
          <article className="crm-editor" key={plan.title}>
            <h2>{plan.title}</h2>
            <p>{plan.desc}</p>
            <button
              type="button"
              disabled
              title="Aguardando homologação do provedor de pagamentos"
            >
              Em preparação
            </button>
          </article>
        ))}
      </div>
      <p role="status">
        Nenhum Pix, débito ou cadastro de doador é realizado nesta versão.
      </p>
      <Link to="/">Voltar ao início</Link>
    </main>
  );
}
