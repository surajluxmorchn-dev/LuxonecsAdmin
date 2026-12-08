import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Info,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  createGlobalCommission,
  createVendorCommissionRule,
  deleteVendorCommissionRule,
  fetchAdminVendors,
  fetchCommissionHistory,
  fetchGlobalCommissions,
  fetchVendorCommissionRules,
  updateGlobalCommission,
  updateVendorCommissionRule,
  updateVendorCommissionRuleStatus,
} from "../../../API/adminSettingsApi.js";
import "./commissionsettings.css";

const moneyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatMoney(value) {
  return moneyFormat.format(Number(value) || 0);
}

function formatLakhs(value) {
  return `₹${(Number(value) / 100000).toFixed(1)}L`;
}

function displayDate(value) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function commissionText(rule) {
  return rule.commissionType === "percentage"
    ? `${rule.commissionValue}%`
    : formatMoney(rule.commissionValue);
}

function dateStatus(effectiveDate, status) {
  const today = localDateString();
  if (status === "Scheduled" && effectiveDate < today) return "Overdue";
  if (effectiveDate <= today && status === "Scheduled") return "Completed";
  return status;
}

function validateCommissionValue(type, value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return "Enter a valid commission value greater than zero.";
  }
  if (type === "percentage" && numericValue > 100) {
    return "Percentage commission must be between 0 and 100.";
  }
  return "";
}

function formatApiRate(type, value) {
  if (value == null) return "—";
  return type?.toLowerCase() === "percentage"
    ? `${value}%`
    : formatMoney(value);
}

function mapHistoryRecord(record, vendorById) {
  const effectiveDate = record.newEffectiveFrom || record.oldEffectiveFrom || "";
  const vendor = vendorById.get(record.vendorId);
  const ruleType = record.ruleScope === "GLOBAL" ? "Global" : "Vendor-Specific";
  const modifiedDate = record.changedAt ? String(record.changedAt).slice(0, 10) : "";

  return {
    id: String(record.historyId),
    ruleType,
    vendorOrCategory: ruleType === "Global" ? "All vendors" : vendor?.name || record.vendorId || "—",
    vendorId: record.vendorId || "",
    previousRate: formatApiRate(record.oldCommissionType, record.oldCommissionValue),
    newRate: record.actionType === "DELETE"
      ? "Deleted"
      : formatApiRate(record.newCommissionType, record.newCommissionValue),
    modifiedBy: record.changedBy || "—",
    modifiedDate,
    effectiveDate,
    scheduled: Boolean(effectiveDate && effectiveDate > localDateString()),
    status: effectiveDate && effectiveDate > localDateString()
      ? "Scheduled"
      : String(record.newStatus || record.oldStatus || "Completed")
        .toLowerCase().replace(/^./, (letter) => letter.toUpperCase()),
  };
}

function mapVendorRule(rule, vendorById) {
  const vendor = vendorById.get(rule.vendorId);
  return {
    id: String(rule.ruleId),
    vendorId: rule.vendorId,
    vendorName: vendor?.name || rule.vendorId,
    category: vendor?.category || "",
    appliesTo: rule.appliesTo || "",
    commissionType: String(rule.commissionType || "").toLowerCase(),
    commissionValue: Number(rule.commissionValue),
    effectiveDate: rule.effectiveFrom || "",
    status: String(rule.status || "")
      .toLowerCase().replace(/^./, (letter) => letter.toUpperCase()),
  };
}

function mapGlobalRule(rule) {
  return {
    commissionType: String(rule.commissionType || "").toLowerCase(),
    commissionValue: rule.commissionValue ?? "",
    appliesTo: String(rule.appliesTo || "").toLowerCase(),
    selectedCategories: [],
    selectedProducts: [],
    effectiveFrom: rule.effectiveFrom || "",
  };
}

function emptyCommissionData() {
  return {
    globalRuleId: null,
    globalRuleCount: 0,
    globalRule: {
      commissionType: "percentage",
      commissionValue: "",
      appliesTo: "all",
      selectedCategories: [],
      selectedProducts: [],
      effectiveFrom: "",
    },
    commissionByRuleType: [],
    vendors: [],
    vendorRules: [],
    history: [],
    categories: [],
    products: [],
  };
}

function Modal({ title, onClose, children, className = "" }) {
  return (
    <div
      className="commission-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`commission-modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="commission-modal-header">
          <h2>{title}</h2>
          <button type="button" className="commission-icon-button" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

function CommissionChart({ rows }) {
  const width = 620;
  const height = 250;
  const left = 54;
  const right = 18;
  const top = 18;
  const bottom = 38;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const highest = Math.max(
    1000000,
    ...rows.flatMap((row) => [row.vendorSpecific, row.global]),
  );
  const maxValue = Math.ceil(highest / 1000000 / 10) * 10 * 1000000;
  const x = (index) => left + (rows.length <= 1 ? chartWidth / 2 : (index * chartWidth) / (rows.length - 1));
  const y = (value) => top + chartHeight - (value / maxValue) * chartHeight;
  const vendorPoints = rows.map((row, index) => `${x(index)},${y(row.vendorSpecific)}`).join(" ");
  const globalPoints = rows.map((row, index) => `${x(index)},${y(row.global)}`).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  if (!rows.length) {
    return <p className="commission-empty">No commission records in this date range.</p>;
  }

  return (
    <div className="commission-chart-scroll">
      <svg
        className="commission-line-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Commission earned by vendor-specific rules and global rule"
      >
        {ticks.map((tick) => {
          const value = maxValue * tick;
          const position = y(value);
          return (
            <g key={tick}>
              <line x1={left} x2={width - right} y1={position} y2={position} className="chart-grid-line" />
              <text x={left - 10} y={position + 4} textAnchor="end" className="chart-axis-label">
                {formatLakhs(value).replace("₹", "")}
              </text>
            </g>
          );
        })}
        <line x1={left} x2={left} y1={top} y2={height - bottom} className="chart-axis-line" />
        <line x1={left} x2={width - right} y1={height - bottom} y2={height - bottom} className="chart-axis-line" />
        <polyline points={vendorPoints} className="chart-line chart-line-vendor" />
        <polyline points={globalPoints} className="chart-line chart-line-global" />
        {rows.map((row, index) => (
          <g key={row.date}>
            <text x={x(index)} y={height - 13} textAnchor="middle" className="chart-axis-label">
              {new Date(`${row.date}T00:00:00`).toLocaleDateString("en-IN", { month: "short" })}
            </text>
            <circle className="chart-point chart-point-vendor" cx={x(index)} cy={y(row.vendorSpecific)} r="4">
              <title>{`Vendor-specific rules · ${displayDate(row.date)}: ${formatMoney(row.vendorSpecific)}`}</title>
            </circle>
            <circle className="chart-point chart-point-global" cx={x(index)} cy={y(row.global)} r="4">
              <title>{`Global rule · ${displayDate(row.date)}: ${formatMoney(row.global)}`}</title>
            </circle>
          </g>
        ))}
      </svg>
    </div>
  );
}

function GlobalCommissionForm({ data, onSave, onCancel }) {
  const [form, setForm] = useState(data.globalRule);
  const [error, setError] = useState("");
  const orderAmount = 10000;
  const value = Number(form.commissionValue);
  const previewAmount = form.commissionType === "percentage"
    ? orderAmount * value / 100
    : value;
  const today = localDateString();

  const updateForm = (field, nextValue) => {
    setForm((current) => ({ ...current, [field]: nextValue }));
    setError("");
  };

  const save = (event) => {
    event.preventDefault();
    const valueError = validateCommissionValue(form.commissionType, form.commissionValue);
    if (valueError) {
      setError(valueError);
      return;
    }
    if (!form.effectiveFrom) {
      setError("Choose an effective date.");
      return;
    }
    if (form.appliesTo !== "all") {
      setError("The commission API stores only appliesTo; it cannot save the selected category or product IDs.");
      return;
    }
    if (form.effectiveFrom < today) {
      setError("The effective date cannot be in the past for a new schedule.");
      return;
    }

    const label = commissionText(form);
    if (!window.confirm(`Apply the ${label} global commission rule from ${displayDate(form.effectiveFrom)}?`)) {
      return;
    }
    onSave(form);
  };

  const reset = () => {
    setForm(data.globalRule);
    setError("");
    onCancel();
  };

  return (
    <form className="global-commission-form" onSubmit={save}>
      <h2>Default commission rate</h2>
      <div className="global-form-grid">
        <label>
          <span>Commission type</span>
          <select
            value={form.commissionType}
            onChange={(event) => updateForm("commissionType", event.target.value)}
          >
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed Amount</option>
          </select>
        </label>
        <label>
          <span>Commission value</span>
          <div className="commission-value-input">
            <input
              type="number"
              min="0"
              max={form.commissionType === "percentage" ? "100" : undefined}
              step="0.01"
              required
              value={form.commissionValue}
              onChange={(event) => updateForm("commissionValue", event.target.value)}
            />
            <span>{form.commissionType === "percentage" ? "%" : "₹"}</span>
          </div>
        </label>
        <label>
          <span>Applies to</span>
          <select value={form.appliesTo} onChange={(event) => updateForm("appliesTo", event.target.value)}>
            <option value="" disabled>Select applies-to value</option>
            {!["all", "categories", "products"].includes(form.appliesTo) && form.appliesTo && (
              <option value={form.appliesTo}>{form.appliesTo}</option>
            )}
            <option value="all">All products</option>
            <option value="categories">Specific Categories</option>
            <option value="products">Selected Products</option>
          </select>
        </label>
        <label>
          <span>Effective from</span>
          <span className="commission-date-input">
            <input
              type="date"
              min={today}
              required
              value={form.effectiveFrom}
              onChange={(event) => updateForm("effectiveFrom", event.target.value)}
            />
            <CalendarDays size={18} aria-hidden="true" />
          </span>
        </label>
      </div>

      {form.appliesTo !== "all" && (
        <label className="commission-selection-field">
          <span>{form.appliesTo === "categories" ? "Select categories" : "Select products"}</span>
          <select
            multiple
            value={form.appliesTo === "categories" ? form.selectedCategories : form.selectedProducts}
            onChange={(event) => updateForm(
              form.appliesTo === "categories" ? "selectedCategories" : "selectedProducts",
              [...event.target.selectedOptions].map((option) => option.value),
            )}
          >
            {(form.appliesTo === "categories" ? data.categories : data.products).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <small>Use Ctrl/Cmd to select multiple options.</small>
        </label>
      )}

      <div className="commission-preview" aria-live="polite">
        <strong>Calculation preview</strong>
        <span>Order Amount: {formatMoney(orderAmount)}</span>
        <span>
          Commission Rate: {form.commissionType === "percentage" ? `${Number.isFinite(value) ? value : 0}%` : formatMoney(value)}
        </span>
        <b>Commission Earned: {formatMoney(previewAmount)}</b>
      </div>
      <p className="commission-form-hint">This default applies only when no vendor-specific or category rule exists.</p>
      {error && <p className="commission-error" role="alert"><AlertCircle size={15} />{error}</p>}
      <div className="commission-form-footer">
        <span>Applies to orders placed on or after the effective date.</span>
        <div>
          <button type="button" className="commission-button commission-button-secondary" onClick={reset}>Cancel</button>
          <button type="submit" className="commission-button commission-button-primary">Save Changes</button>
        </div>
      </div>
    </form>
  );
}

function VendorRuleForm({ data, rule, onClose, onSave }) {
  const [form, setForm] = useState(rule || {
    vendorId: "",
    vendorName: "",
    category: "",
    appliesTo: "ALL",
    commissionType: "percentage",
    commissionValue: "",
    effectiveDate: "",
    status: "Active",
  });
  const [error, setError] = useState("");
  const today = localDateString();

  const selectVendor = (vendorId) => {
    const vendor = data.vendors.find((item) => item.id === vendorId);
    setForm((current) => ({
      ...current,
      vendorId,
      vendorName: vendor?.name || "",
      category: vendor?.category || "",
    }));
    setError("");
  };

  const save = (event) => {
    event.preventDefault();
    const valueError = validateCommissionValue(form.commissionType, form.commissionValue);
    if (valueError) {
      setError(valueError);
      return;
    }
    if (!form.vendorId || !form.effectiveDate) {
      setError("Select a vendor and effective date.");
      return;
    }
    if (!rule && form.effectiveDate < today) {
      setError("A new rule cannot have an effective date in the past.");
      return;
    }
    onSave({
      ...form,
      commissionValue: Number(form.commissionValue),
      id: rule?.id || `VR-${Date.now()}`,
    });
  };

  return (
    <Modal title={rule ? "Edit vendor rule" : "Add vendor-specific rule"} onClose={onClose}>
      <form className="commission-modal-form" onSubmit={save}>
        <label>
          Vendor
          <select required value={form.vendorId} onChange={(event) => selectVendor(event.target.value)}>
            <option value="">Select vendor</option>
            {data.vendors.map((vendor) => (
              <option value={vendor.id} key={vendor.id}>{vendor.name}</option>
            ))}
          </select>
        </label>
        <label>
          Applies to
          <input
            required
            value={form.appliesTo}
            onChange={(event) => setForm((current) => ({ ...current, appliesTo: event.target.value }))}
          />
        </label>
        <label>
          Commission type
          <select value={form.commissionType} onChange={(event) => setForm((current) => ({ ...current, commissionType: event.target.value }))}>
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed Amount</option>
          </select>
        </label>
        <label>
          Commission value
          <input
            type="number"
            min="0"
            max={form.commissionType === "percentage" ? "100" : undefined}
            step="0.01"
            required
            value={form.commissionValue}
            onChange={(event) => setForm((current) => ({ ...current, commissionValue: event.target.value }))}
          />
        </label>
        <label>
          Effective date
          <input
            type="date"
            min={rule ? undefined : today}
            required
            value={form.effectiveDate}
            onChange={(event) => setForm((current) => ({ ...current, effectiveDate: event.target.value }))}
          />
        </label>
        {error && <p className="commission-error" role="alert"><AlertCircle size={15} />{error}</p>}
        <div className="commission-modal-actions">
          <button type="button" className="commission-button commission-button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="commission-button commission-button-primary">Save Rule</button>
        </div>
      </form>
    </Modal>
  );
}

export default function CommissionSettings() {
  const [tab, setTab] = useState("global");
  const [data, setData] = useState(emptyCommissionData);
  const [loading, setLoading] = useState(true);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [chartStart, setChartStart] = useState(`${new Date().getFullYear()}-01-01`);
  const [chartEnd, setChartEnd] = useState(localDateString());
  const [ruleForm, setRuleForm] = useState(null);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [historyStart, setHistoryStart] = useState("");
  const [historyEnd, setHistoryEnd] = useState("");
  const [historyVendor, setHistoryVendor] = useState("all");
  const [historyType, setHistoryType] = useState("all");
  const [scheduledOnly, setScheduledOnly] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchGlobalCommissions(),
      fetchVendorCommissionRules(),
      fetchCommissionHistory(),
      fetchAdminVendors(),
    ])
      .then(([globalRecords, vendorRecords, historyRecords, vendorResponse]) => {
        if (![globalRecords, vendorRecords, historyRecords, vendorResponse].every(Array.isArray)) {
          throw new Error("The commission API returned an unexpected response.");
        }

        const vendors = vendorResponse.map((vendor) => ({
          id: String(vendor.vendorId),
          name: vendor.vendorName || vendor.businessName || String(vendor.vendorId),
          category: String(vendor.category || ""),
        }));
        const vendorById = new Map(vendors.map((vendor) => [vendor.id, vendor]));
        const today = localDateString();
        const activeGlobals = globalRecords.filter(
          (rule) => String(rule.status).toUpperCase() === "ACTIVE",
        );
        const currentGlobal = activeGlobals
          .filter((rule) => rule.effectiveFrom <= today)
          .sort((left, right) => right.effectiveFrom.localeCompare(left.effectiveFrom))[0];
        const nextGlobal = activeGlobals
          .filter((rule) => rule.effectiveFrom > today)
          .sort((left, right) => left.effectiveFrom.localeCompare(right.effectiveFrom))[0];
        const selectedGlobal = currentGlobal || nextGlobal || globalRecords[0];
        const nextData = emptyCommissionData();
        nextData.globalRuleCount = globalRecords.length;
        if (selectedGlobal) {
          nextData.globalRuleId = selectedGlobal.commissionId;
          nextData.globalRule = mapGlobalRule(selectedGlobal);
        }
        nextData.vendors = vendors;
        nextData.vendorRules = vendorRecords.map((rule) => mapVendorRule(rule, vendorById));
        nextData.history = historyRecords.map((record) => mapHistoryRecord(record, vendorById));
        if (active) {
          setData(nextData);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setData(emptyCommissionData());
          setError(requestError?.message || "Could not load commission settings.");
          setNotice("");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  const chartRows = useMemo(
    () => data.commissionByRuleType.filter((row) => row.date >= chartStart && row.date <= chartEnd),
    [chartEnd, chartStart, data.commissionByRuleType],
  );
  const activeVendorRules = data.vendorRules.filter((rule) => rule.status === "Active").length;
  const scheduledRows = data.history.filter((row) =>
    row.scheduled && dateStatus(row.effectiveDate, row.status) === "Scheduled",
  );
  const nextSchedule = [...scheduledRows].sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate))[0];
  const historyRows = useMemo(
    () => data.history.filter((row) => (
      (!historyStart || row.modifiedDate >= historyStart) &&
      (!historyEnd || row.modifiedDate <= historyEnd) &&
      (historyVendor === "all" || row.vendorId === historyVendor) &&
      (historyType === "all" || row.ruleType === historyType) &&
      (!scheduledOnly || row.scheduled)
    )),
    [data.history, historyEnd, historyStart, historyType, historyVendor, scheduledOnly],
  );

  const openTab = (nextTab) => {
    setTab(nextTab);
    setNotice("");
    setError("");
    if (nextTab !== "history") setScheduledOnly(false);
  };

  const openScheduledChanges = () => {
    setTab("history");
    setScheduledOnly(true);
    setNotice("");
    setError("");
  };

  const saveGlobalRule = (rule) => {
    const request = {
      commissionType: rule.commissionType.toUpperCase(),
      commissionValue: Number(rule.commissionValue),
      appliesTo: rule.appliesTo.toUpperCase(),
      effectiveFrom: rule.effectiveFrom,
    };
    const saveRequest = data.globalRuleId
      ? updateGlobalCommission(data.globalRuleId, request)
      : createGlobalCommission(request);
    saveRequest
      .then(() => {
        setNotice("Global commission settings saved.");
        setError("");
        setLoading(true);
        setRefreshVersion((version) => version + 1);
      })
      .catch((requestError) => {
        setError(requestError?.message || "Could not save global commission settings.");
        setNotice("");
      });
  };

  const saveVendorRule = async (rule) => {
    const exists = data.vendorRules.some((item) => item.id === rule.id);
    const request = {
      vendorId: rule.vendorId,
      commissionType: rule.commissionType.toUpperCase(),
      commissionValue: Number(rule.commissionValue),
      appliesTo: rule.appliesTo,
      effectiveFrom: rule.effectiveDate,
    };
    try {
      if (exists) await updateVendorCommissionRule(rule.id, request);
      else await createVendorCommissionRule(request);
      setShowRuleForm(false);
      setRuleForm(null);
      setNotice("Vendor commission rule saved.");
      setError("");
      setLoading(true);
      setRefreshVersion((version) => version + 1);
    } catch (requestError) {
      setError(requestError?.message || "Could not save the vendor commission rule.");
      setNotice("");
    }
  };

  const deleteVendorRule = async (rule) => {
    if (!window.confirm(`Delete the commission rule for ${rule.vendorName}?`)) return;
    try {
      await deleteVendorCommissionRule(rule.id);
      setNotice("Vendor commission rule deleted.");
      setError("");
      setLoading(true);
      setRefreshVersion((version) => version + 1);
    } catch (requestError) {
      setError(requestError?.message || "Could not delete the vendor commission rule.");
      setNotice("");
    }
  };

  const toggleVendorRule = async (rule) => {
    const nextStatus = rule.status === "Active" ? "Inactive" : "Active";
    try {
      await updateVendorCommissionRuleStatus(rule.id, nextStatus.toUpperCase());
      setNotice(`${rule.vendorName} rule ${nextStatus.toLowerCase()}.`);
      setError("");
      setLoading(true);
      setRefreshVersion((version) => version + 1);
    } catch (requestError) {
      setError(requestError?.message || "Could not update the vendor commission rule status.");
      setNotice("");
    }
  };

  return (
    <main className="commission-settings">
      <header className="commission-page-heading">
        <div>
          <h1>Commission Settings</h1>
          <p>Global and vendor-specific commission rule setup.</p>
        </div>
      </header>

      <nav className="commission-tabs" aria-label="Commission settings sections">
        {[
          ["global", "Global Commission"],
          ["vendors", "Vendor-Specific Rules"],
          ["history", "Rule History"],
        ].map(([id, label]) => (
          <button
            type="button"
            key={id}
            className={tab === id ? "active" : ""}
            aria-current={tab === id ? "page" : undefined}
            onClick={() => openTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="commission-priority-note">
        <Info size={20} aria-hidden="true" />
        <span>Vendor-specific rules override this default. Priority: vendor rule &gt; category rule &gt; global rule.</span>
      </div>

      {notice && <p className="commission-notice" role="status">{notice}</p>}
      {error && <p className="commission-error" role="alert"><AlertCircle size={15} />{error}</p>}
      {loading && <p className="commission-notice" role="status">Loading commission settings…</p>}

      {tab === "global" && (
        <>
          <section className="commission-summary-cards" aria-label="Commission summary">
            <article className="commission-summary-card">
              <span className="summary-card-dot dot-purple" />
              <p>Current global rate</p>
              <strong>{data.globalRuleId ? commissionText(data.globalRule) : "Not configured"}</strong>
              <small>{data.globalRuleId ? `Applies to ${data.globalRule.appliesTo}` : "No global rule returned"}</small>
            </article>
            <article className="commission-summary-card">
              <span className="summary-card-dot dot-red" />
              <p>Global rules</p>
              <strong>{data.globalRuleCount}</strong>
              <small>Records returned by the backend</small>
            </article>
            <button type="button" className="commission-summary-card commission-summary-card-button" onClick={() => openTab("vendors")}>
              <span className="summary-card-dot dot-green" />
              <p>Active vendor rules</p>
              <strong>{activeVendorRules}</strong>
              <small>From backend rule records</small>
            </button>
            <button type="button" className="commission-summary-card commission-summary-card-button" onClick={openScheduledChanges}>
              <span className="summary-card-dot dot-red" />
              <p>Schedule changes</p>
              <strong>{scheduledRows.length}</strong>
              <small className={nextSchedule ? "schedule-upcoming" : "schedule-empty"}>
                {nextSchedule
                  ? `Next on ${displayDate(nextSchedule.effectiveDate)}`
                  : "No upcoming changes"}
              </small>
            </button>
          </section>

          <section className="commission-analytics-grid">
            <article className="commission-panel commission-chart-panel">
              <div className="commission-panel-heading">
                <h2>Commission earned by rule type</h2>
                <div className="commission-chart-legend">
                  <span><i className="legend-vendor" />Vendor-specific rules</span>
                  <span><i className="legend-global" />Global rule</span>
                </div>
              </div>
              <div className="commission-date-filter">
                <label>From<input type="date" value={chartStart} max={chartEnd} onChange={(event) => setChartStart(event.target.value)} /></label>
                <label>To<input type="date" value={chartEnd} min={chartStart} onChange={(event) => setChartEnd(event.target.value)} /></label>
              </div>
              <CommissionChart rows={chartRows} />
            </article>
            <article className="commission-panel commission-vendors-panel">
              <div className="commission-panel-heading">
                <div>
                  <h2>Top vendors by commission</h2>
                  <p>{displayDate(chartStart)} – {displayDate(chartEnd)}</p>
                </div>
              </div>
              <p className="commission-empty">Commission earnings by vendor are not provided by the available backend endpoints.</p>
            </article>
          </section>

          <GlobalCommissionForm
            key={JSON.stringify(data.globalRule)}
            data={data}
            onSave={saveGlobalRule}
            onCancel={() => {
              setError("");
              setNotice("Unsaved global commission changes were discarded.");
            }}
          />
        </>
      )}

      {tab === "vendors" && (
        <section className="commission-panel commission-rules-panel">
          <div className="commission-section-heading">
            <div>
              <h2>Vendor-specific rules</h2>
              <p>Vendor rules take precedence over category and global commission settings.</p>
            </div>
            <button
              type="button"
              className="commission-button commission-button-primary"
              onClick={() => {
                setRuleForm(null);
                setShowRuleForm(true);
              }}
            >
              <Plus size={16} aria-hidden="true" />Add New Rule
            </button>
          </div>
          {data.vendorRules.length ? (
            <div className="commission-table-scroll">
              <table className="commission-table">
                <thead>
                  <tr><th>Vendor Name</th><th>Commission Type</th><th>Commission Value</th><th>Effective Date</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {data.vendorRules.map((rule) => (
                    <tr key={rule.id}>
                      <td><strong>{rule.vendorName}</strong><small>{rule.category}</small></td>
                      <td>{rule.commissionType === "percentage" ? "Percentage" : "Fixed Amount"}</td>
                      <td>{commissionText(rule)}</td>
                      <td>{displayDate(rule.effectiveDate)}</td>
                      <td><span className={`commission-status status-${rule.status.toLowerCase()}`}>{rule.status}</span></td>
                      <td className="commission-row-actions">
                        <button type="button" onClick={() => toggleVendorRule(rule)}>{rule.status === "Active" ? "Deactivate" : "Activate"}</button>
                        <button type="button" aria-label={`Edit ${rule.vendorName} rule`} onClick={() => { setRuleForm(rule); setShowRuleForm(true); }}><Pencil size={14} /></button>
                        <button type="button" aria-label={`Delete ${rule.vendorName} rule`} onClick={() => deleteVendorRule(rule)}><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="commission-empty">No vendor-specific rules have been added.</p>
          )}
        </section>
      )}

      {tab === "history" && (
        <section className="commission-panel commission-history-panel">
          <div className="commission-section-heading">
            <div>
              <h2>Rule history</h2>
              <p>{scheduledOnly ? "Scheduled commission changes" : "Review past and upcoming commission changes."}</p>
            </div>
            {scheduledOnly && (
              <button type="button" className="commission-button commission-button-secondary" onClick={() => setScheduledOnly(false)}>
                Show all history
              </button>
            )}
          </div>
          <div className="commission-history-filters">
            <label>Date from<input type="date" value={historyStart} max={historyEnd || undefined} onChange={(event) => setHistoryStart(event.target.value)} /></label>
            <label>Date to<input type="date" value={historyEnd} min={historyStart || undefined} onChange={(event) => setHistoryEnd(event.target.value)} /></label>
            <label>Vendor
              <select value={historyVendor} onChange={(event) => setHistoryVendor(event.target.value)}>
                <option value="all">All vendors</option>
                {data.vendors.map((vendor) => <option value={vendor.id} key={vendor.id}>{vendor.name}</option>)}
              </select>
            </label>
            <label>Rule type
              <select value={historyType} onChange={(event) => setHistoryType(event.target.value)}>
                <option value="all">All rule types</option>
                <option>Vendor-Specific</option>
                <option>Global</option>
              </select>
            </label>
          </div>
          {historyRows.length ? (
            <div className="commission-table-scroll">
              <table className="commission-table commission-history-table">
                <thead>
                  <tr><th>Rule Type</th><th>Vendor or Category</th><th>Previous Commission Rate</th><th>New Commission Rate</th><th>Modified By</th><th>Modified Date</th><th>Effective Date</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {historyRows.map((row) => {
                    const status = dateStatus(row.effectiveDate, row.status);
                    return (
                      <tr key={row.id}>
                        <td>{row.ruleType}</td>
                        <td>{row.vendorOrCategory}</td>
                        <td>{row.previousRate}</td>
                        <td>{row.newRate}</td>
                        <td>{row.modifiedBy}</td>
                        <td>{displayDate(row.modifiedDate)}</td>
                        <td>{displayDate(row.effectiveDate)}</td>
                        <td><span className={`commission-status status-${status.toLowerCase()}`}>{status}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="commission-empty">No rule history matches these filters.</p>
          )}
        </section>
      )}

      {showRuleForm && (
        <VendorRuleForm
          data={data}
          rule={ruleForm}
          onClose={() => {
            setShowRuleForm(false);
            setRuleForm(null);
          }}
          onSave={saveVendorRule}
        />
      )}

      <p className="commission-demo-note">
        <Info size={14} aria-hidden="true" />
        Commission rules and history are loaded from and saved to the backend.
      </p>
    </main>
  );
}
