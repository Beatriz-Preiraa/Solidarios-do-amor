import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, assetUrl } from "../services/api.js";
const sectionLinks = [
  ["/admin/operacoes/voluntarios", "Voluntários"],
  ["/admin/operacoes/campanhas", "Campanhas"],
  ["/admin/operacoes/financeiro", "Financeiro"],
  ["/admin/operacoes/relatorios", "Relatórios"],
];
const blankVolunteer = {
  name: "",
  email: "",
  phone: "",
  availability: "",
  status: "pendente",
  authorization_confirmed: false,
  authorization_reference: "",
  privacy_version: "",
};
const blankCampaign = {
  title: "",
  slug: "",
  description: "",
  goal: "",
  status: "rascunho",
  publication_approved: false,
};
const blankEntry = {
  nature: "entrada",
  source: "bazar",
  category: "",
  project_name: "",
  campaign_name: "",
  amount: "",
  description: "",
  occurred_on: "",
  evidence_reference: "",
  receipt_reference: "",
  supplier_name: "",
  payment_method: "",
  restricted_use: "",
  contact_id: "",
};
const money = (cents) =>
  (Number(cents || 0) / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
function Field({
  name,
  value,
  onChange,
  required = false,
  type = "text",
  textarea = false,
}) {
  return (
    <label className="crm-field">
      {name}
      {textarea ? (
        <textarea
          value={value}
          step={type === "number" ? "0.01" : undefined}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          maxLength={250}
        />
      ) : (
        <input
          type={type}
          value={value}
          step={type === "number" ? "0.01" : undefined}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          maxLength={250}
        />
      )}
    </label>
  );
}
export default function AdminOperationsPage({ section = "voluntarios" }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(null),
    [items, setItems] = useState([]),
    [summary, setSummary] = useState(null);
  const [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [total, setTotal] = useState(0);
  const [volunteer, setVolunteer] = useState(blankVolunteer),
    [campaign, setCampaign] = useState(blankCampaign),
    [entry, setEntry] = useState(blankEntry);
  const [editing, setEditing] = useState(null),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const path = {
    voluntarios: "/admin/volunteers",
    campanhas: "/admin/campaigns",
    financeiro: "/admin/finance",
    relatorios: "/admin/reports/summary",
  }[section];
  useEffect(() => {
    let alive = true;
    api("/auth/me")
      .then((data) => {
        if (
          !["admin", "gestor", "financeiro"].includes(data.user?.role) ||
          (data.user.role === "financeiro" &&
            !["financeiro", "relatorios"].includes(section))
        ) {
          navigate("/admin", { replace: true });
          return;
        }
        if (alive) setSession(data);
      })
      .catch(() => navigate("/admin/login", { replace: true }));
    return () => {
      alive = false;
    };
  }, [navigate]);
  async function load() {
    if (!session) return;
    try {
      const data = await api(
        section === "relatorios" ? path : `${path}?page=${page}`,
      );
      if (section === "relatorios") setSummary(data);
      else {
        setItems(data.items || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      }
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    setPage(1);
  }, [section]);
  useEffect(() => {
    load();
  }, [session, section, page]);
  async function send(url, method, body) {
    try {
      await api(url, { method, body: JSON.stringify(body) }, session.csrfToken);
      setError("");
      setMessage("Registro salvo.");
      setEditing(null);
      await load();
    } catch (e) {
      setError(e.message);
      setMessage("");
    }
  }
  function startEdit(item) {
    setEditing(item.id);
    if (section === "voluntarios")
      setVolunteer({
        ...blankVolunteer,
        ...item,
        authorization_confirmed: true,
      });
    if (section === "campanhas")
      setCampaign({
        ...blankCampaign,
        ...item,
        goal: (item.goal_cents / 100).toFixed(2),
      });
  }
  if (!session)
    return (
      <main id="conteudo" className="page-container">
        <p>Verificando acesso...</p>
      </main>
    );
  return (
    <main id="conteudo" className="crm-main">
      <div className="crm-frame">
        <aside className="crm-sidebar">
          <p className="crm-brand">SOLIDÁRIOS DO AMOR</p>
          <p className="crm-identity">
            {session.user.name} · {session.user.role}
          </p>
          <nav aria-label="Gestão administrativa">
            {sectionLinks
              .filter(
                ([url]) =>
                  session.user.role !== "financeiro" ||
                  /financeiro|relatorios/.test(url),
              )
              .map(([url, name]) => (
                <Link
                  key={url}
                  to={url}
                  aria-current={url.endsWith(section) ? "page" : undefined}
                >
                  {name}
                </Link>
              ))}
          </nav>
          <Link to="/admin/crm/resumo">CRM integrado</Link>
          <Link to="/admin">Voltar ao painel</Link>
        </aside>
        <section className="crm-body">
          <h1>
            {
              {
                voluntarios: "Voluntários",
                campanhas: "Campanhas sociais",
                financeiro: "Controle financeiro",
                relatorios: "Relatórios internos",
              }[section]
            }
          </h1>
          <p>
            Área privada. Registre informações verdadeiras e autorizadas; nunca
            utilize dados pessoais reais em testes.
          </p>
          {error && (
            <p className="editor-error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="crm-success" role="status">
              {message}
            </p>
          )}
          {section === "voluntarios" && (
            <>
              <form
                className="crm-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(
                    editing ? `${path}/${editing}` : path,
                    editing ? "PUT" : "POST",
                    volunteer,
                  );
                }}
              >
                <h2>
                  {editing
                    ? "Editar voluntário"
                    : "Cadastrar voluntário autorizado"}
                </h2>
                <div className="crm-input-grid">
                  {["name", "email", "phone", "availability"].map((key, i) => (
                    <Field
                      key={key}
                      name={
                        ["Nome", "E-mail", "Telefone", "Disponibilidade"][i]
                      }
                      value={volunteer[key]}
                      onChange={(v) => setVolunteer({ ...volunteer, [key]: v })}
                      required={i < 2}
                    />
                  ))}
                  <label className="crm-field">
                    Situação
                    <select
                      value={volunteer.status}
                      onChange={(e) =>
                        setVolunteer({ ...volunteer, status: e.target.value })
                      }
                    >
                      <option value="pendente">Pendente</option>
                      <option value="ativo">Ativo</option>
                      <option value="inativo">Inativo</option>
                    </select>
                  </label>
                </div>
                {!editing && (
                  <div className="crm-input-grid">
                    <Field
                      name="Referência interna da autorização"
                      value={volunteer.authorization_reference || ""}
                      onChange={(v) =>
                        setVolunteer({
                          ...volunteer,
                          authorization_reference: v,
                        })
                      }
                      required
                    />
                    <Field
                      name="Versão da política aprovada"
                      value={volunteer.privacy_version || ""}
                      onChange={(v) =>
                        setVolunteer({ ...volunteer, privacy_version: v })
                      }
                      required
                    />
                  </div>
                )}
                <p className="privacy-warning">
                  Não registre informações sobre saúde, religião, crianças ou
                  outros dados sensíveis.
                </p>
                <label className="crm-check">
                  <input
                    type="checkbox"
                    checked={volunteer.authorization_confirmed}
                    onChange={(e) =>
                      setVolunteer({
                        ...volunteer,
                        authorization_confirmed: e.target.checked,
                      })
                    }
                  />{" "}
                  A equipe tem base legal e autorização apropriada para este
                  cadastro.
                </label>
                <button type="submit">Salvar voluntário</button>
                {editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      setVolunteer(blankVolunteer);
                    }}
                  >
                    Cancelar edição
                  </button>
                )}
              </form>
              <h2>Voluntários cadastrados</h2>
              {items.length === 0 ? (
                <p>Sem registros.</p>
              ) : (
                <ul>
                  {items.map((v) => (
                    <li key={v.id}>
                      {v.name} — {v.status}{" "}
                      <button type="button" onClick={() => startEdit(v)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Anonimizar permanentemente os dados pessoais deste voluntário?",
                            )
                          )
                            send(`${path}/${v.id}/anonymize`, "POST", {
                              confirmed: true,
                            });
                        }}
                      >
                        Anonimizar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
          {section === "campanhas" && (
            <>
              <form
                className="crm-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  const cents = Math.round(Number(campaign.goal) * 100);
                  send(
                    editing ? `${path}/${editing}` : path,
                    editing ? "PUT" : "POST",
                    { ...campaign, goal_cents: cents },
                  );
                }}
              >
                <h2>{editing ? "Editar campanha" : "Nova campanha"}</h2>
                <div className="crm-input-grid">
                  <Field
                    name="Nome"
                    value={campaign.title}
                    onChange={(v) => setCampaign({ ...campaign, title: v })}
                    required
                  />
                  <Field
                    name="Slug (letras minúsculas e hífens)"
                    value={campaign.slug}
                    onChange={(v) => setCampaign({ ...campaign, slug: v })}
                    required
                  />
                  <Field
                    name="Meta em reais"
                    type="number"
                    value={campaign.goal}
                    onChange={(v) => setCampaign({ ...campaign, goal: v })}
                    required
                  />
                  <Field
                    name="Descrição"
                    value={campaign.description}
                    onChange={(v) =>
                      setCampaign({ ...campaign, description: v })
                    }
                    textarea
                  />
                  <label className="crm-field">
                    Situação
                    <select
                      value={campaign.status}
                      onChange={(e) =>
                        setCampaign({ ...campaign, status: e.target.value })
                      }
                    >
                      <option value="rascunho">Rascunho</option>
                      <option value="ativa">Ativa</option>
                      <option value="encerrada">Encerrada</option>
                    </select>
                  </label>
                </div>
                <label className="crm-check">
                  <input
                    type="checkbox"
                    checked={campaign.publication_approved}
                    onChange={(e) =>
                      setCampaign({
                        ...campaign,
                        publication_approved: e.target.checked,
                      })
                    }
                  />{" "}
                  Publicação previamente autorizada pela ONG.
                </label>
                <button type="submit">Salvar campanha</button>
                {editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      setCampaign(blankCampaign);
                    }}
                  >
                    Cancelar edição
                  </button>
                )}
              </form>
              <h2>Campanhas registradas</h2>
              {items.length === 0 ? (
                <p>Sem campanhas.</p>
              ) : (
                <ul>
                  {items.map((c) => (
                    <li key={c.id}>
                      {c.title} — {c.status} — meta {money(c.goal_cents)}{" "}
                      <button type="button" onClick={() => startEdit(c)}>
                        Editar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
          {section === "financeiro" && (
            <>
              <p>
                Esta área registra somente lançamentos manuais, separados das
                doações Pix. Todo novo lançamento começa pendente.
              </p>
              <form
                className="crm-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(path, "POST", {
                    ...entry,
                    amount_cents: Math.round(Number(entry.amount) * 100),
                  });
                }}
              >
                <h2>Registrar entrada ou saída</h2>
                <div className="crm-input-grid">
                  <label className="crm-field">
                    Tipo
                    <select
                      value={entry.nature}
                      onChange={(e) =>
                        setEntry({ ...entry, nature: e.target.value })
                      }
                    >
                      <option value="entrada">Entrada</option>
                      <option value="saida">Saída</option>
                    </select>
                  </label>
                  <label className="crm-field">
                    Origem
                    <select
                      value={entry.source}
                      onChange={(e) =>
                        setEntry({ ...entry, source: e.target.value })
                      }
                    >
                      <option value="bazar">Bazar</option>
                      <option value="rifa">Rifa</option>
                      <option value="despesa">Despesa</option>
                      <option value="doacao_externa">Doação externa</option>
                      <option value="outro">Outro</option>
                    </select>
                  </label>
                  <label className="crm-field">
                    Categoria / finalidade
                    <select
                      value={entry.category}
                      onChange={(e) =>
                        setEntry({ ...entry, category: e.target.value })
                      }
                    >
                      <option value="">Não definida</option>
                      {(entry.nature === "saida"
                        ? [
                            "compra_alimentos",
                            "embalagens",
                            "transporte",
                            "ajuda_financeira",
                            "servicos",
                            "administrativa",
                            "evento",
                            "reembolso",
                          ]
                        : ["doacao", "patrocinio", "rifa", "bazar", "outros"]
                      ).map((x) => (
                        <option key={x} value={x}>
                          {x.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="crm-field">
                    Projeto
                    <select
                      value={entry.project_name}
                      onChange={(e) =>
                        setEntry({ ...entry, project_name: e.target.value })
                      }
                    >
                      <option value="">Sem projeto específico</option>
                      {[
                        "Lanche Solidário",
                        "Cesta Básica Solidária",
                        "Lar de Idosos Vale do Sol",
                        "Gestação Solidária",
                        "Natal Solidário",
                        "Outros",
                      ].map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Field
                    name="Campanha associada"
                    value={entry.campaign_name}
                    onChange={(v) => setEntry({ ...entry, campaign_name: v })}
                  />
                  <Field
                    name="ID do contato / parceiro (opcional)"
                    type="number"
                    value={entry.contact_id}
                    onChange={(v) => setEntry({ ...entry, contact_id: v })}
                  />
                  <Field
                    name="Fornecedor / prestador"
                    value={entry.supplier_name}
                    onChange={(v) => setEntry({ ...entry, supplier_name: v })}
                  />
                  <label className="crm-field">
                    Forma de pagamento
                    <select
                      value={entry.payment_method}
                      onChange={(e) =>
                        setEntry({ ...entry, payment_method: e.target.value })
                      }
                    >
                      <option value="">Não informado</option>
                      <option value="transferencia">Transferência</option>
                      <option value="dinheiro">Dinheiro</option>
                      <option value="cartao">Cartão</option>
                      <option value="boleto">Boleto</option>
                      <option value="outro">Outro</option>
                    </select>
                  </label>
                  <Field
                    name="Restrição de uso informada pelo doador"
                    value={entry.restricted_use}
                    onChange={(v) => setEntry({ ...entry, restricted_use: v })}
                  />
                  <Field
                    name="Número do recibo / documento fiscal"
                    value={entry.receipt_reference}
                    onChange={(v) =>
                      setEntry({ ...entry, receipt_reference: v })
                    }
                  />
                  <Field
                    name="Valor em reais"
                    type="number"
                    value={entry.amount}
                    onChange={(v) => setEntry({ ...entry, amount: v })}
                    required
                  />
                  <Field
                    name="Data (AAAA-MM-DD)"
                    type="date"
                    value={entry.occurred_on}
                    onChange={(v) => setEntry({ ...entry, occurred_on: v })}
                    required
                  />
                  <Field
                    name="Descrição"
                    value={entry.description}
                    onChange={(v) => setEntry({ ...entry, description: v })}
                    required
                  />
                  <Field
                    name="Referência do comprovante (sem dados sensíveis)"
                    value={entry.evidence_reference}
                    onChange={(v) =>
                      setEntry({ ...entry, evidence_reference: v })
                    }
                  />
                </div>
                <button type="submit">Registrar como pendente</button>
              </form>
              <h2>Lançamentos</h2>
              {!items.length ? (
                <p>Nenhum lançamento registrado.</p>
              ) : (
                <div className="crm-table-wrap">
                  <table className="crm-table">
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Tipo</th>
                        <th>Origem</th>
                        <th>Valor</th>
                        <th>Projeto</th>
                        <th>Categoria</th>
                        <th>Status / aprovação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((f) => (
                        <tr key={f.id}>
                          <td>{f.occurred_on}</td>
                          <td>{f.nature}</td>
                          <td>{f.source}</td>
                          <td>{money(f.amount_cents)}</td>
                          <td>{f.project_name || "—"}</td>
                          <td>{f.category || "—"}</td>
                          <td>
                            {f.status}
                            {f.approval_required &&
                              !f.approved_at &&
                              " · aguarda aprovação"}
                            {f.approved_at && " · aprovada"}
                            {session.user.role === "admin" &&
                              f.status === "pendente" &&
                              f.approval_required &&
                              !f.approved_at && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        "Aprovar despesa registrada por outro administrador?",
                                      )
                                    )
                                      send(`${path}/${f.id}/approve`, "POST", {
                                        confirmed: true,
                                      });
                                  }}
                                >
                                  Aprovar despesa
                                </button>
                              )}
                            {session.user.role === "admin" &&
                              f.status === "pendente" && (
                                <div className="crm-actions">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (
                                        window.confirm(
                                          "Conciliar somente após conferir o comprovante com o banco?",
                                        )
                                      )
                                        send(
                                          `${path}/${f.id}/reconcile`,
                                          "POST",
                                          { confirmed: true },
                                        );
                                    }}
                                  >
                                    Conciliar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (
                                        window.confirm(
                                          "Anular o lançamento sem apagar seu histórico?",
                                        )
                                      )
                                        send(`${path}/${f.id}/void`, "POST", {
                                          confirmed: true,
                                        });
                                    }}
                                  >
                                    Anular
                                  </button>
                                </div>
                              )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
          {section !== "relatorios" && (
            <nav
              aria-label="Paginação dos registros"
              className="crm-pagination"
            >
              <p>
                Exibindo página {page} de {pages} · {total} registros
              </p>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((v) => v - 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={page >= pages}
                onClick={() => setPage((v) => v + 1)}
              >
                Próxima
              </button>
            </nav>
          )}
          {section === "financeiro" && (
            <p>
              Despesas a partir de R$ 1.000,00 (valor configurável no backend)
              exigem a aprovação de outro administrador. Os lançamentos
              continuam pendentes até conciliação e validação dos comprovantes.
            </p>
          )}
          {section === "relatorios" && (
            <>
              <p>
                <a
                  href={assetUrl("/admin/crm-integrado/export-finance.csv")}
                  download
                >
                  Exportar lançamentos financeiros (CSV)
                </a>
              </p>
              {summary ? (
                <div className="crm-stats">
                  <article>
                    <span>Entradas conciliadas (manual)</span>
                    <strong>{money(summary.ledger.incomingCents)}</strong>
                  </article>
                  <article>
                    <span>Saídas conciliadas (manual)</span>
                    <strong>{money(summary.ledger.outgoingCents)}</strong>
                  </article>
                  <article>
                    <span>Saldo contábil manual</span>
                    <strong>{money(summary.ledger.balanceCents)}</strong>
                  </article>
                  <article>
                    <span>Voluntários ativos</span>
                    <strong>{summary.activeVolunteers}</strong>
                  </article>
                  <article>
                    <span>Campanhas ativas</span>
                    <strong>{summary.activeCampaigns}</strong>
                  </article>
                </div>
              ) : (
                <p>Carregando resumo...</p>
              )}
              <p>{summary?.note}</p>
              <p>
                Não somar doações Pix a lançamentos manuais sem conciliação para
                evitar duplicidade.
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
