"use client";

import { FormEvent, useEffect, useState } from "react";

type Field = {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  options?: string[];
  placeholder?: string;
};

const today = new Date().toISOString().slice(0, 10);

const forms: Record<
  string,
  { title: string; description: string; fields: Field[] }
> = {
  daily: {
    title: "Daily Work Log",
    description: "Record your work, progress, blockers and next steps.",
    fields: [
      { name: "date", label: "Date", type: "date", required: true },
      {
        name: "person",
        label: "Person",
        required: true,
        options: [
          "Arjun Sawant",
          "Calvin Dsouza",
          "Arsalaan Patel",
          "Ayush Pawar",
          "Lavanya Kammar",
          "Kartik Lonandkar",
        ],
      },
      { name: "taskId", label: "Task ID", required: true, placeholder: "e.g. SWA-001" },
      { name: "whatDid", label: "What I did today", type: "textarea", required: true },
      { name: "hours", label: "Hours spent", type: "number", required: true, placeholder: "e.g. 4" },
      {
        name: "status",
        label: "Status today",
        required: true,
        options: ["Not Started", "In Progress", "In Review", "Blocked", "Done"],
      },
      { name: "blocker", label: "Blocker / help needed", type: "textarea" },
      {
        name: "founderHelp",
        label: "Needs Lead help?",
        options: ["Yes", "No"],
      },
      { name: "evidence", label: "Evidence / link", placeholder: "https://..." },
      { name: "learning", label: "What I learned today", type: "textarea" },
      { name: "nextStep", label: "Next step", type: "textarea" },
    ],
  },

  risk: {
    title: "Risk Register",
    description: "Record and monitor project risks.",
    fields: [
      {
        name: "category",
        label: "Category",
        required: true,
        placeholder: "e.g. Privacy, Clinical safety, Technical",
      },
      { name: "issue", label: "Risk / issue", type: "textarea", required: true },
      {
        name: "likelihood",
        label: "Likelihood (1–5)",
        type: "select",
        required: true,
        options: ["1", "2", "3", "4", "5"],
      },
      {
        name: "impact",
        label: "Impact (1–5)",
        type: "select",
        required: true,
        options: ["1", "2", "3", "4", "5"],
      },
      {
        name: "status",
        label: "Status",
        required: true,
        options: ["Open", "Mitigated", "Accepted", "Closed"],
      },
      { name: "mitigation", label: "Mitigation / response", type: "textarea" },
      { name: "owner", label: "Owner", required: true },
      { name: "reviewDate", label: "Review date", type: "date" },
      { name: "residualRisk", label: "Residual risk", placeholder: "e.g. Low, Medium, High" },
    ],
  },

  finance: {
    title: "Finance Tracker",
    description: "Log expenses, subscriptions and vendor commitments.",
    fields: [
      { name: "category", label: "Category", required: true, placeholder: "e.g. Software, Hosting" },
      { name: "vendor", label: "Vendor / service", required: true },
      { name: "description", label: "Description", required: true, type: "textarea" },
      { name: "amount", label: "Amount (₹)", type: "number", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      {
        name: "recurring",
        label: "Recurring?",
        options: ["No", "Monthly", "Annual", "Usage-based"],
      },
      { name: "budgetCategory", label: "Budget category" },
      { name: "owner", label: "Owner", required: true },
      {
        name: "paymentStatus",
        label: "Payment status",
        required: true,
        options: ["Planned", "Due", "Paid", "Cancelled"],
      },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
};

export default function TrackerForm({ type }: { type: string }) {
  const config = forms[type];
  const [values, setValues] = useState<Record<string, string>>({
    date: today,
    reviewDate: today,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const [entries, setEntries] = useState<any[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [tab, setTab] = useState<"add" | "view" | "edit">("add");
  const [pickerId, setPickerId] = useState("");

  const canEdit = type === "risk" || type === "finance";

  if (!config) {
    return <p>Form not found.</p>;
  }

  function update(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function loadEntries() {
    setLoadingEntries(true);
    try {
      const response = await fetch(`/api/submit?sheet=${type}`);
      const result = await response.json();
      if (response.ok && result.ok) {
        setEntries(result.rows || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingEntries(false);
    }
  }

  useEffect(() => {
    loadEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  function startEdit(entry: any) {
    setEditingId(entry.id);
    const mapped: Record<string, string> = { date: today, reviewDate: today };
    if (type === "risk") {
      mapped.category = String(entry.category ?? "");
      mapped.issue = String(entry.issue ?? "");
      mapped.likelihood = String(entry.likelihood ?? "");
      mapped.impact = String(entry.impact ?? "");
      mapped.status = String(entry.status ?? "");
      mapped.mitigation = String(entry.mitigation ?? "");
      mapped.owner = String(entry.owner ?? "");
      mapped.reviewDate = entry.reviewDate || today;
      mapped.residualRisk = String(entry.residualRisk ?? "");
    } else if (type === "finance") {
      mapped.category = String(entry.category ?? "");
      mapped.vendor = String(entry.vendor ?? "");
      mapped.description = String(entry.description ?? "");
      mapped.amount = String(entry.amount ?? "");
      mapped.date = entry.date || today;
      mapped.recurring = String(entry.recurring ?? "No");
      mapped.budgetCategory = String(entry.budgetCategory ?? "");
      mapped.owner = String(entry.owner ?? "");
      mapped.paymentStatus = String(entry.paymentStatus ?? "");
      mapped.notes = String(entry.notes ?? "");
    }
    setValues(mapped);
    setMessage("");
    setSuccess(false);
    setTab("edit");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: type, action: "delete", id: deleteTarget }),
      });
      const r = await res.json();
      if (!res.ok || !r.ok) throw new Error(r.message || "Delete failed.");
      setMessage("Entry deleted successfully.");
      setSuccess(true);
      setDeleteTarget(null);
      loadEntries();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Delete failed.");
      setSuccess(false);
    } finally {
      setDeleting(false);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setValues({ date: today, reviewDate: today });
    setMessage("");
    setSuccess(false);
    setTab("add");
  }

  function loadForEdit() {
    const entry = entries.find((e) => String(e.id) === String(pickerId));
    if (entry) startEdit(entry);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const payload: Record<string, any> = { form: type, ...values };
      if (editingId && tab === "edit") {
        payload.action = "update";
        payload.id = editingId;
      }

      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.message || "Submission failed.");
      }

      setSuccess(true);
      setMessage(
        editingId && tab === "edit"
          ? "Entry updated successfully."
          : `Saved successfully${result.row ? " in row " + result.row : ""}.`
      );
      if (tab === "edit") {
        setEditingId(null);
        setValues({ date: today, reviewDate: today });
        setTab("add");
      } else {
        setValues({ date: today, reviewDate: today });
      }
      loadEntries();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to submit."
      );
    } finally {
      setLoading(false);
    }
  }

  const columns =
    entries.length > 0 ? Object.keys(entries[0]).filter((k) => k !== "id") : [];

  const tabs: { key: "add" | "view" | "edit"; label: string }[] = [
    { key: "add", label: "Add entry" },
    { key: "view", label: "View entries" },
  ];
  if (canEdit) tabs.push({ key: "edit", label: "Modify entry" });

  return (
    <>
    <div className="panel">
      <div className="panel__header">
        <div>
          <h2 className="panel__title">{config.title}</h2>
          <p className="panel__subtitle">{config.description}</p>
        </div>
      </div>

      {/* Tab bar */}
      <div
        style={{
          display: "flex",
          gap: 4,
          padding: "12px 20px 0",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            style={{
              padding: "10px 16px",
              border: 0,
              borderBottom: tab === t.key ? "2px solid var(--accent)" : "2px solid transparent",
              background: "transparent",
              color: tab === t.key ? "var(--accent)" : "var(--muted)",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              marginBottom: -1,
            }}
          >
            {t.label}
            {t.key === "edit" && editingId ? ` (${editingId})` : ""}
          </button>
        ))}
      </div>

      <div className="panel__body">
        {/* ADD TAB */}
        {tab === "add" && (
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {config.fields.map((field) => (
                <label className="field" key={field.name}>
                  <span>
                    {field.label}
                    {field.required && <b className="required"> *</b>}
                  </span>

                  {field.options ? (
                    <select
                      required={field.required}
                      value={values[field.name] || ""}
                      onChange={(e) => update(field.name, e.target.value)}
                    >
                      <option value="">Select {field.label}</option>
                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      required={field.required}
                      rows={3}
                      placeholder={field.placeholder || ""}
                      value={values[field.name] || ""}
                      onChange={(e) => update(field.name, e.target.value)}
                    />
                  ) : (
                    <input
                      type={field.type || "text"}
                      required={field.required}
                      min={field.type === "number" ? 0 : undefined}
                      max={field.name === "hours" ? 24 : undefined}
                      step={field.name === "hours" ? "0.25" : "any"}
                      placeholder={field.placeholder || ""}
                      value={values[field.name] || ""}
                      onChange={(e) => update(field.name, e.target.value)}
                    />
                  )}
                </label>
              ))}
            </div>

            {message && (
              <p className={success ? "success-message" : "error-message"}>
                {message}
              </p>
            )}

            <div className="form-actions">
              <button className="submit-button" disabled={loading}>
                {loading ? "Saving..." : "Submit entry"}
              </button>
            </div>
          </form>
        )}

        {/* VIEW TAB */}
        {tab === "view" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ color: "var(--muted)", fontSize: 13 }}>
                {loadingEntries
                  ? "Loading..."
                  : `${entries.length} record${entries.length === 1 ? "" : "s"}`}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={loadEntries}
                disabled={loadingEntries}
              >
                {loadingEntries ? <span className="spinner" /> : "Refresh"}
              </button>
            </div>

            {loadingEntries ? (
              <div className="empty-state">
                <div className="spinner" />
              </div>
            ) : entries.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__title">No entries yet</div>
                <div>Submit the form to create your first record.</div>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      {columns.map((key) => (
                        <th key={key}>{key}</th>
                      ))}
                      {canEdit && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.id ?? JSON.stringify(entry)}>
                        {columns.map((key) => (
                          <td key={key}>{String(entry[key] ?? "")}</td>
                        ))}
                        {canEdit && (
                          <td style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn--sm btn--primary"
                              onClick={() => startEdit(entry)}
                              title="Edit"
                              aria-label="Edit"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="btn btn--sm"
                              style={{ borderColor: "var(--danger)", color: "var(--danger)", padding: "5px 8px" }}
                              onClick={() => setDeleteTarget(entry.id)}
                              title="Delete"
                              aria-label="Delete"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6M14 11v6" />
                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                              </svg>
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* EDIT TAB */}
        {tab === "edit" && (
          <div>
            {!canEdit ? (
              <div className="empty-state">
                <div className="empty-state__title">Editing not available</div>
                <div>This tracker does not support editing.</div>
              </div>
            ) : !editingId ? (
              <div>
                <p style={{ color: "var(--muted)", marginBottom: 12 }}>
                  Select an entry to modify.
                </p>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <select
                    value={pickerId}
                    onChange={(e) => setPickerId(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: 200,
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      padding: "10px 12px",
                      background: "#0a1118",
                      color: "var(--text)",
                      font: "14px DM Sans, sans-serif",
                    }}
                  >
                    <option value="">Select an entry</option>
                    {entries.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.id} — {String(e[columns[0]] ?? "")}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={loadForEdit}
                    disabled={!pickerId}
                  >
                    Load
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 12 }}>
                  <span className="badge badge--editing">Editing {editingId}</span>
                </div>
                <div className="form-grid">
                  {config.fields.map((field) => (
                    <label className="field" key={field.name}>
                      <span>
                        {field.label}
                        {field.required && <b className="required"> *</b>}
                      </span>

                      {field.options ? (
                        <select
                          required={field.required}
                          value={values[field.name] || ""}
                          onChange={(e) => update(field.name, e.target.value)}
                        >
                          <option value="">Select {field.label}</option>
                          {field.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : field.type === "textarea" ? (
                        <textarea
                          required={field.required}
                          rows={3}
                          placeholder={field.placeholder || ""}
                          value={values[field.name] || ""}
                          onChange={(e) => update(field.name, e.target.value)}
                        />
                      ) : (
                        <input
                          type={field.type || "text"}
                          required={field.required}
                          min={field.type === "number" ? 0 : undefined}
                          max={field.name === "hours" ? 24 : undefined}
                          step={field.name === "hours" ? "0.25" : "any"}
                          placeholder={field.placeholder || ""}
                          value={values[field.name] || ""}
                          onChange={(e) => update(field.name, e.target.value)}
                        />
                      )}
                    </label>
                  ))}
                </div>

                {message && (
                  <p className={success ? "success-message" : "error-message"}>
                    {message}
                  </p>
                )}

                <div className="form-actions">
                  <button className="submit-button" disabled={loading}>
                    {loading ? "Saving..." : "Update entry"}
                  </button>
                  <button
                    type="button"
                    className="submit-button"
                    onClick={cancelEdit}
                    style={{ background: "var(--panel-hover)", color: "var(--text)" }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>

    {deleteTarget && (
      <div className="modal-backdrop" onClick={() => !deleting && setDeleteTarget(null)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal__header">
            <h3 className="modal__title">Delete entry</h3>
          </div>
          <div className="modal__body">
            Are you sure you want to delete <strong>{deleteTarget}</strong>? This action cannot be undone.
          </div>
          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--primary"
              style={{ background: "var(--danger)", borderColor: "var(--danger)", color: "#fff" }}
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    )}
  </>
  );
}
