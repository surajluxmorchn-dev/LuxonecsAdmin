import axiosClient from "./axios.js";

const notificationApi = {
  // =====================================
  // GATEWAY CONFIGURATION APIs
  // =====================================

  // 1. Fetch all gateway configurations
  async getGateways() {
    const response = await axiosClient.get(
      "notification-settings/gateways"
    );
    return response.data;
  },

  // 2. Create a new gateway configuration
  async createGateway(gateway) {
    const response = await axiosClient.post(
      "notification-settings/gateways",
      gateway
    );
    return response.data;
  },

  // 3. Update an existing gateway configuration
  async updateGateway(channel, gateway) {
    const response = await axiosClient.put(
      `notification-settings/gateways/${encodeURIComponent(channel)}`,
      gateway
    );
    return response.data;
  },

  // =====================================
  // API KEY MANAGEMENT APIs
  // =====================================

  // 4. Fetch API keys with optional pagination/filter parameters
  async getApiKeys(params = {}) {
    const response = await axiosClient.get(
      "notification-settings/api-keys",
      { params }
    );
    return response.data;
  },

  // 5. Create a new API key
  async createApiKey(apiKey) {
    const response = await axiosClient.post(
      "notification-settings/api-keys",
      apiKey
    );
    return response.data;
  },

  // 6. Revoke an existing API key
  async revokeApiKey(apiKeyId) {
    const response = await axiosClient.put(
      `notification-settings/api-keys/${apiKeyId}/revoke`
    );
    return response.data;
  },

  // 7. Delete an API key
  async deleteApiKey(apiKeyId) {
    const response = await axiosClient.delete(
      `notification-settings/api-keys/${apiKeyId}`
    );
    return response.data;
  },

  // =====================================
  // NOTIFICATION PREFERENCE APIs
  // =====================================

  // 8. Fetch notification preferences
  async getNotificationSettings() {
    const response = await axiosClient.get(
      "notification-settings"
    );
    return response.data;
  },

  // 9. Update notification preferences
  async updateNotificationSettings(settings) {
    const response = await axiosClient.put(
      "notification-settings",
      settings
    );
    return response.data;
  },

  // =====================================
  // MESSAGE TEMPLATE APIs
  // =====================================

  // 10. Fetch all message templates
  async getMessageTemplates() {
    const response = await axiosClient.get(
      "notification-settings/message-templates"
    );
    return response.data;
  },

  // 11. Fetch message template by ID
  async getMessageTemplateById(templateId) {
    const response = await axiosClient.get(
      `notification-settings/message-templates/${templateId}`
    );
    return response.data;
  },

  // 12. Create a new message template
  async createMessageTemplate(template) {
    const response = await axiosClient.post(
      "notification-settings/message-templates",
      template
    );
    return response.data;
  },

  // 13. Update an existing message template
  async updateMessageTemplate(templateId, template) {
    const response = await axiosClient.put(
      `notification-settings/message-templates/${templateId}`,
      template
    );
    return response.data;
  },
};

export default notificationApi;