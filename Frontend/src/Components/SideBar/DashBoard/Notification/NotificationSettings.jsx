import { useEffect, useState } from 'react'
import AlertGateways from './Alertgateways'
import ApiKeys from './Apikeys'
import MessageTemplates from './Messagetemplates'
import notificationApi from '../../../../API/notification.js'

// =====================================
// DEFAULT NOTIFICATION SETTINGS
// =====================================

const DEFAULT_SETTINGS = {
  emailEnabled: true,
  smsEnabled: true,
  pushEnabled: false,
}

// =====================================
// HELPER FUNCTIONS
// =====================================

function getPreferenceKey(channel) {
  const channelMap = {
    EMAIL: 'emailEnabled',
    SMS: 'smsEnabled',
    PUSH: 'pushEnabled',
  }

  return channelMap[String(channel || '').toUpperCase()]
}

function formatDate(value) {
  if (!value) return 'Never'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Never'
  }

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function getDefaultApiKeyExpiry() {
  const date = new Date()

  date.setFullYear(date.getFullYear() + 1)

  const pad = (value) => String(value).padStart(2, '0')

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    fallback
  )
}

// =====================================
// MAP GATEWAY RESPONSE
// =====================================

function mapGatewayResponse(config, settings = DEFAULT_SETTINGS) {
  const channel = String(config.channel || '').toUpperCase()

  const typeMap = {
    EMAIL: 'Email',
    SMS: 'SMS',
    PUSH: 'Push',
  }

  const preferenceKey = getPreferenceKey(channel)

  return {
    ...config,
    id: config.configId,
    channel,
    type: typeMap[channel] || channel,
    icon: channel.toLowerCase(),
    connected:
      String(config.connectionStatus || '').toUpperCase() === 'CONNECTED',
    enabled: preferenceKey
      ? Boolean(settings[preferenceKey])
      : false,
    sender:
      channel === 'EMAIL'
        ? config.senderEmail || ''
        : config.senderId || '',
  }
}

// =====================================
// MAP API KEY RESPONSE
// =====================================

function mapApiKeyResponse(item) {
  const channelMap = {
    EMAIL: 'Email',
    SMS: 'SMS',
    PUSH: 'Push',
  }

  const statusMap = {
    ACTIVE: 'Active',
    REVOKED: 'Revoked',
    EXPIRED: 'Expired',
  }

  const channel = String(item.channel || '').toUpperCase()
  const status = String(item.status || '').toUpperCase()

  return {
    id: item.apiKeyId,
    name: item.keyName,
    key: item.maskedKey || '',
    fullKey: item.apiKey || '',
    channel: channelMap[channel] || item.channel,
    created: formatDate(item.createdAt),
    lastUsed: formatDate(item.lastUsedAt),
    status: statusMap[status] || item.status,
  }
}

// =====================================
// MAP MESSAGE TEMPLATE RESPONSE
// =====================================

function mapTemplateResponse(item) {
  const channelMap = {
    EMAIL: 'Email',
    SMS: 'SMS',
  }

  return {
    id: item.templateId,
    name: item.templateName,
    channel:
      channelMap[String(item.channel || '').toUpperCase()] ||
      item.channel,
    trigger: item.triggerName,
    lastEdited: formatDate(item.updatedAt || item.createdAt),
    status: item.status || 'Draft',
  }
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function NotificationSettings() {

  // Gateway states
  const [gateways, setGateways] = useState([])
  const [gatewayLoading, setGatewayLoading] = useState(true)
  const [gatewayLoadError, setGatewayLoadError] = useState('')

  // Notification preference states
  const [notificationSettings, setNotificationSettings] =
    useState(DEFAULT_SETTINGS)

  // API key states
  const [apiKeys, setApiKeys] = useState([])

  // Message template states
  const [templates, setTemplates] = useState([])

  // Gateway configuration states
  const [gatewayDraft, setGatewayDraft] = useState(null)
  const [gatewayError, setGatewayError] = useState('')
  const [gatewaySaving, setGatewaySaving] = useState(false)

  // Template states
  const [previewTemplate, setPreviewTemplate] = useState(null)
  const [templateEditError, setTemplateEditError] = useState('')

  // General notification message
  const [notice, setNotice] = useState('')

  // =====================================
  // LOAD GATEWAYS, SETTINGS, API KEYS
  // AND MESSAGE TEMPLATES
  // =====================================

  useEffect(() => {
    let active = true

    async function loadGatewaySettings() {
      try {
        const [gatewayResponse, settingsResponse] = await Promise.all([
          notificationApi.getGateways(),
          notificationApi.getNotificationSettings(),
        ])

        if (!Array.isArray(gatewayResponse)) {
          throw new Error(
            'The gateway settings response was not a list.'
          )
        }

        const settings = {
          emailEnabled:
            settingsResponse.emailEnabled ??
            DEFAULT_SETTINGS.emailEnabled,

          smsEnabled:
            settingsResponse.smsEnabled ??
            DEFAULT_SETTINGS.smsEnabled,

          pushEnabled:
            settingsResponse.pushEnabled ??
            DEFAULT_SETTINGS.pushEnabled,
        }

        if (active) {
          setNotificationSettings(settings)

          setGateways(
            gatewayResponse.map((config) =>
              mapGatewayResponse(config, settings)
            )
          )
        }
      } catch (error) {
        if (active) {
          setGatewayLoadError(
            getErrorMessage(
              error,
              'Could not load gateway settings.'
            )
          )
        }
      } finally {
        if (active) {
          setGatewayLoading(false)
        }
      }
    }

    async function loadApiKeys() {
      try {
        const response = await notificationApi.getApiKeys({
          page: 0,
          size: 100,
          sortBy: 'createdAt',
          sortDirection: 'DESC',
        })

        if (active) {
          const records = Array.isArray(response.content)
            ? response.content
            : []

          setApiKeys(records.map(mapApiKeyResponse))
        }
      } catch (error) {
        if (active) {
          setNotice(
            getErrorMessage(error, 'Could not load API keys.')
          )
        }
      }
    }

    async function loadMessageTemplates() {
      try {
        const response = await notificationApi.getMessageTemplates()

        if (active) {
          const records = Array.isArray(response) ? response : []
          setTemplates(records.map(mapTemplateResponse))
        }
      } catch (error) {
        if (active) {
          setNotice(
            getErrorMessage(
              error,
              'Could not load message templates.'
            )
          )
        }
      }
    }

    loadGatewaySettings()
    loadApiKeys()
    loadMessageTemplates()

    return () => {
      active = false
    }
  }, [])

  // =====================================
  // UPDATE EMAIL / SMS / PUSH SETTINGS
  // =====================================

  const toggleGateway = async (id) => {
    const gateway = gateways.find((item) => item.id === id)

    if (!gateway) return

    const preferenceKey = getPreferenceKey(gateway.channel)

    if (!preferenceKey) {
      setNotice('Unsupported notification channel.')
      return
    }

    const updatedSettings = {
      ...notificationSettings,
      [preferenceKey]: !notificationSettings[preferenceKey],
    }

    const request = {
      emailEnabled: updatedSettings.emailEnabled,
      smsEnabled: updatedSettings.smsEnabled,
      pushEnabled: updatedSettings.pushEnabled,
    }

    try {
      const response =
        await notificationApi.updateNotificationSettings(request)

      const savedSettings = {
        emailEnabled:
          response?.emailEnabled ?? updatedSettings.emailEnabled,
        smsEnabled:
          response?.smsEnabled ?? updatedSettings.smsEnabled,
        pushEnabled:
          response?.pushEnabled ?? updatedSettings.pushEnabled,
      }

      setNotificationSettings(savedSettings)

      setGateways((items) =>
        items.map((item) =>
          item.id === id
            ? {
                ...item,
                enabled: savedSettings[preferenceKey],
              }
            : item
        )
      )

      setNotice(
        `${gateway.type} notification setting updated successfully.`
      )
    } catch (error) {
      setNotice(
        getErrorMessage(
          error,
          'Could not update notification settings.'
        )
      )
    }
  }

  // =====================================
  // CREATE API KEY
  // =====================================

  const createApiKey = async ({ name, channel }) => {
    try {
      const request = {
        keyName: name.trim(),
        channel: channel.toUpperCase(),
        expiresAt: getDefaultApiKeyExpiry(),
      }

      const response = await notificationApi.createApiKey(request)

      const createdKey = mapApiKeyResponse(response)

      setApiKeys((items) => [
        createdKey,
        ...items,
      ])

      setNotice(
        'API key created successfully. Copy it now; the full key will not be available again.'
      )

      return response
    } catch (error) {
      setNotice(
        getErrorMessage(error, 'Could not create API key.')
      )

      throw error
    }
  }

  // =====================================
  // COPY API KEY
  // =====================================

  const copyApiKey = async (secret) => {
    if (!secret) {
      setNotice(
        'The full API key is available only when it is first created.'
      )
      return
    }

    try {
      await navigator.clipboard.writeText(secret)
      setNotice('API key copied successfully.')
    } catch {
      setNotice(
        'Could not copy the API key. Check clipboard permissions.'
      )
    }
  }

  // =====================================
  // REVOKE API KEY
  // =====================================

  const revokeApiKey = async (id) => {
    try {
      const response = await notificationApi.revokeApiKey(id)

      const updatedKey = mapApiKeyResponse(response)

      setApiKeys((items) =>
        items.map((item) =>
          item.id === id
            ? updatedKey
            : item
        )
      )

      setNotice('API key revoked successfully.')
    } catch (error) {
      setNotice(
        getErrorMessage(error, 'Could not revoke API key.')
      )
    }
  }

  // =====================================
  // DELETE REVOKED API KEY
  // =====================================

  const deleteApiKey = async (id) => {
    const selectedKey = apiKeys.find((item) => item.id === id)

    if (
      !selectedKey ||
      selectedKey.status !== 'Revoked'
    ) {
      setNotice('Only revoked API keys can be deleted.')
      return
    }

    try {
      await notificationApi.deleteApiKey(id)

      setApiKeys((items) =>
        items.filter((item) => item.id !== id)
      )

      setNotice('API key deleted successfully.')
    } catch (error) {
      setNotice(
        getErrorMessage(error, 'Could not delete API key.')
      )
    }
  }

  // =====================================
  // SAVE GATEWAY CONFIGURATION
  // =====================================

  const saveGateway = async (event) => {
    event.preventDefault()

    const savedGateway = gatewayDraft

    if (!savedGateway) return

    if (savedGateway.channel === 'EMAIL') {
      const senderInput =
        event.currentTarget.elements.namedItem('gateway-sender')

      const localPart = savedGateway.sender.split('@')[0]

      if (
        !senderInput.validity.valid ||
        /\s/.test(savedGateway.sender) ||
        !/[a-z]/i.test(localPart)
      ) {
        setGatewayError(
          'Enter a valid email with at least one letter before @ and no spaces.'
        )
        return
      }
    }

    setGatewayError('')
    setGatewaySaving(true)

    const request = {
      channel: savedGateway.channel,
      provider: savedGateway.provider.trim(),

      ...(savedGateway.channel === 'EMAIL'
        ? {
            senderEmail: savedGateway.sender.trim(),
          }
        : {
            senderId: savedGateway.sender.trim(),
          }),
    }

    try {
      let response

      if (savedGateway.id) {
        response = await notificationApi.updateGateway(
          savedGateway.channel,
          request
        )
      } else {
        response = await notificationApi.createGateway(request)
      }

      const updatedGateway = mapGatewayResponse(
        response,
        notificationSettings
      )

      setGateways((items) => {
        const exists = items.some(
          (item) => item.id === updatedGateway.id
        )

        if (exists) {
          return items.map((item) =>
            item.id === updatedGateway.id
              ? updatedGateway
              : item
          )
        }

        return [
          ...items,
          updatedGateway,
        ]
      })

      setGatewayDraft(null)

      setNotice(
        `${updatedGateway.type} gateway updated successfully.`
      )
    } catch (error) {
      setGatewayError(
        getErrorMessage(
          error,
          'Could not update gateway settings.'
        )
      )
    } finally {
      setGatewaySaving(false)
    }
  }

  // =====================================
  // MESSAGE TEMPLATE FUNCTIONS
  // =====================================

  const createTemplate = async (template) => {
    try {
      const request = {
        templateName: template.name.trim(),
        channel: template.channel.toUpperCase(),
        triggerName: template.trigger.trim(),
      }

      const response =
        await notificationApi.createMessageTemplate(request)

      const createdTemplate = mapTemplateResponse(response)

      setTemplates((items) => [
        ...items,
        createdTemplate,
      ])

      setNotice('Message template created successfully.')

      return response
    } catch (error) {
      setNotice(
        getErrorMessage(
          error,
          'Could not create message template.'
        )
      )

      throw error
    }
  }

  const saveTemplate = async () => {
    if (!previewTemplate) return

    const name = previewTemplate.name.trim()
    const trigger = previewTemplate.trigger.trim()

    if (!name || !trigger) {
      setTemplateEditError(
        'Enter a template name and trigger.'
      )
      return
    }

    if (
      !/^\p{L}[\p{L}\s]*$/u.test(name) ||
      !/^\p{L}[\p{L}\s]*$/u.test(trigger)
    ) {
      setTemplateEditError(
        'Template name and trigger can contain letters only.'
      )
      return
    }

    try {
      const request = {
        templateName: name,
        channel: previewTemplate.channel.toUpperCase(),
        triggerName: trigger,
      }

      const response =
        await notificationApi.updateMessageTemplate(
          previewTemplate.id,
          request
        )

      const updatedTemplate = mapTemplateResponse(response)

      setTemplates((items) =>
        items.map((item) =>
          item.id === updatedTemplate.id
            ? updatedTemplate
            : item
        )
      )

      setTemplateEditError('')
      setPreviewTemplate(null)

      setNotice('Message template updated successfully.')
    } catch (error) {
      setTemplateEditError(
        getErrorMessage(
          error,
          'Could not update message template.'
        )
      )
    }
  }

  // =====================================
  // UI
  // =====================================

  return (
    <div className="notification-settings">
      <header className="page-header">
        <h1>Notification Settings</h1>
        <p>
          Manage alert channels, API keys, and message templates.
        </p>
      </header>

      {notice && (
        <div className="info-banner" role="status">
          <span>{notice}</span>

          <button
            type="button"
            className="btn-link"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}

      {gatewayDraft && (
        <form
          className="create-form gateway-config-form"
          onSubmit={saveGateway}
        >
          <strong>
            Configure {gatewayDraft.type}
          </strong>

          <input
            aria-label="Provider"
            value={gatewayDraft.provider}
            onChange={(event) =>
              setGatewayDraft({
                ...gatewayDraft,
                provider: event.target.value,
              })
            }
          />

          <input
            name="gateway-sender"
            aria-label={
              gatewayDraft.type === 'Email'
                ? 'Sender email address'
                : 'Sender'
            }
            type={
              gatewayDraft.type === 'Email'
                ? 'email'
                : 'text'
            }
            required={gatewayDraft.type === 'Email'}
            maxLength={
              gatewayDraft.type === 'Email'
                ? 254
                : undefined
            }
            autoComplete={
              gatewayDraft.type === 'Email'
                ? 'email'
                : undefined
            }
            value={gatewayDraft.sender}
            onChange={(event) => {
              setGatewayError('')

              setGatewayDraft({
                ...gatewayDraft,
                sender: event.target.value,
              })
            }}
          />

          <button
            className="btn-primary"
            type="submit"
            disabled={gatewaySaving}
          >
            {gatewaySaving ? 'Saving...' : 'Save'}
          </button>

          <button
            className="btn-secondary"
            type="button"
            onClick={() => {
              setGatewayDraft(null)
              setGatewayError('')
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {gatewayError && (
        <p
          className="gateway-config-error"
          role="alert"
        >
          {gatewayError}
        </p>
      )}

      <AlertGateways
        gateways={gateways}
        isLoading={gatewayLoading}
        loadError={gatewayLoadError}
        onToggle={toggleGateway}
        onConfigure={(gateway) => {
          setGatewayDraft(gateway)
          setGatewayError('')
        }}
      />

      <ApiKeys
        apiKeys={apiKeys}
        onCreate={createApiKey}
        onCopy={copyApiKey}
        onRevoke={revokeApiKey}
        onDelete={deleteApiKey}
      />

      <MessageTemplates
        templates={templates}
        onCreate={createTemplate}
        onEdit={(template) => {
          setPreviewTemplate({ ...template })
          setTemplateEditError('')
        }}
      />

      {previewTemplate && (
        <section
          className="create-form template-preview"
          aria-live="polite"
        >
          <input
            type="text"
            aria-label="Template name"
            value={previewTemplate.name}
            onChange={(event) => {
              setTemplateEditError('')

              setPreviewTemplate({
                ...previewTemplate,
                name: event.target.value.replace(
                  /[^\p{L}\s]/gu,
                  ''
                ),
              })
            }}
          />

          <select
            value={previewTemplate.channel}
            onChange={(event) => {
              setPreviewTemplate({
                ...previewTemplate,
                channel: event.target.value,
              })
            }}
          >
            <option value="Email">Email</option>
            <option value="SMS">SMS</option>
          </select>

          <input
            type="text"
            aria-label="Template trigger"
            value={previewTemplate.trigger}
            onChange={(event) => {
              setTemplateEditError('')

              setPreviewTemplate({
                ...previewTemplate,
                trigger: event.target.value.replace(
                  /[^\p{L}\s]/gu,
                  ''
                ),
              })
            }}
          />

          {templateEditError && (
            <p
              className="template-edit-error"
              role="alert"
            >
              {templateEditError}
            </p>
          )}

          <button
            type="button"
            className="btn-primary"
            onClick={saveTemplate}
          >
            Save
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setPreviewTemplate(null)
              setTemplateEditError('')
            }}
          >
            Cancel
          </button>
        </section>
      )}
    </div>
  )
}