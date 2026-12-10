import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ClipboardList,
  HandHeart,
  Package,
  Truck,
  ScrollText,
  Users,
  Wallet,
  Activity,
} from "lucide-react";
import { api } from "../services/api.js";
import AdminWhatsAppShortcut from "../components/AdminWhatsAppShortcut.jsx";

const BASE = "/admin/crm-integrado";
const projects = [
  "Lanche Solidário",
  "Cesta Básica Solidária",
  "Lar de Idosos Vale do Sol",
  "Gestação Solidária",
  "Natal Solidário",
  "Outros",
];
const tabs = [
  {
    slug: "resumo",
    name: "Visão geral",
    icon: Activity,
    roles: ["admin", "gestor", "financeiro", "estoque", "voluntariado"],
  },
  {
    slug: "cadastros",
    name: "Relacionamentos",
    icon: Users,
    roles: ["admin", "gestor"],
  },
  {
    slug: "atividades",
    name: "Fluxos e compromissos",
    icon: ClipboardList,
    roles: ["admin", "gestor", "voluntariado"],
  },
  {
    slug: "estoque",
    name: "Produtos e estoque",
    icon: Package,
    roles: ["admin", "gestor", "estoque"],
  },
  {
    slug: "entradas",
    name: "Entradas de produtos",
    icon: HandHeart,
    roles: ["admin", "gestor", "estoque"],
  },
  {
    slug: "entregas",
    name: "Distribuições",
    icon: Truck,
    roles: ["admin", "gestor", "estoque"],
  },
  {
    slug: "auditoria",
    name: "Histórico de ações",
    icon: ScrollText,
    roles: ["admin", "gestor"],
  },
];
const money = (c) =>
  (Number(c || 0) / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
const today = () => new Date().toLocaleDateString("en-CA");
const blankContact = {
  kind: "parceiro",
  person_type: "pessoa",
  name: "",
  email: "",
  phone: "",
  whatsapp_consent: false,
  consent_reference: "",
  status: "novo",
  notes: "",
};
const blankCase = {
  kind: "promessa",
  contact_id: "",
  title: "",
  project_name: "",
  campaign_name: "",
  status: "novo",
  amount: "",
  periodicity: "",
  buyer_name: "",
  raffle_numbers: "",
  counterpart: "",
  payment_method: "",
  event_date: "",
  next_date: "",
  hours: "",
  people_reached: 0,
  evidence_reference: "",
  notes: "",
};
const blankItem = {
  name: "",
  category: "alimento",
  unit: "unidade",
  min_quantity: "0",
  storage_location: "",
};
const blankEntry = {
  item_id: "",
  quantity: "",
  occurred_on: today(),
  contact_id: "",
  project_name: "",
  campaign_name: "",
  lot: "",
  item_size: "",
  conservation: "",
  expires_on: "",
  evidence_reference: "",
  donation_origin: "",
  restricted_use: "",
};
const blankDelivery = {
  project_name: "",
  beneficiary_id: "",
  delivered_on: today(),
  location: "",
  responsible: "",
  people_reached: 0,
  evidence_reference: "",
  image_authorization_reference: "",
  notes: "",
  items: [{ item_id: "", quantity: "", lot: "" }],
};
const kinds = {
  doador: "Doador de produtos",
  parceiro: "Parceiro / patrocinador",
  fornecedor: "Fornecedor",
  beneficiario: "Beneficiário / família",
};
const caseKinds = {
  promessa: "Doação prometida",
  recorrencia: "Doação recorrente",
  atendimento: "Atendimento social",
  parceria: "Parceria",
  rifa_evento: "Rifa / evento",
  voluntariado: "Serviço voluntário",
};
const statuses = {
  promessa: [
    "novo",
    "contatado",
    "interessado",
    "comprometido",
    "recebido",
    "cancelado",
  ],
  recorrencia: ["novo", "ativa", "pausada", "cancelada"],
  atendimento: [
    "solicitacao",
    "cadastro",
    "analise",
    "aprovado",
    "agendado",
    "entregue",
    "acompanhamento",
    "concluido",
  ],
  parceria: [
    "novo",
    "apresentacao",
    "negociacao",
    "ativo",
    "concluido",
    "cancelado",
  ],
  rifa_evento: ["planejamento", "ativo", "encerrado", "cancelado"],
  voluntariado: [
    "inscricao",
    "documentacao",
    "disponibilidade",
    "escala",
    "presente",
    "concluido",
    "cancelado",
  ],
};
function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  textarea = false,
  children,
  step,
}) {
  return (
    <label className="crm-field">
      {label}
      {children ? (
        <select
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        >
          {children}
        </select>
      ) : textarea ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          rows="3"
          maxLength={1200}
        />
      ) : (
        <input
          type={type}
          step={step}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          maxLength={type === "number" ? undefined : 190}
        />
      )}
    </label>
  );
}
function ProjectField({ value, onChange }) {
  return (
    <Field label="Projeto" value={value} onChange={onChange}>
      <option value="">Não definido</option>
      {projects.map((p) => (
        <option key={p} value={p}>
          {p}
        </option>
      ))}
    </Field>
  );
}
function Pagination({ page, pages, onPage, total }) {
  return (
    <nav className="crm-pagination" aria-label="Páginas">
      <span>
        Página {page} de {pages} · {total} registros
      </span>
      <button disabled={page === 1} onClick={() => onPage(page - 1)}>
        Anterior
      </button>
      <button disabled={page === pages} onClick={() => onPage(page + 1)}>
        Próxima
      </button>
    </nav>
  );
}
function DataTable({ columns, items, empty = "Nenhum registro.", action }) {
  return items.length ? (
    <div className="crm-table-wrap">
      <table className="crm-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            {action && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => (
                <td key={c.key}>
                  {c.format
                    ? c.format(row[c.key], row)
                    : String(row[c.key] ?? "—")}
                </td>
              ))}
              {action && <td>{action(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>{empty}</p>
  );
}
function useRecords(url, enabled) {
  const [items, setItems] = useState([]),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [total, setTotal] = useState(0),
    [error, setError] = useState("");
  const load = useCallback(async () => {
    if (!enabled) return;
    try {
      const d = await api(`${url}${url.includes("?") ? "&" : "?"}page=${page}`);
      setItems(d.items || []);
      setPages(d.pages || 1);
      setTotal(d.total || 0);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [url, page, enabled]);
  useEffect(() => {
    load();
  }, [load]);
  return { items, page, setPage, pages, total, error, load };
}
function usePost(csrf, load) {
  const [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function send(url, body, method = "POST") {
    setError("");
    setMessage("");
    try {
      await api(url, { method, body: JSON.stringify(body) }, csrf);
      setMessage("Registro salvo com sucesso.");
      await load?.();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }
  return { send, error, message };
}
function Notes({ error, message }) {
  return (
    <>
      {error && (
        <p role="alert" className="editor-error">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="crm-success">
          {message}
        </p>
      )}
    </>
  );
}
function ContactArea({ csrf }) {
  const r = useRecords(`${BASE}/contacts`, true),
    { send, error, message } = usePost(csrf, r.load),
    [form, setForm] = useState(blankContact),
    [edit, setEdit] = useState(null);
  const set = (k, v) => setForm((a) => ({ ...a, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    const ok = await send(
      `${BASE}/contacts${edit ? "/" + edit : ""}`,
      form,
      edit ? "PUT" : "POST",
    );
    if (ok) {
      setForm(blankContact);
      setEdit(null);
    }
  }
  return (
    <>
      <h1>Cadastros e relacionamentos</h1>
      <p>
        Parceiros, patrocinadores, fornecedores, famílias atendidas e doadores
        de produtos. Os doadores de Pix continuam cadastrados pelo fluxo de
        pagamento, sem lançamento manual.
      </p>
      <div className="crm-actions">
        <Link to="/admin/doadores">Consultar doadores de pagamentos</Link>
        <Link to="/admin/operacoes/voluntarios">Voluntários</Link>
        <Link to="/admin/projetos">Projetos</Link>
      </div>
      <form className="crm-editor" onSubmit={submit}>
        <h2>{edit ? "Editar cadastro" : "Novo cadastro"}</h2>
        <div className="crm-input-grid">
          <Field
            label="Categoria"
            value={form.kind}
            onChange={(v) => set("kind", v)}
          >
            {Object.entries(kinds).map(([key, value]) => (
              <option value={key} key={key}>
                {value}
              </option>
            ))}
          </Field>
          <Field
            label="Pessoa ou empresa"
            value={form.person_type}
            onChange={(v) => set("person_type", v)}
          >
            <option value="pessoa">Pessoa física</option>
            <option value="empresa">Empresa</option>
          </Field>
          <Field
            label="Nome / razão social"
            value={form.name}
            onChange={(v) => set("name", v)}
            required
          />
          <Field
            label="E-mail"
            value={form.email}
            onChange={(v) => set("email", v)}
            type="email"
          />
          <Field
            label="Telefone"
            value={form.phone}
            onChange={(v) => set("phone", v)}
          />
          <Field
            label="Situação"
            value={form.status}
            onChange={(v) => set("status", v)}
          />
          <Field
            label="Referência da base legal ou autorização (obrigatória para atendidos)"
            value={form.consent_reference}
            onChange={(v) => set("consent_reference", v)}
          />
          <Field
            label="Observações sem dados sensíveis"
            value={form.notes}
            onChange={(v) => set("notes", v)}
            textarea
          />
        </div>
        <label className="crm-check">
          <input
            type="checkbox"
            checked={form.whatsapp_consent}
            onChange={(e) => set("whatsapp_consent", e.target.checked)}
          />{" "}
          Aceitou receber mensagens pelo WhatsApp (exige referência de
          autorização)
        </label>
        <div className="crm-actions">
          <button className="button button-primary" type="submit">
            Salvar
          </button>
          {edit && (
            <button
              type="button"
              onClick={() => {
                setEdit(null);
                setForm(blankContact);
              }}
            >
              Cancelar edição
            </button>
          )}
        </div>
      </form>
      <Notes error={error || r.error} message={message} />
      <h2>Cadastros existentes</h2>
      <DataTable
        items={r.items}
        columns={[
          { key: "kind", label: "Tipo", format: (x) => kinds[x] || x },
          { key: "name", label: "Nome" },
          { key: "status", label: "Situação" },
          { key: "phone", label: "Telefone" },
          {
            key: "whatsapp_consent",
            label: "WhatsApp",
            format: (x) => (x ? "Autorizado" : "Não autorizado"),
          },
        ]}
        action={(row) =>
          row.status === "anonimizado" ? (
            "Anonimizado"
          ) : (
            <div className="crm-actions">
              <button
                onClick={() => {
                  setEdit(row.id);
                  setForm({ ...blankContact, ...row });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Editar
              </button>
              <button
                onClick={async () => {
                  if (
                    window.confirm("Anonimizar permanentemente este cadastro?")
                  )
                    await send(`${BASE}/contacts/${row.id}/anonymize`, {
                      confirmed: true,
                    });
                }}
              >
                Anonimizar
              </button>
            </div>
          )
        }
      />
      <Pagination {...r} onPage={r.setPage} />
    </>
  );
}
function CasesArea({ csrf, role }) {
  const r = useRecords(`${BASE}/cases`, true),
    { send, error, message } = usePost(csrf, r.load),
    [form, setForm] = useState({
      ...blankCase,
      kind: role === "voluntariado" ? "voluntariado" : "promessa",
    }),
    [edit, setEdit] = useState(null);
  const set = (k, v) => setForm((a) => ({ ...a, [k]: v }));
  const types =
    role === "voluntariado"
      ? { voluntariado: caseKinds.voluntariado }
      : caseKinds;
  async function submit(e) {
    e.preventDefault();
    const data = {
      ...form,
      amount_cents:
        form.amount === "" ? null : Math.round(Number(form.amount) * 100),
    };
    const ok = await send(
      `${BASE}/cases${edit ? "/" + edit : ""}`,
      data,
      edit ? "PUT" : "POST",
    );
    if (ok) {
      setEdit(null);
      setForm({
        ...blankCase,
        kind: role === "voluntariado" ? "voluntariado" : "promessa",
      });
    }
  }
  return (
    <>
      <h1>Fluxos, compromissos e atividades</h1>
      <p>
        Registre promessas, recorrência, atendimentos, horas de voluntariado,
        patrocínios e rifas. Valores prometidos{" "}
        <strong>não entram no caixa</strong>. Cadastre o recebimento efetivo no
        financeiro, com comprovante.
      </p>
      <form className="crm-editor" onSubmit={submit}>
        <h2>{edit ? "Editar atividade" : "Nova atividade"}</h2>
        <div className="crm-input-grid">
          <Field
            label="Tipo de atividade"
            value={form.kind}
            onChange={(v) => setForm({ ...form, kind: v, status: "novo" })}
          >
            {Object.entries(types).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Field>
          <Field
            label="Descrição / título"
            required
            value={form.title}
            onChange={(v) => set("title", v)}
          />
          <Field
            label="ID do cadastro relacionado (opcional)"
            type="number"
            value={form.contact_id}
            onChange={(v) => set("contact_id", v)}
          />
          <ProjectField
            value={form.project_name}
            onChange={(v) => set("project_name", v)}
          />
          <Field
            label="Campanha"
            value={form.campaign_name}
            onChange={(v) => set("campaign_name", v)}
          />
          <Field
            label="Etapa atual"
            value={form.status}
            onChange={(v) => set("status", v)}
          >
            {[...new Set(["novo", ...(statuses[form.kind] || [])])].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Field>
          <Field
            label="Valor prometido / patrocínio (R$)"
            value={form.amount}
            type="number"
            step="0.01"
            onChange={(v) => set("amount", v)}
          />
          <Field
            label="Comprador da rifa (quando aplicável)"
            value={form.buyer_name}
            onChange={(v) => set("buyer_name", v)}
          />
          <Field
            label="Números da rifa vendidos"
            value={form.raffle_numbers}
            onChange={(v) => set("raffle_numbers", v)}
          />
          <Field
            label="Contrapartida da parceria"
            textarea
            value={form.counterpart}
            onChange={(v) => set("counterpart", v)}
          />
          <Field
            label="Forma de pagamento informada"
            value={form.payment_method}
            onChange={(v) => set("payment_method", v)}
          />
          <Field
            label="Periodicidade"
            value={form.periodicity}
            onChange={(v) => set("periodicity", v)}
          >
            <option value="">Não recorrente</option>
            <option value="mensal">Mensal</option>
            <option value="semanal">Semanal</option>
            <option value="anual">Anual</option>
          </Field>
          <Field
            label="Data da atividade"
            type="date"
            value={form.event_date}
            onChange={(v) => set("event_date", v)}
          />
          <Field
            label="Próxima ação / cobrança"
            type="date"
            value={form.next_date}
            onChange={(v) => set("next_date", v)}
          />
          <Field
            label="Horas de voluntariado"
            type="number"
            step="0.25"
            value={form.hours}
            onChange={(v) => set("hours", v)}
          />
          <Field
            label="Pessoas beneficiadas"
            type="number"
            value={form.people_reached}
            onChange={(v) => set("people_reached", v)}
          />
          <Field
            label="Recibo, contrato ou referência"
            value={form.evidence_reference}
            onChange={(v) => set("evidence_reference", v)}
          />
          <Field
            label="Observações"
            textarea
            value={form.notes}
            onChange={(v) => set("notes", v)}
          />
        </div>
        <div className="crm-actions">
          <button type="submit" className="button button-primary">
            Salvar atividade
          </button>
          {edit && (
            <button
              type="button"
              onClick={() => {
                setEdit(null);
                setForm(blankCase);
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      <Notes error={error || r.error} message={message} />
      <h2>Atividades registradas</h2>
      <DataTable
        items={r.items}
        columns={[
          { key: "kind", label: "Tipo", format: (v) => caseKinds[v] },
          { key: "title", label: "Descrição" },
          { key: "status", label: "Etapa" },
          { key: "project_name", label: "Projeto" },
          { key: "amount_cents", label: "Valor previsto", format: money },
          { key: "next_date", label: "Próxima ação" },
        ]}
        action={(row) => (
          <button
            type="button"
            onClick={() => {
              setEdit(row.id);
              setForm({
                ...blankCase,
                ...row,
                amount:
                  row.amount_cents == null
                    ? ""
                    : (Number(row.amount_cents) / 100).toFixed(2),
              });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Editar
          </button>
        )}
      />
      <Pagination {...r} onPage={r.setPage} />
    </>
  );
}
function StockArea({ csrf }) {
  const r = useRecords(`${BASE}/stock`, true),
    { send, error, message } = usePost(csrf, r.load),
    [form, setForm] = useState(blankItem),
    [edit, setEdit] = useState(null);
  const set = (k, v) => setForm((a) => ({ ...a, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    const ok = await send(
      `${BASE}/stock${edit ? "/" + edit : ""}`,
      form,
      edit ? "PUT" : "POST",
    );
    if (ok) {
      setEdit(null);
      setForm(blankItem);
    }
  }
  return (
    <>
      <h1>Estoque e produtos</h1>
      <p>
        Cadastre alimentos, roupas, cobertores, itens de enxoval, água ou ração.
        A quantidade disponível é calculada pelas entradas e entregas
        registradas.
      </p>
      <form className="crm-editor" onSubmit={submit}>
        <h2>{edit ? "Editar produto" : "Cadastrar produto"}</h2>
        <div className="crm-input-grid">
          <Field
            label="Produto"
            required
            value={form.name}
            onChange={(v) => set("name", v)}
          />
          <Field
            label="Categoria"
            value={form.category}
            onChange={(v) => set("category", v)}
          >
            <option value="alimento">Alimentos</option>
            <option value="roupa_cobertor">Roupas e cobertores</option>
            <option value="enxoval">Enxoval</option>
            <option value="agua_racao">Água e ração</option>
            <option value="outro">Outros</option>
          </Field>
          <Field
            label="Unidade (unidade, kg, pacote...)"
            required
            value={form.unit}
            onChange={(v) => set("unit", v)}
          />
          <Field
            label="Estoque mínimo"
            type="number"
            step="0.001"
            value={form.min_quantity}
            onChange={(v) => set("min_quantity", v)}
          />
          <Field
            label="Local de armazenamento"
            value={form.storage_location}
            onChange={(v) => set("storage_location", v)}
          />
        </div>
        <div className="crm-actions">
          <button className="button button-primary" type="submit">
            Salvar produto
          </button>
          {edit && (
            <button
              type="button"
              onClick={() => {
                setEdit(null);
                setForm(blankItem);
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      <Notes error={error || r.error} message={message} />
      <h2>Produtos cadastrados</h2>
      <DataTable
        items={r.items}
        columns={[
          { key: "name", label: "Produto" },
          { key: "category", label: "Categoria" },
          {
            key: "balance",
            label: "Saldo",
            format: (v, row) => `${Number(v)} ${row.unit}`,
          },
          { key: "min_quantity", label: "Estoque mínimo" },
          { key: "storage_location", label: "Local" },
        ]}
        action={(row) => (
          <button
            type="button"
            onClick={() => {
              setEdit(row.id);
              setForm(row);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Editar
          </button>
        )}
      />
      <Pagination {...r} onPage={r.setPage} />
    </>
  );
}
function EntryArea({ csrf }) {
  const stock = useRecords(`${BASE}/stock`, true),
    mov = useRecords(`${BASE}/movements`, true),
    { send, error, message } = usePost(csrf, async () => {
      await mov.load();
      await stock.load();
    }),
    [form, setForm] = useState(blankEntry);
  const set = (k, v) => setForm((a) => ({ ...a, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    if (await send(`${BASE}/movements`, form))
      setForm({ ...blankEntry, occurred_on: today() });
  }
  return (
    <>
      <h1>Recebimento de produtos</h1>
      <p>
        Cada entrada registra a procedência, quantidade, lote, validade e
        destino reservado, quando aplicável. Para dinheiro, use a seção
        Financeiro.
      </p>
      <form className="crm-editor" onSubmit={submit}>
        <h2>Registrar doação de produtos</h2>
        <div className="crm-input-grid">
          <Field
            label="Produto"
            value={form.item_id}
            onChange={(v) => set("item_id", v)}
            required
          >
            <option value="">Escolha um produto</option>
            {stock.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} · {i.unit}
              </option>
            ))}
          </Field>
          <Field
            label="Quantidade"
            type="number"
            step="0.001"
            value={form.quantity}
            onChange={(v) => set("quantity", v)}
            required
          />
          <Field
            label="Data do recebimento"
            type="date"
            value={form.occurred_on}
            onChange={(v) => set("occurred_on", v)}
            required
          />
          <Field
            label="ID do doador de produtos"
            type="number"
            value={form.contact_id}
            onChange={(v) => set("contact_id", v)}
          />
          <ProjectField
            value={form.project_name}
            onChange={(v) => set("project_name", v)}
          />
          <Field
            label="Campanha que gerou a entrada"
            value={form.campaign_name}
            onChange={(v) => set("campaign_name", v)}
          />
          <Field
            label="Tamanho / numeração (roupas e enxoval)"
            value={form.item_size}
            onChange={(v) => set("item_size", v)}
          />
          <Field
            label="Estado de conservação"
            value={form.conservation}
            onChange={(v) => set("conservation", v)}
          />
          <Field
            label="Lote"
            value={form.lot}
            onChange={(v) => set("lot", v)}
          />
          <Field
            label="Validade"
            type="date"
            value={form.expires_on}
            onChange={(v) => set("expires_on", v)}
          />
          <Field
            label="Origem da doação"
            value={form.donation_origin}
            onChange={(v) => set("donation_origin", v)}
          />
          <Field
            label="Restrição de uso"
            value={form.restricted_use}
            onChange={(v) => set("restricted_use", v)}
          />
          <Field
            label="Recibo / termo / comprovante"
            value={form.evidence_reference}
            onChange={(v) => set("evidence_reference", v)}
          />
        </div>
        <button className="button button-primary" type="submit">
          Registrar recebimento
        </button>
      </form>
      <Notes error={error || stock.error || mov.error} message={message} />
      <h2>Últimas movimentações</h2>
      <DataTable
        items={mov.items}
        columns={[
          { key: "occurred_on", label: "Data" },
          {
            key: "item_id",
            label: "Produto",
            format: (id) =>
              stock.items.find((x) => x.id === id)?.name || `#${id}`,
          },
          { key: "kind", label: "Tipo" },
          { key: "quantity", label: "Quantidade" },
          { key: "lot", label: "Lote" },
          { key: "expires_on", label: "Validade" },
        ]}
      />
      <Pagination {...mov} onPage={mov.setPage} />
    </>
  );
}
function DeliveriesArea({ csrf }) {
  const stock = useRecords(`${BASE}/stock`, true),
    r = useRecords(`${BASE}/deliveries`, true),
    { send, error, message } = usePost(csrf, async () => {
      await r.load();
      await stock.load();
    }),
    [form, setForm] = useState(blankDelivery);
  const set = (k, v) => setForm((a) => ({ ...a, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    const ok = await send(`${BASE}/deliveries`, form);
    if (ok) setForm({ ...blankDelivery, delivered_on: today() });
  }
  function setLine(index, k, v) {
    set(
      "items",
      form.items.map((x, i) => (i === index ? { ...x, [k]: v } : x)),
    );
  }
  return (
    <>
      <h1>Distribuição e atendimentos</h1>
      <p>
        Registre local, data, projeto, responsável e pessoas beneficiadas. A
        entrega dá baixa no estoque automaticamente. Fotos só podem ser usadas
        com autorização adequada.
      </p>
      <form className="crm-editor" onSubmit={submit}>
        <h2>Nova entrega</h2>
        <div className="crm-input-grid">
          <ProjectField
            value={form.project_name}
            onChange={(v) => set("project_name", v)}
          />
          <Field
            label="Data da entrega"
            type="date"
            required
            value={form.delivered_on}
            onChange={(v) => set("delivered_on", v)}
          />
          <Field
            label="Local"
            required
            value={form.location}
            onChange={(v) => set("location", v)}
          />
          <Field
            label="Voluntário responsável"
            required
            value={form.responsible}
            onChange={(v) => set("responsible", v)}
          />
          <Field
            label="ID da família / beneficiário (opcional)"
            type="number"
            value={form.beneficiary_id}
            onChange={(v) => set("beneficiary_id", v)}
          />
          <Field
            label="Pessoas beneficiadas"
            type="number"
            value={form.people_reached}
            onChange={(v) => set("people_reached", v)}
          />
          <Field
            label="Comprovante da ação"
            value={form.evidence_reference}
            onChange={(v) => set("evidence_reference", v)}
          />
          <Field
            label="Referência de autorização de imagem"
            value={form.image_authorization_reference}
            onChange={(v) => set("image_authorization_reference", v)}
          />
          <Field
            label="Observações / acompanhamento"
            textarea
            value={form.notes}
            onChange={(v) => set("notes", v)}
          />
        </div>
        <h3>Produtos entregues</h3>
        {form.items.map((line, i) => (
          <div className="crm-delivery-line" key={i}>
            <Field
              label={`Produto ${i + 1}`}
              value={line.item_id}
              onChange={(v) => setLine(i, "item_id", v)}
              required
            >
              <option value="">Selecione</option>
              {stock.items.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name} · saldo {Number(x.balance)} {x.unit}
                </option>
              ))}
            </Field>
            <Field
              label="Quantidade"
              type="number"
              step="0.001"
              value={line.quantity}
              onChange={(v) => setLine(i, "quantity", v)}
              required
            />
            <Field
              label="Lote (se houver)"
              value={line.lot}
              onChange={(v) => setLine(i, "lot", v)}
            />
            {form.items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  set(
                    "items",
                    form.items.filter((_, j) => i !== j),
                  )
                }
              >
                Remover
              </button>
            )}
          </div>
        ))}
        <div className="crm-actions">
          <button
            type="button"
            disabled={form.items.length >= 30}
            onClick={() =>
              set("items", [
                ...form.items,
                { item_id: "", quantity: "", lot: "" },
              ])
            }
          >
            + Outro produto
          </button>
          <button type="submit" className="button button-primary">
            Registrar entrega e baixar estoque
          </button>
        </div>
      </form>
      <Notes error={error || r.error || stock.error} message={message} />
      <h2>Entregas registradas</h2>
      <DataTable
        items={r.items}
        columns={[
          { key: "delivered_on", label: "Data" },
          { key: "project_name", label: "Projeto" },
          { key: "location", label: "Local" },
          { key: "responsible", label: "Responsável" },
          { key: "people_reached", label: "Pessoas" },
        ]}
      />
      <Pagination {...r} onPage={r.setPage} />
    </>
  );
}
function SummaryArea() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    api(`${BASE}/summary`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  return (
    <>
      <h1>CRM integrado da ONG</h1>
      <p>
        Três controles conectados:{" "}
        <strong>relacionamentos, financeiro e estoque/distribuição.</strong>{" "}
        Indicadores baseados nos registros cadastrados, sem valores fictícios.
      </p>
      <Notes error={error} />
      {!data ? (
        <p>Carregando indicadores...</p>
      ) : (
        <>
          <div className="crm-stats">
            {[
              ["Cadastros operacionais", data.contacts],
              ["Famílias/beneficiários", data.households],
              ["Doadores Pix cadastrados", data.donors?.total],
              ["Novos doadores Pix (30 dias)", data.donors?.new_month],
              ["Doadores Pix inativos (180 dias)", data.donors?.inactive],
              ["Doações prometidas", money(data.promisedCents)],
              ["Pix confirmados (separado)", money(data.confirmedPixCents)],
              ["Entradas manuais conciliadas", money(data.manualIncomingCents)],
              ["Saídas manuais conciliadas", money(data.manualOutgoingCents)],
              ["Saldo financeiro manual", money(data.manualBalanceCents)],
              ["Entregas registradas", data.deliveries],
              ["Pessoas alcançadas", data.peopleReached],
              ["Horas de voluntariado", data.volunteerHours],
            ].map(([k, v]) => (
              <article key={k}>
                <span>{k}</span>
                <strong>{v}</strong>
              </article>
            ))}
          </div>
          <div className="crm-panel-grid">
            <section className="crm-editor">
              <h2>Saldo de produtos</h2>
              <DataTable
                items={data.stock}
                columns={[
                  { key: "name", label: "Produto" },
                  {
                    key: "balance",
                    label: "Disponível",
                    format: (v, r) => `${Number(v)} ${r.unit}`,
                  },
                  {
                    key: "min_quantity",
                    label: "Mínimo",
                    format: (v, r) =>
                      Number(v) > Number(r.balance)
                        ? "⚠ Estoque baixo"
                        : Number(v),
                  },
                ]}
              />
            </section>
            <section className="crm-editor">
              <h2>Impacto por projeto</h2>
              {Object.entries(data.projectReach).length ? (
                Object.entries(data.projectReach).map(([k, v]) => (
                  <p key={k}>
                    <strong>{k}:</strong> {v} pessoas
                  </p>
                ))
              ) : (
                <p>Ainda não há entregas registradas.</p>
              )}
              <h2>Entradas próximas do vencimento</h2>
              <p>Os lotes precisam ser conferidos com a saída efetiva.</p>
              {data.expiring?.length ? (
                data.expiring.map((x, i) => (
                  <p key={i}>
                    Produto #{x.item_id} · {x.quantity} · lote{" "}
                    {x.lot || "não informado"} · validade {x.expires_on}
                  </p>
                ))
              ) : (
                <p>Nenhuma entrada com vencimento nos próximos 30 dias.</p>
              )}
            </section>
          </div>
          <section className="crm-editor">
            <h2>Entradas e saídas mensais, por projeto</h2>
            <DataTable
              items={(data.monthly || []).map((r, i) => ({ ...r, id: i }))}
              columns={[
                { key: "period", label: "Mês" },
                { key: "nature", label: "Tipo" },
                { key: "project_name", label: "Projeto" },
                {
                  key: "total_cents",
                  label: "Valor conciliado",
                  format: money,
                },
              ]}
            />
          </section>
          <section className="crm-editor">
            <h2>Despesas por categoria e projeto</h2>
            <DataTable
              items={(data.spending || []).map((r, i) => ({ ...r, id: i }))}
              columns={[
                { key: "category", label: "Categoria" },
                { key: "project_name", label: "Projeto" },
                { key: "total_cents", label: "Valor", format: money },
              ]}
            />
          </section>
          <p className="privacy-warning">{data.note}</p>
          <div className="crm-actions">
            <Link to="/admin/operacoes/financeiro">Financeiro</Link>
            <Link to="/admin/operacoes/relatorios">Relatório financeiro</Link>
            <Link to="/admin/crm">Painel de doações Pix</Link>
          </div>
        </>
      )}
    </>
  );
}
function AuditArea() {
  const r = useRecords(`${BASE}/audit`, true);
  return (
    <>
      <h1>Histórico de alterações</h1>
      <p>
        Registros de criação e alteração dos novos módulos do CRM. O histórico
        financeiro anterior continua no livro de lançamentos.
      </p>
      <Notes error={r.error} />
      <DataTable
        items={r.items}
        columns={[
          {
            key: "happened_at",
            label: "Data",
            format: (v) => new Date(v).toLocaleString("pt-BR"),
          },
          { key: "module", label: "Módulo" },
          { key: "record_id", label: "Registro" },
          { key: "event", label: "Ação" },
          { key: "actor_id", label: "Usuário ID" },
        ]}
      />
      <Pagination {...r} onPage={r.setPage} />
    </>
  );
}
export default function AdminIntegratedCrmPage() {
  const { section = "resumo" } = useParams(),
    navigate = useNavigate(),
    [session, setSession] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    api("/auth/me")
      .then((d) => {
        if (!live) return;
        if (d.user.mustChangePassword) {
          navigate("/admin", { replace: true });
          return;
        }
        setSession(d);
      })
      .catch(() => navigate("/admin/login", { replace: true }))
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [navigate]);
  const active = tabs.find((t) => t.slug === section);
  useEffect(() => {
    if (session && (!active || !active.roles.includes(session.user.role)))
      navigate("/admin", { replace: true });
  }, [session, active, navigate]);
  if (
    loading ||
    !session ||
    !active ||
    !active.roles.includes(session.user.role)
  )
    return (
      <main id="conteudo" className="page-container">
        Verificando permissões...
      </main>
    );
  const user = session.user;
  return (
    <main id="conteudo" className="crm-main">
      <div className="crm-frame">
        <aside className="crm-sidebar">
          <p className="crm-brand">SOLIDÁRIOS DO AMOR</p>
          <p className="crm-identity">
            {user.name} · {user.role}
          </p>
          <nav aria-label="Menu do CRM integrado">
            {tabs
              .filter((t) => t.roles.includes(user.role))
              .map((t) => (
                <Link
                  key={t.slug}
                  to={`/admin/crm/${t.slug}`}
                  aria-current={section === t.slug ? "page" : undefined}
                >
                  <t.icon size={17} /> {t.name}
                </Link>
              ))}
            {["admin", "gestor", "financeiro"].includes(user.role) && (
              <Link to="/admin/operacoes/financeiro">
                <Wallet size={17} /> Financeiro
              </Link>
            )}
            {["admin", "gestor"].includes(user.role) && (
              <Link to="/admin/operacoes/voluntarios">Voluntários</Link>
            )}
            {["admin", "gestor"].includes(user.role) && (
              <Link to="/admin/operacoes/campanhas">Campanhas e rifas</Link>
            )}
          </nav>
          <AdminWhatsAppShortcut compact />
          <Link to="/admin" className="crm-back">
            Voltar ao painel
          </Link>
        </aside>
        <section className="crm-body">
          {section === "resumo" && <SummaryArea />}
          {section === "cadastros" && <ContactArea csrf={session.csrfToken} />}
          {section === "atividades" && (
            <CasesArea csrf={session.csrfToken} role={user.role} />
          )}
          {section === "estoque" && <StockArea csrf={session.csrfToken} />}
          {section === "entradas" && <EntryArea csrf={session.csrfToken} />}
          {section === "entregas" && (
            <DeliveriesArea csrf={session.csrfToken} />
          )}
          {section === "auditoria" && <AuditArea />}
        </section>
      </div>
    </main>
  );
}
