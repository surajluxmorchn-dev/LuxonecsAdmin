import { useState, useEffect, useRef } from 'react'
import paymentApi from '../../../../API/payments.js'
import './CurrenciesTab.css'

function formatSamplePrice(amountInBase, rate, code) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInBase * rate)
  } catch {
    return `${code} ${(amountInBase * rate).toFixed(2)}`
  }
}

// ==========================================
// BACKEND RESPONSE MAPPERS
// ==========================================

const mapAcceptedCurrency = (item) => ({
  id: item.currencyId,
  code: item.currencyCode,
  name: item.currencyName,
  symbol: item.currencySymbol,
  rate: Number(item.exchangeRate),
  enabled: Boolean(item.status),
})

export default function CurrenciesTab({
  availableCurrencies,
  currencySettings,
  onChange,
}) {
  const [newCode, setNewCode] = useState('')

  const settingsIdRef = useRef(currencySettings.settingsId || null)
  const settingsExistsRef = useRef(Boolean(currencySettings.settingsId))
  const latestSettingsRef = useRef(currencySettings)
  const availableCurrenciesRef = useRef(availableCurrencies)
  const rateTimersRef = useRef({})

  useEffect(() => {
    latestSettingsRef.current = currencySettings
  }, [currencySettings])

  useEffect(() => {
    availableCurrenciesRef.current = availableCurrencies
  }, [availableCurrencies])

  // ==========================================
  // LOAD CURRENCY SETTINGS AND ACCEPTED CURRENCIES
  // ==========================================

  useEffect(() => {
    let active = true

    const loadCurrencyData = async () => {
      try {
        const [acceptedResponse, settingsResponse] =
          await Promise.all([
            paymentApi.getAcceptedCurrencies(),
            paymentApi.getCurrencySettings(),
          ])

        if (!active) return

        const acceptedCurrencies = Array.isArray(acceptedResponse)
          ? acceptedResponse.map(mapAcceptedCurrency)
          : []

        settingsIdRef.current = settingsResponse.settingsId
        settingsExistsRef.current = true

        const primaryCode = settingsResponse.primaryCurrency

        const primaryInfo = availableCurrenciesRef.current.find(
          (c) => c.code === primaryCode,
        )

        const primaryCurrency = {
          id: null,
          code: primaryCode,
          name: primaryInfo?.name || primaryCode,
          symbol: primaryInfo?.symbol || primaryCode,
          rate: 1,
          enabled: true,
        }

        const currencies = [
          primaryCurrency,
          ...acceptedCurrencies.filter(
            (c) => c.code !== primaryCode,
          ),
        ]

        const updatedSettings = {
          ...latestSettingsRef.current,
          settingsId: settingsResponse.settingsId,
          primaryCurrency: primaryCode,
          autoConvert: Boolean(
            settingsResponse.autoConvertCheckoutPrices,
          ),
          currencies,
        }

        latestSettingsRef.current = updatedSettings
        onChange(updatedSettings)
      } catch (error) {
        console.error('Failed to load currency settings:', error)
      }
    }

    loadCurrencyData()

    return () => {
      active = false

      Object.values(rateTimersRef.current).forEach(clearTimeout)
    }
  }, [])

  const unaddedCurrencies = availableCurrencies.filter(
    (c) =>
      !currencySettings.currencies.some(
        (item) => item.code === c.code,
      ),
  )

  // ==========================================
  // SAVE PRIMARY CURRENCY SETTINGS
  // ==========================================

  const saveCurrencySettings = async (
    primaryCurrency,
    autoConvert,
  ) => {
    const request = {
      primaryCurrency,
      autoConvertCheckoutPrices: autoConvert,
    }

    let response

    if (settingsExistsRef.current && settingsIdRef.current) {
      response = await paymentApi.updateCurrencySettings(
        settingsIdRef.current,
        request,
      )
    } else {
      response = await paymentApi.createCurrencySettings(request)

      settingsExistsRef.current = true
      settingsIdRef.current = response.settingsId
    }

    return {
      settingsId: response.settingsId,
      primaryCurrency: response.primaryCurrency,
      autoConvert: Boolean(response.autoConvertCheckoutPrices),
    }
  }

  // ==========================================
  // CHANGE PRIMARY CURRENCY
  // ==========================================

  const handlePrimaryChange = async (nextPrimary) => {
    if (nextPrimary === currencySettings.primaryCurrency) return

    try {
      const settings = await saveCurrencySettings(
        nextPrimary,
        currencySettings.autoConvert,
      )

      const primaryInfo = availableCurrencies.find(
        (c) => c.code === nextPrimary,
      )

      const currencies = [
        {
          id: null,
          code: nextPrimary,
          name: primaryInfo?.name || nextPrimary,
          symbol: primaryInfo?.symbol || nextPrimary,
          rate: 1,
          enabled: true,
        },
      ]

      const updatedSettings = {
        ...currencySettings,
        ...settings,
        currencies,
      }

      latestSettingsRef.current = updatedSettings
      onChange(updatedSettings)
    } catch (error) {
      console.error('Failed to update primary currency:', error)
    }
  }

  // ==========================================
  // ENABLE / DISABLE CURRENCY
  // ==========================================

  const handleToggleCurrency = async (code, enabled) => {
    if (code === currencySettings.primaryCurrency) return

    const currency = currencySettings.currencies.find(
      (c) => c.code === code,
    )

    if (!currency?.id) return

    try {
      // Backend returns HTTP 200 with an empty response.

      await paymentApi.updateAcceptedCurrencyStatus(
        currency.id,
        enabled,
      )

      const updatedSettings = {
        ...currencySettings,
        currencies: currencySettings.currencies.map((c) =>
          c.code === code ? { ...c, enabled } : c,
        ),
      }

      latestSettingsRef.current = updatedSettings
      onChange(updatedSettings)
    } catch (error) {
      console.error('Failed to update currency status:', error)
    }
  }

  // ==========================================
  // EXCHANGE RATE CHANGE
  // ==========================================

  const handleRateChange = (code, rawValue) => {
    const parsed = Number(rawValue)

    if (
      rawValue.trim() !== '' &&
      (Number.isNaN(parsed) || parsed < 0)
    ) {
      return
    }

    const updatedSettings = {
      ...currencySettings,
      currencies: currencySettings.currencies.map((c) =>
        c.code === code
          ? { ...c, rate: rawValue === '' ? '' : parsed }
          : c,
      ),
    }

    latestSettingsRef.current = updatedSettings
    onChange(updatedSettings)
  }

  // ==========================================
  // SAVE EXCHANGE RATE
  // Save after the user leaves the input field.
  // ==========================================

  const handleRateSave = async (code) => {
    const currentSettings = latestSettingsRef.current

    const currency = currentSettings.currencies.find(
      (c) => c.code === code,
    )

    if (!currency?.id) return

    const parsedRate = Number(currency.rate)

    if (
      currency.rate === '' ||
      !Number.isFinite(parsedRate) ||
      parsedRate <= 0
    ) {
      console.error('Exchange rate must be greater than zero.')
      return
    }

    const request = {
      currencyCode: currency.code,
      currencyName: currency.name,
      currencySymbol: currency.symbol,
      exchangeRate: parsedRate,
      status: currency.enabled,
    }

    try {
      const response = await paymentApi.updateAcceptedCurrency(
        currency.id,
        request,
      )

      const updatedCurrency = mapAcceptedCurrency(response)

      const updatedSettings = {
        ...latestSettingsRef.current,
        currencies: latestSettingsRef.current.currencies.map((c) =>
          c.code === code ? updatedCurrency : c,
        ),
      }

      latestSettingsRef.current = updatedSettings
      onChange(updatedSettings)
    } catch (error) {
      console.error('Failed to update exchange rate:', error)

      // Restore the previously saved value.

      try {
        const response = await paymentApi.getAcceptedCurrencies()

        const refreshedCurrencies = response.map(mapAcceptedCurrency)

        const refreshedSettings = {
          ...latestSettingsRef.current,
          currencies: latestSettingsRef.current.currencies.map(
            (c) =>
              refreshedCurrencies.find((r) => r.code === c.code) || c,
          ),
        }

        latestSettingsRef.current = refreshedSettings
        onChange(refreshedSettings)
      } catch (refreshError) {
        console.error('Failed to refresh currency data:', refreshError)
      }
    }
  }

  // ==========================================
  // ADD ACCEPTED CURRENCY
  // ==========================================

  const handleAddCurrency = async () => {
    const target = availableCurrencies.find(
      (c) => c.code === newCode,
    )

    if (!target) return

    const baseInfo = availableCurrencies.find(
      (c) => c.code === currencySettings.primaryCurrency,
    )

    const relativeRate = baseInfo
      ? Number(
          (target.defaultRate / baseInfo.defaultRate).toFixed(4),
        )
      : target.defaultRate

    if (!Number.isFinite(relativeRate) || relativeRate <= 0) {
      console.error('Invalid exchange rate.')
      return
    }

    const request = {
      currencyCode: target.code,
      currencyName: target.name,
      currencySymbol: target.symbol,
      exchangeRate: relativeRate,
      status: true,
    }

    try {
      // Accepted currency creation requires primary settings
      // to exist in the backend.

      if (!settingsExistsRef.current) {
        await saveCurrencySettings(
          currencySettings.primaryCurrency,
          currencySettings.autoConvert,
        )
      }

      const response = await paymentApi.createAcceptedCurrency(request)

      const newCurrency = mapAcceptedCurrency(response)

      const updatedSettings = {
        ...latestSettingsRef.current,
        currencies: [
          ...latestSettingsRef.current.currencies,
          newCurrency,
        ],
      }

      latestSettingsRef.current = updatedSettings
      onChange(updatedSettings)

      setNewCode('')
    } catch (error) {
      console.error('Failed to add currency:', error)
    }
  }

  // ==========================================
  // REMOVE ACCEPTED CURRENCY
  // ==========================================

  const handleRemoveCurrency = async (code) => {
    if (code === currencySettings.primaryCurrency) return

    const currency = currencySettings.currencies.find(
      (c) => c.code === code,
    )

    if (!currency?.id) return

    try {
      // Backend returns HTTP 204 with no response body.

      await paymentApi.deleteAcceptedCurrency(currency.id)

      const updatedSettings = {
        ...latestSettingsRef.current,
        currencies: latestSettingsRef.current.currencies.filter(
          (c) => c.code !== code,
        ),
      }

      latestSettingsRef.current = updatedSettings
      onChange(updatedSettings)
    } catch (error) {
      console.error('Failed to remove currency:', error)
    }
  }

  // ==========================================
  // AUTO-CONVERT CHECKOUT PRICES
  // ==========================================

  const handleAutoConvertChange = async (enabled) => {
    try {
      const settings = await saveCurrencySettings(
        currencySettings.primaryCurrency,
        enabled,
      )

      const updatedSettings = {
        ...latestSettingsRef.current,
        ...settings,
        autoConvert: enabled,
      }

      latestSettingsRef.current = updatedSettings
      onChange(updatedSettings)
    } catch (error) {
      console.error('Failed to update auto-convert setting:', error)
    }
  }

  const primaryObj = currencySettings.currencies.find(
    (c) => c.code === currencySettings.primaryCurrency,
  )

  return (
    <div className="tab-content">
      <section className="card">
        <div className="currency-settings-row">
          <div>
            <div className="currency-settings-title">
              Primary settlement currency
            </div>
            <div className="currency-settings-desc">
              Base currency used for store pricing and Razorpay payouts. Preview:{' '}
              <strong>
                {formatSamplePrice(
                  1000,
                  1,
                  currencySettings.primaryCurrency,
                )}
              </strong>
            </div>
          </div>

          <select
            aria-label="Primary settlement currency"
            className="select-input currency-primary-select"
            value={currencySettings.primaryCurrency}
            onChange={(e) => handlePrimaryChange(e.target.value)}
          >
            {currencySettings.currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol}) - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="currency-settings-row">
          <div>
            <div className="currency-settings-title">
              Auto-convert checkout prices
            </div>
            <div className="currency-settings-desc">
              Convert product prices automatically using the exchange rates below.
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={currencySettings.autoConvert}
              onChange={(e) =>
                handleAutoConvertChange(e.target.checked)
              }
              aria-label="Auto-convert checkout prices"
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </section>

      <section className="card">
        <div className="currency-section-header">
          <div>
            <h2>Accepted Currencies</h2>
            <p>
              Exchange rates relative to 1{' '}
              {primaryObj?.code ?? currencySettings.primaryCurrency}.
            </p>
          </div>

          {unaddedCurrencies.length > 0 && (
            <div className="inline-action-group">
              <select
                aria-label="Select currency to add"
                className="select-input currency-add-select"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
              >
                <option value="">Select currency...</option>
                {unaddedCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!newCode}
                onClick={handleAddCurrency}
              >
                + Add
              </button>
            </div>
          )}
        </div>

        <div className="currency-table-wrap">
          <table className="currency-table">
            <thead>
              <tr>
                <th>Currency</th>
                <th>Exchange Rate</th>
                <th>1,000 Base Preview</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currencySettings.currencies.map((item) => {
                const isPrimary = item.code === currencySettings.primaryCurrency

                return (
                  <tr key={item.code}>
                    <td>
                      <strong>{item.code}</strong>{' '}
                      <span className="currency-muted">
                        ({item.symbol}) &middot; {item.name}
                      </span>
                      {isPrimary && (
                        <span className="pill-badge currency-primary-badge">
                          Primary
                        </span>
                      )}
                    </td>
                    <td>
                      {isPrimary ? (
                        <span>1.0000</span>
                      ) : (
                        <input
                          type="number"
                          min="0"
                          step="0.0001"
                          aria-label={`${item.code} exchange rate`}
                          className="currency-rate-input"
                          value={item.rate}
                          onChange={(e) =>
                            handleRateChange(item.code, e.target.value)
                          }
                          onBlur={() => handleRateSave(item.code)}
                        />
                      )}
                    </td>
                    <td>{formatSamplePrice(1000, item.rate, item.code)}</td>
                    <td>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          disabled={isPrimary}
                          onChange={(e) =>
                            handleToggleCurrency(item.code, e.target.checked)
                          }
                          aria-label={`Enable ${item.code}`}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td>
                      {isPrimary ? (
                        <span className="currency-default-label">Default</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          onClick={() => handleRemoveCurrency(item.code)}
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}