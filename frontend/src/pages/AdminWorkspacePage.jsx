import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api.js";

const choices = [
  {
    path: "/admin/crm",
    label: "Doações Pix",
    type: "overview",
    roles: ["admin", "gestor"],
  },
  {
    path: "/admin/projetos",
    label: "Projetos",
    type: "projects",
    roles: ["admin", "editor"],
  },
  {
    path: "/admin/conteudo",
    label: "Conteúdo",
    type: "content",
    roles: ["admin", "editor"],
  },
  {
    path: "/admin/usuarios",
    label: "Usuários",
    type: "users",
    roles: ["admin"],
  },
  {
    path: "/admin/operacoes/voluntarios",
    label: "Voluntários",
    type: "operations",
    roles: ["admin", "gestor"],
  },
  {
    path: "/admin/operacoes/campanhas",
    label: "Campanhas",
    type: "operations",
    roles: ["admin", "gestor"],
  },
  {
    path: "/admin/operacoes/financeiro",
    label: "Financeiro",
    type: "operations",
    roles: ["admin", "gestor"],
  },
  {
    path: "/admin/operacoes/relatorios",
    label: "Relatórios",
    type: "operations",
    roles: ["admin", "gestor"],
  },
];
const emptyDonor = {
  name: "",
  email: "",
  phone: "",
  notes: "",
  consent: false,
};
const emptyProject = {
  title: "",
  slug: "",
  description: "",
  category: "",
  objective: "",
  audience: "",
  results: "",
  status: "rascunho",
};
const emptyTestimonial = {
  author_name: "",
  quote: "",
  authorized: false,
  authorization_reference: "",
  is_public: false,
};
function Notice({ error, message }) {
  return (
    <>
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
    </>
  );
}
function TextInput({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  textarea = false,
  maxLength,
}) {
  return (
    <label className="crm-field">
      {label}
      {textarea ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          required={required}
          rows="3"
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          required={required}
        />
      )}
    </label>
  );
}
function Shell({ user, section, children }) {
  return (
    <main id="conteudo" className="crm-main">
      <div className="crm-frame">
        <aside className="crm-sidebar">
          <p className="crm-brand">SOLIDÁRIOS DO AMOR</p>
          <p className="crm-identity">
            {user.name} · {user.role}
          </p>
          <nav aria-label="Menu administrativo">
            {choices
              .filter((c) => c.roles.includes(user.role))
              .map((c) => (
                <Link
                  key={c.path}
                  to={c.path}
                  aria-current={section === c.type ? "page" : undefined}
                >
                  {c.label}
                </Link>
              ))}
          </nav>
          <Link to="/admin/crm/resumo" className="crm-back">
            CRM integrado
          </Link>
          <Link to="/admin" className="crm-back">
            Voltar ao painel
          </Link>
        </aside>
        <section className="crm-body">{children}</section>
      </div>
    </main>
  );
}
function Overview() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    api("/admin/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  return (
    <>
      <h1>Resumo do CRM</h1>
      <p>Somente doações reais e confirmadas entram no total financeiro.</p>
      <Notice error={error} />
      {!data ? (
        <p>Carregando indicadores...</p>
      ) : (
        <>
          <div className="crm-stats">
            {[
              ["Doações confirmadas", data.donations],
              [
                "Valor arrecadado",
                Number(data.amountCents / 100).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }),
              ],
              ["Doadores ativos", data.donors],
              ["Voluntários", data.volunteers],
              ["Campanhas ativas", data.campaigns],
            ].map(([label, value]) => (
              <article key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
          <h2>Últimas doações confirmadas</h2>
          {data.recent.length === 0 ? (
            <p>Sem doações reais confirmadas.</p>
          ) : (
            <ul>
              {data.recent.map((d) => (
                <li key={d.id}>
                  {(d.amount_cents / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}{" "}
                  —{" "}
                  {d.paid_at
                    ? new Date(d.paid_at).toLocaleDateString("pt-BR")
                    : "Sem data informada"}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
function Donors({ csrf }) {
  const [items, setItems] = useState([]),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [q, setQ] = useState("");
  const [filter, setFilter] = useState("ativo"),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState(emptyDonor);
  const [history, setHistory] = useState(null),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [loading, setLoading] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api(
        `/admin/donors?page=${page}&status=${filter}&q=${encodeURIComponent(q)}`,
      );
      setItems(result.items);
      setPages(result.pages);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, q, filter]);
  useEffect(() => {
    load();
  }, [load]);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (!editing)
        throw new Error(
          "O cadastro de doadores ocorre no futuro fluxo de doação.",
        );
      await api(
        `/admin/donors/${editing}`,
        { method: "PUT", body: JSON.stringify(form) },
        csrf,
      );
      setMessage("Cadastro atualizado.");
      setEditing(null);
      setForm(emptyDonor);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  function choose(item) {
    setEditing(item.id);
    setForm({
      name: item.name || "",
      email: item.email || "",
      phone: item.phone || "",
      notes: item.notes || "",
      consent: !!item.consent,
    });
    setHistory(null);
  }
  async function action(item, type) {
    const text =
      type === "anonymize"
        ? "Anonimizar dados pessoais deste doador? A ação não pode ser desfeita."
        : "Excluir definitivamente este cadastro sem histórico financeiro?";
    if (!window.confirm(text)) return;
    setError("");
    setMessage("");
    try {
      await api(
        `/admin/donors/${item.id}${type === "anonymize" ? "/anonymize" : ""}`,
        {
          method: type === "anonymize" ? "POST" : "DELETE",
          body: JSON.stringify({}),
        },
        csrf,
      );
      setMessage(
        type === "anonymize" ? "Dados anonimizados." : "Cadastro excluído.",
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function showHistory(id) {
    try {
      const data = await api(`/admin/donors/${id}/history`);
      setHistory({ id, items: data.donations });
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <h1>Consulta de doadores</h1>
      <p>
        O cadastro é realizado automaticamente no fluxo de doação, quando
        habilitado. Aqui a equipe autorizada consulta e administra os registros.
        Não utilize dados pessoais reais em testes.
      </p>
      <Notice error={error} message={message} />
      {editing && (
        <form className="crm-editor" onSubmit={submit}>
          <h2>Editar doador</h2>
          <div className="crm-input-grid">
            <TextInput
              label="Nome"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              maxLength={150}
              required
            />
            <TextInput
              label="E-mail"
              type="email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
            />
            <TextInput
              label="Telefone"
              value={form.phone}
              onChange={(v) => setForm({ ...form, phone: v })}
            />
            <TextInput
              label="Observações (não inserir dados sensíveis)"
              value={form.notes}
              onChange={(v) => setForm({ ...form, notes: v })}
              textarea
              maxLength={3000}
            />
          </div>
          <label className="crm-check">
            <input
              type="checkbox"
              disabled={!form.consent}
              checked={form.consent}
              onChange={(e) => setForm({ ...form, consent: e.target.checked })}
            />{" "}
            Contato autorizado pelo titular. Desmarque apenas para revogar; o
            administrador não pode criar aceite.
          </label>
          <div className="crm-actions">
            <button type="submit" className="button button-primary">
              Salvar alterações
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(emptyDonor);
                }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}
      <h2>Pesquisar doadores</h2>
      <div className="crm-actions">
        <label>
          Busca por nome ou e-mail{" "}
          <input
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
          />
        </label>
        <label>
          Situação{" "}
          <select
            value={filter}
            onChange={(e) => {
              setPage(1);
              setFilter(e.target.value);
            }}
          >
            <option value="ativo">Ativos</option>
            <option value="anonimizado">Anonimizados</option>
          </select>
        </label>
      </div>
      {loading && <p>Carregando...</p>}
      <div className="crm-table-wrap">
        <table className="crm-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Consentimento</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.name || "Anonimizado"}</td>
                <td>{item.email || "—"}</td>
                <td>{item.consent ? "Registrado" : "Não registrado"}</td>
                <td>
                  <div className="crm-actions">
                    <button onClick={() => showHistory(item.id)} type="button">
                      Histórico
                    </button>
                    {!item.anonymized_at && (
                      <>
                        <button onClick={() => choose(item)} type="button">
                          Editar
                        </button>
                        <button
                          onClick={() => action(item, "anonymize")}
                          type="button"
                        >
                          Anonimizar
                        </button>
                        <button
                          onClick={() => action(item, "delete")}
                          type="button"
                        >
                          Excluir
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && !items.length && <p>Nenhum registro encontrado.</p>}
      <div className="crm-actions">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Anterior
        </button>
        <span>
          Página {page} de {pages}
        </span>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => setPage((p) => p + 1)}
        >
          Próxima
        </button>
      </div>
      {history && (
        <section className="crm-editor">
          <h2>Histórico do doador #{history.id}</h2>
          {history.items.length ? (
            history.items.map((item) => (
              <p key={item.id}>
                {(item.amount_cents / 100).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}{" "}
                — {item.status} —{" "}
                {item.mode === "demo" ? "DEMONSTRAÇÃO" : "Real"}
              </p>
            ))
          ) : (
            <p>Sem doações cadastradas.</p>
          )}
          <button type="button" onClick={() => setHistory(null)}>
            Fechar histórico
          </button>
        </section>
      )}
    </>
  );
}
function Projects({ csrf, user }) {
  const [items, setItems] = useState([]),
    [form, setForm] = useState(emptyProject),
    [editing, setEditing] = useState(null),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const load = async () => {
    try {
      const data = await api("/admin/projects");
      setItems(data.items);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (
        form.status === "publicado" &&
        !window.confirm("A ONG aprovou o conteúdo e autorizou esta publicação?")
      )
        return;
      await api(
        editing ? `/admin/projects/${editing}` : "/admin/projects",
        { method: editing ? "PUT" : "POST", body: JSON.stringify(form) },
        csrf,
      );
      setForm(emptyProject);
      setEditing(null);
      setMessage("Projeto salvo.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function remove(id) {
    if (
      !window.confirm(
        "Excluir o projeto? A exclusão pode ser impedida caso haja vínculos.",
      )
    )
      return;
    try {
      await api(
        `/admin/projects/${id}`,
        { method: "DELETE", body: "{}" },
        csrf,
      );
      setMessage("Projeto removido.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <h1>Gerenciar projetos</h1>
      <p>Projetos só aparecem no site após publicação autorizada.</p>
      <Notice error={error} message={message} />
      <form className="crm-editor" onSubmit={submit}>
        <h2>{editing ? "Editar projeto" : "Novo projeto"}</h2>
        <div className="crm-input-grid">
          {[
            ["title", "Nome", 190],
            ["slug", "Slug (opcional)", 190],
            ["category", "Categoria", 100],
            ["audience", "Público beneficiado", 250],
            ["description", "Descrição", 5000],
            ["objective", "Objetivo", 1500],
            ["results", "Resultados comprovados", 2500],
          ].map(([key, label, max]) => (
            <TextInput
              key={key}
              label={label}
              value={form[key]}
              onChange={(v) => setForm({ ...form, [key]: v })}
              required={key === "title"}
              textarea={["description", "objective", "results"].includes(key)}
              maxLength={max}
            />
          ))}
          <label className="crm-field">
            Situação
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="rascunho">Rascunho</option>
              <option value="publicado">Publicado (com autorização)</option>
            </select>
          </label>
        </div>
        <div className="crm-actions">
          <button className="button button-primary" type="submit">
            Salvar projeto
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setForm(emptyProject);
                setEditing(null);
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      <h2>Projetos cadastrados</h2>
      <div className="crm-table-wrap">
        <table className="crm-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Situação</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.status}</td>
                <td>
                  <div className="crm-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(item.id);
                        setForm(
                          Object.fromEntries(
                            Object.keys(emptyProject).map((k) => [
                              k,
                              item[k] || "",
                            ]),
                          ),
                        );
                      }}
                    >
                      Editar
                    </button>
                    {user.role === "admin" && (
                      <button type="button" onClick={() => remove(item.id)}>
                        Excluir
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!items.length && <p>Não há projetos cadastrados no banco.</p>}
    </>
  );
}
const settingLabels = {
  mission: "Missão",
  vision: "Visão",
  values: "Valores",
  history: "História",
  contact_email: "E-mail institucional",
  contact_phone: "Telefone institucional",
  organization_name: "Nome oficial",
};
function Content({ csrf, user }) {
  const [settings, setSettings] = useState({}),
    [items, setItems] = useState([]),
    [indicators, setIndicators] = useState([]),
    [newIndicator, setNewIndicator] = useState({
      name: "",
      value: "",
      unit: "",
      period: "",
      verified: false,
    }),
    [form, setForm] = useState(emptyTestimonial),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function load() {
    try {
      const [s, t, i] = await Promise.all([
        api("/admin/settings"),
        api("/admin/testimonials"),
        api("/admin/indicators"),
      ]);
      setSettings(s.settings);
      setItems(t.items);
      setIndicators(i.indicators);
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function saveSettings(e) {
    e.preventDefault();
    try {
      await api(
        "/admin/settings",
        { method: "PUT", body: JSON.stringify({ settings }) },
        csrf,
      );
      setMessage("Informações salvas para revisão institucional.");
    } catch (e) {
      setError(e.message);
    }
  }
  async function addIndicator(e) {
    e.preventDefault();
    try {
      await api(
        "/admin/indicators",
        { method: "POST", body: JSON.stringify(newIndicator) },
        csrf,
      );
      setNewIndicator({
        name: "",
        value: "",
        unit: "",
        period: "",
        verified: false,
      });
      setMessage("Indicador cadastrado.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function saveTestimonial(e) {
    e.preventDefault();
    try {
      if (
        form.is_public &&
        !window.confirm("Confirma que há autorização documental para publicar?")
      )
        return;
      await api(
        "/admin/testimonials",
        { method: "POST", body: JSON.stringify(form) },
        csrf,
      );
      setForm(emptyTestimonial);
      setMessage("Depoimento cadastrado.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function removeTestimonial(id) {
    if (!window.confirm("Excluir este depoimento?")) return;
    try {
      await api(
        `/admin/testimonials/${id}`,
        { method: "DELETE", body: "{}" },
        csrf,
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <h1>Conteúdo institucional</h1>
      <p>
        Não invente indicadores, depoimentos nem informações oficiais. Publique
        somente dados aprovados pela ONG.
      </p>
      <Notice error={error} message={message} />
      <form className="crm-editor" onSubmit={saveSettings}>
        <h2>Dados da instituição</h2>
        <div className="crm-input-grid">
          {Object.entries(settingLabels).map(([key, label]) => (
            <TextInput
              key={key}
              label={label}
              value={settings[key] || ""}
              onChange={(v) => setSettings({ ...settings, [key]: v })}
              textarea={
                ![
                  "contact_email",
                  "contact_phone",
                  "organization_name",
                ].includes(key)
              }
              maxLength={4000}
            />
          ))}
        </div>
        <button className="button button-primary" type="submit">
          Salvar informações
        </button>
      </form>
      <section className="crm-editor">
        <h2>Indicadores cadastrados</h2>
        <p>
          Para editar um indicador, clique em Alterar. A publicação pública
          ainda exige liberação institucional e configuração do servidor.
        </p>
        {indicators.length < 5 && user.role === "admin" && (
          <form onSubmit={addIndicator} className="crm-indicator">
            <TextInput
              label="Nome do indicador"
              value={newIndicator.name}
              onChange={(v) => setNewIndicator({ ...newIndicator, name: v })}
              required
            />
            <TextInput
              label="Valor (opcional)"
              value={newIndicator.value}
              onChange={(v) => setNewIndicator({ ...newIndicator, value: v })}
            />
            <TextInput
              label="Unidade"
              value={newIndicator.unit}
              onChange={(v) => setNewIndicator({ ...newIndicator, unit: v })}
            />
            <TextInput
              label="Período"
              value={newIndicator.period}
              onChange={(v) => setNewIndicator({ ...newIndicator, period: v })}
            />
            <label className="crm-check">
              <input
                type="checkbox"
                checked={newIndicator.verified}
                onChange={(e) =>
                  setNewIndicator({
                    ...newIndicator,
                    verified: e.target.checked,
                  })
                }
              />{" "}
              Verificado
            </label>
            <button type="submit">Adicionar indicador</button>
          </form>
        )}
        {indicators.length === 0 ? (
          <p>Nenhum indicador cadastrado.</p>
        ) : (
          indicators.map((i) => (
            <IndicatorRow
              key={i.id}
              item={i}
              csrf={csrf}
              editable={user.role === "admin"}
              onSaved={load}
            />
          ))
        )}
      </section>
      <form className="crm-editor" onSubmit={saveTestimonial}>
        <h2>Novo depoimento</h2>
        <TextInput
          label="Nome do depoente"
          value={form.author_name}
          onChange={(v) => setForm({ ...form, author_name: v })}
          required
        />
        <TextInput
          label="Depoimento"
          value={form.quote}
          onChange={(v) => setForm({ ...form, quote: v })}
          textarea
          required
        />
        <TextInput
          label="Referência da autorização (sem dados pessoais sensíveis)"
          value={form.authorization_reference}
          onChange={(v) => setForm({ ...form, authorization_reference: v })}
        />
        <label className="crm-check">
          <input
            type="checkbox"
            checked={form.authorized}
            onChange={(e) => setForm({ ...form, authorized: e.target.checked })}
          />{" "}
          Autorização obtida
        </label>
        <label className="crm-check">
          <input
            type="checkbox"
            checked={form.is_public}
            onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
          />{" "}
          Publicar no site
        </label>
        <button type="submit" className="button button-primary">
          Cadastrar depoimento
        </button>
      </form>
      <section className="crm-editor">
        <h2>Depoimentos</h2>
        {items.map((i) => (
          <p key={i.id}>
            <strong>{i.author_name}</strong> —{" "}
            {i.is_public ? "Público" : "Privado"}{" "}
            {user.role === "admin" && (
              <button type="button" onClick={() => removeTestimonial(i.id)}>
                Excluir
              </button>
            )}
          </p>
        ))}
        {!items.length && <p>Nenhum depoimento cadastrado.</p>}
      </section>
    </>
  );
}
function IndicatorRow({ item, csrf, editable, onSaved }) {
  const [data, setData] = useState({
      name: item.name,
      value: item.value ?? "",
      unit: item.unit || "",
      period: item.period || "",
      verified: !!item.verified_at,
    }),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    try {
      await api(
        `/admin/indicators/${item.id}`,
        { method: "PUT", body: JSON.stringify(data) },
        csrf,
      );
      await onSaved();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <form className="crm-indicator" onSubmit={submit}>
      <TextInput
        label="Nome"
        value={data.name}
        onChange={(v) => setData({ ...data, name: v })}
      />
      <TextInput
        label="Valor"
        value={data.value}
        onChange={(v) => setData({ ...data, value: v })}
      />
      <TextInput
        label="Unidade"
        value={data.unit}
        onChange={(v) => setData({ ...data, unit: v })}
      />
      <TextInput
        label="Período"
        value={data.period}
        onChange={(v) => setData({ ...data, period: v })}
      />
      <label className="crm-check">
        <input
          type="checkbox"
          checked={data.verified}
          onChange={(e) => setData({ ...data, verified: e.target.checked })}
        />{" "}
        Dados conferidos
      </label>
      {error && <p role="alert">{error}</p>}
      {editable && <button type="submit">Salvar indicador</button>}
    </form>
  );
}
function Users({ csrf }) {
  const [items, setItems] = useState([]),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [role, setRole] = useState("editor"),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const load = async () => {
    try {
      const data = await api("/admin/users");
      setItems(data.users);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  async function submit(e) {
    e.preventDefault();
    try {
      await api(
        "/admin/users",
        {
          method: "POST",
          body: JSON.stringify({ name, email, password, role }),
        },
        csrf,
      );
      setName("");
      setEmail("");
      setPassword("");
      setMessage("Usuário criado; deve trocar a senha no primeiro acesso.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function change(user, payload) {
    if (!window.confirm("Confirmar alteração de permissões deste usuário?"))
      return;
    try {
      await api(
        `/admin/users/${user.id}`,
        { method: "PATCH", body: JSON.stringify(payload) },
        csrf,
      );
      setMessage("Permissões atualizadas.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <h1>Usuários e permissões</h1>
      <p>
        Área exclusiva do administrador. Cada pessoa deve usar uma conta
        própria.
      </p>
      <Notice error={error} message={message} />
      <form className="crm-editor" onSubmit={submit}>
        <h2>Cadastrar usuário</h2>
        <div className="crm-input-grid">
          <TextInput label="Nome" value={name} onChange={setName} required />
          <TextInput
            label="E-mail"
            type="email"
            value={email}
            onChange={setEmail}
            required
          />
          <TextInput
            label="Senha inicial forte"
            type="password"
            value={password}
            onChange={setPassword}
            required
          />
          <label className="crm-field">
            Perfil
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="editor">Editor</option>
              <option value="gestor">Diretoria / gestor</option>
              <option value="financeiro">Financeiro</option>
              <option value="estoque">Estoque</option>
              <option value="voluntariado">Voluntariado</option>
              <option value="admin">Administrador</option>
            </select>
          </label>
        </div>
        <p>O usuário será obrigado a definir outra senha ao entrar.</p>
        <button type="submit" className="button button-primary">
          Criar usuário
        </button>
      </form>
      <h2>Contas existentes</h2>
      <div className="crm-table-wrap">
        <table className="crm-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Perfil</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.email}</td>
                <td>{item.role?.name}</td>
                <td>{item.active ? "Ativo" : "Desativado"}</td>
                <td>
                  <div className="crm-actions">
                    <button
                      type="button"
                      onClick={() => change(item, { active: !item.active })}
                    >
                      {item.active ? "Desativar" : "Reativar"}
                    </button>
                    <select
                      aria-label={`Alterar perfil de ${item.name}`}
                      value={item.role?.name}
                      onChange={(e) => change(item, { role: e.target.value })}
                    >
                      <option value="admin">Admin</option>
                      <option value="gestor">Gestor</option>
                      <option value="financeiro">Financeiro</option>
                      <option value="estoque">Estoque</option>
                      <option value="voluntariado">Voluntariado</option>
                      <option value="editor">Editor</option>
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export default function AdminWorkspacePage({ section = "overview" }) {
  const [session, setSession] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    let live = true;
    api("/auth/me")
      .then((data) => {
        if (!live) return;
        if (data.user.mustChangePassword) {
          navigate("/admin", { replace: true });
          return;
        }
        const choice = choices.find((c) => c.type === section);
        if (
          !(
            section === "donors" && ["admin", "gestor"].includes(data.user.role)
          ) &&
          !choice?.roles.includes(data.user.role)
        ) {
          navigate("/admin", { replace: true });
          return;
        }
        setSession(data);
      })
      .catch((e) => {
        if (live) {
          setError(e.message);
          navigate("/admin/login", { replace: true });
        }
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [navigate, section]);
  if (loading)
    return (
      <main id="conteudo">
        <p className="page-container">Verificando permissões...</p>
      </main>
    );
  if (!session)
    return (
      <main id="conteudo">
        <p role="alert" className="page-container">
          {error || "Acesso não autorizado."}
        </p>
      </main>
    );
  return (
    <Shell user={session.user} section={section}>
      {section === "overview" && <Overview />}
      {section === "donors" && <Donors csrf={session.csrfToken} />}
      {section === "projects" && (
        <Projects csrf={session.csrfToken} user={session.user} />
      )}
      {section === "content" && (
        <Content csrf={session.csrfToken} user={session.user} />
      )}
      {section === "users" && <Users csrf={session.csrfToken} />}
    </Shell>
  );
}
