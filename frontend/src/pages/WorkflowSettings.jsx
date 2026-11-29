import { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";
import api from "../services/api";
import { AlertBanner, PageHeader } from "../components/ui/SaaSPrimitives";
import "../styles/DashboardHome.css";
import "../styles/AdminDashboardHome.css";
import "../styles/VerificationWorkflow.css";

const emptyRule = {
  minimumScore: "0",
  maximumScore: "100",
  minimumAmount: "0",
  maximumAmount: "",
  priority: "NORMAL",
};

function formatAmount(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export default function WorkflowSettings() {
  const [form, setForm] = useState({
    fieldDays: 5,
    districtDays: 5,
    financeDays: 5,
    scanMinutes: 60,
  });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [rules, setRules] = useState([]);
  const [ruleForm, setRuleForm] = useState(emptyRule);
  const [editingRule, setEditingRule] = useState(null);
  const [rulesLoading, setRulesLoading] = useState(true);
  const [rulesSaving, setRulesSaving] = useState(false);

  const loadRules = useCallback(async () => {
    setRulesLoading(true);
    try {
      const { data } = await api.get("/verification/routing-rules");
      setRules(Array.isArray(data) ? data : []);
    } catch {
      setError((prev) => prev || "Could not load workflow routing rules.");
    } finally {
      setRulesLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get("/workflow/deadlines")
      .then(({ data }) => {
        setForm({
          fieldDays: data.fieldDays ?? 5,
          districtDays: data.districtDays ?? 5,
          financeDays: data.financeDays ?? 5,
          scanMinutes: data.scanMinutes ?? 60,
        });
      })
      .catch(() => {
        setError("Could not load current workflow deadline settings.");
      })
      .finally(() => setLoading(false));

    loadRules();
  }, [loadRules]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: Number(e.target.value) });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus("");
    setError("");
    setSaving(true);

    try {
      const { data } = await api.put("/workflow/deadlines", form);
      setForm({
        fieldDays: data.fieldDays ?? form.fieldDays,
        districtDays: data.districtDays ?? form.districtDays,
        financeDays: data.financeDays ?? form.financeDays,
        scanMinutes: data.scanMinutes ?? form.scanMinutes,
      });
      setStatus("Workflow deadline settings saved successfully.");
      setTimeout(() => setStatus(""), 4000);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save workflow settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRuleSave = async (e) => {
    e.preventDefault();
    setStatus("");
    setError("");
    setRulesSaving(true);

    try {
      const payload = {
        ...ruleForm,
        minimumScore: Number(ruleForm.minimumScore),
        maximumScore: Number(ruleForm.maximumScore),
        minimumAmount: Number(ruleForm.minimumAmount),
        maximumAmount:
          ruleForm.maximumAmount === "" ? null : Number(ruleForm.maximumAmount),
      };

      if (editingRule) {
        await api.put(`/verification/routing-rules/${editingRule.id}`, payload);
      } else {
        await api.post("/verification/routing-rules", payload);
      }

      setRuleForm(emptyRule);
      setEditingRule(null);
      setStatus(
        editingRule
          ? "Workflow routing rule updated."
          : "Workflow routing rule saved."
      );
      setTimeout(() => setStatus(""), 4000);
      await loadRules();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save routing rule."
      );
    } finally {
      setRulesSaving(false);
    }
  };

  const handleRuleDelete = async (ruleId) => {
    if (
      !window.confirm(
        "Delete this routing rule? Existing applications will retain their priority."
      )
    ) {
      return;
    }

    setStatus("");
    setError("");
    setRulesSaving(true);

    try {
      await api.delete(`/verification/routing-rules/${ruleId}`);
      setStatus("Routing rule deleted successfully.");
      setTimeout(() => setStatus(""), 4000);
      await loadRules();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete routing rule."
      );
    } finally {
      setRulesSaving(false);
    }
  };

  const fields = [
    {
      name: "fieldDays",
      label: "Stage 1: Field Officer Deadline (days)",
      help: "Max allowed days for initial field verification before escalation.",
      max: 365,
    },
    {
      name: "districtDays",
      label: "Stage 2: District Officer Deadline (days)",
      help: "Max allowed days for district-level review and quota check.",
      max: 365,
    },
    {
      name: "financeDays",
      label: "Stage 3: Finance Officer Deadline (days)",
      help: "Max allowed days for finance officer approval and fund authorization.",
      max: 365,
    },
    {
      name: "scanMinutes",
      label: "Overdue Escalation Scan Interval (minutes)",
      help: "Background schedule cadence to detect and flag stalled applications.",
      max: 1440,
    },
  ];

  return (
    <div className="saas-page" style={{ maxWidth: "1080px" }}>
      <PageHeader
        eyebrow="Workflow Automation"
        title="Workflow Settings & Deadlines"
        subtitle="Configure turn-around SLAs, escalation timers, and queue-priority routing rules across Field, District, and Finance verification stages."
      />

      <AlertBanner type="success" message={status} onClose={() => setStatus("")} />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      <div className="saas-panel">
        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ margin: "0 0 6px", fontSize: "1.15rem" }}>
            Verification Stage Deadlines
          </h3>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
            Deadlines apply when a new verification task is routed to an officer.
            Applications exceeding these intervals are automatically marked as ESCALATED.
          </p>
        </div>

        {loading ? (
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
            Loading configuration...
          </p>
        ) : (
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            {fields.map(({ name, label, help, max }) => (
              <div key={name} className="admin-form-group">
                <label className="admin-form-label" htmlFor={name}>
                  {label}
                </label>
                <input
                  id={name}
                  name={name}
                  type="number"
                  min="1"
                  max={max}
                  required
                  className="admin-form-input"
                  style={{ maxWidth: "200px" }}
                  value={form[name] ?? 5}
                  onChange={handleChange}
                />
                <span className="admin-form-help">{help}</span>
              </div>
            ))}

            <div style={{ marginTop: "12px" }}>
              <button
                type="submit"
                className="admin-dash-btn admin-dash-btn--primary"
                disabled={saving}
              >
                <Save size={15} />
                {saving ? "Saving settings..." : "Save Deadline Settings"}
              </button>
            </div>
          </form>
        )}
      </div>

      <section className="verification-admin-panel">
        <h3>Workflow Routing Rules</h3>
        <p>
          Every application follows Field verification → District review →
          Finance final approval. Configure score and grant-amount ranges to
          determine queue priority.
        </p>

        <form className="verification-form-grid" onSubmit={handleRuleSave}>
          <label>
            Minimum Score (0–100) <span className="required">*</span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              required
              value={ruleForm.minimumScore}
              onChange={(e) =>
                setRuleForm({ ...ruleForm, minimumScore: e.target.value })
              }
            />
          </label>

          <label>
            Maximum Score (0–100) <span className="required">*</span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              required
              value={ruleForm.maximumScore}
              onChange={(e) =>
                setRuleForm({ ...ruleForm, maximumScore: e.target.value })
              }
            />
          </label>

          <label>
            Minimum Grant Amount (₹) <span className="required">*</span>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={ruleForm.minimumAmount}
              onChange={(e) =>
                setRuleForm({ ...ruleForm, minimumAmount: e.target.value })
              }
            />
          </label>

          <label>
            Maximum Grant Amount (₹ optional)
            <input
              type="number"
              min="0"
              step="0.01"
              value={ruleForm.maximumAmount}
              onChange={(e) =>
                setRuleForm({ ...ruleForm, maximumAmount: e.target.value })
              }
              placeholder="Leave blank for no upper limit"
            />
          </label>

          <label>
            Queue Priority <span className="required">*</span>
            <select
              value={ruleForm.priority}
              onChange={(e) =>
                setRuleForm({ ...ruleForm, priority: e.target.value })
              }
            >
              <option value="NORMAL">Normal</option>
              <option value="PRIORITY">Priority</option>
              <option value="URGENT">Urgent</option>
            </select>
          </label>

          <div className="verification-form-grid__actions">
            <button
              className="verification-button verification-button--primary"
              type="submit"
              disabled={rulesSaving}
            >
              {editingRule ? "Update Routing Rule" : "Add Routing Rule"}
            </button>

            {editingRule && (
              <button
                className="verification-button"
                type="button"
                onClick={() => {
                  setEditingRule(null);
                  setRuleForm(emptyRule);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {rulesLoading ? (
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
            Loading routing rules...
          </p>
        ) : (
          <div className="verification-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Score Range</th>
                  <th>Grant Amount Range</th>
                  <th>Priority</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id}>
                    <td>
                      {rule.minimumScore} – {rule.maximumScore}%
                    </td>
                    <td>
                      {formatAmount(rule.minimumAmount)} –{" "}
                      {rule.maximumAmount == null
                        ? "No upper limit"
                        : formatAmount(rule.maximumAmount)}
                    </td>
                    <td>
                      <span
                        className={`verification-tag verification-tag--${(rule.priority || "NORMAL").toLowerCase()}`}
                      >
                        {rule.priority}
                      </span>
                    </td>
                    <td>
                      <button
                        className="verification-button"
                        type="button"
                        onClick={() => {
                          setEditingRule(rule);
                          setRuleForm({
                            minimumScore: String(rule.minimumScore),
                            maximumScore: String(rule.maximumScore),
                            minimumAmount: String(rule.minimumAmount),
                            maximumAmount:
                              rule.maximumAmount == null
                                ? ""
                                : String(rule.maximumAmount),
                            priority: rule.priority,
                          });
                        }}
                      >
                        Edit
                      </button>{" "}
                      <button
                        className="verification-button"
                        type="button"
                        disabled={rulesSaving}
                        onClick={() => handleRuleDelete(rule.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {rules.length === 0 && (
                  <tr>
                    <td colSpan="4">
                      No custom routing rules configured. Applications default
                      to NORMAL priority and still follow all three review stages.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
