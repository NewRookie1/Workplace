"use client";

import { FormEvent, useState } from "react";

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

  if (!config) {
    return <p>Form not found.</p>;
  }

  function update(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: type, ...values }),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.message || "Submission failed.");
      }

      setSuccess(true);
      setMessage(`Saved successfully in row ${result.row}.`);
      setValues({ date: today, reviewDate: today });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to submit."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-card">
      <div className="form-heading">
        <p className="eyebrow">SWASTHARA / TRACKER</p>
        <h1>{config.title}</h1>
        <p>{config.description}</p>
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

        <button className="submit-button" disabled={loading}>
          {loading ? "Saving..." : "Submit entry"}
        </button>
      </form>
    </section>
  );
}
