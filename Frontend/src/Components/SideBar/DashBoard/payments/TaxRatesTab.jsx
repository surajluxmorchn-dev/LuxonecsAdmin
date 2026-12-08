import { useState, useEffect, useRef } from 'react'
import paymentApi from '../../../../API/payments.js'
import './TaxRatesTab.css'

const EMPTY_FORM = {
  name: '',
  region: '',
  rate: '',
  inclusive: false,
}

// ==========================================
// BACKEND RESPONSE MAPPERS
// ==========================================

const mapTaxRate = (item) => ({
  id: item.taxRateId,
  name: item.taxName,
  region: item.region,
  rate: Number(item.taxRate),
  inclusive: item.taxType === 'INCLUSIVE',
  enabled: Boolean(item.status),
})

const mapTaxSettings = (response) => ({
  autoCalculate: Boolean(response.automaticTaxCalculation),
  pricesIncludeTax: Boolean(response.includeTaxInPrices),
})

// ==========================================
// COMPONENT
// ==========================================

export default function TaxRatesTab({ taxSettings, onChange }) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const taxSettingsExists = useRef(false)

  // ==========================================
  // FETCH TAX SETTINGS AND TAX RATES
  // ==========================================

  useEffect(() => {
    const loadTaxData = async () => {
      try {
        const [settingsResponse, ratesResponse] =
          await Promise.all([
            paymentApi.getTaxSettings(),
            paymentApi.getTaxRates(),
          ])

        taxSettingsExists.current = Boolean(settingsResponse)

        const mappedSettings = settingsResponse
          ? mapTaxSettings(settingsResponse)
          : {
              autoCalculate: false,
              pricesIncludeTax: false,
            }

        const mappedRates = Array.isArray(ratesResponse)
          ? ratesResponse.map(mapTaxRate)
          : []

        onChange({
          ...mappedSettings,
          rates: mappedRates,
        })
      } catch (error) {
        console.error('Failed to load tax settings:', error)
      }
    }

    loadTaxData()
  }, [])

  // ==========================================
  // SAVE TAX SETTINGS
  // ==========================================

  const saveTaxSettings = async (nextSettings) => {
    const request = {
      automaticTaxCalculation: nextSettings.autoCalculate,
      includeTaxInPrices: nextSettings.pricesIncludeTax,
    }

    try {
      let response

      if (taxSettingsExists.current) {
        response = await paymentApi.updateTaxSettings(request)
      } else {
        response = await paymentApi.createTaxSettings(request)
        taxSettingsExists.current = true
      }

      const mappedSettings = response
        ? mapTaxSettings(response)
        : {
            autoCalculate: nextSettings.autoCalculate,
            pricesIncludeTax: nextSettings.pricesIncludeTax,
          }

      onChange({
        ...taxSettings,
        ...mappedSettings,
      })
    } catch (error) {
      console.error('Failed to save tax settings:', error)
    }
  }

  // ==========================================
  // ADD TAX RATE FORM
  // ==========================================

  const openAddForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  // ==========================================
  // EDIT TAX RATE FORM
  // ==========================================

  const openEditForm = (item) => {
    setEditingId(item.id)

    setForm({
      name: item.name,
      region: item.region,
      rate: String(item.rate),
      inclusive: item.inclusive,
    })

    setFormError('')
    setFormOpen(true)
  }

  // ==========================================
  // CLOSE FORM
  // ==========================================

  const closeForm = () => {
    setFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  // ==========================================
  // CREATE / UPDATE TAX RATE
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault()

    const parsedRate = Number(form.rate)

    if (!form.name.trim() || !form.region.trim()) {
      setFormError('Tax name and region are required.')
      return
    }

    if (
      form.name.trim().length < 2 ||
      form.region.trim().length < 2
    ) {
      setFormError('Tax name and region must contain at least 2 characters.')
      return
    }

    if (
      form.rate.trim() === '' ||
      !Number.isFinite(parsedRate) ||
      parsedRate < 0 ||
      parsedRate > 100
    ) {
      setFormError('Rate must be between 0 and 100.')
      return
    }

    const request = {
      taxName: form.name.trim(),
      region: form.region.trim(),
      taxRate: parsedRate,
      taxType: form.inclusive ? 'INCLUSIVE' : 'EXCLUSIVE',
      status: editingId
        ? taxSettings.rates.find((r) => r.id === editingId)?.enabled ?? true
        : true,
    }

    try {
      let response

      if (editingId) {
        response = await paymentApi.updateTaxRate(
          editingId,
          request
        )
      } else {
        response = await paymentApi.createTaxRate(request)
      }

      const updatedRate = mapTaxRate(response)

      const nextRates = editingId
        ? taxSettings.rates.map((r) =>
            r.id === editingId ? updatedRate : r
          )
        : [...taxSettings.rates, updatedRate]

      onChange({
        ...taxSettings,
        rates: nextRates,
      })

      closeForm()
    } catch (error) {
      console.error('Failed to save tax rate:', error)

      setFormError(
        error.message || 'Unable to save tax rate.'
      )
    }
  }

  // ==========================================
  // ENABLE / DISABLE TAX RATE
  // ==========================================

  const handleToggleRate = async (id, enabled) => {
    try {
      const response =
        await paymentApi.updateTaxRateStatus(id, enabled)

      const updatedRate = mapTaxRate(response)

      onChange({
        ...taxSettings,
        rates: taxSettings.rates.map((r) =>
          r.id === id ? updatedRate : r
        ),
      })
    } catch (error) {
      console.error('Failed to update tax rate status:', error)
    }
  }

  // ==========================================
  // DELETE TAX RATE
  // ==========================================

  const handleDeleteRate = async (id) => {
    try {
      await paymentApi.deleteTaxRate(id)

      onChange({
        ...taxSettings,
        rates: taxSettings.rates.filter((r) => r.id !== id),
      })

      if (editingId === id) {
        closeForm()
      }
    } catch (error) {
      console.error('Failed to delete tax rate:', error)
    }
  }

  // ==========================================
  // UI - EXISTING DESIGN PRESERVED
  // ==========================================

  return (
    <div className="tab-content">
      <section className="card">
        <div className="tax-settings-row">
          <div>
            <div className="tax-settings-title">Automatic tax calculation</div>
            <div className="tax-settings-desc">
              Automatically calculate and collect applicable taxes during Razorpay checkout.
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={taxSettings.autoCalculate}
              onChange={(e) =>
                saveTaxSettings({
                  ...taxSettings,
                  autoCalculate: e.target.checked,
                })
              }
              aria-label="Automatic tax calculation"
            />
            <span className="toggle-slider" />
          </label>
        </div>

        <div className="tax-settings-row">
          <div>
            <div className="tax-settings-title">Include tax in product prices</div>
            <div className="tax-settings-desc">
              Show tax-inclusive prices by default across checkout totals.
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={taxSettings.pricesIncludeTax}
              onChange={(e) =>
                saveTaxSettings({
                  ...taxSettings,
                  pricesIncludeTax: e.target.checked,
                })
              }
              aria-label="Include tax in product prices"
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </section>

      <section className="card">
        <div className="tax-section-header">
          <div>
            <h2>Regional Tax Rates</h2>
            <p>Manage GST, VAT, and regional tax rules for your store.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openAddForm}>
            + Add Tax Rate
          </button>
        </div>

        {formOpen && (
          <form className="tax-inline-form" onSubmit={handleSubmit}>
            <div className="tax-inline-form-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="tax-name">
                  Tax Name
                </label>
                <input
                  id="tax-name"
                  type="text"
                  className="text-input"
                  placeholder="e.g. Standard GST"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="tax-region">
                  Region / Country
                </label>
                <input
                  id="tax-region"
                  type="text"
                  className="text-input"
                  placeholder="e.g. India (IN)"
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="tax-rate">
                  Rate (%)
                </label>
                <input
                  id="tax-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className="text-input"
                  placeholder="18"
                  value={form.rate}
                  onChange={(e) => setForm({ ...form, rate: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="tax-type">
                  Calculation
                </label>
                <select
                  id="tax-type"
                  className="select-input"
                  value={form.inclusive ? 'inclusive' : 'exclusive'}
                  onChange={(e) =>
                    setForm({ ...form, inclusive: e.target.value === 'inclusive' })
                  }
                >
                  <option value="exclusive">Exclusive</option>
                  <option value="inclusive">Inclusive</option>
                </select>
              </div>
            </div>

            {formError && <p className="tax-form-error">{formError}</p>}

            <div className="tax-form-actions">
              <button type="button" className="btn btn-sm" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                {editingId ? 'Update Rate' : 'Add Rate'}
              </button>
            </div>
          </form>
        )}

        <div className="tax-table-wrap">
          <table className="tax-table">
            <thead>
              <tr>
                <th>Tax Name</th>
                <th>Region</th>
                <th>Rate</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {taxSettings.rates.length === 0 ? (
                <tr>
                  <td colSpan="6" className="tax-empty-cell">
                    No tax rates configured. Click &ldquo;+ Add Tax Rate&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                taxSettings.rates.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.region}</td>
                    <td>{item.rate}%</td>
                    <td>
                      <span className="pill-badge">
                        {item.inclusive ? 'Inclusive' : 'Exclusive'}
                      </span>
                    </td>
                    <td>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(e) =>
                            handleToggleRate(item.id, e.target.checked)
                          }
                          aria-label={`Enable ${item.name}`}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td>
                      <div className="inline-action-group">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => openEditForm(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          onClick={() => handleDeleteRate(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}