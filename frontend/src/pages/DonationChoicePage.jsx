
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api.js";
import "./DonationChoicePage.css";

export default function DonationChoicePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [taxId, setTaxId] = useState("");
  const [amount, setAmount] = useState("20.00");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pix, setPix] = useState(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setPix(null);

    const amountCents = Math.round(Number(amount.replace(",", ".")) * 100);
    const cpf = taxId.replace(/\D/g, "");

    if (name.trim().length < 3) {
      setError("Informe seu nome completo.");
      return;
    }

    if (cpf.length !== 11) {
      setError("Informe um CPF com 11 números.");
      return;
    }

    if (!Number.isSafeInteger(amountCents) || amountCents < 500) {
      setError("O valor mínimo da doação é R$ 5,00.");
      return;
    }

    try {
      setLoading(true);

      const result = await api("/public/donations", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          tax_id: cpf,
          amount_cents: amountCents
        })
      });

      setPix(result);
    } catch (err) {
      setError(err.message || "Não foi possível gerar o Pix.");
    } finally {
      setLoading(false);
    }
  }

  async function copyPix() {
    if (!pix?.pix_copy_paste) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(pix.pix_copy_paste);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = pix.pix_copy_paste;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();

        const success = document.execCommand("copy");
        document.body.removeChild(textArea);

        if (!success) throw new Error("Falha ao copiar.");
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setError("Não foi possível copiar. Selecione o código e copie manualmente.");
    }
  }

  return (
    <main id="conteudo" className="donation-page">
      <section className="donation-hero">
        <span className="donation-eyebrow">SOLIDÁRIOS DO AMOR</span>
        <h1>Faça parte dessa corrente do bem.</h1>
        <p>
          Sua contribuição ajuda a transformar vidas e levar esperança
          a quem mais precisa.
        </p>
      </section>

      {!pix ? (
        <section className="donation-card">
          <div className="donation-card-heading">
            <span className="donation-icon">♡</span>
            <div>
              <h2>Faça sua doação</h2>
              <p>Escolha o valor e contribua via Pix.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="donation-field">
              <label htmlFor="donation-name">Nome completo</label>
              <input
                id="donation-name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Digite seu nome"
                maxLength={150}
                autoComplete="name"
                required
              />
            </div>

            <div className="donation-field">
              <label htmlFor="donation-email">E-mail</label>
              <input
                id="donation-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                autoComplete="email"
                maxLength={190}
                required
              />
            </div>

            <div className="donation-field">
              <label htmlFor="donation-cpf">CPF</label>
              <input
                id="donation-cpf"
                inputMode="numeric"
                value={taxId}
                onChange={e =>
                  setTaxId(e.target.value.replace(/\D/g, "").slice(0, 11))
                }
                placeholder="Somente números"
                maxLength={11}
                required
              />
            </div>

            <div className="donation-field">
              <label htmlFor="donation-amount">Valor da contribuição</label>
              <div className="donation-amount-input">
                <span>R$</span>
                <input
                  id="donation-amount"
                  type="number"
                  min="5"
                  max="100000"
                  step="0.01"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="donation-values">
              {[10, 20, 50, 100].map(value => (
                <button
                  key={value}
                  type="button"
                  className={Number(amount) === value ? "selected" : ""}
                  onClick={() => setAmount(value.toFixed(2))}
                >
                  R$ {value}
                </button>
              ))}
            </div>

            {error && <p className="donation-error" role="alert">{error}</p>}

            <button className="donation-submit" type="submit" disabled={loading}>
              {loading ? "Gerando seu Pix..." : "Continuar para o Pix →"}
            </button>

            <p className="donation-security">
              ♡ Doação única, sem cobranças recorrentes.
            </p>
          </form>
        </section>
      ) : (
        <section className="donation-card donation-pix-card">
          <div className="donation-success-icon">✓</div>
          <h2>Seu Pix está pronto!</h2>
          <p className="donation-pix-description">
            Agora é só pagar pelo aplicativo do seu banco.
          </p>

          <div className="donation-total">
            <span>Valor da sua contribuição</span>
            <strong>
              {(pix.amount_cents / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
              })}
            </strong>
          </div>

          {pix.qr_code_image && (
            <div className="donation-qr">
              <img
                src={pix.qr_code_image}
                alt="QR Code Pix da doação"
              />
              <span>Escaneie o código com o aplicativo do seu banco</span>
            </div>
          )}

          <div className="donation-copy-area">
            <label htmlFor="pix-code">Ou copie o código Pix:</label>
            <textarea
              id="pix-code"
              readOnly
              value={pix.pix_copy_paste}
              rows={4}
            />

            <button
              type="button"
              className="donation-copy-button"
              onClick={copyPix}
            >
              {copied ? "✓ Código copiado!" : "▣ Copiar código Pix"}
            </button>
          </div>

          <div className="donation-pending">
            <span className="donation-pending-dot" />
            Aguardando confirmação do pagamento
          </div>

          <p className="donation-pix-note">
            Após pagar, aguarde a confirmação da transação.
          </p>

          <button
            type="button"
            className="donation-new"
            onClick={() => {
              setPix(null);
              setError("");
              setCopied(false);
            }}
          >
            Fazer outra doação
          </button>
        </section>
      )}

      <div className="donation-back">
        <Link to="/">← Voltar ao início</Link>
      </div>
    </main>
  );
}
