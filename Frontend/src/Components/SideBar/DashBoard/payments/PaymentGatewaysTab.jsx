import { useState, useEffect, useRef } from 'react'
import paymentApi from '../../../../API/payments.js'
import './PaymentGatewaysTab.css'

function SecretInputField({ label, id, maskedValue, draftValue, onDraftChange }) {
  const editing = draftValue !== null

  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>

      <div className={`inline-input-box ${editing ? 'editing' : ''}`}>
        {editing ? (
          <input
            id={id}
            type="password"
            placeholder={`Enter new ${label.toLowerCase()}`}
            value={draftValue}
            onChange={(e) => onDraftChange(e.target.value)}
            autoComplete="off"
          />
        ) : (
          <span className="masked-value">{maskedValue}</span>
        )}

        <div className="inline-action-group">
          {editing ? (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onDraftChange(null)}
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onDraftChange('')}
            >
              Replace
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function PaymentGatewaysTab({ razorpay, onChange }) {
  const [isConfiguring, setIsConfiguring] = useState(true)
  const [copied, setCopied] = useState(false)

  const [connectionState, setConnectionState] = useState({
    status: 'idle',
    message: '',
  })

  const savedConfigRef = useRef(null)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  // ==========================================
  // INITIALIZE GATEWAY CONFIGURATION
  // ==========================================

  useEffect(() => {
    const loadGatewayConfig = async () => {
      try {
        const response = await paymentApi.getGatewayConfig()

        savedConfigRef.current = response || null

        if (!response) {
          const emptyCredential = {
            keyId: '',
            keySecretMasked: '',
            keySecretDraft: null,
            webhookSecretMasked: '',
            webhookSecretDraft: null,
          }

          onChangeRef.current({
            ...razorpay,
            enabled: false,
            connected: false,
            credentials: {
              test: { ...emptyCredential },
              live: { ...emptyCredential },
            },
          })

          setConnectionState({
            status: 'idle',
            message: 'Configure your Razorpay credentials',
          })

          return
        }

        const mode = response.environment.toLowerCase()

        const emptyCredential = {
          keyId: '',
          keySecretMasked: '',
          keySecretDraft: null,
          webhookSecretMasked: '',
          webhookSecretDraft: null,
        }

        const credentials = {
          test: { ...emptyCredential },
          live: { ...emptyCredential },
        }

        credentials[mode] = {
          ...emptyCredential,
          keyId: response.razorpayKeyId || '',
          keySecretMasked: '••••••••••••',
          webhookSecretMasked: '',
        }

        onChangeRef.current({
          ...razorpay,
          enabled: Boolean(response.gatewayEnabled),
          connected: response.connectionStatus === 'CONNECTED',
          mode,
          webhookUrl: response.webhookUrl || razorpay.webhookUrl,
          credentials,
        })

        setConnectionState({
          status:
            response.connectionStatus === 'CONNECTED'
              ? 'success'
              : 'idle',
          message:
            response.connectionStatus === 'CONNECTED'
              ? 'Connection successful'
              : 'Credentials changed — test connection',
        })
      } catch (error) {
        console.error('Failed to load Razorpay configuration:', error)

        setConnectionState({
          status: 'error',
          message:
            error.message || 'Unable to load gateway configuration',
        })
      }
    }

    loadGatewayConfig()
  }, [])

  // ==========================================
  // CURRENT ENVIRONMENT CREDENTIALS
  // ==========================================

  const currentModeConfig =
    razorpay.credentials[razorpay.mode]

  const updateCredential = (field, value) => {
    onChange({
      ...razorpay,
      credentials: {
        ...razorpay.credentials,
        [razorpay.mode]: {
          ...currentModeConfig,
          [field]: value,
        },
      },
    })

    setConnectionState({
      status: 'idle',
      message: 'Credentials changed — test connection',
    })
  }

  // ==========================================
  // ENVIRONMENT CHANGE
  // ==========================================

  const handleModeChange = (nextMode) => {
    if (nextMode === razorpay.mode) return

    onChange({
      ...razorpay,
      mode: nextMode,
      enabled: false,
      connected: false,
    })

    setConnectionState({
      status: 'idle',
      message: 'Credentials changed — test connection',
    })
  }

  // ==========================================
  // COPY WEBHOOK URL
  // ==========================================

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(razorpay.webhookUrl)
      setCopied(true)

      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  // ==========================================
  // TEST CONNECTION AND SAVE CONFIGURATION
  // ==========================================

  const handleTestConnection = async () => {
    const keyId = currentModeConfig.keyId.trim()

    const keySecret =
      currentModeConfig.keySecretDraft?.trim() || ''

    const webhookSecret =
      currentModeConfig.webhookSecretDraft?.trim() || ''

    const environment = razorpay.mode.toUpperCase()

    if (!keyId || !keyId.startsWith(`rzp_${razorpay.mode}_`)) {
      setConnectionState({
        status: 'error',
        message: `Enter a valid Razorpay ${environment} Key ID`,
      })
      return
    }

    const existingConfig = savedConfigRef.current

    const isNewConfig = !existingConfig

    const keyIdChanged =
      existingConfig &&
      existingConfig.razorpayKeyId !== keyId

    const environmentChanged =
      existingConfig &&
      existingConfig.environment !== environment

    if (
      (isNewConfig || keyIdChanged || environmentChanged) &&
      !keySecret
    ) {
      setConnectionState({
        status: 'error',
        message: 'Key ID and Key secret are required',
      })
      return
    }

    try {
      setConnectionState({
        status: 'idle',
        message: 'Saving configuration and testing connection...',
      })

      const request = {
        razorpayKeyId: keyId,
        razorpayKeySecret: keySecret || undefined,
        webhookSecret: webhookSecret || undefined,
        webhookUrl: razorpay.webhookUrl || '',
        environment,
      }

      // Save configuration first.

      let savedResponse

      if (isNewConfig) {
        savedResponse = await paymentApi.createGatewayConfig(request)
      } else {
        savedResponse = await paymentApi.updateGatewayConfig(request)
      }

      savedConfigRef.current = savedResponse

      // Test the saved Razorpay credentials.

      const testResponse =
        await paymentApi.testGatewayConnection()

      savedConfigRef.current = testResponse

      const connected =
        testResponse?.connectionStatus === 'CONNECTED'

      onChange({
        ...razorpay,
        enabled: Boolean(testResponse?.gatewayEnabled),
        connected,
        credentials: {
          ...razorpay.credentials,
          [razorpay.mode]: {
            ...currentModeConfig,
            keySecretMasked: '••••••••••••',
            keySecretDraft: null,
            webhookSecretMasked: webhookSecret
              ? '••••••••••••'
              : currentModeConfig.webhookSecretMasked,
            webhookSecretDraft: null,
          },
        },
      })

      setConnectionState({
        status: connected ? 'success' : 'error',
        message: connected
          ? 'Connection successful'
          : 'Connection failed',
      })
    } catch (error) {
      console.error('Razorpay connection error:', error)

      onChange({
        ...razorpay,
        connected: false,
        enabled: false,
      })

      setConnectionState({
        status: 'error',
        message:
          error.message || 'Razorpay connection failed',
      })
    }
  }

  // ==========================================
  // ENABLE / DISABLE GATEWAY
  // ==========================================

  const handleGatewayToggle = async (enabled) => {
    try {
      const response =
        await paymentApi.updateGatewayStatus(enabled)

      savedConfigRef.current = response

      onChange({
        ...razorpay,
        enabled: Boolean(response.gatewayEnabled),
        connected: response.connectionStatus === 'CONNECTED',
      })
    } catch (error) {
      console.error('Gateway status update failed:', error)

      setConnectionState({
        status: 'error',
        message:
          error.message || 'Unable to update gateway status',
      })
    }
  }

  return (
    <div className="tab-content">
      <div className="gateway-grid">
        <div className="card gateway-card">
          <div className="gateway-card-top">
            <div className="gateway-identity">
              <div className="gateway-logo" aria-hidden="true">
                {razorpay.shortCode}
              </div>
              <div>
                <h3 className="gateway-title">{razorpay.name}</h3>
                <p className="gateway-subtitle">{razorpay.description}</p>
              </div>
            </div>

            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={razorpay.enabled}
                onChange={(e) =>
                  handleGatewayToggle(e.target.checked)
                }
                aria-label={`Enable ${razorpay.name}`}
              />
              <span className="toggle-slider" />
            </label>
          </div>

          <div className="badge-row">
            <span
              className={`pill-badge ${razorpay.connected ? '' : 'disconnected'}`}
            >
              {razorpay.connected ? 'Connected' : 'Not connected'}
            </span>
            <span
              className={`pill-badge ${razorpay.mode === 'test' ? 'test-mode' : ''}`}
            >
              {razorpay.mode === 'live' ? 'Live' : 'Test'}
            </span>
          </div>

          <div>
            <button
              type="button"
              className={`btn gateway-configure-btn ${isConfiguring ? 'btn-primary' : ''}`}
              onClick={() => setIsConfiguring((prev) => !prev)}
            >
              {isConfiguring ? 'Configure' : 'Set up'}
            </button>
          </div>
        </div>
      </div>

      {isConfiguring && (
        <section className="card" aria-label="Configure Razorpay">
          <div className="config-panel-header">
            <h2>Configure {razorpay.name}</h2>

            <div className="mode-switch" role="group" aria-label="Environment mode">
              <button
                type="button"
                className={`mode-btn ${razorpay.mode === 'test' ? 'active' : ''}`}
                onClick={() => handleModeChange('test')}
              >
                Test
              </button>
              <button
                type="button"
                className={`mode-btn ${razorpay.mode === 'live' ? 'active' : ''}`}
                onClick={() => handleModeChange('live')}
              >
                Live
              </button>
            </div>
          </div>

          <div className="form-grid">
            <div className="field-group">
              <label className="field-label" htmlFor="razorpay-key-id">
                Key ID
              </label>
              <input
                id="razorpay-key-id"
                type="text"
                className="text-input"
                value={currentModeConfig.keyId}
                onChange={(e) => updateCredential('keyId', e.target.value)}
                placeholder={
                  razorpay.mode === 'live' ? 'rzp_live_...' : 'rzp_test_...'
                }
              />
            </div>

            <SecretInputField
              id="razorpay-key-secret"
              label="Key secret"
              maskedValue={currentModeConfig.keySecretMasked}
              draftValue={currentModeConfig.keySecretDraft}
              onDraftChange={(val) => updateCredential('keySecretDraft', val)}
            />

            <SecretInputField
              id="razorpay-webhook-secret"
              label="Webhook secret"
              maskedValue={currentModeConfig.webhookSecretMasked}
              draftValue={currentModeConfig.webhookSecretDraft}
              onDraftChange={(val) =>
                updateCredential('webhookSecretDraft', val)
              }
            />

            <div className="field-group">
              <label className="field-label" htmlFor="razorpay-webhook-url">
                Webhook URL
              </label>
              <div className="inline-input-box">
                <input
                  id="razorpay-webhook-url"
                  type="text"
                  readOnly
                  value={razorpay.webhookUrl}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleCopyWebhook}
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="test-connection-row">
            <button
              type="button"
              className="btn"
              onClick={handleTestConnection}
            >
              Test connection
            </button>

            {connectionState.message && (
              <span className={`connection-status ${connectionState.status}`}>
                {connectionState.status === 'success' && (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                )}
                {connectionState.message}
              </span>
            )}
          </div>
        </section>
      )}
    </div>
  )
}