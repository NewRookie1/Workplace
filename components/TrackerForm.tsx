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
          "Yukta Sawant",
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setValues({ date: today, reviewDate: today });
    setMessage("");
    setSuccess(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const payload: Record<string, any> = { form: type, ...values };
      if (editingId) {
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
        editingId
          ? "Updated successfully."
          : `Saved successfully in row ${result.row}.`
      );
      setEditingId(null);
      setValues({ date: today, reviewDate: today });
      loadEntries();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to submit."
      );
    } finally {
      setLoading(false);
    }
  }

  const canEdit = type === "risk" || type === "finance";
  const showEntries = true;

  return (
    <section className="form-card">
      <div className="form-heading">
        <p className="eyebrow">SWASTHARA / TRACKER</p>
        <h1>{config.title}</h1>
        <p>{config.description}</p>
        {editingId && (
          <p className="success-message">Editing entry {editingId}</p>
        )}
      </div>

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

        <div style={{ display: "flex", gap: 12 }}>
          <button className="submit-button" disabled={loading} style={{ flex: 1 }}>
            {loading
              ? "Saving..."
              : editingId
              ? "Update entry"
              : "Submit entry"}
          </button>
          {editingId && (
            <button
              type="button"
              className="submit-button"
              onClick={cancelEdit}
              style={{ flex: 1, background: "var(--panel-hover)", color: "var(--text)" }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {showEntries && (
        <div style={{ marginTop: 40 }}>
          <h2 style={{ font: "600 20px Space Grotesk, sans-serif", marginBottom: 12 }}>
            Existing entries
          </h2>
          {loadingEntries ? (
            <p className="error-message" style={{ color: "var(--muted)" }}>
              Loading...
            </p>
          ) : entries.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>No entries yet.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr>
                    {Object.keys(entries[0])
                      .filter((k) => k !== "id")
                      .map((key) => (
                        <th
                          key={key}
                          style={{
                            textAlign: "left",
                            padding: "8px 10px",
                            borderBottom: "1px solid var(--border)",
                            color: "var(--muted)",
                          }}
                        >
                          {key}
                        </th>
                      ))}
                    {canEdit && (
                      <th
                        style={{
                          textAlign: "left",
                          padding: "8px 10px",
                          borderBottom: "1px solid var(--border)",
                          color: "var(--muted)",
                        }}
                      >
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={entry.id}>
                      {Object.keys(entries[0])
                        .filter((k) => k !== "id")
                        .map((key) => (
                          <td
                            key={key}
                            style={{
                              padding: "8px 10px",
                              borderBottom: "1px solid var(--border)",
                              verticalAlign: "top",
                              maxWidth: 260,
                              wordBreak: "break-word",
                            }}
                          >
                            {String(entry[key] ?? "")}
                          </td>
                        ))}
                      {canEdit && (
                        <td
                          style={{
                            padding: "8px 10px",
                            borderBottom: "1px solid var(--border)",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            style={{
                              background: "var(--accent)",
                              color: "#07130f",
                              border: 0,
                              borderRadius: 6,
                              padding: "6px 10px",
                              cursor: "pointer",
                              fontWeight: 700,
                              fontSize: 12,
                            }}
                          >
                            Edit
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
    </section>
  );
}
